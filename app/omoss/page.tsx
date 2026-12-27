import Image from 'next/image';
import Link from 'next/link';
import { Shield, Leaf, CheckCircle, Handshake } from 'lucide-react';
import { generatePageMetadata } from '@/lib/metadata';
import {
  cmsButton,
  cmsEmail,
  cmsImage,
  cmsList,
  cmsOptionalText,
  cmsRichText,
  cmsText,
  getCmsFields,
  type CmsBlock,
  type CmsSpan,
} from '@/lib/cms';

export const metadata = generatePageMetadata({
  title: 'Om oss - Industrinät Nordiska Nätlösningar',
  description: 'Industrinät är ett familjeföretag i Västsverige som levererar skyddsnät, fallskyddsnät och installation till hela Norden. Certifierade enligt EN1263-1, REACH och OEKO-TEX.',
  path: '/omoss',
});

// Texterna och porträttet hämtas från Flowen CMS och förnyas var 60:e sekund. Det
// som står här i filen är reserv. Listorna paras ihop med Flowen på id, så ändra
// inte dem.
export const revalidate = 60;

const stats = [
  { id: 's1', tal: '10+', text: 'År i branschen', undertext: 'Sedan 2013' },
  { id: 's2', tal: '500+', text: 'Projekt', undertext: 'Genomförda installationer' },
  { id: 's3', tal: '3000+', text: 'Kunder', undertext: 'I hela Norden' },
  { id: 's4', tal: '10', text: 'Fabriker', undertext: 'Inom EU' },
];

const values = [
  {
    id: 'k1',
    namn: 'Säkerhet först',
    text: 'Våra produkter uppfyller EN1263-1 och 2 för säkerhet i nätanvändning. Vi arbetar endast med certifierade tillverkare.',
    icon: Shield,
  },
  {
    id: 'k2',
    namn: 'Hållbarhet',
    text: 'REACH och OEKO-TEX certifierade produkter. Vi fokuserar på europeiska leverantörer med goda arbetsvillkor.',
    icon: Leaf,
  },
  {
    id: 'k3',
    namn: 'Kvalitet',
    text: 'Flamskyddsklassade nät med professionellt påsydda avslutningskanter. Skräddarsydda lösningar för era behov.',
    icon: CheckCircle,
  },
  {
    id: 'k4',
    namn: 'Win-win',
    text: 'Fair play genomsyrar vår verksamhet - mot kunder, leverantörer och medarbetare.',
    icon: Handshake,
  },
];

const heroText: CmsBlock[] = [
  {
    type: 'paragraph',
    spans: [
      { text: 'Industrinät Nordiska Nätlösningar är ett familjeföretag i Västsverige. Vi levererar skyddsnät, ' },
      { text: 'installation', href: '/installation' },
      { text: ' och rådgivning till företag i hela Norden.' },
    ],
  },
];

const aboutText: CmsBlock[] = [
  {
    type: 'paragraph',
    spans: [
      { text: 'Vi är stolta över att tillhandahålla en bred portfölj av produkter och tjänster till företag över hela Norden. Vårt erbjudande inkluderar skräddarsydda lösningar som installation, regelbundna ' },
      { text: 'besiktningar', href: '/saft' },
      { text: ' och expertkonsultationer.' },
    ],
  },
  {
    type: 'paragraph',
    spans: [
      { text: 'Säkerhet är vår främsta prioritet. Vi samarbetar uteslutande med certifierade, ledande tillverkare inom EU. Våra produkter inkluderar specialanpassade nät med professionellt påsydda avslutningskanter.' },
    ],
  },
  {
    type: 'paragraph',
    spans: [
      { text: 'För att understryka vårt engagemang för kvalitet och säkerhet uppfyller våra produkter stränga branschstandarder: ' },
      { text: 'EN1263-1 och 2', bold: true },
      { text: ' för säkerhet,' },
      { text: ' REACH', bold: true },
      { text: ' och ' },
      { text: 'OEKO-TEX', bold: true },
      { text: ' för miljö- och människosäkerhet, samt flamskyddsklassning för extra skydd.' },
    ],
  },
];

const closingText: CmsBlock[] = [
  {
    type: 'paragraph',
    spans: [
      { text: 'Kontakta oss för fri rådgivning. Vi hjälper er med allt från installation till besiktning och ' },
      { text: 'utbildning', href: '/utbildning' },
      { text: '.' },
    ],
  },
];

function Spans({ spans }: { spans: CmsSpan[] }) {
  return spans.map((span, i) => {
    const text = span.bold ? <strong key={i}>{span.text}</strong> : span.text;
    if (!span.href) return text;
    return (
      <Link key={i} href={span.href} className="text-orange-500 hover:text-orange-600 underline">{text}</Link>
    );
  });
}

function RichText({ blocks, className }: { blocks: CmsBlock[]; className?: string }) {
  return blocks.map((block, i) =>
    block.type === 'paragraph' ? (
      <p key={i} className={className}>
        <Spans spans={block.spans} />
      </p>
    ) : (
      <ul key={i} className={`list-disc list-inside ${className ?? ''}`}>
        {block.items.map((item, j) => (
          <li key={j}>
            <Spans spans={item} />
          </li>
        ))}
      </ul>
    )
  );
}

