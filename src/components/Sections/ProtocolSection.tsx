import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { BEFORE_BOOKING_CONTENT, PROTOCOL_SECTION_CONTENT, PROTOCOL_STEPS } from '../../data/content';
import { Treatment } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';
import { PrimaryButton } from '../Layout/PrimaryButton';
import { SECTION_PADDING, SectionHeading, Watermark, GoldDivider } from '../Layout/SectionHeading';
import { ATELIER_EASE } from '../MotionPrimitives';

interface ProtocolSectionProps {
  treatments: Treatment[];
  selectedTreatmentId: string;
  onSelectTreatment: (treatmentId: string) => void;
  onStartBooking?: () => void;
}

const DETAIL_ROWS = [
  { key: 'gain', label: 'O que você ganha' },
  { key: 'craft', label: 'O que entra de técnica' },
  { key: 'feel', label: 'Como você se sente' },
] as const;

/**
 * A sessão em 4 momentos (as 7 etapas do curso), em fundo preto. Preço grande em dourado no topo.
 * Cada etapa: número em Playfair dourado, o passo em palavras simples e o
 * nome do curso embaixo. Toque para abrir o que é, para que serve e o que
 * se sente. A primeira já vem aberta.
 */
export const ProtocolSection: React.FC<ProtocolSectionProps> = ({
  treatments,
  selectedTreatmentId,
  onSelectTreatment,
  onStartBooking,
}) => {
  const [open, setOpen] = useState<number | null>(0);
  const active = treatments.filter((t) => t.active);
  const primary = active[0];
  const extras = active.slice(1);
  const price = primary?.price ?? 70;
  const minutes = primary?.durationMinutes ?? 60;

  return (
    <section id="tratamentos" className={`relative scroll-mt-20 ${SECTION_PADDING} jb-night text-[#FFFFFF] overflow-hidden`}>
      <GoldDivider className="absolute top-0 inset-x-0 z-10" />
      <Watermark tone="dark" className="-right-32 top-10 w-[560px] h-[560px]" />

      <div className="relative max-w-6xl mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
        <div className="lg:col-span-5 lg:sticky lg:top-28 self-start">
          <SectionHeading
            index="01"
            label={PROTOCOL_SECTION_CONTENT.chapter}
            title={PROTOCOL_SECTION_CONTENT.title}
            accent={PROTOCOL_SECTION_CONTENT.titleAccent}
            tone="dark"
          />

          <div className="mt-8 pb-8 border-b border-white/10 flex items-baseline flex-wrap gap-x-4 gap-y-1">
            <span className="font-display text-[64px] leading-none font-medium text-[#C9A46A] tabular-nums">
              {formatCurrencyBRL(price)}
            </span>
            <span className="text-[15px] text-[#C9C4BA]">
              {minutes === 60 ? 'cerca de 1 hora' : `cerca de ${minutes} minutos`} · paga só no dia
            </span>
          </div>

          <p className="mt-8 text-[17px] leading-[1.7] text-[#C9C4BA]">{PROTOCOL_SECTION_CONTENT.intro}</p>

          {onStartBooking && (
            <PrimaryButton onClick={onStartBooking} variant="gold" full className="mt-10 hidden lg:inline-flex">
              {PROTOCOL_SECTION_CONTENT.ctaLabel}
            </PrimaryButton>
          )}
        </div>

        <div className="lg:col-span-7">
          <ol className="border-t border-white/10">
            {PROTOCOL_STEPS.map((step, i) => {
              const isOpen = open === i;
              const panelId = `etapa-${i + 1}`;
              return (
                <li key={step.technical} className="border-b border-white/10">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="w-full py-6 flex items-start gap-5 sm:gap-8 text-left cursor-pointer group"
                  >
                    <span className="font-display text-[26px] sm:text-[30px] leading-[1.1] text-[#C9A46A] tabular-nums w-9 shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-display text-[23px] sm:text-[27px] font-medium leading-[1.2] text-[#FFFFFF] group-hover:text-[#E9D5B0] transition-colors">
                        {step.plain}
                      </span>
                      <span className="mt-1.5 block text-[14px] text-[#A8A39A]">Etapas do curso: {step.technical}</span>
                    </span>
                    <Plus
                      className={`mt-1.5 w-6 h-6 shrink-0 text-[#C9A46A] transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}
                      strokeWidth={1.2}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.32, ease: ATELIER_EASE }}
                        className="overflow-hidden"
                      >
                        <dl className="pb-8 pl-[56px] sm:pl-[68px] pr-2 grid gap-5">
                          {DETAIL_ROWS.map((row) => (
                            <div key={row.key}>
                              <dt className="text-[14px] font-medium text-[#C9A46A]">{row.label}</dt>
                              <dd className="mt-1 text-[16px] leading-[1.7] text-[#D9D4CA]">{step[row.key]}</dd>
                            </div>
                          ))}
                          {step.note && (
                            <p className="border-l border-[#C9A46A] pl-4 text-[15px] leading-[1.6] text-[#E8E4DC]">
                              {step.note}
                            </p>
                          )}
                        </dl>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>

          {/* Antes de marcar */}
          <div className="mt-12 border border-[#C9A46A]/35 bg-[#141317] p-6 sm:p-8">
            <p className="font-display text-[24px] font-medium leading-tight">
              Antes de marcar, <em className="jb-accent jb-accent--light">me conta</em> se você
            </p>
            <ul className="mt-5 grid gap-3">
              {BEFORE_BOOKING_CONTENT.items.map((item) => (
                <li key={item} className="flex gap-3 text-[16px] leading-[1.6] text-[#D9D4CA]">
                  <span aria-hidden="true" className="mt-[10px] w-1.5 h-1.5 rotate-45 bg-[#C9A46A] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 pt-5 border-t border-white/10 text-[15px] leading-[1.6] text-[#FFFFFF]">
              {BEFORE_BOOKING_CONTENT.note}
            </p>
          </div>

          {onStartBooking && (
            <PrimaryButton onClick={onStartBooking} variant="gold" full className="mt-10 lg:hidden">
              {PROTOCOL_SECTION_CONTENT.ctaLabel}
            </PrimaryButton>
          )}

          {extras.length > 0 && (
            <div className="mt-12 border-t border-white/10 divide-y divide-white/10">
              <p className="py-5 font-display text-[22px] font-medium">Outros serviços</p>
              {extras.map((item) => {
                const isSelected = item.id === selectedTreatmentId;
                return (
                  <div key={item.id} className="py-5 flex items-center justify-between gap-4">
                    <div>
                      <h3 className="font-sans text-[16px] font-medium">{item.name}</h3>
                      <p className="text-[14px] text-[#A8A39A] tabular-nums mt-0.5">
                        {item.durationMinutes} min · {formatCurrencyBRL(item.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectTreatment(item.id)}
                      className={`jb-link jb-link--light text-[15px] cursor-pointer ${isSelected ? 'text-[#C9A46A]' : ''}`}
                    >
                      Marcar
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
