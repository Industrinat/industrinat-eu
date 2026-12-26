import DocumentDownloads from "@/components/DocumentDownloads";
import Link from 'next/link';
import Image from 'next/image';
import { Shield, Award, Ruler, Leaf, FileText, Phone } from 'lucide-react';
import PriceCalculator from '@/components/PriceCalculator';
import { generatePageMetadata } from '@/lib/metadata';
import { START_FEE, PRICE_NOTE, formatSek } from '@/lib/net-pricing';

export const metadata = generatePageMetadata({
  title: 'Fallskyddsnät – nät, montering och besiktning | Industrinät',
  description: 'Fallskyddsnät enligt EN 1263-1 från 66 kr/kvm. System S och U, måttanpassade, dubbel UV-behandling. Installation och besiktning i hela Norden.',
  path: '/fallskyddsnat',
});

const products = [
  { article: 'Art.I2005', name: 'Skyddsnät 5mm 45mm maska', price: 123, unit: 'kvm', description: 'Klassat fallskyddsnät för person- och föremålsskydd.' },
  { article: 'Art.I2008', name: 'Skyddsnät 5mm 60mm maska', price: 99, unit: 'kvm', description: 'Klassat fallskyddsnät med större maska.' },
  { article: 'Art.I2005_2', name: 'Skyddsnät 5mm 45mm maska Flamskydd', price: 200, unit: 'kvm', description: 'Flamskyddsbehandlad för miljöer med brandrisk.' },
  { article: 'Art.I2004', name: 'Skyddsnät 5mm 100mm maska', price: 66, unit: 'kvm', description: 'Fallskyddsnät med stor maska.' },
];

const datasheets = [
  { name: 'Datablad PPM 5 M45-PP', url: '/dokument/datablad-ppm-5-m45-pp.pdf' },
  { name: 'Datablad I1510', url: '/dokument/datablad-i1510.pdf' },
];

// Ett svar är en lista av textbitar. En bit kan vara en länk. Sidan visar
// bitarna med länkar, den strukturerade datan får samma text utan länkar.
type AnswerPart = string | { text: string; href: string };

const AV_FALLRISK_URL =
  'https://www.av.se/produktion-industri-och-logistik/bygg/arbetsmiljorisker-vid-byggnads--och-anlaggningsarbete/arbete-med-fallrisk/';

const faqs: { question: string; answer: AnswerPart[] }[] = [
  {
    question: 'Vad kostar fallskyddsnät?',
    answer: ['Från 66 kr per kvm för nät med 100 mm maska, 99 kr för 60 mm och 123 kr för 45 mm. Flamskyddat nät kostar 200 kr per kvm. Priserna är budgetpriser exklusive moms. Startkostnad 1 000 kr per beställning och frakt tillkommer.'],
  },
  {
    question: 'Vad innebär EN 1263-1 och EN 1263-2?',
    answer: ['EN 1263-1 gäller själva nätet: material och provning. EN 1263-2 gäller hur nätet monteras och används.'],
  },
  {
    question: 'Vad är skillnaden mellan system S och system U?',
    answer: ['Det finns två huvudsakliga system. System S är nedfallsnät som fångar den som faller. System U är sidoskydd.'],
  },
  {
    question: 'Vem får montera och besiktiga fallskyddsnät?',
    answer: [
      { text: 'Arbetsmiljöverket', href: AV_FALLRISK_URL },
      ' kräver att personal med särskild kunskap om skyddsnät har överinseende över monteringen. Industrinät utför ',
      { text: 'installation', href: '/installation' },
      ', demontering och ',
      { text: 'besiktning', href: '/saft' },
      ' i hela Norden.',
    ],
  },
  {
    question: 'Hur länge gäller certifieringen?',
    answer: ['Ett nät kan certifieras 1 + 3 år enligt EN 1263-1. Beroende på användningsområde kan nätet i vissa fall besiktigas vidare genom okulär besiktning.'],
  },
  {
    question: 'Vad påverkar nätets livslängd?',
    answer: ['Det är UV-ljus som påverkar näten, mer än väder och vind. Alla Industrinäts nät har dubbel UV-behandling för varaktig användning utomhus.'],
  },
  {
    question: 'Hur monteras fallskyddsnät?',
    answer: ['System S monteras normalt med klassat rep på 30 kN. System U monteras med rep på 7,5–15 kN och är också lämpligt att montera med ett vajersystem och kompletterande schacklar eller karbinhakar.'],
  },
  {
    question: 'Hur högt över nätet får man arbeta?',
    answer: ['Nätet är testat för fall från 7 meter med en vikt på 100 kg. Arbete ska ändå inte ske mer än 6 meter över ett horisontellt placerat nät. Tänk också på fri svikt under nätet: ett nedfallsnät i system S tar upp kraften genom att svikta.'],
  },
  {
    question: 'Kan man hyra fallskyddsnät?',
    answer: ['Ja, Industrinät hyr ut nät per projekt. Eftersom varje fallskyddsnät anpassas efter förutsättningarna på plats fungerar det inte med dagshyra.'],
  },
  {
    question: 'Vilka dimensioner finns?',
    answer: [
      'Fallskyddsnät har alltid 5 mm garn och maskan 45, 60 eller 100 mm. Behövs tätare nät kompletteras fallskyddsnätet med ',
      { text: 'finmaskigt nät', href: '/finmaskigtnat' },
      ', till exempel 2,3 mm garn med 20 mm maska. Läs mer om ',
      { text: 'nät för fallande föremål', href: '/nat_fallandeforemal' },
      '.',
    ],
  },
  {
    question: 'Vilka färger finns?',
    answer: ['Svart, vit, röd, grön och blå. Tillgången varierar mellan fabrikerna. Vissa varianter finns också med flamskyddsklass, till exempel M1 och B1.'],
  },
  { question: 'Vad är skillnaden mellan 45mm och 100mm maska?', answer: ['45mm maska fångar upp både personer och mindre föremål, medan 100mm maska är avsedd främst för personfall.'] },
  { question: 'Behöver jag utbildning för att använda fallskyddsnät?', answer: ['Den som arbetar ovanför nätet behöver ingen särskild utbildning för själva nätet, eftersom det är ett kollektivt skydd. Monteringen kräver däremot särskild kunskap om skyddsnät.'] },
];

