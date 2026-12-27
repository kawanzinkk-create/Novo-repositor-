import { REAL_MEDIA, SITE_CONFIG } from '../config/siteConfig';
import { SkinSignItem } from '../types';
import { formatCurrencyBRL } from '../utils/formatters';

const PRIMARY_PRICE_LABEL = formatCurrencyBRL(SITE_CONFIG.primaryOffer.price);

export const HERO_CONTENT = {
  eyebrow: 'Estética facial',
  description:
    'Você sai com o rosto leve, macio e descansado — direto no conforto do seu espaço.',
  primaryCta: 'Reservar meu momento',
  secondaryCta: 'Falar com a Julia',
  photoCaption: 'Pele ao final da sessão',
  photoLinkLabel: 'Ver resultado',
} as const;

export const REAL_RESULTS_CONTENT = {
  chapter: '01 — Antes e depois',
  title: 'Cravos fora. Poros livres.',
  description: 'Arraste a linha para comparar.',
  pairCaption: 'Mesmo ângulo e mesma luz logo ao terminar.',
  otherHeading: 'Outros registros',
  honestNote:
    'O comparativo acima é de uma única cliente. As fotos ao lado são de atendimentos individuais.',
  ctaLabel: 'Como funciona',
} as const;

export const PROTOCOL_SECTION_CONTENT = {
  chapter: '02 — Como funciona',
  kicker: 'Como funciona',
  title: 'Limpeza de Pele Completa',
  ctaLabel: 'Escolher horário',
  stepsHeading: 'O que entra na sua sessão',
  responsibilityNote:
    'Pele sensível? Me avise antes que eu deixo cada passo ainda mais suave.',
  mirrorHeading: 'Indicado para:',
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
      accessibleTitle: 'Textura irregular ou maquiagem marcando.',
      description: 'Pele pedindo renovação suave.',
      iconKey: 'hiperqueratinizacao',
    },
    {
      id: 'oleosidade',
      number: '03',
      technicalName: 'Oleosidade',
      accessibleTitle: 'Brilho na zona T ao longo do dia.',
      description: 'Excesso de sebo nos poros.',
      iconKey: 'oleosidade',
    },
    {
      id: 'desidratacao',
      number: '04',
      technicalName: 'Pele cansada',
      accessibleTitle: 'Sensação de repuxamento ou falta de viço.',
      description: 'Falta de hidratação e conforto.',
      iconKey: 'desidratacao',
    },
  ] as SkinSignItem[],
} as const;

export const ABOUT_PROFESSIONAL_CONTENT = {
  kicker: '03 — Quem cuida de você',
  title: 'Julia Sbampato',
  defaultBio:
    'Comecei a atender em casa para caber na rotina de quem quase nunca acha tempo para si. Levo material higienizado, atenção inteira e mãos cuidadosas.',
  defaultPhilosophy:
    'Você fala direto comigo do primeiro oi até o final da visita.',
  pendingProfileNotice: 'Perfil atualizado na Área Profissional.',
} as const;

export const TESTIMONIALS_CONTENT = {
  kicker: 'Avaliações',
  title: 'Quem já passou por aqui',
  emptyTitle: 'Espaço reservado para avaliações reais',
  emptyDescription:
    'Este espaço será preenchido apenas com relatos verdadeiros de clientes atendidas por mim.',
} as const;

export const BOOKING_SECTION_CONTENT = {
  kicker: '04 — Agendamento',
  title: 'Escolha seu dia',
  description: 'Selecione uma vaga livre e informe seu endereço.',
  paymentNotice: `Acerto no dia · ${PRIMARY_PRICE_LABEL} (Pix ou dinheiro).`,
  pendingNotice:
    'Confirmo rapidinho com você assim que checo a distância até o seu bairro.',
  ctaLabel: 'Confirmar com a Julia',
} as const;

export const CERTIFICATE_CONTENT = {
  shortLabel: 'Curso de Estética · 200h (2026)',
  actionLabel: 'Ver certificado',
  modalTitle: 'Certificado de Conclusão',
  studentName: 'Julia Ap. Melo Sbampato',
  course: 'Curso de Estética',
  workload: '200 horas de formação',
  year: '2026',
  issuer: 'Movimento Organizacional, Vencer, Educar e Realizar',
  project: 'Projeto “Centro Popular de Qualificação Parque Santa Madalena” (Programa Manuel Querino)',
  support:
    'Apoio do Ministério do Desenvolvimento e Assistência Social, Família e Combate à Fome e Ministério do Trabalho e Emprego.',
  imageUrl: REAL_MEDIA.certificate,
} as const;

export const FAQ_CONTENT = {
  kicker: '05 — Dúvidas rápidas',
  title: 'Dúvidas rápidas',
  items: [
    {
      id: 'confirmacao',
      question: 'O horário já fica fechado ao enviar?',
      answer:
        'Eu respondo logo em seguida confirmando a visita ao seu bairro.',
    },
    {
      id: 'regiao',
      question: 'Tem taxa de deslocamento?',
      answer:
        'Depende do bairro — me diga onde você está que aviso na hora.',
    },
    {
      id: 'remarcacao',
      question: 'E se eu precisar remarcar?',
      answer:
        'Tudo bem. Avise antes e escolhemos outra data com calma.',
    },
  ],
} as const;

export const PRIVACY_POLICY_CONTENT = {
  title: 'Política de Privacidade · JULIA BEAUTY',
  updatedAt: 'Atendimento autônomo (pessoa física · sem CNPJ no momento)',
  sections: [
    {
      heading: '1. Responsável e canal oficial',
      body: `Os atendimentos da JULIA BEAUTY são feitos por ${SITE_CONFIG.professional.name} (pessoa física, sem CNPJ no momento). Dúvidas sobre seus dados: ${SITE_CONFIG.contact.whatsappDisplay}.`,
    },
    {
      heading: '2. Dados pedidos no agendamento',
      body: 'Peço apenas nome completo, telefone com DDD, endereço, bairro, complemento (opcional) e observações sobre a pele (opcionais, usadas apenas com sua autorização específica — LGPD, art. 11).',
    },
    {
      heading: '3. Para que servem',
      body: 'Uso esses dados apenas para confirmar se consigo atender no horário, ir até o seu endereço e me preparar para a sua pele. Ao enviar o resumo, a mensagem também passa pelo WhatsApp.',
    },
    {
      heading: '4. Segurança e exclusão',
      body: 'Os pedidos ficam protegidos por senha e visíveis só para mim na minha agenda interna — nada pessoal aparece no site público. Você pode pedir para corrigir ou apagar seus dados quando quiser pelo WhatsApp oficial.',
    },
  ],
} as const;
