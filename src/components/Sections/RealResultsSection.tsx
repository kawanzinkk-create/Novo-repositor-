import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Maximize2, MoveHorizontal, X } from 'lucide-react';
import { REAL_MEDIA } from '../../config/siteConfig';
import { REAL_RESULTS_CONTENT } from '../../data/content';
import { ATELIER_EASE, EditorialReveal } from '../MotionPrimitives';

interface RealResultsSectionProps {
  onNextSection: () => void;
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
  caption: 'Poros mais carregados e cravos visíveis no nariz.',
  src: REAL_MEDIA.pairBefore,
  alt: 'Antes da limpeza facial da mesma cliente, mostrando cravos e poros carregados no nariz',
  width: 1200,
  height: 1600,
};

const SAME_CLIENT_AFTER: LightboxEntry = {
  id: 'par-depois',
  eyebrow: 'Depois',
  label: 'Depois da sessão',
  caption: 'Poros livres, textura lisa e pele mais uniforme.',
  src: REAL_MEDIA.pairAfter,
  alt: 'Depois da limpeza facial da mesma cliente, mostrando nariz mais limpo e pele mais uniforme',
  width: 1324,
  height: 1600,
};

const FINISHED_ITEM: LightboxEntry = {
  id: 'finalizacao',
  eyebrow: 'Pele finalizada',
  label: 'Rosto calmo após a máscara',
  caption: 'Foto tirada logo ao terminar a sessão, já com a pele hidratada e descansada.',
  src: REAL_MEDIA.finishedSkin,
  alt: 'Pele finalizada após limpeza facial a domicílio',
  width: 1200,
  height: 1600,
};

const INDIVIDUAL_ITEMS: readonly LightboxEntry[] = [
  {
    id: 'avaliacao',
    eyebrow: 'Atendimento individual',
    label: 'Pele pronta para renovar',
    caption: 'Cravos acumulados e textura mais irregular antes de começar o preparo.',
    src: REAL_MEDIA.beforeCleanse,
    alt: 'Avaliação inicial da pele com cravos visíveis',
    width: 1200,
    height: 1600,
  },
  {
    id: 'extracao',
    eyebrow: 'Atendimento individual',
    label: 'Cuidado logo após a extração',
    caption: 'A vermelhidão leve faz parte do processo e logo cede espaço à maciez.',
    src: REAL_MEDIA.extractionStage,
    alt: 'Limpeza facial logo após a extração',
    width: 1200,
    height: 1600,
  },
];

