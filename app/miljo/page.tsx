import Link from 'next/link';
import { Leaf, Shield, Award, Recycle, CheckCircle, AlertTriangle } from 'lucide-react';
import { generatePageMetadata } from '@/lib/metadata';
import { cmsButton, cmsList, cmsOptionalText, cmsText, getCmsFields } from '@/lib/cms';

export const metadata = generatePageMetadata({
  title: 'Miljö & Hållbarhet - Industrinät Nordiska Nätlösningar',
  description: 'Vårt miljöarbete och HSE-policy. REACH och OEKO-TEX certifierade produkter från europeiska tillverkare.',
  path: '/miljo',
});

// Texterna hämtas från Flowen CMS och förnyas var 60:e sekund. Texterna här i
// filen är reserv. Listorna paras ihop med Flowen på id, så ändra inte dem.
export const revalidate = 60;

const figures = [
  { id: 's1', tal: '36 600+', text: 'Rapporterade olyckor per år' },
  { id: 's2', tal: '1M kr', text: 'Max sanktionsavgift' },
  { id: 's3', tal: '100%', text: 'EU-tillverkning' },
  { id: 's4', tal: '10', text: 'Fabriker inom EU' },
];

const hsePolicy = [
  { id: 'p1', text: 'Arbetsmiljöarbete är en naturlig del av verksamheten' },
  { id: 'p2', text: 'Ledningen har det yttersta ansvaret för arbetsmiljöarbetet' },
  { id: 'p3', text: 'Kontinuerlig utvärdering av risker och förbättringsmöjligheter' },
  { id: 'p4', text: 'Riskerna reduceras genom förebyggande åtgärder' },
  { id: 'p5', text: 'Alla medarbetare är delaktiga i att skapa en god och säker arbetsmiljö' },
  { id: 'p6', text: 'Arbetsmiljöarbetet uppfyller gällande lagkrav' },
  { id: 'p7', text: 'Samverkan med kunder och leverantörer för bättre arbetsmiljö' },
];

const materials = [
  { id: 'm1', text: 'Produkter tillverkade inom EU' },
  { id: 'm2', text: 'Leverantörer med goda arbetsvillkor' },
  { id: 'm3', text: 'REACH-certifierade material' },
  { id: 'm4', text: 'Möjlighet till återbruk via SAFT' },
  { id: 'm5', text: 'Minimerad miljöpåverkan vid transport' },
];

const certifications = [
  {
    id: 'k1',
    namn: 'EN1263-1/2',
    text: 'Europastandard för säkerhet i fallskyddsnät',
    icon: Shield,
  },
  {
    id: 'k2',
    namn: 'REACH',
    text: 'EU-förordning för säkra kemikalier',
    icon: Leaf,
  },
  {
    id: 'k3',
    namn: 'OEKO-TEX 100',
    text: 'Garanterar produkter fria från skadliga ämnen',
    icon: Award,
  },
  {
    id: 'k4',
    namn: 'Flamskydd M1/B1',
    text: 'Brandmotstånd i textila material',
    icon: Shield,
  },
];

export default async function MiljoPage() {
  const cms = await getCmsFields('miljo');
  const heroText = cmsOptionalText(cms, 'hero.text', 'Vi arbetar aktivt med miljöfrågor och har en tydlig HSE-policy. Alla våra produkter är certifierade och tillverkade inom EU.');
  const whyText1 = cmsOptionalText(cms, 'varfor.text1', 'Enligt Arbetsmiljöverket rapporterades över 36 600 arbetsplatsolyckor under 2019-2020. Många av dessa hade kunnat förhindras med rätt skyddsutrustning.');
  const whyText2 = cmsOptionalText(cms, 'varfor.text2', 'Sanktionsavgifter för bristande arbetsmiljö kan uppgå till 1 miljon kronor.');
  const policyText = cmsOptionalText(cms, 'policy.text', 'Hälsa, säkerhet och miljö (HSE) är grundläggande i allt vi gör. Vår policy säkerställer att vi arbetar systematiskt med dessa frågor.');
  const closingText = cmsOptionalText(cms, 'avslut.text', 'Kontakta oss för mer information om vårt miljöarbete och hur vi kan hjälpa er skapa en säkrare och mer hållbar arbetsplats.');
  const button = cmsButton(cms, 'avslut.knapp', { text: 'Kontakta oss', href: '/kontakt' });

  return (
    <main>
      {/* Hero */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-block bg-orange-500 text-white text-sm font-semibold px-4 py-2 rounded-full mb-6">
            {cmsText(cms, 'hero.etikett', 'Hållbarhet i fokus')}
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            {cmsText(cms, 'hero.rubrik', 'Miljö & HSE')}
          </h1>
          {heroText !== null && (
            <p className="text-xl text-gray-600 max-w-3xl">{heroText}</p>
          )}
        </div>
      </section>

      {/* Statistik */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <AlertTriangle className="w-16 h-16 text-orange-500 mb-6" />
              <h2 className="text-3xl font-bold mb-4">
                {cmsText(cms, 'varfor.rubrik', 'Varför säkerhet är viktigt')}
              </h2>
              {whyText1 !== null && (
                <p className="text-gray-300 mb-4">{whyText1}</p>
              )}
              {whyText2 !== null && (
                <p className="text-gray-400">{whyText2}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-6">
              {cmsList(cms, 'siffror', ['tal', 'text'], figures).map((item) => (
                <div key={item.id} className="text-center">
                  <div className="text-4xl font-bold text-orange-500 mb-2">{item.tal}</div>
                  <div className="text-gray-400">{item.text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HSE Policy */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                {cmsText(cms, 'policy.rubrik', 'Vår HSE-policy')}
              </h2>
              {policyText !== null && (
                <p className="text-lg text-gray-600 mb-8">{policyText}</p>
              )}
              <ul className="space-y-4">
                {cmsList(cms, 'policy.punkter', ['text'], hsePolicy).map((item) => (
                  <li key={item.id} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-orange-500 mt-1 flex-shrink-0" />
                    <span className="text-gray-700">{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-gray-50 rounded-lg p-8">
              <Recycle className="w-12 h-12 text-orange-500 mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                {cmsText(cms, 'material.rubrik', 'Hållbart materialval')}
              </h3>
              <ul className="space-y-3 text-gray-600">
                {cmsList(cms, 'material.punkter', ['text'], materials).map((item) => (
                  <li key={item.id}>{`• ${item.text}`}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Certifieringar */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            {cmsText(cms, 'cert.rubrik', 'Våra certifieringar')}
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cmsList(cms, 'cert.kort', ['namn', 'text'], certifications).map((cert) => (
              <div key={cert.id} className="bg-white p-6 rounded-lg hover:shadow-lg transition-shadow">
                <cert.icon className="w-10 h-10 text-orange-500 mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">{cert.namn}</h3>
                <p className="text-gray-600">{cert.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            {cmsText(cms, 'avslut.rubrik', 'Vill du veta mer?')}
          </h2>
          {closingText !== null && (
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">{closingText}</p>
          )}
          <Link
            href={button.href}
            className="inline-block bg-orange-500 text-white font-semibold px-8 py-4 rounded-lg hover:bg-orange-600 transition-colors"
          >
            {button.text}
          </Link>
        </div>
      </section>
    </main>
  );
}