const answerText = (answer: AnswerPart[]) =>
  answer.map((part) => (typeof part === 'string' ? part : part.text)).join('');

// Byggs från samma lista som visas, så att datan alltid stämmer med sidan
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: { '@type': 'Answer', text: answerText(faq.answer) },
  })),
};

const features = [
  { title: 'Kollektivt fallskydd', description: 'Kräver ingen kompetens hos användaren.', icon: Shield },
  { title: 'Certifierat enligt EN1263-1', description: 'Testat för fall av 100 kg från 7 meters höjd.', icon: Award },
  { title: 'Måttanpassat', description: 'Anpassade storlekar och färger.', icon: Ruler },
  { title: 'Miljöcertifierat', description: 'OEKO-TEX 100 och REACH-certifierat.', icon: Leaf },
];

export default function FallskyddsnatPage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
      />
      {/* Hero - Ljus */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block bg-orange-500 text-white text-sm font-semibold px-4 py-2 rounded-full mb-6">
                EN1263-1 Certifierat
              </span>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                Fallskyddsnät
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                Fallskyddsnät är ett kollektivt skydd som inte kräver kompetens hos användaren. 
                Certifierat enligt EN1263-1.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link 
                  href="/kontakt" 
                  className="inline-block bg-orange-500 text-white px-8 py-4 rounded-lg font-semibold hover:bg-orange-600 transition-colors text-center"
                >
                  Begär offert
                </Link>
                <Link 
                  href="/friradgivning" 
                  className="inline-block border-2 border-gray-300 text-gray-900 px-8 py-4 rounded-lg font-semibold hover:bg-white transition-colors text-center"
                >
                  Fri rådgivning
                </Link>
              </div>
            </div>
            <div className="relative h-80 lg:h-96 rounded-lg overflow-hidden">
              <Image
                src="/images/fallskyddsnat/Fallskyddsnat_hero1.png"
                alt="Fallskyddsnät installerat i industrilokal"
                fill
                className="object-cover"
                priority
                fetchPriority="high"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features med ikoner */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <div key={feature.title} className="flex gap-4">
                <feature.icon className="w-8 h-8 text-orange-500 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Montering och besiktning */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Montering och besiktning av fallskyddsnät</h2>
          <p className="text-gray-600 max-w-3xl">
            Ett fallskyddsnät skyddar bara om det är rätt monterat. Industrinät levererar näten och monterar,
            besiktigar och demonterar dem i hela Norden. Vi arbetar enligt EN 1263-2, och näten har certifikat
            från fabrik enligt EN 1263-1.{' '}
            <a href={AV_FALLRISK_URL} target="_blank" rel="noopener" className="text-orange-500 hover:text-orange-600 underline">Arbetsmiljöverket</a>{' '}
            kräver att personal med särskild kunskap om skyddsnät har överinseende över monteringen.
          </p>
          <ul className="mt-6 space-y-2">
            <li>
              <Link href="/installation" className="text-orange-500 hover:text-orange-600 underline">
                Så går installationen till
              </Link>
            </li>
            <li>
              <Link href="/aktuellt/industrinat-installerar-fallskyddsnat-i-tva-vattentorn-i-karlskrona" className="text-orange-500 hover:text-orange-600 underline">
                Se hur vi monterade i två vattentorn i Karlskrona
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* Produkter */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Våra fallskyddsnät</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {products.map((product) => (
              <div key={product.article} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
                <span className="text-xs font-medium text-gray-500 uppercase">{product.article}</span>
                <h3 className="text-lg font-semibold text-gray-900 mt-1 mb-2">{product.name}</h3>
                <p className="text-sm text-gray-600 mb-4">{product.description}</p>
                <div className="text-xl font-bold text-orange-500">{product.price} kr/{product.unit}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Priskalkylator */}
      <section id="priskalkylator" className="py-16 bg-white scroll-mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Priskalkylator</h2>
          <PriceCalculator products={products} />
          <p className="text-sm text-gray-500 mt-4 max-w-2xl">
            {PRICE_NOTE}
          </p>
        </div>
      </section>

      {/* Dokument */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Dokument</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {datasheets.map((doc) => (
              <a key={doc.name} href={doc.url} className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-lg hover:border-orange-500 transition-colors">
                <FileText className="w-5 h-5 text-orange-500" />
                <span className="text-sm text-gray-700">{doc.name}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Vanliga frågor</h2>
          {/* details/summary: svaren finns alltid i HTML-koden och fälls ut utan JavaScript.
              Samma name gör att bara en fråga är öppen åt gången, som i FAQ-komponenten. */}
          <div className="space-y-3 max-w-3xl">
            {faqs.map((faq) => (
              <details key={faq.question} name="faq-fallskyddsnat" className="group bg-white border border-gray-200 rounded-lg">
                <summary className="w-full px-6 py-4 text-left flex justify-between items-center cursor-default list-none [&::-webkit-details-marker]:hidden">
                  <span className="font-medium text-gray-900">{faq.question}</span>
                  <svg
                    className="w-5 h-5 text-gray-500 transition-transform group-open:rotate-180"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <div className="px-6 pb-4">
                  <p className="text-gray-600">
                    {faq.answer.map((part, i) =>
                      typeof part === 'string' ? (
                        part
                      ) : part.href.startsWith('http') ? (
                        <a key={i} href={part.href} target="_blank" rel="noopener" className="text-orange-500 hover:text-orange-600 underline">
                          {part.text}
                        </a>
                      ) : (
                        <Link key={i} href={part.href} className="text-orange-500 hover:text-orange-600 underline">
                          {part.text}
                        </Link>
                      )
                    )}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>


      {/* SEO Content */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Allt om fallskyddsnät – Komplett guide</h2>
            
            <div className="grid md:grid-cols-2 gap-12">
              <div className="space-y-6 text-gray-600">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Vad är fallskyddsnät?</h3>
                  <p>
                    Fallskyddsnät är en avgörande säkerhetsåtgärd inom bygg- och industrisektorn. Som ett 
                    kollektivt fallskydd skyddar näten arbetare från allvarliga skador vid fall från höjd, 
                    utan att kräva särskild utbildning eller kompetens hos användaren. Detta skiljer 
                    fallskyddsnät från personlig fallskyddsutrustning som kräver certifierad utbildning.
                  </p>
                  <p className="mt-3">
                    Arbetsmiljöverket rekommenderar kollektiva skydd som fallskyddsnät framför individuella 
                    lösningar. Ett korrekt monterat fallskyddsnät skyddar alla på arbetsplatsen automatiskt, 
                    vilket minskar risken för mänskliga misstag.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Certifiering enligt EN1263-1</h3>
                  <p>
                    Alla våra fallskyddsnät har certifikat från fabrik enligt EN 1263-1. 
                    Detta innebär att näten är testade för att klara fall av 100 kg från 7 meters höjd. 
                    Certifieringen garanterar att nätet uppfyller de strikta säkerhetskrav som gäller 
                    inom EU och Sverige. Monteringen gör vi enligt EN 1263-2.
                  </p>
                  <p className="mt-3">
                    EN1263-1 specificerar krav på material, hållfasthet och maskstorlek. EN1263-2 reglerar{' '}
                    <Link href="/installation" className="text-orange-500 hover:text-orange-600 underline">installation</Link>, användning och <Link href="/saft" className="text-orange-500 hover:text-orange-600 underline">besiktning</Link>. Tillsammans säkerställer dessa standarder 
                    att fallskyddsnät ger maximalt skydd på arbetsplatsen.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Fallskyddsnät för byggställning</h3>
                  <p>
                    På byggarbetsplatser används fallskyddsnät ofta i kombination med byggställningar. 
                    Nätet monteras horisontellt under arbetsytan eller vertikalt som sidoskydd. Detta 
                    ger ett komplett skydd mot både personfall och <Link href="/nat_fallandeforemal" className="text-orange-500 hover:text-orange-600 underline">fallande föremål</Link>.
                  </p>
                  <p className="mt-3">
                    För byggställningar rekommenderar vi nät med 45mm maska som fångar upp både personer 
                    och mindre verktyg. Vid takarbeten och fasadrenovering är fallskyddsnät ofta det 
                    mest kostnadseffektiva och säkraste alternativet.
                  </p>
                </div>
              </div>

              <div className="space-y-6 text-gray-600">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Olika typer av fallskyddsnät</h3>
                  <p>
                    Vi erbjuder fallskyddsnät i flera utföranden beroende på användningsområde:
                  </p>
                  <ul className="mt-3 space-y-2">
                    <li><strong>45mm maska (5mm garn)</strong> – Fångar personer och mindre föremål. Mest populära valet för bygg.</li>
                    <li><strong>60mm maska (5mm garn)</strong> – Balans mellan skydd och luftgenomsläpp.</li>
                    <li><strong>100mm maska (5mm garn)</strong> – Främst personfallskydd, ekonomiskt alternativ.</li>
                    <li><strong>Flamskyddsbehandlat</strong> – För miljöer med brandrisk som industri och svetsning.</li>
                  </ul>
                  <p className="mt-3">
                    Alla varianter finns i färgerna svart, röd, vit, blå och grön för att matcha 
                    arbetsplatsens behov eller företagets profilfärger.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Pris på fallskyddsnät</h3>
                  <p>
                    Priset på fallskyddsnät varierar beroende på maskstorlek, garndiameter och eventuell 
                    specialbehandling. Våra priser börjar från 66 kr/kvm för 100mm maska upp till 
                    200 kr/kvm för flamskyddsbehandlade nät, plus startkostnad{' '}
                    {formatSek(START_FEE)} per beställning.
                  </p>
                  <p className="mt-3">
                    Vid större beställningar erbjuder vi volymrabatt. Använd priskalkylatorn ovan för 
                    att få ett exakt budgetpris baserat på dina mått. Vi offererar alltid fast pris 
                    inklusive <Link href="/tillbehor" className="text-orange-500 hover:text-orange-600 underline">tillbehör</Link> och kan inkludera installation om så önskas.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Installation och SAFT-tjänsten</h3>
                  <p>
                    Industrinät erbjuder professionell installation av fallskyddsnät i hela Sverige. 
                    Våra montörer har gedigen erfarenhet och följer Arbetsmiljöverkets rekommendationer. 
                    Installation kostar från 600 kr/timme plus eventuell resa.
                  </p>
                  <p className="mt-3">
                    Vi erbjuder även SAFT (Safety Net as a Service) – en komplett tjänst som inkluderar 
                    installation, regelbunden besiktning enligt EN1263-2, certifiering, demontering och 
                    återbruk. SAFT finns tillgängligt i Stockholm, Göteborg, Malmö och flera andra städer.
                  </p>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Köpa fallskyddsnät – så går det till</h3>
                  <p>
                    Att köpa fallskyddsnät från Industrinät är enkelt. Använd priskalkylatorn för 
                    budgetpris, eller kontakta oss för en skräddarsydd offert. Vi hjälper dig välja 
                    rätt produkt, beräkna mängd och planera eventuell installation.
                  </p>
                  <p className="mt-3">
                    Leveranstid för standardprodukter är 3-5 arbetsdagar. Specialtillverkade nät i 
                    unika mått eller färger tar normalt 2-3 veckor. Vid brådskande behov – kontakta 
                    oss så löser vi expressleverans.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DocumentDownloads documents={[
        { title: "Datablad I1510", description: "Teknisk specifikation för fallskyddsnät EN 1263-1", url: "/wp-content/uploads/2024/02/Datablad-I1510-1.pdf", fileSize: "109 KB" },
        { title: "Datablad PPM 5 M45-PP", description: "Specifikation för fallskyddsnät i polypropen", url: "/wp-content/uploads/2024/02/DATABLAD-PPM-5-M45-PP.pdf", fileSize: "94 KB" },
      ]} />
      {/* CTA */}
      <section className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Behöver ni fallskyddsnät?</h2>
          <p className="text-gray-400 mb-8">Kontakta oss för en offert eller fri rådgivning.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/kontakt" className="inline-block bg-white text-gray-900 hover:bg-gray-100 font-semibold px-8 py-4 rounded-lg transition-colors">
              Begär offert
            </Link>
            <a href="tel:+46317884512" className="inline-flex items-center justify-center gap-2 border border-gray-600 text-white hover:bg-gray-800 font-semibold px-8 py-4 rounded-lg transition-colors">
              <Phone className="w-5 h-5" />
              031-788 45 12
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}