import { REAL_MEDIA, SITE_CONFIG } from '../config/siteConfig';
import { SkinSignItem } from '../types';
import { formatCurrencyBRL } from '../utils/formatters';

/**
 * TEXTOS DO SITE
 *
 * Regras de escrita (para manter o tom da Julia em qualquer texto novo):
 * - a Julia fala em primeira pessoa, como fala no WhatsApp;
 * - frases inteiras e curtas, sem travessão e sem frase de efeito picada;
 * - só a primeira letra maiúscula ("Limpeza de pele completa");
 * - o botão de agendar é sempre "Marcar horário";
 * - palavra técnica só com explicação do lado.
 */

const PRIMARY_PRICE_LABEL = formatCurrencyBRL(SITE_CONFIG.primaryOffer.price);

export const PRIMARY_CTA_LABEL = 'Marcar horário';

export const HERO_CONTENT = {
  eyebrow: 'Julia Sbampato, esteticista',
  title: 'Limpeza de pele completa',
  titleAccent: 'na sua casa',
  payLine: 'Você só paga no dia, no Pix ou em dinheiro',
  description:
    'Eu levo todo o material até você. Em uma hora, seu rosto fica limpo, sem cravos e macio.',
  homeNeeds: 'Você só precisa de um lugar para deitar e uma tomada. O resto eu levo.',
  primaryCta: PRIMARY_CTA_LABEL,
  secondaryCta: 'Tirar dúvida no WhatsApp',
  photoCaption: 'Atendimento real da Julia',
} as const;

export const BENEFITS_STRIP = [
  `${PRIMARY_PRICE_LABEL} a limpeza completa`,
  '1 hora de atendimento',
  'Você só paga no dia',
  'Pix ou dinheiro',
  'Eu levo todo o material',
] as const;

export const ATENDIMENTOS_CONTENT = {
  kicker: 'Atendimentos reais',
  title: 'Veja como é',
  titleAccent: 'o atendimento',
  items: [
    { label: 'Máscara, extração e massagem', alt: 'Vídeo da Julia fazendo máscara, extração de cravos e massagem numa cliente' },
    { label: 'Alta frequência', alt: 'Vídeo de perto do aparelho de alta frequência passando no rosto de uma cliente' },
    { label: 'Atendimento masculino', alt: 'Vídeo da Julia fazendo massagem e limpeza no rosto de um cliente homem' },
  ],
  note: 'Vídeos de clientes reais, que autorizaram mostrar o rosto.',
} as const;

export const REAL_RESULTS_CONTENT = {
  chapter: 'Antes e depois',
  title: 'Olha a diferença',
  titleAccent: 'de uma sessão só',
  dragHint: 'Arraste a linha para ver o antes e o depois',
  honestNote: 'Fotos de duas clientes reais, com autorização. Cada pele responde de um jeito.',
  pairs: [
    {
      tab: 'Cliente 1',
      heading: 'Menos brilho, poros mais limpos',
      caption: 'A pele chegou oleosa e com os poros carregados. A foto do depois foi tirada assim que terminei.',
    },
    {
      tab: 'Cliente 2',
      heading: 'Mesma cliente, mesma luz, sem filtro',
      caption: 'Cravos no nariz antes. Nariz limpo e pele mais lisa logo depois da limpeza.',
    },
  ],
  points: [
    {
      title: 'Nariz e queixo limpos',
      text: 'Aqueles pontinhos pretos que incomodam no espelho saem.',
    },
    {
      title: 'Pele lisinha',
      text: 'O rosto fica menos áspero e a maquiagem assenta melhor.',
    },
    {
      title: 'Menos oleosidade',
      text: 'A pele fica menos oleosa nos dias seguintes, sem ressecar.',
    },
  ],
  otherHeading: 'Outros atendimentos',
  ctaLabel: PRIMARY_CTA_LABEL,
} as const;

export const PROTOCOL_SECTION_CONTENT = {
  chapter: 'Como é a limpeza',
  title: 'Seis passos',
  titleAccent: 'em uma hora',
  intro: 'Tudo numa visita só, aí na sua casa. Toque em um passo para ver como é.',
  ctaLabel: PRIMARY_CTA_LABEL,
  mirrorHeading: 'Para quem tem',
  responsibilityNote:
    'Tem pele sensível ou usa algum ácido? Me conta antes, que eu adapto a limpeza.',
} as const;

