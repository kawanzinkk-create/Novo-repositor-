import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { BEFORE_BOOKING_CONTENT, PROTOCOL_SECTION_CONTENT, PROTOCOL_STEPS } from '../../data/content';
import { Treatment } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';
import { ATELIER_EASE } from '../MotionPrimitives';

interface ProtocolSectionProps {
  treatments: Treatment[];
  selectedTreatmentId: string;
  onSelectTreatment: (treatmentId: string) => void;
}

const DETAIL_ROWS = [
  { key: 'what', label: 'O que é' },
  { key: 'why', label: 'Para que serve' },
  { key: 'feel', label: 'O que você sente' },
] as const;

/**
 * As 7 etapas da limpeza, com o nome do curso e o mesmo passo em palavras de
 * todo dia. Toque numa etapa e ela abre: o que é, para que serve e o que se
 * sente. A primeira já vem aberta, para a pessoa entender o jeito de usar.
 * No fim, o que a cliente deve contar antes de marcar.
 */
export const ProtocolSection: React.FC<ProtocolSectionProps> = ({
  treatments,
  selectedTreatmentId,
  onSelectTreatment,
}) => {
  const [open, setOpen] = useState<number | null>(0);
  const extras = treatments.filter((t) => t.active).slice(1);

  return (
    <section id="tratamentos" className={`scroll-mt-16 ${SECTION_PADDING} jb-paper text-[#17201C]`}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
        <div className="lg:col-span-5 lg:sticky lg:top-24 self-start">
          <SectionHeading
            index="01"
            title={PROTOCOL_SECTION_CONTENT.title}
            description={PROTOCOL_SECTION_CONTENT.intro}
          />

          <div className="hidden lg:block mt-10 rounded-[16px] bg-[#1E332C] text-[#FFFFFF] p-6">
            <BeforeBooking dark />
          </div>
        </div>

        <ol className="lg:col-span-7 border-t-2 border-[#17201C]">
          {PROTOCOL_STEPS.map((step, i) => {
            const isOpen = open === i;
            const panelId = `etapa-${i + 1}`;
            return (
              <li key={step.technical} className="border-b border-[#DCD3C4]">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full min-h-[76px] py-4 flex items-center gap-4 sm:gap-6 text-left cursor-pointer group"
                >
                  <span
                    className={`font-display text-[30px] sm:text-[36px] font-semibold leading-none tabular-nums w-11 shrink-0 transition-colors ${
                      isOpen ? 'text-[#A8461F]' : 'text-[#8C8372] group-hover:text-[#A8461F]'
                    }`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-display text-[20px] sm:text-[23px] font-semibold tracking-[-0.015em] leading-tight">
                      {step.plain}
                    </span>
                    <span className="mt-1 block text-[14px] font-semibold text-[#59635D]">
                      No curso: {step.technical}
                    </span>
                  </span>
                  <span
                    className={`w-10 h-10 shrink-0 rounded-[10px] border inline-flex items-center justify-center transition-all duration-200 ${
                      isOpen
                        ? 'bg-[#17201C] border-[#17201C] text-[#FFFFFF] rotate-45'
                        : 'border-[#CFC4B2] text-[#17201C] group-hover:border-[#17201C]'
                    }`}
                    aria-hidden="true"
                  >
                    <Plus className="w-5 h-5" strokeWidth={2} />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: ATELIER_EASE }}
                      className="overflow-hidden"
                    >
                      <dl className="pb-6 pl-[60px] sm:pl-[68px] pr-2 grid gap-4">
                        {DETAIL_ROWS.map((row) => (
                          <div key={row.key}>
                            <dt className="text-[13px] font-bold text-[#A8461F]">{row.label}</dt>
                            <dd className="mt-1 text-[16px] leading-[1.6] text-[#2B3631]">{step[row.key]}</dd>
                          </div>
                        ))}
                      </dl>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>

        <div className="lg:hidden rounded-[16px] bg-[#1E332C] text-[#FFFFFF] p-6">
          <BeforeBooking dark />
        </div>

        {extras.length > 0 && (
          <div className="lg:col-span-7 lg:col-start-6 border-t-2 border-[#17201C] divide-y divide-[#DCD3C4]">
            <p className="py-4 font-display text-[20px] font-semibold">Outros serviços</p>
            {extras.map((item) => {
              const isSelected = item.id === selectedTreatmentId;
              return (
                <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-sans text-[16px] font-semibold">{item.name}</h3>
                    <p className="text-[14px] text-[#59635D] tabular-nums mt-0.5">
                      {item.durationMinutes} min · {formatCurrencyBRL(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTreatment(item.id)}
                    className={`jb-link text-[15px] cursor-pointer ${isSelected ? 'text-[#A8461F]' : ''}`}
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

/** O que a cliente deve contar antes. Fica no fundo verde, ao lado das etapas. */
const BeforeBooking: React.FC<{ dark?: boolean }> = () => (
  <div>
    <p className="font-display text-[21px] font-semibold leading-tight">{BEFORE_BOOKING_CONTENT.title}</p>
    <ul className="mt-4 grid gap-2.5">
      {BEFORE_BOOKING_CONTENT.items.map((item) => (
        <li key={item} className="flex gap-3 text-[15px] leading-[1.5] text-[#D5DDD7]">
          <span aria-hidden="true" className="mt-[9px] w-2 h-2 rounded-[2px] bg-[#E9A57F] shrink-0" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
    <p className="mt-4 text-[15px] leading-[1.5] text-[#FFFFFF] font-semibold">{BEFORE_BOOKING_CONTENT.note}</p>
  </div>
);
