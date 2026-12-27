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
  eyebrow: 'Julia Sbampato, esteticista facial',
  title: 'Pele limpa de verdade,',
  titleAccent: 'sem sair de casa.',
  description:
    'Limpeza de pele profunda em 7 etapas, feita por mim no conforto da sua casa. Antes de começar, eu te explico cada passo.',
  payLine: 'Você só paga no dia, no Pix ou em dinheiro',
  homeNeeds: 'Você só precisa de um lugar para deitar e uma tomada. O resto eu levo.',
  primaryCta: PRIMARY_CTA_LABEL,
  secondaryCta: 'Tirar dúvida no WhatsApp',
  photoCaption: 'Atendimento real da Julia',
  seal: 'Esteticista formada · Julia Beauty · ',
} as const;

/** Três fatos curtos logo abaixo da capa. Só coisas que já são verdade hoje. */
export const HERO_FACTS = [
  { title: 'Vou até você', text: 'Atendo na sua casa. Você só precisa de um lugar para deitar e uma tomada.' },
  { title: 'Material separado', text: 'Levo tudo limpo e separado para cada cliente.' },
  { title: 'Paga só no dia', text: 'Nada adiantado. No dia, no Pix ou em dinheiro.' },
] as const;

export const ATENDIMENTOS_CONTENT = {
  kicker: 'Atendimentos reais',
  title: 'Atendimentos de verdade',
  titleAccent: '',
  items: [
    { label: 'Extração, máscara e massagem', alt: 'Vídeo da Julia fazendo máscara, extração de cravos e massagem numa cliente' },
    { label: 'Alta frequência depois dos cravos', alt: 'Vídeo de perto do aparelho de alta frequência passando no rosto de uma cliente' },
    { label: 'Atendimento masculino', alt: 'Vídeo da Julia fazendo massagem e limpeza no rosto de um cliente homem' },
  ],
  note: 'Gravados durante atendimentos, com clientes que autorizaram mostrar o rosto. Sem roteiro e sem filtro.',
} as const;

