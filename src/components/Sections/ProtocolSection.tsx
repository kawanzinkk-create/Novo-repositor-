import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PROTOCOL_SECTION_CONTENT, SKIN_SIGNS_CONTENT } from '../../data/content';
import { Treatment } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';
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

export const ProtocolSection: React.FC<ProtocolSectionProps> = ({
  treatments,
  selectedTreatmentId,
  onSelectTreatment,
}) => {
  const activeTreatments = treatments.filter((t) => t.active);
  const primary = activeTreatments[0];
  const extras = activeTreatments.slice(1);

  if (!primary) return null;

  const parsedSteps = primary.steps.map((raw, index) => ({
    index,
    ...parseStepText(raw),
  }));

  return (
    <section
      id="tratamentos"
      className="scroll-mt-14 py-20 sm:py-24 bg-[#FFFFFF] text-[#111111]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
        {/* Informative, unmistakable top row */}
        <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5E5E5]">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#7A5B24] tabular-nums">
              {PROTOCOL_SECTION_CONTENT.chapter}
            </p>
            <h2 className="font-display text-[clamp(2rem,4vw,3rem)] font-medium text-[#111111] leading-[1.06] tracking-[-0.02em]">
              O que entra na sua <em className="italic font-medium text-[#7A5B24]">sessão</em>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onSelectTreatment(primary.id)}
            className="jb-editorial-link self-start md:self-auto min-h-[44px] py-1 shrink-0 cursor-pointer"
          >
            <span>{PROTOCOL_SECTION_CONTENT.ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.4} aria-hidden="true" />
          </button>
        </EditorialReveal>

        {/* Instantly scannable 2-column numbered editorial grid (nothing hidden!) */}
        <div id="protocolo" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
          {parsedSteps.map((step, idx) => (
            <EditorialReveal
              key={step.index}
              delay={idx * 0.04}
              className="space-y-3 pt-5 border-t border-[#E5E5E5]"
            >
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-display text-[2.25rem] leading-none font-medium text-[#7A5B24] tabular-nums">
                  0{step.index + 1}
                </span>
                <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#5C5C5C]">
                  Incluso
                </span>
              </div>
              <h3 className="font-sans text-[14px] font-semibold tracking-[0.06em] uppercase text-[#111111]">
                {step.title || `Etapa ${step.index + 1}`}
              </h3>
              <p className="text-[14px] leading-[1.7] text-[#5C5C5C]">{step.detail}</p>
            </EditorialReveal>
          ))}
        </div>

        {/* Calm bottom note tying skin issues + sensitivity care together */}
        <EditorialReveal className="pt-8 border-t border-[#E5E5E5] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#7A5B24]">
              {PROTOCOL_SECTION_CONTENT.mirrorHeading}
            </p>
            <p className="text-[14px] font-medium text-[#111111]">
              {SKIN_SIGNS_CONTENT.items.map((item) => item.technicalName).join(' · ')}.
            </p>
          </div>
          <p className="text-[13px] leading-relaxed text-[#5C5C5C] max-w-[46ch]">
            {PROTOCOL_SECTION_CONTENT.responsibilityNote}
          </p>
        </EditorialReveal>

        {extras.length > 0 && (
          <div className="pt-4 divide-y divide-[#E5E5E5] border-t border-[#E5E5E5]">
            {extras.map((item) => {
              const isSelected = item.id === selectedTreatmentId;
              return (
                <div
                  key={item.id}
                  className="py-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <h4 className="text-[14px] font-medium tracking-[0.08em] uppercase text-[#111111]">
                      {item.name}
                    </h4>
                    <p className="text-[12px] text-[#5C5C5C] tabular-nums mt-0.5">
                      {item.durationMinutes} min · {formatCurrencyBRL(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTreatment(item.id)}
                    className={`jb-editorial-link cursor-pointer ${
                      isSelected ? 'text-[#7A5B24]' : ''
                    }`}
                  >
                    Escolher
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
