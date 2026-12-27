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
  eyebrow: 'Julia Sbampato / Esteticista facial',
  title: 'Pele limpa',
  titleAccent: 'de verdade',
  titleAfter: ', sem sair de casa.',
  description:
    'Limpeza de pele profunda feita por esteticista formada, com técnica de curso e material separado para cada cliente. Tudo no conforto da sua casa.',
  payLine: 'Você só paga no dia, no Pix ou em dinheiro',
  homeNeeds: 'Você só precisa de um lugar para deitar e uma tomada. O resto eu levo.',
  primaryCta: PRIMARY_CTA_LABEL,
  secondaryCta: 'Tirar dúvida no WhatsApp',
  photoCaption: 'Atendimento real da Julia',
} as const;

/** Três fatos curtos logo abaixo da capa. Só coisas que já são verdade hoje. */
export const HERO_FACTS = [
  { icon: 'clock', title: 'Cerca de 1 hora' },
  { icon: 'home', title: 'Vou até a sua casa' },
  { icon: 'shield', title: 'Material separado por cliente' },
  { icon: 'wallet', title: 'Você paga só no dia' },
] as const;

export const ATENDIMENTOS_CONTENT = {
  kicker: 'Vídeos',
  title: 'Atendimentos',
  titleAccent: 'de verdade',
  items: [
    { label: 'Extração, máscara e vapor de ozônio', alt: 'Vídeo da Julia fazendo extração de cravos, máscara e vapor de ozônio numa cliente' },
    { label: 'Alta frequência depois dos cravos', alt: 'Vídeo de perto do aparelho de alta frequência passando no rosto de uma cliente' },
    { label: 'Atendimento masculino', alt: 'Vídeo da Julia fazendo massagem e limpeza no rosto de um cliente homem' },
  ],
  note: 'Gravados durante atendimentos, com clientes que autorizaram mostrar o rosto. Sem roteiro e sem filtro.',
} as const;

