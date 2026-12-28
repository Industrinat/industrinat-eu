import Link from 'next/link';
import { MapPin, Ruler, Building2, Quote } from 'lucide-react';
import { generatePageMetadata } from '@/lib/metadata';
import {
  cmsButton,
  cmsList,
  cmsRichText,
  cmsRows,
  cmsText,
  getCmsFields,
  type CmsBlock,
  type CmsSpan,
} from '@/lib/cms';

export const metadata = generatePageMetadata({
  title: 'Referenser - Industrinät Nordiska Nätlösningar',
  description: 'Se våra genomförda projekt inom skyddsnät och installation. Referenser från nöjda kunder i hela Norden.',
  path: '/referenser',
});

// Texterna hämtas från Flowen CMS och förnyas var 60:e sekund. Det som står här i
// filen är reserv. Projekt och omdömen kan läggas till, tas bort och flyttas i
// Flowen. Siffrorna är låsta till tre och paras ihop på id, så ändra inte dem.
export const revalidate = 60;

const stats = [
  { id: 's1', tal: '500+', text: 'Genomförda projekt' },
  { id: 's2', tal: '3000+', text: 'Nöjda kunder' },
  { id: 's3', tal: '10+', text: 'År i branschen' },
];

const projects = [
  {
    id: 'p1',
    rubrik: 'Halmstads Hamn',
    ort: 'Halmstad',
    storlek: '800 kvm',
    typ: 'Fallskyddsnät',
    text: 'Installation av fallskyddsnät för att skydda hamnarbetare vid lastning och lossning.',
  },
  {
    id: 'p2',
    rubrik: 'Borås Energi',
    ort: 'Borås',
    storlek: '3 600 kvm',
    typ: 'Skyddsnät',
    text: 'Omfattande installation av skyddsnät vid energianläggning med höga säkerhetskrav.',
  },
  {
    id: 'p3',
    rubrik: 'Moelven Industrier',
    ort: 'Sverige',
    storlek: '250 kvm',
    typ: 'Fallskyddsnät',
    text: 'Skyddsnät för träindustri med anpassning för produktionsmiljö.',
  },
  {
    id: 'p4',
    rubrik: 'Peab - Forsåker',
    ort: 'Mölndal',
    storlek: '2 800 kvm',
    typ: 'Byggskyddsnät',
    text: 'Stort byggprojekt med fallskydd under hela byggtiden.',
  },
  {
    id: 'p5',
    rubrik: 'Komatsu',
    ort: 'Umeå',
    storlek: '48 st nät',
    typ: 'Specialnät',
    text: 'Specialanpassade skyddsnät för produktionsanläggning.',
  },
  {
    id: 'p6',
    rubrik: 'Vasaskolan',
    ort: 'Göteborg',
    storlek: '400 kvm',
    typ: 'Fågelskyddsnät',
    text: 'Installation av fågelskyddsnät för att skydda skolgård och fasad.',
  },
  {
    id: 'p7',
    rubrik: 'Skanska',
    ort: 'Stockholm',
    storlek: '1 400 kvm',
    typ: 'Fallskyddsnät',
    text: 'Fallskydd vid större byggprojekt i centrala Stockholm.',
  },
];

const testimonials = [
  {
    id: 'o1',
    citat: 'Under gårdagen stöp en hamnarbetare på en tamp och föll ner i nätet. Utan detta nät hade personen ramlat rakt ner bland aktertrustrarna på fartyget.',
    namn: 'Tomas Söderlund',
    titel: null,
    foretag: 'Tungdykargruppen Stockholm',
  },
  {
    id: 'o2',
    citat: 'Flera stenar på upp till 40 kg föll från 3 meters höjd och hamnade i nätet som stod emot helt enligt plan. Ett utmärkt skydd för våra medarbetare.',
    namn: 'Philippe Ekholt',
    titel: 'Bergtekniker',
    foretag: 'Sweco',
  },
  {
    id: 'o3',
    citat: 'Vi är jättenöjda med den lösning som Industrinät har gett till oss. Professionellt bemötande från start till slut.',
    namn: 'Johan Stålfors',
    titel: 'Produktionschef',
    foretag: 'Feldts Fisk och Skaldjur',
  },
];

const heroText: CmsBlock[] = [
  {
    type: 'paragraph',
    spans: [
      { text: 'Vi har genomfört hundratals projekt för kunder i hela Norden. Här är ett urval av våra referensprojekt.' },
    ],
  },
];

const closingText: CmsBlock[] = [
  {
    type: 'paragraph',
    spans: [
      { text: 'Kontakta oss för att diskutera ert projekt. Vi hjälper er från planering till ' },
      { text: 'färdig installation', href: '/installation' },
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

export default async function ReferenserPage() {
  const cms = await getCmsFields('referenser');
  const projectRows = cmsRows(cms, 'projekt.lista', ['rubrik', 'typ', 'text', 'ort', 'storlek'], [], projects);
  const testimonialRows = cmsRows(cms, 'omdomen.lista', ['citat', 'namn', 'foretag'], ['titel'], testimonials);
  const button1 = cmsButton(cms, 'avslut.knapp1', { text: 'Kontakta oss', href: '/kontakt' });
  const button2 = cmsButton(cms, 'avslut.knapp2', { text: 'Fri rådgivning', href: '/friradgivning' });

  return (
    <main>
      {/* Hero */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            {cmsText(cms, 'hero.rubrik', 'Referenser')}
          </h1>
          <RichText blocks={cmsRichText(cms, 'hero.text', heroText)} className="text-xl text-gray-600 max-w-3xl" />
        </div>
      </section>

      {/* Statistik */}
      <section className="py-12 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 gap-8 text-center">
            {cmsList(cms, 'siffror', ['tal', 'text'], stats).map((stat) => (
              <div key={stat.id}>
                <div className="text-4xl md:text-5xl font-bold text-orange-500 mb-2">{stat.tal}</div>
                <div className="text-gray-400">{stat.text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Projekt */}
      {projectRows.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
              {cmsText(cms, 'projekt.rubrik', 'Utvalda projekt')}
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projectRows.map((project) => (
                <div key={project.id} className="bg-gray-50 rounded-lg p-6 hover:shadow-lg transition-shadow wrap-anywhere">
                  <div className="flex items-start justify-between mb-4">
                    <Building2 className="w-10 h-10 shrink-0 text-orange-500" />
                    <span className="text-xs font-medium text-gray-500 bg-gray-200 px-2 py-1 rounded">
                      {project.typ}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{project.rubrik}</h3>
                  <p className="text-gray-600 mb-4">{project.text}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4 shrink-0" />
                      {project.ort}
                    </div>
                    <div className="flex items-center gap-1">
                      <Ruler className="w-4 h-4 shrink-0" />
                      {project.storlek}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonialRows.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
              {cmsText(cms, 'omdomen.rubrik', 'Vad våra kunder säger')}
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {testimonialRows.map((testimonial) => (
                <div key={testimonial.id} className="bg-white rounded-lg p-6 shadow-sm wrap-anywhere">
                  <Quote className="w-8 h-8 text-orange-500 mb-4" />
                  <p className="text-gray-700 mb-6 italic">
                    "{testimonial.citat}"
                  </p>
                  <div className="border-t pt-4">
                    <div className="font-semibold text-gray-900">{testimonial.namn}</div>
                    {testimonial.titel !== null && (
                      <div className="text-sm text-gray-500">{testimonial.titel}</div>
                    )}
                    <div className="text-sm text-gray-500">{testimonial.foretag}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-16 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            {cmsText(cms, 'avslut.rubrik', 'Vill ni bli nästa referens?')}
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