export default async function OmOssPage() {
  const cms = await getCmsFields('omoss');
  const referencesLink = cmsButton(cms, 'om.lank', { text: 'Se våra referenser', href: '/referenser' });
  const portrait = cmsImage(cms, 'person.bild');
  const personTitle = cmsOptionalText(cms, 'person.titel', 'Grundare & VD');
  const personText = cmsOptionalText(cms, 'person.text', 'Välkomna med era frågor om skyddsnät, installation eller andra tjänster.');
  const email = cmsEmail(cms, 'person.epost', 'daniel.olsson@industrinat.se');
  const button1 = cmsButton(cms, 'avslut.knapp1', { text: 'Kontakta oss', href: '/kontakt' });
  const button2 = cmsButton(cms, 'avslut.knapp2', { text: 'Fri rådgivning', href: '/friradgivning' });

  return (
    <main>
      {/* Hero */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            {cmsText(cms, 'hero.rubrik', 'Ett företag som räddar liv')}
          </h1>
          <RichText blocks={cmsRichText(cms, 'hero.text', heroText)} className="text-xl text-gray-600 max-w-3xl" />
        </div>
      </section>

      {/* Statistik */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {cmsList(cms, 'siffror', ['tal', 'text', 'undertext'], stats).map((stat) => (
              <div key={stat.id} className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-orange-500 mb-2">
                  {stat.tal}
                </div>
                <div className="text-lg font-semibold">{stat.text}</div>
                <div className="text-sm text-gray-400">{stat.undertext}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Om företaget */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                {cmsText(cms, 'om.rubrik', 'Skyddsnät som håller')}
              </h2>
              <div className="space-y-4 text-gray-600">
                <RichText blocks={cmsRichText(cms, 'om.text', aboutText)} />
              </div>
              <div className="mt-8">
                <Link
                  href={referencesLink.href}
                  className="inline-flex items-center text-orange-500 hover:text-orange-600 font-medium"
                >
                  {`${referencesLink.text} →`}
                </Link>
              </div>
            </div>
            <div className="bg-gray-50 p-8 rounded-lg">
              <div className="text-center">
                {portrait ? (
                  <picture>
                    {portrait.mobile && (
                      <source
                        media="(max-width: 639.98px)"
                        srcSet={portrait.mobile.srcSet}
                        sizes="128px"
                        width={portrait.mobile.width}
                        height={portrait.mobile.height}
                      />
                    )}
                    <img
                      src={portrait.desktop.src}
                      srcSet={portrait.desktop.srcSet}
                      sizes="128px"
                      alt={portrait.alt}
                      width={portrait.desktop.width}
                      height={portrait.desktop.height}
                      loading="lazy"
                      decoding="async"
                      className="w-32 h-32 rounded-full mx-auto mb-4 object-cover"
                    />
                  </picture>
                ) : (
                  <Image
                    src="/images/daniel-olsson.jpg"
                    alt="Daniel Olsson"
                    width={150}
                    height={150}
                    className="w-32 h-32 rounded-full mx-auto mb-4 object-cover"
                  />
                )}
                <h3 className="text-xl font-bold text-gray-900">
                  {cmsText(cms, 'person.namn', 'Daniel Olsson')}
                </h3>
                {personTitle !== null && <p className="text-gray-500 mb-4">{personTitle}</p>}
                {personText !== null && <p className="text-gray-600 mb-6">{personText}</p>}
                <div className="space-y-2 text-sm">
                  <a href={`mailto:${email}`} className="block text-orange-500 hover:text-orange-600">
                    {email}
                  </a>
                  <a href="tel:+46317884512" className="block text-orange-500 hover:text-orange-600">
                    031-788 45 12
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Värderingar */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            {cmsText(cms, 'varden.rubrik', 'Våra värderingar')}
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cmsList(cms, 'varden.kort', ['namn', 'text'], values).map((value) => (
              <div key={value.id} className="bg-white p-6 rounded-lg hover:shadow-lg transition-shadow">
                <value.icon className="w-10 h-10 text-orange-500 mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">{value.namn}</h3>
                <p className="text-gray-600">{value.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            {cmsText(cms, 'avslut.rubrik', 'Behöver ni hjälp med skyddsnät?')}
          </h2>
          <RichText blocks={cmsRichText(cms, 'avslut.text', closingText)} className="text-gray-400 mb-8 max-w-2xl mx-auto" />
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href={button1.href}
              className="inline-block bg-white text-gray-900 hover:bg-gray-100 font-semibold px-8 py-4 rounded-lg transition-colors"
            >
              {button1.text}
            </Link>
            <Link
              href={button2.href}
              className="inline-block border border-gray-600 text-white hover:bg-gray-800 font-semibold px-8 py-4 rounded-lg transition-colors"
            >
              {button2.text}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
