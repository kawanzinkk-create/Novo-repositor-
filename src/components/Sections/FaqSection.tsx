import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { formatNeighborhoodList, JULIA_INFO } from '../../config/juliaInfo';
import { SITE_CONFIG } from '../../config/siteConfig';
import { FAQ_CONTENT } from '../../data/content';
import { StudioSettings } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';
import { BeforeBookingCard } from './BeforeBookingCard';
import { ATELIER_EASE } from '../MotionPrimitives';

interface FaqSectionProps {
  settings: StudioSettings;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

/**
 * Perguntas reais, com resposta que começa com sim ou não.
 * As respostas que dependem da Julia vêm de src/config/juliaInfo.ts:
 * enquanto o campo estiver vazio, a resposta fica genérica e honesta,
 * ou a pergunta nem aparece.
 */
function buildFaqItems(): FaqItem[] {
  const price = formatCurrencyBRL(SITE_CONFIG.primaryOffer.price);
  const neighborhoods = formatNeighborhoodList(JULIA_INFO.neighborhoods);
  const reply = JULIA_INFO.replyTime.trim();
  const notice = JULIA_INFO.rescheduleNotice.trim();

  const items: FaqItem[] = [
    {
      id: 'confirmacao',
      question: 'O horário já fica marcado quando eu envio?',
      answer: `Ainda não. O horário fica guardado para você e fecha quando eu te respondo no WhatsApp confirmando.${
        reply ? ` Eu costumo responder ${reply}.` : ''
      }`,
    },
    {
      id: 'bairros',
      question: 'Quais bairros você atende?',
      answer: neighborhoods
        ? `Atendo em ${neighborhoods}. Mora perto, mas em outro bairro? Me chama no WhatsApp que eu vejo.`
        : 'Me fala seu bairro no WhatsApp que eu confirmo na hora se consigo ir até você.',
    },
    {
      id: 'taxa',
      question: 'Tem taxa de deslocamento?',
      answer:
        JULIA_INFO.travelFee.trim() ||
        'Depende da distância. Me fala seu bairro que eu te digo antes de você marcar, sem surpresa no dia.',
    },
    {
      id: 'pagamento',
      question: 'Como eu pago? Aceita cartão?',
      answer: `Você paga ${price} no dia do atendimento, no Pix ou em dinheiro. Não precisa pagar nada antes.`,
    },
    {
      id: 'dor',
      question: 'Dói?',
      answer:
        'Na hora de tirar os cravos, pode incomodar um pouco. Eu vou devagar e paro sempre que você pedir.',
    },
    {
      id: 'vermelhidao',
      question: 'A pele fica vermelha depois?',
      answer:
        'Pode ficar um pouco vermelha logo depois de tirar os cravos. É normal e passa. Se tiver um compromisso importante, evite marcar em cima da hora.',
    },
    {
      id: 'casa',
      question: 'O que eu preciso ter em casa?',
      answer: 'Só um lugar para você deitar, como uma cama ou um sofá, e uma tomada perto. O resto eu levo.',
    },
    {
      id: 'remarcacao',
      question: 'E se eu precisar remarcar ou cancelar?',
      answer: notice
        ? `Sem problema. Me avisa com pelo menos ${notice} de antecedência e a gente escolhe outro dia.`
        : 'Sem problema. Me avisa pelo WhatsApp o quanto antes e a gente escolhe outro dia.',
    },
  ];

  if (JULIA_INFO.lateRule.trim()) {
    items.push({ id: 'atraso', question: 'E se alguém atrasar?', answer: JULIA_INFO.lateRule.trim() });
  }

  JULIA_INFO.extraFaq
    .filter((item) => item.answer.trim().length > 0)
    .forEach((item) => items.push({ id: item.id, question: item.question, answer: item.answer.trim() }));

  return items;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ settings }) => {
  const [openId, setOpenId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const allItems = buildFaqItems();
  // 6 perguntas à vista; o resto atrás de "Ver mais dúvidas", para a página não ficar longa.
  const items = showAll ? allItems : allItems.slice(0, 6);

  const askUrl = `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    'Oi, Julia! Vi seu site e queria tirar uma dúvida.'
  )}`;

  return (
    <section id="duvidas" className={`scroll-mt-20 ${SECTION_PADDING} bg-[#FFFFFF] text-[#111012]`}>
      <div className="max-w-6xl mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
        <div className="lg:col-span-4">
          <SectionHeading index="04" label={FAQ_CONTENT.kicker} title={FAQ_CONTENT.title} accent={FAQ_CONTENT.titleAccent} />
        </div>
        <div className="lg:col-span-8">
          <BeforeBookingCard tone="light" wide className="mb-12" />

        <div className="border-y border-[#E2DCD0] divide-y divide-[#E2DCD0]">
          {items.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            return (
              <div key={item.id}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full min-h-[72px] py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="font-display text-[20px] sm:text-[23px] font-medium text-[#111012] group-hover:text-[#8A6A32] transition-colors leading-snug">
                      {item.question}
                    </span>
                    <Plus
                      className={`w-6 h-6 shrink-0 text-[#B8935A] transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}
                      strokeWidth={1.2}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: ATELIER_EASE }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 pr-10 text-[16px] leading-[1.65] text-[#3D3A35]">{item.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {!showAll && allItems.length > items.length && (
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="mt-6 jb-link text-[15px] cursor-pointer"
          >
            {FAQ_CONTENT.moreLabel} ({allItems.length - items.length})
          </button>
        )}

        <p className="mt-8 text-[16px] text-[#111012]">
          Ficou alguma dúvida?{' '}
          <a
            href={askUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="jb-link ml-1"
          >
            {FAQ_CONTENT.askLabel}
          </a>
        </p>
        </div>
      </div>
    </section>
  );
};
