import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  trailingSlash: false,
  
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'industrinat.se',
        pathname: '/images/**',
      },
    ],
  },
  
  async redirects() {
    return [
      // ============================================
      // www -> utan www (2026-12-03). Villkoret på värdnamnet gör att
      // adressen utan www aldrig matchar, så ingen slinga kan uppstå.
      // Sökväg och frågesträng följer med.
      // ============================================
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.industrinat.se' }],
        destination: 'https://industrinat.se/:path*',
        permanent: true,
      },

      // /nat var en äldre dubblett av /skyddsnat (2026-12-03)
      {
        source: '/nat',
        destination: '/skyddsnat',
        permanent: true,
      },

      // ============================================
      // Befintliga redirects - gamla WordPress-URLs
      // ============================================
      {
        source: '/skyddsnat-som-haller',
        destination: '/fallskyddsnat',
        permanent: true,
      },
      {
        source: '/sakerhetsnat',
        destination: '/skyddsnat',
        permanent: true,
      },
      {
        source: '/stegar-med-plattform',
        destination: '/plattformsstege',
        permanent: true,
      },
      {
        source: '/hantverkarstallning',
        destination: '/mobila-arbetsplattformar',
        permanent: true,
      },
      {
        source: '/certifikat_utbildningar',
        destination: '/utbildning',
        permanent: true,
      },
      {
        source: '/byggstallning-aluminium',
        destination: '/arbetsplattform',
        permanent: true,
      },
      {
        source: '/fallskyddsnat-som-raddar-liv',
        destination: '/fallskyddsnat',
        permanent: true,
      },
      
      // Trailing slash-varianter för befintliga
      {
        source: '/skyddsnat-som-haller/',
        destination: '/fallskyddsnat',
        permanent: true,
      },
      {
        source: '/sakerhetsnat/',
        destination: '/skyddsnat',
        permanent: true,
      },
      {
        source: '/stegar-med-plattform/',
        destination: '/plattformsstege',
        permanent: true,
      },
      {
        source: '/hantverkarstallning/',
        destination: '/mobila-arbetsplattformar',
        permanent: true,
      },
      {
        source: '/certifikat_utbildningar/',
        destination: '/utbildning',
        permanent: true,
      },
      {
        source: '/byggstallning-aluminium/',
        destination: '/arbetsplattform',
        permanent: true,
      },
      {
        source: '/fallskyddsnat-som-raddar-liv/',
        destination: '/fallskyddsnat',
        permanent: true,
      },
      
      // ============================================
      // NYA - Gamla produktsidor (WooCommerce-era)
      // ============================================
      {
        source: '/product/skyddsnat',
        destination: '/skyddsnat',
        permanent: true,
      },
      {
        source: '/product/sportnat',
        destination: '/sportnat',
        permanent: true,
      },
      {
        source: '/product/sportnat/',
        destination: '/sportnat',
        permanent: true,
      },
      {
        source: '/products/tillbehor',
        destination: '/tillbehor',
        permanent: true,
      },
      {
        source: '/produkter',
        destination: '/skyddsnat',
        permanent: true,
      },
      {
        source: '/produkter/',
        destination: '/skyddsnat',
        permanent: true,
      },
      {
        source: '/produktoversikt',
        destination: '/skyddsnat',
        permanent: true,
      },
      
      // ============================================
      // NYA - Gamla WordPress-kategorisidor
      // ============================================
      {
        source: '/certifiering-och-utbildning',
        destination: '/utbildning',
        permanent: true,
      },
      {
        source: '/certifiering-och-utbildning/',
        destination: '/utbildning',
        permanent: true,
      },
      
      // ============================================
      // NYA - Gamla blogginlägg (ej längre relevanta)
      // Redirectas till startsidan eftersom innehållet
      // finns på LinkedIn och /aktuellt inte har
      // återpublicering av dessa specifika inlägg.
      // ============================================
      {
        source: '/sma-jobb-som-kan-gora-stor-skillnad',
        destination: '/',
        permanent: true,
      },
      {
        source: '/sma-jobb-som-kan-gora-stor-skillnad/',
        destination: '/',
        permanent: true,
      },
      {
        source: '/nya-skyddslosningar',
        destination: '/',
        permanent: true,
      },
      {
        source: '/nya-skyddslosningar/',
        destination: '/',
        permanent: true,
      },
      {
        source: '/industrinat-blir-distributor-for-esla-european-special-ladders',
        destination: '/',
        permanent: true,
      },
      {
        source: '/industrinat-blir-distributor-for-esla-european-special-ladders/',
        destination: '/',
        permanent: true,
      },
      {
        source: '/godjulogottnyttar',
        destination: '/',
        permanent: true,
      },
      {
        source: '/godjulogottnyttar/',
        destination: '/',
        permanent: true,
      },
      
      // ============================================
      // NYA - WordPress datumarkiv
      // ============================================
      {
        source: '/2023/01/16',
        destination: '/',
        permanent: true,
      },
      {
        source: '/2023/01/16/',
        destination: '/',
        permanent: true,
      },
      
      // ============================================
      // NYA - Avvecklad sponsring
      // ============================================
      {
        source: '/team-spirit',
        destination: '/',
        permanent: true,
      },
      {
        source: '/team-spirit/',
        destination: '/',
        permanent: true,
      },
      {
        source: '/wp-content/uploads/2024/10/Team-Spirit-spons-24-25.pdf',
        destination: '/',
        permanent: true,
      },

      // ============================================
      // Tomma priskalkylatorsidor -> produktsidans kalkylator (2026-10-21)
      // ============================================
      {
        source: '/priskalkylator-fagelskyddsnat',
        destination: '/fagelskyddsnat#priskalkylator',
        statusCode: 301,
      },
      {
        source: '/priskalkylator-fallandeforemal',
        destination: '/nat_fallandeforemal#priskalkylator',
        statusCode: 301,
      },
      {
        source: '/priskalkylator-fallskyddsnat-person',
        destination: '/fallskyddsnat#priskalkylator',
        statusCode: 301,
      },
      {
        source: '/priskalkylator-lattar-nat-sportnat',
        destination: '/sportnat#priskalkylator',
        statusCode: 301,
      },
    ];
  },
};
export default nextConfig;
