import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { PROTOCOL_SECTION_CONTENT, SKIN_SIGNS_CONTENT } from '../../data/content';
import { Treatment } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';
import { ATELIER_EASE, EditorialReveal } from '../MotionPrimitives';
import { PrimaryButton } from '../Layout/PrimaryButton';

interface ProtocolSectionProps {
  treatments: Treatment[];
  selectedTreatmentId: string;
  onSelectTreatment: (treatmentId: string) => void;
}

function parseStepText(step: string): { title: string | null; detail: string } {
  const separator = step.includes('::') ? '::' : step.includes(':') ? ':' : null;
  if (!separator) return { title: null, detail: step };
  const idx = step.indexOf(separator);
  return {
    title: step.slice(0, idx).trim(),
    detail: step.slice(idx + separator.length).trim(),
  };
}

/** "cravos, rosto áspero, oleosidade ou pele cansada" */
function joinWithOr(list: string[]): string {
  const items = list.map((item) => item.toLowerCase());
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} ou ${items[items.length - 1]}`;
}

export const ProtocolSection: React.FC<ProtocolSectionProps> = ({
  treatments,
  selectedTreatmentId,
  onSelectTreatment,
}) => {
  const [openStep, setOpenStep] = useState<number | null>(null);
  const activeTreatments = treatments.filter((t) => t.active);
  const primary = activeTreatments[0];
  const extras = activeTreatments.slice(1);

  if (!primary) return null;

  const parsedSteps = primary.steps.map((raw, index) => ({ index, ...parseStepText(raw) }));
  const skinList = joinWithOr(SKIN_SIGNS_CONTENT.items.map((item) => item.technicalName));

  return (
    <section id="tratamentos" className={`scroll-mt-14 ${SECTION_PADDING} bg-[#FFF5F7] text-[#2B1620]`}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading
          kicker={PROTOCOL_SECTION_CONTENT.chapter}
          title={PROTOCOL_SECTION_CONTENT.title}
          accent={PROTOCOL_SECTION_CONTENT.titleAccent}
          description={`${PROTOCOL_SECTION_CONTENT.intro} Para quem tem ${skinList}.`}
        />

        {/* Seis cards em duas colunas, também no celular. Toque abre a explicação. */}
        <ol id="protocolo" className="mt-6 sm:mt-10 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 items-start">
          {parsedSteps.map((step) => {
            const isOpen = openStep === step.index;
            const panelId = `passo-${step.index}`;
            return (
              <motion.li
                key={step.index}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.45, delay: (step.index % 2) * 0.08, ease: ATELIER_EASE }}
                className={`jb-card transition-shadow ${isOpen ? 'ring-1 ring-[#CF2F67]' : ''}`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenStep(isOpen ? null : step.index)}
                  className="w-full min-h-[96px] p-4 text-left flex flex-col gap-2.5 cursor-pointer"
                >
                  <span className="flex items-center justify-between">
                    <span className="w-8 h-8 rounded-full jb-rose-bg text-[#FFFFFF] text-[15px] font-bold flex items-center justify-center tabular-nums">
                      {step.index + 1}
                    </span>
                    <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                      <ChevronDown className="w-4 h-4 text-[#A3264F]" strokeWidth={2} aria-hidden="true" />
                    </motion.span>
                  </span>
                  <span className="font-sans text-[15px] sm:text-[17px] font-semibold text-[#2B1620] leading-snug">
                    {step.title || `Passo ${step.index + 1}`}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: ATELIER_EASE }}
                      className="overflow-hidden"
                    >
                      <p className="px-4 pb-4 text-[14px] sm:text-[15px] leading-[1.55] text-[#6B4A57]">{step.detail}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ol>

        <EditorialReveal className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <p className="text-[16px] leading-[1.6] text-[#2B1620] max-w-[52ch]">
            {PROTOCOL_SECTION_CONTENT.responsibilityNote}
          </p>
          <PrimaryButton onClick={() => onSelectTreatment(primary.id)} full className="sm:w-auto shrink-0">
            {PROTOCOL_SECTION_CONTENT.ctaLabel}
          </PrimaryButton>
        </EditorialReveal>

        {extras.length > 0 && (
          <div className="mt-10 jb-card px-5 divide-y divide-[#F3DDE4]">
            <p className="py-4 text-[17px] font-semibold text-[#2B1620]">Outros serviços</p>
            {extras.map((item) => {
              const isSelected = item.id === selectedTreatmentId;
              return (
                <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-[16px] font-semibold text-[#2B1620]">{item.name}</h4>
                    <p className="text-[14px] text-[#6B4A57] tabular-nums mt-0.5">
                      {item.durationMinutes} min · {formatCurrencyBRL(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTreatment(item.id)}
                    className={`jb-editorial-link min-h-[44px] cursor-pointer ${isSelected ? 'text-[#A3264F]' : ''}`}
                  >
                    Marcar
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