export const RealResultsSection: React.FC<RealResultsSectionProps> = ({ onNextSection }) => {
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
    <section
      id="resultados"
      className="scroll-mt-14 py-20 sm:py-24 bg-[#F4F2EE] text-[#111111]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
        {/* Bold, informative asymmetric intro */}
        <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#7A5B24]">
              {REAL_RESULTS_CONTENT.chapter}
            </p>
            <h2 className="font-display text-[clamp(2.2rem,4.6vw,3.5rem)] font-medium text-[#111111] leading-[1.03] tracking-[-0.02em]">
              Cravos fora. <em className="italic font-medium text-[#7A5B24]">Poros livres.</em>
            </h2>
          </div>
          <p className="text-[14px] leading-[1.7] text-[#5C5C5C] max-w-[36ch]">
            {REAL_RESULTS_CONTENT.description}
          </p>
        </EditorialReveal>

        {/* Scroll-stopping interactive Before & After slider + key visual takeaways */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="relative aspect-[4/5] w-full max-w-[560px] mx-auto lg:mx-0 overflow-hidden bg-[#111111] border border-[#111111]/20 select-none">
              {/* Base layer: AFTER */}
              <img
                src={SAME_CLIENT_AFTER.src}
                alt={SAME_CLIENT_AFTER.alt}
                width={SAME_CLIENT_AFTER.width}
                height={SAME_CLIENT_AFTER.height}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center pointer-events-none"
              />

              {/* Clipped top layer: BEFORE */}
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

              {/* Clean divider handle */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 w-px bg-[#FFFFFF] shadow-[0_0_8px_rgba(0,0,0,0.45)] pointer-events-none"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-[#111111] text-[#FFFFFF] border border-[#FFFFFF] flex items-center justify-center">
                  <MoveHorizontal className="w-4 h-4" strokeWidth={1.4} />
                </div>
              </div>

              {/* Labels */}
              <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#FFFFFF]/95 text-[#111111] text-[11px] font-medium tracking-[0.16em] uppercase pointer-events-none">
                Antes
              </span>
              <span className="absolute top-3 right-3 px-2.5 py-1 bg-[#111111] text-[#FFFFFF] text-[11px] font-medium tracking-[0.16em] uppercase pointer-events-none">
                Depois
              </span>

              {/* Accessible native range input driving drag + keyboard */}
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

            <div className="flex flex-wrap items-center justify-between gap-3 max-w-[560px] mx-auto lg:mx-0 text-[11px] font-medium tracking-[0.12em] uppercase text-[#5C5C5C]">
              <span>Arraste a linha para comparar</span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setLightboxItem(SAME_CLIENT_BEFORE)}
                  className="text-[#111111] underline underline-offset-4 hover:text-[#7A5B24] cursor-pointer"
                >
                  Ampliar antes
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxItem(SAME_CLIENT_AFTER)}
                  className="text-[#111111] underline underline-offset-4 hover:text-[#7A5B24] cursor-pointer"
                >
                  Ampliar depois
                </button>
              </div>
            </div>
          </div>

          {/* Right: 3 clear scannable impact points */}
          <EditorialReveal delay={0.08} className="lg:col-span-5 space-y-7">
            <div className="space-y-2 border-b border-[#D8D3CA] pb-6">
              <p className="font-display text-[1.45rem] font-medium text-[#111111] leading-snug">
                Mesma cliente. Sem filtro.
              </p>
              <p className="text-[14px] leading-[1.7] text-[#5C5C5C]">
                {REAL_RESULTS_CONTENT.pairCaption}
              </p>
            </div>

            <ul className="space-y-5">
              <li className="flex items-baseline gap-4">
                <span className="font-display text-xl text-[#7A5B24] tabular-nums shrink-0">01</span>
                <div>
                  <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#111111]">
                    Nariz e queixo livres
                  </p>
                  <p className="text-[13px] text-[#5C5C5C] leading-relaxed mt-0.5">
                    Os pontinhos escuros que incomodam no espelho saem com delicadeza.
                  </p>
                </div>
              </li>
              <li className="flex items-baseline gap-4">
                <span className="font-display text-xl text-[#7A5B24] tabular-nums shrink-0">02</span>
                <div>
                  <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#111111]">
                    Textura uniforme
                  </p>
                  <p className="text-[13px] text-[#5C5C5C] leading-relaxed mt-0.5">
                    A pele perde o aspecto áspero e a maquiagem assenta melhor.
                  </p>
                </div>
              </li>
              <li className="flex items-baseline gap-4">
                <span className="font-display text-xl text-[#7A5B24] tabular-nums shrink-0">03</span>
                <div>
                  <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-[#111111]">
                    Brilho controlado
                  </p>
                  <p className="text-[13px] text-[#5C5C5C] leading-relaxed mt-0.5">
                    Equilíbrio natural sem ressecar nem repuxar.
                  </p>
                </div>
              </li>
            </ul>

            <div className="pt-2 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onNextSection}
                className="min-h-[48px] px-7 bg-[#111111] text-[#FFFFFF] text-[11px] font-medium tracking-[0.16em] uppercase rounded-none inline-flex items-center gap-2.5 hover:bg-[#7A5B24] transition-colors cursor-pointer"
              >
                <span>{REAL_RESULTS_CONTENT.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.4} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setLightboxItem(FINISHED_ITEM)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.14em] uppercase text-[#111111] underline underline-offset-4 hover:text-[#7A5B24] transition-colors cursor-pointer min-h-[44px]"
              >
                <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.4} aria-hidden="true" />
                <span>Ver rosto finalizado</span>
              </button>
            </div>
          </EditorialReveal>
        </div>

        {/* Extra individual records cleanly separated */}
        <div className="pt-8 border-t border-[#D8D3CA] space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#5C5C5C]">
              {REAL_RESULTS_CONTENT.otherHeading}
            </p>
            <p className="text-[12px] text-[#5C5C5C]">
              Fotos individuais de outros atendimentos
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {INDIVIDUAL_ITEMS.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: ATELIER_EASE }}
                className="text-left group cursor-pointer flex items-center gap-4 p-3 bg-[#FFFFFF] border border-[#D8D3CA] hover:border-[#111111] transition-colors focus-visible:outline-1 focus-visible:outline-[#111111]"
              >
                <div className="w-24 sm:w-28 aspect-[3/4] shrink-0 overflow-hidden bg-[#F4F2EE] border border-[#E5E5E5]">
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

                <div className="min-w-0 flex-1 space-y-1.5">
                  <span className="block text-[12px] font-medium tracking-[0.12em] uppercase text-[#111111]">
                    {item.label}
                  </span>
                  <p className="text-[13px] leading-[1.55] text-[#5C5C5C]">{item.caption}</p>
                  <span className="inline-block pt-1 text-[11px] font-medium tracking-[0.14em] uppercase text-[#7A5B24] underline underline-offset-4">
                    Ampliar foto
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Sharp lightbox */}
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
                  <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#7A5B24] tabular-nums">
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

              <p className="text-[13px] leading-relaxed text-[#5C5C5C]">{lightboxItem.caption}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
