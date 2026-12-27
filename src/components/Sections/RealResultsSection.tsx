import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MoveHorizontal, X } from 'lucide-react';
import { REAL_MEDIA } from '../../config/siteConfig';
import { REAL_RESULTS_CONTENT } from '../../data/content';
import { ATELIER_EASE, EditorialReveal } from '../MotionPrimitives';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';

interface RealResultsSectionProps {
  onStartBooking: () => void;
}

interface LightboxEntry {
  id: string;
  eyebrow: string;
  label: string;
  caption: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}

const SAME_CLIENT_BEFORE: LightboxEntry = {
  id: 'par-antes',
  eyebrow: 'Antes',
  label: 'Antes da sessão',
  caption: 'Cravos aparecendo no nariz, antes da limpeza.',
  src: REAL_MEDIA.pairBefore,
  alt: 'Antes da limpeza facial da mesma cliente, mostrando cravos e poros carregados no nariz',
  width: 1200,
  height: 1600,
};

const SAME_CLIENT_AFTER: LightboxEntry = {
  id: 'par-depois',
  eyebrow: 'Depois',
  label: 'Depois da sessão',
  caption: 'Nariz limpo e pele mais lisa, logo depois da limpeza.',
  src: REAL_MEDIA.pairAfter,
  alt: 'Depois da limpeza facial da mesma cliente, mostrando nariz mais limpo e pele mais uniforme',
  width: 1324,
  height: 1600,
};

const INDIVIDUAL_ITEMS: readonly LightboxEntry[] = [
  {
    id: 'avaliacao',
    eyebrow: 'Outro atendimento',
    label: 'Antes de começar',
    caption: 'Cravos acumulados e pele mais áspera, antes da limpeza.',
    src: REAL_MEDIA.beforeCleanse,
    alt: 'Avaliação inicial da pele com cravos visíveis',
    width: 1200,
    height: 1600,
  },
  {
    id: 'extracao',
    eyebrow: 'Outro atendimento',
    label: 'Logo depois de tirar os cravos',
    caption: 'A pele fica um pouco vermelha logo depois de tirar os cravos. É normal e passa.',
    src: REAL_MEDIA.extractionStage,
    alt: 'Limpeza facial logo após a extração',
    width: 1200,
    height: 1600,
  },
];

