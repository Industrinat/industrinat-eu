import { NextRequest, NextResponse } from 'next/server';
import { createSenderLimit, findSuspiciousContent, hasOddUserAgent, sendInquiryMail, SUSPECT_PREFIX } from '@/lib/inquiry';

// Rubrikerna ska stämma med respektive kalkylator på skärmen.
type CalculatorLabels = {
  name: string;
  width: string;
  length: string;
  category?: string;
  environment?: string;
  fallHeight?: string;
};

const CALCULATORS = new Map<string, CalculatorLabels>([
  ['fallskydd-calculator', { name: 'Fallskyddsnät', width: 'Bredd', length: 'Längd', environment: 'Användningsområde' }],
  ['skyddsnat-calculator', { name: 'Skyddsnät', width: 'Bredd/Höjd', length: 'Längd', category: 'Användningsområde', environment: 'Miljö', fallHeight: 'Fallhöjd' }],
  ['fagel-calculator', { name: 'Fågelskyddsnät', width: 'Bredd', length: 'Längd', category: 'Fågeltyp', environment: 'Miljö' }],
  ['fallande-calculator', { name: 'Nät för fallande föremål', width: 'Bredd', length: 'Längd', category: 'Typ av föremål', environment: 'Miljö', fallHeight: 'Uppskattad fallhöjd' }],
  ['sport-calculator', { name: 'Sportnät', width: 'Bredd/Höjd', length: 'Längd', category: 'Sport / användning', environment: 'Typ av anläggning' }],
  ['finmaskigt-calculator', { name: 'Finmaskiga nät', width: 'Bredd', length: 'Höjd/Längd' }],
]);

const INSTALLATION_TYPES = new Map([
  ['stallning', 'Ställningsinbyggnad'],
  ['damm', 'Dammskydd'],
  ['vind', 'Vindreduktion'],
  ['sand', 'Sandskydd'],
  ['insekt', 'Insektsskydd'],
  ['sno', 'Snöskydd'],
  ['ovrigt', 'Övrigt'],
]);

const QUOTE_ONLY_PRICE = 'Offert krävs';

// Högre än för kontaktformuläret: en kund kan räkna på flera nät i rad.
const takeSlot = createSenderLimit(10);

/** Formulären skickar bara text. Större än så är inte en förfrågan. */
const MAX_BODY_BYTES = 1024 * 1024;
const MAX_FIELD = 500;
const MAX_MESSAGE = 20_000;
/** Snabbare än så hinner ingen fylla i formuläret. */
const MIN_ELAPSED_MS = 3000;

// Väl tilltaget: bara det som är orimligt nekas, och då ser kunden varför.
const MAX_SIDE_M = 5000;
const MAX_QUANTITY = 10_000;
const MAX_AREA_SQM = 500_000;

const isWithin = (value: string, max: number) => Number(value) > 0 && Number(value) <= max;
const isEmail = (value: string) => /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(value);