export const REAL_RESULTS_CONTENT = {
  chapter: 'Antes e depois',
  title: 'Antes e depois,',
  titleAccent: 'na mesma luz',
  honestNote: 'Foto de uma cliente real, com autorização. Cada pele responde de um jeito, então o seu resultado pode ser diferente.',
  pairs: [
    {
      tab: 'Cliente',
      heading: 'Nariz sem cravos, poros livres',
      caption:
        'Mesma cliente, mesma luz, sem filtro. A foto do depois foi tirada logo depois da limpeza: a pele ainda está um pouco vermelha, o que é normal nessa hora e passa.',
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
  chapter: 'A sessão',
  title: 'O que acontece',
  titleAccent: 'na sessão',
  intro:
    'Você não precisa saber nada nem preparar nada: é só deitar. As 7 etapas que eu aprendi no curso acontecem em 4 momentos. Toque em cada um para ver o que você ganha e a técnica por trás. Os termos do curso vêm com a explicação do lado.',
  ctaLabel: PRIMARY_CTA_LABEL,
  mirrorHeading: 'Para quem tem',
  responsibilityNote:
    'Tem pele sensível ou usa algum ácido? Me conta antes, que eu adapto a limpeza.',
} as const;

export interface ProtocolStep {
  /** O que a cliente ganha, como título. */
  plain: string;
  /** Etapas do curso que entram neste momento (só para referência no código). */
  technical: string;
  /** O que a cliente ganha, em poucas palavras, embaixo do título. */
  short: string;
  gain: string;
  craft: string;
  feel: string;
  /** Aviso curto e honesto, quando faz sentido. */
  note?: string;
}

/**
 * A sessão em 4 momentos. Cada momento diz o que a cliente ganha e o que
 * entra de técnica e formação. Não ensina a fazer: quem lê entende que é
 * trabalho de profissional. Sem promessa de saúde ou de cura, e sem citar
 * aparelho ou material que a Julia não confirmou.
 */
export const PROTOCOL_STEPS: readonly ProtocolStep[] = [
  {
    plain: 'Anamnese facial e assepsia',
    technical: 'Higienização e esfoliação',
    short: 'Uma sessão feita para a sua pele',
    gain: 'Uma sessão montada para a sua pele, e não uma receita pronta igual para todo mundo.',
    craft:
      'Anamnese facial (a conversa e a análise de perto que mostram o tipo e o momento da sua pele), assepsia (limpeza profissional que tira resíduos, protetor e oleosidade) e esfoliação com ativos escolhidos para o seu tipo de pele (produtos que soltam a camada de células mortas).',
    feel: 'Um rosto limpo e mais liso, pronto para o resto da sessão.',
  },
  {
    plain: 'Emoliência e extração de comedões',
    technical: 'Emoliente e extração',
    short: 'Poros mais limpos por dentro',
    gain: 'Poros mais limpos por dentro, onde o sabonete e a esfoliação de casa não chegam. Em peles mais resistentes, alguns cravos saem ao longo das sessões, com o tratamento.',
    craft:
      'Vapor de ozônio (vapor morno que prepara a pele para a extração), emoliência (um produto que amolece o sebo endurecido dentro do poro) e extração manual de comedões (os cravos) com técnica de pressão controlada aprendida no curso, usando material limpo e separado só para você.',
    feel: 'É a parte que pode incomodar um pouco. Eu vou devagar e paro sempre que você pedir.',
    note: 'Espremer cravo em casa, sem emoliência e sem técnica, pode marcar e inflamar a pele. Por isso essa parte é só minha.',
  },
  {
    plain: 'Eletroterapia de alta frequência',
    technical: 'Alta frequência',
    short: 'Pele mais calma depois da extração',
    gain: 'Os pontos onde tirei os cravos ficam mais calmos depois da extração.',
    craft:
      'Aparelho de alta frequência (uma corrente elétrica de uso estético que, ao passar sobre a pele, libera ozônio), aplicado só nos pontos da extração. Na estética, ele é conhecido pela ação bactericida (ajuda a higienizar a pele nesses pontos).',
    feel: 'Um formigamento leve na pele.',
    note: 'Usa marca-passo, aparelho nos dentes, implante dentário, pino ou placa de metal no corpo, piercing, ou está grávida? Me avisa antes, que eu deixo essa etapa de fora.',
  },
  {
    plain: 'Máscara e fotoproteção',
    technical: 'Máscara, proteção e orientação',
    short: 'Pele macia e protegida para os próximos dias',
    gain: 'Pele macia, confortável e protegida para os próximos dias.',
    craft:
      'Máscara calmante ou hidratante escolhida pela análise do dia, para cuidar da barreira cutânea (a camada que protege a pele e segura a hidratação), e fotoproteção (protetor solar), porque logo depois da limpeza a pele fica mais sensível ao sol. Você sai com orientação de como cuidar em casa.',
    feel: 'É a hora de fechar os olhos. Você sai com o rosto leve.',
  },
];

/** "Antes de marcar": o que a cliente deve contar antes, para a Julia adaptar a limpeza. */
export const BEFORE_BOOKING_CONTENT = {
  title: 'Antes de marcar, me conta se você',
  items: [
    'usa algum ácido ou remédio para espinha',
    'está com a pele irritada, queimada de sol ou com algum machucado no rosto',
    'tem pele muito sensível ou alergia a algum produto',
    'está grávida ou usa marca-passo, aparelho nos dentes, implante dentário, pino ou placa de metal no corpo, ou piercing',
  ],
  note: 'Não é para te barrar. É para eu adaptar a limpeza ou a gente combinar outro dia.',
} as const;

/** Indicação: no bairro, quem fecha serviço é a amiga que indica. */
export const SHARE_CONTENT = {
  title: 'Conhece alguém que',
  titleAccent: 'ia gostar?',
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
  kicker: 'Quem atende',
  title: 'Prazer, eu sou a',
  titleAccent: 'Julia',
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