export const RealResultsSection: React.FC<RealResultsSectionProps> = ({ onStartBooking }) => {
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [lightboxItem, setLightboxItem] = useState<LightboxEntry | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!lightboxItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxItem]);

  return (
    <section id="resultados" className={`scroll-mt-14 ${SECTION_PADDING} bg-[#F4F2EE] text-[#111111]`}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading kicker={REAL_RESULTS_CONTENT.chapter} title={REAL_RESULTS_CONTENT.title} />

        <div className="mt-6 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Comparativo de arrastar */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[4/5] w-full max-w-[520px] mx-auto lg:mx-0 overflow-hidden bg-[#111111] border border-[#111111]/20 select-none">
              <img
                src={SAME_CLIENT_AFTER.src}
                alt={SAME_CLIENT_AFTER.alt}
                width={SAME_CLIENT_AFTER.width}
                height={SAME_CLIENT_AFTER.height}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center pointer-events-none"
              />
              <div
                className="absolute inset-0 overflow-hidden pointer-events-none"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                <img
                  src={SAME_CLIENT_BEFORE.src}
                  alt={SAME_CLIENT_BEFORE.alt}
                  width={SAME_CLIENT_BEFORE.width}
                  height={SAME_CLIENT_BEFORE.height}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-y-0 w-px bg-[#FFFFFF] shadow-[0_0_8px_rgba(0,0,0,0.45)] pointer-events-none"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 bg-[#111111] text-[#FFFFFF] border border-[#FFFFFF] flex items-center justify-center">
                  <MoveHorizontal className="w-4 h-4" strokeWidth={1.6} />
                </div>
              </div>
              <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#FFFFFF]/95 text-[#111111] text-[13px] font-semibold pointer-events-none">
                Antes
              </span>
              <span className="absolute top-3 right-3 px-2.5 py-1 bg-[#111111] text-[#FFFFFF] text-[13px] font-semibold pointer-events-none">
                Depois
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                aria-label="Comparar foto antes e depois da mesma cliente"
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
              />
            </div>
            <div className="mt-3 max-w-[520px] mx-auto lg:mx-0 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[14px] text-[#5C5C5C]">
              <span>{REAL_RESULTS_CONTENT.dragHint}</span>
              <span className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setLightboxItem(SAME_CLIENT_BEFORE)}
                  className="min-h-[44px] text-[#111111] underline underline-offset-4 hover:text-[#7A5B24] cursor-pointer"
                >
                  Ampliar antes
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxItem(SAME_CLIENT_AFTER)}
                  className="min-h-[44px] text-[#111111] underline underline-offset-4 hover:text-[#7A5B24] cursor-pointer"
                >
                  Ampliar depois
                </button>
              </span>
            </div>
          </div>

          {/* O que muda */}
          <EditorialReveal delay={0.08} className="lg:col-span-5">
            <p className="font-display text-[22px] font-medium text-[#111111] leading-snug">
              {REAL_RESULTS_CONTENT.sameClient}
            </p>
            <p className="mt-2 text-[16px] leading-[1.6] text-[#5C5C5C]">
              {REAL_RESULTS_CONTENT.pairCaption} {REAL_RESULTS_CONTENT.honestNote}
            </p>

            <ul className="mt-6 space-y-4">
              {REAL_RESULTS_CONTENT.points.map((point) => (
                <li key={point.title} className="pl-4 border-l-2 border-[#7A5B24]">
                  <p className="text-[17px] font-semibold text-[#111111]">{point.title}</p>
                  <p className="mt-0.5 text-[16px] leading-[1.55] text-[#5C5C5C]">{point.text}</p>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={onStartBooking}
              className="mt-7 w-full sm:w-auto min-h-[52px] px-8 bg-[#111111] text-[#FFFFFF] text-[16px] font-semibold inline-flex items-center justify-center hover:bg-[#7A5B24] transition-colors cursor-pointer"
            >
              {REAL_RESULTS_CONTENT.ctaLabel}
            </button>
          </EditorialReveal>
        </div>

        {/* Outras clientes: fileira que arrasta para o lado no celular */}
        <div className="mt-10 sm:mt-14">
          <p className="text-[17px] font-semibold text-[#111111]">{REAL_RESULTS_CONTENT.otherHeading}</p>
          <div className="mt-3 -mx-5 px-5 sm:mx-0 sm:px-0 flex sm:grid sm:grid-cols-2 gap-3 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory">
            {INDIVIDUAL_ITEMS.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: ATELIER_EASE }}
                className="snap-start shrink-0 w-[78%] sm:w-auto text-left group cursor-pointer flex items-center gap-4 p-3 bg-[#FFFFFF] border border-[#D8D3CA] hover:border-[#111111] transition-colors"
              >
                <div className="w-20 sm:w-24 aspect-[3/4] shrink-0 overflow-hidden bg-[#F4F2EE]">
                  <img
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold text-[#111111]">{item.label}</span>
                  <p className="mt-1 text-[14px] leading-[1.5] text-[#5C5C5C]">{item.caption}</p>
                  <span className="mt-1.5 inline-block text-[14px] text-[#7A5B24] underline underline-offset-4">
                    Ver foto
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Foto ampliada */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="result-lightbox-title"
            className="fixed inset-0 z-50 bg-[#111111]/82 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setLightboxItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.24, ease: ATELIER_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FFFFFF] border border-[#111111] max-w-lg w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-4 text-[#111111]"
            >
              <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#E5E5E5]">
                <div>
                  <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#7A5B24]">
                    {lightboxItem.eyebrow}
                  </p>
                  <h3 id="result-lightbox-title" className="font-display text-2xl font-medium">
                    {lightboxItem.label}
                  </h3>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  aria-label="Fechar foto"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#111111] hover:text-[#7A5B24] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.4} />
                </button>
              </div>

              <div className="aspect-[3/4] w-full overflow-hidden bg-[#F4F2EE] border border-[#E5E5E5]">
                <img
                  src={lightboxItem.src}
                  alt={lightboxItem.alt}
                  width={lightboxItem.width}
                  height={lightboxItem.height}
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <p className="text-[15px] leading-relaxed text-[#5C5C5C]">{lightboxItem.caption}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
