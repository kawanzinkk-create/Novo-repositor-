import React from 'react';
import { PROTOCOL_SECTION_CONTENT, SKIN_SIGNS_CONTENT } from '../../data/content';
import { Treatment } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';
import { EditorialReveal } from '../MotionPrimitives';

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
  const activeTreatments = treatments.filter((t) => t.active);
  const primary = activeTreatments[0];
  const extras = activeTreatments.slice(1);

  if (!primary) return null;

  const parsedSteps = primary.steps.map((raw, index) => ({ index, ...parseStepText(raw) }));
  const skinList = joinWithOr(SKIN_SIGNS_CONTENT.items.map((item) => item.technicalName));

  return (
    <section id="tratamentos" className={`scroll-mt-14 ${SECTION_PADDING} bg-[#FFFFFF] text-[#111111]`}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading
          kicker={PROTOCOL_SECTION_CONTENT.chapter}
          title={PROTOCOL_SECTION_CONTENT.title}
          description={`${PROTOCOL_SECTION_CONTENT.intro} Para quem tem ${skinList}.`}
        />

        {/* Lista curta: um passo por linha, sem enfeite repetido */}
        <ol id="protocolo" className="mt-6 sm:mt-10 grid grid-cols-1 md:grid-cols-2 gap-x-12 border-t border-[#E5E5E5]">
          {parsedSteps.map((step) => (
            <li key={step.index} className="flex gap-4 py-4 border-b border-[#E5E5E5]">
                <span className="font-display text-[22px] leading-[1.2] font-medium text-[#7A5B24] tabular-nums w-6 shrink-0">
                  {step.index + 1}
                </span>
                <div>
                  <h3 className="font-sans text-[17px] font-semibold text-[#111111] leading-snug">
                    {step.title || `Passo ${step.index + 1}`}
                  </h3>
                  <p className="mt-1 text-[16px] leading-[1.55] text-[#5C5C5C]">{step.detail}</p>
                </div>
            </li>
          ))}
        </ol>

        <EditorialReveal className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <p className="text-[16px] leading-[1.6] text-[#111111] max-w-[52ch]">
            {PROTOCOL_SECTION_CONTENT.responsibilityNote}
          </p>
          <button
            type="button"
            onClick={() => onSelectTreatment(primary.id)}
            className="w-full sm:w-auto shrink-0 min-h-[52px] px-8 bg-[#111111] text-[#FFFFFF] text-[16px] font-semibold inline-flex items-center justify-center hover:bg-[#7A5B24] transition-colors cursor-pointer"
          >
            {PROTOCOL_SECTION_CONTENT.ctaLabel}
          </button>
        </EditorialReveal>

        {extras.length > 0 && (
          <div className="mt-10 divide-y divide-[#E5E5E5] border-t border-[#E5E5E5]">
            <p className="py-4 text-[17px] font-semibold text-[#111111]">Outros serviços</p>
            {extras.map((item) => {
              const isSelected = item.id === selectedTreatmentId;
              return (
                <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-[16px] font-semibold text-[#111111]">{item.name}</h4>
                    <p className="text-[14px] text-[#5C5C5C] tabular-nums mt-0.5">
                      {item.durationMinutes} min · {formatCurrencyBRL(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTreatment(item.id)}
                    className={`jb-editorial-link min-h-[44px] cursor-pointer ${isSelected ? 'text-[#7A5B24]' : ''}`}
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
