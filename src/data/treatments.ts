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
      'Cerca de 60 minutos de cuidado calmo, respeitando o jeito e o tempo da sua pele em cada detalhe.',
    idealFor:
      'Quem sente cravos, excesso de brilho ou o rosto opaco e quer voltar a sentir a pele leve e macia sem sair de casa.',
    steps: [
      'Higienização e acolhimento::Retiro maquiagem, protetor e oleosidade com calma, entendendo o que a sua pele está precisando hoje.',
      'Preparo suave dos poros::Uso emoliência para amolecer cravos e impurezas, preparando o rosto para uma limpeza delicada.',
      'Extração cuidadosa::Faço a remoção com paciência, mãos leves e pausas sempre que você quiser respirar.',
      'Alta frequência calmante::Acalma, refresca e protege a pele logo após a limpeza, deixando tudo mais sereno.',
      'Máscara hidratante::O momento de fechar os olhos e sentir o frescor devolvendo maciez, calma e conforto ao rosto.',
      'Finalização e orientação::Protetor solar leve e dicas simples, fáceis de encaixar na sua rotina, para o cuidado durar mais.',
    ],
    image: JULIA_PORTRAIT_IMAGE,
    active: true,
  },
];