const refuse = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  try {
    if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) {
      return refuse('Förfrågan är för stor. Korta texten och försök igen.', 413);
    }
    const formData = await request.formData();
    const ip = request.headers.get('x-forwarded-for') || 'unknown';

    if (formData.get('website')) {
      console.log('🚫 Dolt fält ifyllt, stoppad. IP:', ip);
      return NextResponse.json({ success: true });
    }

    // Misstänkta förfrågningar skickas markerade i stället för att slängas.
    const suspectReasons: string[] = [];

    const read = (key: string, max: number) => {
      const value = formData.get(key);
      if (typeof value !== 'string') return '';
      if (value.length <= max) return value.trim();
      suspectReasons.push(`Ovanligt lång text i fältet ${key}, avkortad i mejlet`);
      return `${value.slice(0, max).trim()}… (avkortat)`;
    };
    // Radbrytningar tas bort, så att ett fält inte kan se ut som flera rader i mejlet.
    const field = (key: string) => read(key, MAX_FIELD).replace(/\s+/g, ' ');

    const name = field('name');
    const email = field('email');
    const phone = field('phone');
    const product = field('product');
    const width = field('width');
    const height = field('height');
    const area = field('area');
    const price = field('price');
    const installation = field('installation');
    const message = read('message', MAX_MESSAGE);
    const company = field('company');
    const source = field('source');
    const installationType = field('installationType');
    const quantity = field('quantity');
    const article = field('article');
    const category = field('category');
    const location = field('location');
    const environment = field('environment');
    const fallHeight = field('fallHeight');
    const objectWeight = field('objectWeight');
    const doubleNet = field('doubleNet');
    const preInspection = field('preInspection');
    const marketingConsent = field('marketingConsent');
    const fileName = field('fileName');
    const elapsedMs = field('elapsedMs');

    const calculator = CALCULATORS.get(source);
    const isFinmaskigt = source === 'finmaskigt-calculator';
    // Rullar säljs styckvis och skickas med yta '-'.
    const isRoll = area === '-';

    // Finmaskigt har inget företagsfält.
    if (!name || !email || (!company && !isFinmaskigt)) {
      return refuse(isFinmaskigt ? 'Fyll i namn och e-post.' : 'Fyll i namn, företag och e-post.');
    }
    if (!isEmail(email)) return refuse('Kontrollera e-postadressen.');

    const quantityOk = quantity === '' || isWithin(quantity, MAX_QUANTITY);
    const sizeOk =
      isRoll ||
      (isWithin(width, MAX_SIDE_M) &&
        isWithin(height, MAX_SIDE_M) &&
        Number(width) * Number(height) * Number(quantity || 1) <= MAX_AREA_SQM);
    if (!quantityOk || !sizeOk) return refuse('Måtten eller antalet ser inte rätt ut. Kontrollera dem och försök igen.');

    for (const [label, value] of [['namnet', name], ['företaget', company], ['e-posten', email], ['orten', location], ['meddelandet', message]]) {
      const hit = findSuspiciousContent(value);
      if (hit) suspectReasons.push(`Spärrord i ${label}: ${hit}`);
    }
    if (elapsedMs === '') suspectReasons.push('Inte skickat från formuläret på sajten');
    else if (!(Number(elapsedMs) >= MIN_ELAPSED_MS)) suspectReasons.push('Skickat på under 3 sekunder');
    if (!calculator) suspectReasons.push('Okänd kalkylator');
    if (hasOddUserAgent(request.headers)) suspectReasons.push('Saknar eller har för kort User-Agent');

    const row = (label: string | undefined, value: string | null) => (label && value ? `${label}: ${value}` : null);
    const section = (rows: (string | null)[], heading?: string) => {
      const present = rows.filter((r): r is string => r !== null);
      if (present.length === 0) return null;
      return [...(heading ? [heading] : []), ...present].join('\n');
    };

    const lengthRow = `${calculator?.length ?? 'Höjd'}: ${height} m`;
    const widthRow = `${calculator?.width ?? 'Bredd'}: ${width} m`;

    const sizeRows = isRoll
      ? [
          // Tomt fält skickas som 0. Gamla klienter skickar inget antal, men kan skicka Fågels dolda mått.
          quantity && Number(height) > 0 ? lengthRow : null,
          quantity && Number(width) > 0 ? widthRow : null,
          row('Antal rullar', quantity),
        ]
      : [
          // Samma ordning som på skärmen. Finmaskigt har bredden först där.
          ...(calculator && !isFinmaskigt ? [lengthRow, widthRow] : [widthRow, lengthRow]),
          ...(quantity
            ? [
                `Antal: ${quantity}`,
                `Yta per nät: ${Number((Number(width) * Number(height)).toFixed(2))} kvm`,
                `Total yta: ${area} kvm`,
              ]
            : [`Yta: ${area} kvm`]),
        ];

    const content = [
      suspectReasons.length > 0 ? `Orsak till markeringen: ${suspectReasons.join('; ')}` : null,
      calculator ? `Offertförfrågan från priskalkylator: ${calculator.name}` : 'Offertförfrågan från priskalkylator',
      section([`Namn: ${name}`, row('Företag', company), `E-post: ${email}`, `Telefon: ${phone || '-'}`], 'Kontaktuppgifter:'),
      section([
        `Produkt: ${product}${article ? ` (${article})` : ''}`,
        row(calculator?.category, category),
        row('Användningsområde', installationType && (INSTALLATION_TYPES.get(installationType) ?? installationType)),
        ...sizeRows,
        `Prisindikation: ${price === QUOTE_ONLY_PRICE ? price : `${price} kr exkl. moms`}`,
        isFinmaskigt ? null : `Montering: ${installation || '-'}`,
      ]),
      installation === 'Ja'
        ? section(
            [
              row('Plats / Ort', location),
              row(calculator?.environment, environment),
              row(calculator?.fallHeight, fallHeight),
              row('Föremålens vikt', objectWeight),
              row('Dubbelt nät / Drop-nät', doubleNet),
              row('Förbesiktning', preInspection),
            ],
            'Installation:'
          )
        : null,
      section([
        fileName ? `Bifogad fil: ${fileName} (följer inte med i mejlet, be kunden skicka den)` : null,
        row('Samtycke till nyheter', marketingConsent),
      ]),
      `Meddelande:\n${message || '-'}`,
      `---\nIP: ${ip}`,
    ]
      .filter((part): part is string => part !== null)
      .join('\n\n');
    
    const releaseSlot = takeSlot(request.headers);
    if (!releaseSlot) {
      console.log('⚠️ Gränsen per avsändare nådd för IP:', ip);
      return refuse('För många förfrågningar. Försök igen senare.', 429);
    }

    console.log('📧 Offertförfrågan från IP:', ip);
    console.log(suspectReasons.length > 0 ? '⚠️ Misstänkt skräp:' : '✅ Giltig förfrågan:', { name, email, product, suspectReasons });

    try {
      await sendInquiryMail({
        subject: `${suspectReasons.length > 0 ? SUSPECT_PREFIX : ''}Offertförfrågan: ${product} - ${name}${company ? ` (${company})` : ''}`,
        text: content,
        replyTo: { address: email, name },
      });
    } catch (error) {
      releaseSlot();
      throw error;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Offertförfrågan fel:', error);
    return NextResponse.json({ error: 'Kunde inte skicka förfrågan' }, { status: 500 });
  }
}