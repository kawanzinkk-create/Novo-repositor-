import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { formatNeighborhoodList, JULIA_INFO } from '../../config/juliaInfo';
import { SITE_CONFIG } from '../../config/siteConfig';
import { FAQ_CONTENT } from '../../data/content';
import { StudioSettings } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';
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
        'Na hora de tirar os cravos pode incomodar um pouco. Eu vou devagar e paro sempre que você pedir.',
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
    <section id="duvidas" className={`scroll-mt-14 ${SECTION_PADDING} bg-[#FFFFFF] text-[#17201C]`}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
        <div className="lg:col-span-4">
          <SectionHeading index="05" title={`${FAQ_CONTENT.title} ${FAQ_CONTENT.titleAccent}`} />
        </div>
        <div className="lg:col-span-8">

        <div className="border-t-2 border-[#17201C] border-b border-b-[#DCD3C4] divide-y divide-[#DCD3C4]">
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
                    className="w-full min-h-[64px] py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="font-display text-[18px] sm:text-[20px] font-semibold tracking-[-0.01em] text-[#17201C] group-hover:text-[#A8461F] transition-colors leading-snug">
                      {item.question}
                    </span>
                    <span
                      className={`w-9 h-9 shrink-0 rounded-[10px] border inline-flex items-center justify-center transition-all duration-200 ${
                        isOpen ? 'bg-[#17201C] border-[#17201C] text-[#FFFFFF] rotate-45' : 'border-[#CFC4B2] text-[#17201C]'
                      }`}
                      aria-hidden="true"
                    >
                      <Plus className="w-[18px] h-[18px]" strokeWidth={2} />
                    </span>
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
                      <p className="pb-5 pr-10 text-[16px] leading-[1.65] text-[#39443E]">{item.answer}</p>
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
            className="mt-4 jb-link text-[15px] text-[#A8461F] cursor-pointer"
          >
            {FAQ_CONTENT.moreLabel} ({allItems.length - items.length})
          </button>
        )}

        <p className="mt-6 text-[16px] text-[#17201C]">
          Ficou alguma dúvida?{' '}
          <a
            href={askUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="jb-link text-[#A8461F]"
          >
            {FAQ_CONTENT.askLabel}
          </a>
        </p>
        </div>
      </div>
    </section>
  );
};
