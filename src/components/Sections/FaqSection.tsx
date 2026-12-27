import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { FAQ_CONTENT } from '../../data/content';
import { StudioSettings } from '../../types';
import { ATELIER_EASE } from '../MotionPrimitives';

interface FaqSectionProps {
  settings: StudioSettings;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ settings }) => {
  const [openId, setOpenId] = useState<string | null>(null);

  const checkNeighborhoodUrl = `https://wa.me/${settings.whatsappNumber.replace(
    /\D/g,
    ''
  )}?text=${encodeURIComponent(
    'Olá, Julia! Gostaria de confirmar se você atende no meu bairro.'
  )}`;

  return (
    <section
      id="duvidas"
      className="scroll-mt-14 py-12 sm:py-14 bg-[#F4F2EE] text-[#111111] border-t border-[#D8D3CA]"
    >
      <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-[1.4rem] sm:text-[1.6rem] font-medium text-[#111111] leading-tight">
            {FAQ_CONTENT.title}
          </h2>
          <a
            href={checkNeighborhoodUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="jb-editorial-link min-h-[40px] py-1 shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.4} aria-hidden="true" />
            <span>Consultar meu bairro</span>
          </a>
        </div>

        <div className="divide-y divide-[#D8D3CA] border-t border-b border-[#D8D3CA]">
          {FAQ_CONTENT.items.map((item) => {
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
                    className="w-full py-3.5 sm:py-4 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="font-sans text-[13px] font-medium text-[#111111] group-hover:text-[#7A5B24] transition-colors leading-snug">
                      {item.question}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.2, ease: ATELIER_EASE }}
                      className="text-[#111111] shrink-0"
                    >
                      <ChevronDown className="w-4 h-4" strokeWidth={1.4} aria-hidden="true" />
                    </motion.span>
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
                      <p className="pb-4 pr-6 text-[13px] leading-[1.65] text-[#5C5C5C]">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
