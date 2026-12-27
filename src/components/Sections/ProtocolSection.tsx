import React from 'react';
import { PROTOCOL_SECTION_CONTENT } from '../../data/content';
import { Treatment } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';
import { motion } from 'framer-motion';
import { ATELIER_EASE } from '../MotionPrimitives';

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

/**
 * Como é a limpeza. Fundo ameixa, no meio da página, para quebrar a sequência
 * de fundos claros. Uma lista simples, numerada, sem cartões e sem tocar para
 * abrir: cada passo é uma linha de título e uma frase.
 */
export const ProtocolSection: React.FC<ProtocolSectionProps> = ({
  treatments,
  selectedTreatmentId,
  onSelectTreatment,
}) => {
  const activeTreatments = treatments.filter((t) => t.active);
  const primary = activeTreatments[0];
  const extras = activeTreatments.slice(1);

  if (!primary) return null;

  const steps = primary.steps.map((raw, index) => ({ index, ...parseStepText(raw) }));

  return (
    <section id="tratamentos" className={`scroll-mt-14 ${SECTION_PADDING} bg-[#2B1620] text-[#FFFFFF]`}>
      <div className="max-w-4xl mx-auto px-5 sm:px-8">
        <SectionHeading
          kicker={PROTOCOL_SECTION_CONTENT.chapter}
          title={PROTOCOL_SECTION_CONTENT.title}
          description={PROTOCOL_SECTION_CONTENT.intro}
          tone="dark"
        />

        <ol className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-6">
          {steps.map((step) => (
            <motion.li
              key={step.index}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, delay: (step.index % 2) * 0.05, ease: ATELIER_EASE }}
              className="flex items-start gap-4"
            >
                <span className="font-display text-[30px] leading-none text-[#F7B6CB] tabular-nums w-7 shrink-0">
                  {step.index + 1}
                </span>
                <span>
                  <span className="block text-[17px] font-semibold text-[#FFFFFF]">
                    {step.title || `Passo ${step.index + 1}`}
                  </span>
                  <span className="mt-1 block text-[15px] leading-[1.55] text-[#E6CFD8]">{step.detail}</span>
                </span>
            </motion.li>
          ))}
        </ol>

        <p className="mt-8 text-[16px] leading-[1.6] text-[#F1DCE4] max-w-[52ch]">
          {PROTOCOL_SECTION_CONTENT.responsibilityNote}
        </p>

        {extras.length > 0 && (
          <div className="mt-10 border-t border-white/15 divide-y divide-white/15">
            <p className="py-4 text-[17px] font-semibold text-[#FFFFFF]">Outros serviços</p>
            {extras.map((item) => {
              const isSelected = item.id === selectedTreatmentId;
              return (
                <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-sans text-[16px] font-semibold text-[#FFFFFF]">{item.name}</h3>
                    <p className="text-[14px] text-[#E6CFD8] tabular-nums mt-0.5">
                      {item.durationMinutes} min · {formatCurrencyBRL(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTreatment(item.id)}
                    className={`min-h-[44px] text-[15px] font-semibold underline underline-offset-4 cursor-pointer ${
                      isSelected ? 'text-[#F7B6CB]' : 'text-[#FFFFFF]'
                    }`}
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
