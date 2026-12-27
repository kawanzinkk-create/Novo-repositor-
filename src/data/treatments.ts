import { JULIA_PORTRAIT_IMAGE, SITE_CONFIG } from '../config/siteConfig';
import { Treatment } from '../types';

export const DEFAULT_TREATMENTS: Treatment[] = [
  {
    id: SITE_CONFIG.primaryOffer.id,
    name: SITE_CONFIG.primaryOffer.name,
    category: 'Limpeza',
    durationMinutes: SITE_CONFIG.primaryOffer.durationMinutes,
    price: SITE_CONFIG.primaryOffer.price,
    shortDescription:
      'Uma hora de limpeza completa, feita no seu tempo e do jeito que a sua pele precisa.',
    idealFor:
      'Quem tem cravos, rosto brilhando ou pele sem viço e quer a pele limpa e macia sem sair de casa.',
    steps: [
      'Limpeza do rosto::Tiro a maquiagem, o protetor e a oleosidade, e vejo o que sua pele precisa hoje.',
      'Amolecer os cravos::Passo um produto que deixa os cravos mais fáceis de sair, sem machucar.',
      'Tirar os cravos::É a parte que pode incomodar um pouco. Vou devagar e paro sempre que você pedir.',
      'Aparelho de alta frequência::Um aparelho que passa no rosto para acalmar a pele depois da extração.',
      'Máscara hidratante::Uma máscara para a pele ficar macia. É a hora de fechar os olhos e relaxar.',
      'Protetor e dicas::Passo protetor solar e te ensino o que fazer em casa para o resultado durar mais.',
    ],
    image: JULIA_PORTRAIT_IMAGE,
    active: true,
  },
];
