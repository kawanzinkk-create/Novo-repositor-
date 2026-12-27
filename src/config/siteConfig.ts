/**
 * ARQUIVO CENTRAL DE CONFIGURAÇÕES — JULIA BEAUTY
 *
 * Única fonte de verdade para marca, mídias reais, contato,
 * paleta, oferta principal, horários iniciais e SEO.
 * O endereço do site e os dados para o Google ficam em publicSite.ts.
 */
import { PUBLIC_SITE } from './publicSite';

export const REAL_MEDIA = {
  portrait: '/assets/aistudio/IMG-20261127-WA0025_084cd1b1.webp',
  certificate: '/assets/aistudio/IMG-20261217-WA0065_271a329e.webp',
  finishedSkin: '/assets/aistudio/IMG-20261220-WA0013_706d75ee.webp',
  extractionStage: '/assets/aistudio/IMG-20261220-WA0017_d73cfa2f.webp',
  beforeCleanse: '/assets/aistudio/IMG-20261220-WA0012_eb20b318.webp',
  pairBefore: '/assets/aistudio/IMG-20261207-WA0162_2c60e3fd.webp',
  pairAfter: '/assets/aistudio/IMG-20261217-WA0109_af2a4e34.webp',
} as const;

export const SOCIAL_PREVIEW_IMAGE_PATH = PUBLIC_SITE.socialImagePath;

const LEGACY_MEDIA_MAP: Record<string, string> = {
  '/assets/aistudio/IMG-20261127-WA0025_084cd1b1.jpg': REAL_MEDIA.portrait,
  '/assets/aistudio/IMG-20261217-WA0065_271a329e.jpg': REAL_MEDIA.certificate,
  '/assets/aistudio/IMG-20261220-WA0013_706d75ee.jpg': REAL_MEDIA.finishedSkin,
  '/assets/aistudio/IMG-20261220-WA0017_d73cfa2f.jpg': REAL_MEDIA.extractionStage,
  '/assets/aistudio/IMG-20261220-WA0012_eb20b318.jpg': REAL_MEDIA.beforeCleanse,
  '/assets/aistudio/IMG-20261207-WA0162_2c60e3fd.jpg': REAL_MEDIA.pairBefore,
  '/assets/aistudio/IMG-20261217-WA0109_af2a4e34.jpg': REAL_MEDIA.pairAfter,
};

export function normalizeLegacyMediaUrl(url: string): string {
  return LEGACY_MEDIA_MAP[url] ?? url;
}

export const JULIA_PORTRAIT_IMAGE = REAL_MEDIA.portrait;

export const BRAND_PALETTE = {
  deepBlack: '#111111',
  surfaceBlack: '#1B1B1B',
  stone: '#F4F2EE',
  disabledSurface: '#FAFAFA',
  pureWhite: '#FFFFFF',
  accessibleGold: '#7A5B24', // AA 6.27:1 on #FFFFFF · 5.61:1 on #F4F2EE
  darkGold: '#D4B47A', // AAA 9.54:1 on #111111 (dark surfaces only)
  paleGold: '#E7D8B8', // AAA 13.41:1 on #111111 (selected dark labels)
  neutralMuted: '#5C5C5C', // AA 6.69:1 on #FFFFFF · 5.98:1 on #F4F2EE
  disabledText: '#6E6A63', // AA 5.15:1 on #FAFAFA · 5.38:1 on #FFFFFF
  hairlineLight: '#E5E5E5',
  hairlineStone: '#D8D3CA',
  errorText: '#8C2D2D', // AAA 7.58:1 on #FDF2F2
  errorSurface: '#FDF2F2',
  errorBorder: '#E5B8B8',
} as const;

export const SITE_CONFIG = {
  brand: {
    name: 'JULIA BEAUTY',
    displayName: 'Julia Beauty',
    tagline: 'Cuidado facial acolhedor na sua casa em São Paulo, feito com calma por Julia Sbampato.',
    logoSymbol: 'butterfly' as const,
  },
  professional: {
    name: 'Julia Sbampato',
    role: 'Esteticista Facial',
    modality: 'Atendimento a domicílio',
    portraitUrl: REAL_MEDIA.portrait,
  },
  contact: {
    whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || PUBLIC_SITE.whatsappNumber,
    whatsappDisplay: '(11) 96637-8008',
    instagramHandle: (import.meta.env.VITE_INSTAGRAM_HANDLE as string | undefined) || PUBLIC_SITE.instagramHandle,
    serviceArea: 'São Paulo · Atendo no conforto da sua casa',
    homeCareNote: 'Levo tudo o que precisa com material higienizado para você só relaxar.',
  },
  primaryOffer: {
    id: 'limpeza-completa',
    name: 'Limpeza de Pele Completa',
    price: 70,
    durationMinutes: 60,
    currency: 'BRL',
    paymentMethodsLabel: 'Pix ou dinheiro',
  },
  schedule: {
    openingDays: [1, 2, 3, 4, 5, 6] as number[],
    initialTimeSlots: [
      '09:00',
      '10:00',
      '11:00',
      '13:00',
      '14:00',
      '15:00',
      '16:00',
      '17:00',
      '18:00',
      '19:00',
    ],
    bookingHorizonDays: 28,
    minLeadMinutesToday: 30,
  },
  seo: {
    title: 'JULIA BEAUTY · Limpeza de Pele a Domicílio em São Paulo',
    description:
      'Limpeza de pele completa no conforto da sua casa em São Paulo com Julia Sbampato. Seis etapas delicadas, sem sinal — pague no dia em Pix ou dinheiro.',
  },
} as const;
