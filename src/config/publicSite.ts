/**
 * ENDEREÇO DO SITE E DADOS PARA O GOOGLE — JULIA BEAUTY
 *
 * Este é o ÚNICO lugar com o endereço do site. Ele é usado no link oficial da
 * página, na prévia do WhatsApp/Instagram, nos dados para o Google, no
 * robots.txt e no sitemap.xml (gerados na hora de publicar).
 *
 * Quando o domínio próprio estiver no ar, troque só a linha "url" abaixo
 * (ex.: 'https://www.juliabeauty.com.br'). Na publicação automática pelo
 * GitHub, a variável SITE_URL do repositório, se existir, tem prioridade.
 *
 * Este arquivo não usa nada do navegador porque também é lido na hora de
 * montar o site (vite.config.ts).
 */
export const PUBLIC_SITE = {
  /** Endereço atual (temporário, do Google AI Studio). Sem barra no final. */
  url: 'https://ais-pre-rogfyy4eqdzayld34yexx6-556428617062.us-east5.run.app',

  businessName: 'JULIA BEAUTY',
  professionalName: 'Julia Sbampato',
  professionalRole: 'Esteticista Facial',
  description:
    'Limpeza de pele completa na sua casa em São Paulo com Julia Sbampato. 6 etapas sem sinal — pague só no dia em Pix ou dinheiro.',
  whatsappNumber: '5511966378008',
  phoneDisplay: '+55-11-96637-8008',
  instagramHandle: '@Juuliabeauty_',
  socialImagePath: '/assets/aistudio/IMG-20261220-WA0013_706d75ee.jpg',
  mainServiceName: 'Limpeza de Pele Completa',
  mainServicePrice: 70,
  city: 'São Paulo',
  stateCode: 'SP',

  /**
   * Bairros e regiões onde a Julia atende. Aparecem para o Google como "área
   * atendida", o que ajuda nas buscas do tipo "limpeza de pele a domicílio
   * Penha". Deixe só a cidade até a Julia confirmar a lista.
   * Exemplo: ['Penha', 'Vila Matilde', 'Tatuapé']
   */
  serviceNeighborhoods: [] as string[],

  /**
   * Código de verificação do Google Search Console (método "Tag HTML").
   * Cole só o valor de content="...". Vazio = não aparece no site.
   */
  googleSiteVerification: '',
} as const;

export function normalizeSiteUrl(raw: string | undefined | null): string {
  const value = (raw || '').trim().replace(/\/+$/, '');
  return /^https:\/\/[a-z0-9.-]+(:[0-9]+)?$/i.test(value) ? value : PUBLIC_SITE.url;
}

/** Dados estruturados (JSON-LD) que o Google lê para entender o negócio. */
export function buildStructuredData(siteUrl: string): Record<string, unknown> {
  const instagram = PUBLIC_SITE.instagramHandle.replace(/^@/, '');
  const city = { '@type': 'City', name: PUBLIC_SITE.city };
  const areaServed =
    PUBLIC_SITE.serviceNeighborhoods.length > 0
      ? [
          city,
          ...PUBLIC_SITE.serviceNeighborhoods.map((name) => ({
            '@type': 'Place',
            name: `${name}, ${PUBLIC_SITE.city} - ${PUBLIC_SITE.stateCode}`,
          })),
        ]
      : city;

  return {
    '@context': 'https://schema.org',
    '@type': 'HealthAndBeautyBusiness',
    '@id': `${siteUrl}/#negocio`,
    name: PUBLIC_SITE.businessName,
    description: PUBLIC_SITE.description,
    url: `${siteUrl}/`,
    telephone: PUBLIC_SITE.phoneDisplay,
    image: `${siteUrl}${PUBLIC_SITE.socialImagePath}`,
    areaServed,
    address: {
      '@type': 'PostalAddress',
      addressLocality: PUBLIC_SITE.city,
      addressRegion: PUBLIC_SITE.stateCode,
      addressCountry: 'BR',
    },
    founder: {
      '@type': 'Person',
      name: PUBLIC_SITE.professionalName,
      jobTitle: PUBLIC_SITE.professionalRole,
    },
    sameAs: [`https://www.instagram.com/${instagram}`],
    priceRange: `R$ ${PUBLIC_SITE.mainServicePrice}`,
    paymentAccepted: 'Pix, Dinheiro',
    currenciesAccepted: 'BRL',
    makesOffer: {
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: PUBLIC_SITE.mainServiceName,
        serviceType: 'Limpeza de pele a domicílio',
        areaServed,
      },
      price: String(PUBLIC_SITE.mainServicePrice),
      priceCurrency: 'BRL',
    },
  };
}

export function buildRobotsTxt(siteUrl: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}

export function buildSitemapXml(siteUrl: string, lastmod: string): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <url>',
    `    <loc>${siteUrl}/</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    '    <changefreq>weekly</changefreq>',
    '    <priority>1.0</priority>',
    '  </url>',
    '</urlset>',
    '',
  ].join('\n');
}