export const REAL_RESULTS_CONTENT = {
  chapter: 'Antes e depois',
  title: 'Antes e depois, na mesma luz',
  honestNote: 'Fotos de duas clientes reais, com autorização e sem filtro. Cada pele responde de um jeito, então o seu resultado pode ser diferente.',
  pairs: [
    {
      tab: 'Cliente 1',
      heading: 'Menos brilho, poros mais limpos',
      caption: 'A pele chegou oleosa e com os poros carregados. A foto do depois foi tirada assim que terminei.',
    },
    {
      tab: 'Cliente 2',
      heading: 'Nariz sem cravos',
      caption: 'Mesma cliente, mesma luz, sem filtro. A foto do depois foi tirada logo depois da limpeza.',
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
  chapter: 'Etapas',
  title: 'O que acontece em cada etapa',
  titleAccent: '',
  intro:
    'Limpeza de pele não é só "tirar cravo". São 7 etapas, cada uma com um motivo. Toque em uma para ver o que é, para que serve e o que você sente.',
  ctaLabel: PRIMARY_CTA_LABEL,
  mirrorHeading: 'Para quem tem',
  responsibilityNote:
    'Tem pele sensível ou usa algum ácido? Me conta antes, que eu adapto a limpeza.',
} as const;

export interface ProtocolStep {
  /** Nome que se usa no curso de estética. */
  technical: string;
  /** O mesmo passo em palavras de todo dia. */
  plain: string;
  what: string;
  why: string;
  feel: string;
}

/**
 * As 7 etapas da limpeza de pele, como a Julia aprendeu no curso.
 * Regra: explicar o que é e para que serve, sem promessa de saúde ou de cura.
 */
export const PROTOCOL_STEPS: readonly ProtocolStep[] = [
  {
    technical: 'Higienização',
    plain: 'Lavar o rosto do jeito certo',
    what: 'Lavo seu rosto com um sabonete próprio para o seu tipo de pele.',
    why: 'Tira maquiagem, protetor, suor e oleosidade. Com o rosto limpo, eu consigo ver como a sua pele está hoje.',
    feel: 'Água e espuma leve, como lavar o rosto em casa, só que com calma.',
  },
  {
    technical: 'Esfoliação',
    plain: 'Tirar a camada de pele morta',
    what: 'Passo um produto que solta as células mortas que ficam por cima da pele.',
    why: 'A pele fica mais lisa e os próximos produtos conseguem agir melhor.',
    feel: 'Uma massagem leve, com textura um pouco áspera. Em pele sensível, uso uma versão mais suave.',
  },
  {
    technical: 'Emoliente',
    plain: 'Amolecer os cravos',
    what: 'Um produto que fica alguns minutos no rosto e amolece a oleosidade endurecida dentro dos poros.',
    why: 'Com os cravos mais moles, eles saem com menos força. Isso machuca menos a pele.',
    feel: 'Um creme parado no rosto. Não arde.',
  },
  {
    technical: 'Extração',
    plain: 'Tirar os cravos, um por um',
    what: 'Aperto com cuidado cada cravo para ele sair inteiro.',
    why: 'Limpa o poro por dentro, que é onde o sabonete de casa não chega.',
    feel: 'É a parte que pode incomodar. Vou devagar e paro sempre que você pedir.',
  },
  {
    technical: 'Alta frequência',
    plain: 'Acalmar a pele depois dos cravos',
    what: 'Um aparelho com ponta de vidro que passa sobre o rosto. Faz um zumbido baixo e pequenas faíscas que quase não se sente.',
    why: 'É usado logo depois da extração, nos pontos onde tirei os cravos, para ajudar a pele a acalmar.',
    feel: 'Um formigamento leve e um cheiro parecido com o de chuva. Usa marca-passo ou está grávida? Me avisa antes.',
  },
  {
    technical: 'Máscara',
    plain: 'Hidratar e descansar',
    what: 'Uma máscara escolhida para o que a sua pele pede no dia: acalmar, hidratar ou segurar a oleosidade.',
    why: 'Devolve conforto e maciez depois de toda a limpeza.',
    feel: 'Fresquinho. É a hora de fechar os olhos.',
  },
  {
    technical: 'Proteção e orientação',
    plain: 'Proteger e te ensinar',
    what: 'Termino com hidratante e protetor solar.',
    why: 'Depois da limpeza a pele fica mais sensível ao sol. Também te digo o que fazer em casa para o resultado durar mais.',
    feel: 'Rosto leve, sem sensação de pele grudando.',
  },
];

/** "Antes de marcar": o que a cliente deve contar antes, para a Julia adaptar a limpeza. */
export const BEFORE_BOOKING_CONTENT = {
  title: 'Antes de marcar, me conta se você',
  items: [
    'usa algum ácido ou remédio para espinha',
    'está com a pele irritada, queimada de sol ou com algum machucado no rosto',
    'tem pele muito sensível ou alergia a algum produto',
    'está grávida ou usa marca-passo',
  ],
  note: 'Não é para te barrar. É para eu adaptar a limpeza ou a gente combinar outro dia.',
} as const;

/** Indicação: no bairro, quem fecha serviço é a amiga que indica. */
export const SHARE_CONTENT = {
  title: 'Conhece alguém que ia gostar?',
  text: 'Manda o meu site para ela pelo WhatsApp. Leva dois toques.',
  button: 'Indicar para uma amiga',
  message: 'Olha que legal: a Julia faz limpeza de pele em casa e explica cada etapa. Dá uma olhada:',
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
  title: 'Prazer, eu sou a Julia',
  titleAccent: '',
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
  areaHeading: 'Bom saber antes de marcar',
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
  askLabel: 'Me chama no WhatsApp',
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