export const SKIN_SIGNS_CONTENT = {
  chapter: 'Opcional',
  kicker: 'Opcional',
  title: 'O que mais te incomoda hoje?',
  intro: 'Marque se quiser me contar antes da visita.',
  items: [
    {
      id: 'comedoes',
      number: '01',
      technicalName: 'Cravos',
      accessibleTitle: 'Pontinhos escuros no nariz ou no queixo.',
      description: 'Acúmulo de oleosidade nos poros.',
      iconKey: 'comedoes',
    },
    {
      id: 'hiperqueratinizacao',
      number: '02',
      technicalName: 'Rosto áspero',
      accessibleTitle: 'Pele grossa ao toque ou maquiagem marcando.',
      description: 'Pele precisando renovar.',
      iconKey: 'hiperqueratinizacao',
    },
    {
      id: 'oleosidade',
      number: '03',
      technicalName: 'Oleosidade',
      accessibleTitle: 'Rosto brilhando ao longo do dia.',
      description: 'Excesso de óleo nos poros.',
      iconKey: 'oleosidade',
    },
    {
      id: 'desidratacao',
      number: '04',
      technicalName: 'Pele cansada',
      accessibleTitle: 'Pele repuxando ou sem brilho.',
      description: 'Falta de hidratação.',
      iconKey: 'desidratacao',
    },
  ] as SkinSignItem[],
} as const;

export const ABOUT_PROFESSIONAL_CONTENT = {
  kicker: 'Quem é a Julia',
  title: 'Prazer,',
  titleAccent: 'sou a Julia',
  defaultBio:
    'Comecei a atender em casa para caber na rotina de quem quase nunca acha tempo para se cuidar. Levo todo o material limpo e separado para cada cliente.',
  defaultPhilosophy: 'Você fala direto comigo do primeiro oi até o final da visita.',
  pendingProfileNotice: 'Perfil atualizado na Área Profissional.',
} as const;

export const TESTIMONIALS_CONTENT = {
  kicker: 'O que as clientes dizem',
  title: 'Quem já',
  titleAccent: 'fez',
  emptyTitle: 'Espaço reservado para avaliações reais',
  emptyDescription:
    'Este espaço será preenchido apenas com relatos verdadeiros de clientes atendidas por mim.',
} as const;

export const BOOKING_SECTION_CONTENT = {
  kicker: 'Agenda',
  title: 'Marque seu',
  titleAccent: 'horário',
  description: 'Escolha o dia e a hora e me diga onde você mora. É rápido.',
  paymentNotice: `Você paga no dia: ${PRIMARY_PRICE_LABEL}, no Pix ou em dinheiro.`,
  pendingNotice: 'Depois de enviar, a gente combina tudo pelo WhatsApp.',
  ctaLabel: 'Enviar pedido',
  areaHeading: 'Antes de marcar',
} as const;

export const CERTIFICATE_CONTENT = {
  shortLabel: 'Curso de estética de 200 horas (2026)',
  actionLabel: 'Ver meu certificado',
  modalKicker: 'Certificado',
  modalTitle: 'Certificado de conclusão',
  studentName: 'Julia Ap. Melo Sbampato',
  course: 'Curso de Estética',
  workload: '200 horas',
  year: '2026',
  issuer: 'Movimento Organizacional, Vencer, Educar e Realizar',
  project: 'Projeto “Centro Popular de Qualificação Parque Santa Madalena” (Programa Manuel Querino)',
  support:
    'Apoio do Ministério do Desenvolvimento e Assistência Social, Família e Combate à Fome e Ministério do Trabalho e Emprego.',
  imageUrl: REAL_MEDIA.certificate,
} as const;

export const FAQ_CONTENT = {
  kicker: 'Dúvidas',
  title: 'Perguntas que',
  titleAccent: 'sempre me fazem',
  moreLabel: 'Ver mais dúvidas',
  askLabel: 'Perguntar no WhatsApp',
} as const;

export const PRIVACY_POLICY_CONTENT = {
  title: 'Política de privacidade',
  updatedAt: 'Atualizada em 27 de dezembro de 2026',
  sections: [
    {
      heading: '1. Quem cuida dos seus dados',
      body: `Quem cuida dos seus dados é ${SITE_CONFIG.professional.name}, da Julia Beauty. Dúvidas sobre seus dados: ${SITE_CONFIG.contact.whatsappDisplay}, no WhatsApp.`,
    },
    {
      heading: '2. O que eu peço no agendamento',
      body: 'Só o nome, o telefone com DDD, o endereço, o bairro, o complemento (se quiser) e, se você quiser contar, como está a sua pele. A informação sobre a pele é de saúde e só uso com a sua autorização separada (LGPD, art. 11).',
    },
    {
      heading: '3. Para que eu uso',
      body: 'Só para confirmar se consigo te atender no horário, chegar até o seu endereço e me preparar para a sua pele. Quando você me manda o resumo, a mensagem passa pelo WhatsApp.',
    },
    {
      heading: '4. Segurança e como apagar',
      body: 'Os pedidos ficam guardados numa agenda que só eu acesso, com login. Nada pessoal aparece no site. Você pode pedir para corrigir ou apagar seus dados quando quiser, pelo WhatsApp.',
    },
  ],
} as const;
