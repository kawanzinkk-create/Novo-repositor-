import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Droplet, Feather, MoveHorizontal, Sparkles, X } from 'lucide-react';
import { REAL_MEDIA } from '../../config/siteConfig';
import { REAL_RESULTS_CONTENT } from '../../data/content';
import { ATELIER_EASE, EditorialReveal } from '../MotionPrimitives';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';
import { PrimaryButton } from '../Layout/PrimaryButton';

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

const NEW_CLIENT_BEFORE: LightboxEntry = {
  id: 'par2-antes',
  eyebrow: 'Antes',
  label: 'Antes da sessão',
  caption: 'Pele oleosa, com brilho e poros carregados, antes da limpeza.',
  src: REAL_MEDIA.pair2Before,
  alt: 'Antes da limpeza facial: testa e nariz com brilho de oleosidade e poros carregados',
  width: 900,
  height: 1200,
};

const NEW_CLIENT_AFTER: LightboxEntry = {
  id: 'par2-depois',
  eyebrow: 'Depois',
  label: 'Depois da sessão',
  caption: 'Menos brilho e poros mais limpos, logo depois da limpeza.',
  src: REAL_MEDIA.pair2After,
  alt: 'Depois da limpeza facial da mesma cliente: pele sem brilho de oleosidade e poros mais limpos',
  width: 900,
  height: 1200,
};

/** Os dois comparativos, na ordem das abas. O primeiro é o mais nítido. */
const PAIRS = [
  { before: NEW_CLIENT_BEFORE, after: NEW_CLIENT_AFTER, ...REAL_RESULTS_CONTENT.pairs[0] },
  { before: SAME_CLIENT_BEFORE, after: SAME_CLIENT_AFTER, ...REAL_RESULTS_CONTENT.pairs[1] },
] as const;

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

const POINT_ICONS = [Sparkles, Feather, Droplet];

export const RealResultsSection: React.FC<RealResultsSectionProps> = ({ onStartBooking }) => {
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [pairIdx, setPairIdx] = useState(0);
  const pair = PAIRS[pairIdx];
  const [touched, setTouched] = useState(false);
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
    <section id="resultados" className={`scroll-mt-14 ${SECTION_PADDING} bg-[#FFFFFF] text-[#2B1620]`}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading
          kicker={REAL_RESULTS_CONTENT.chapter}
          title={REAL_RESULTS_CONTENT.title}
          accent={REAL_RESULTS_CONTENT.titleAccent}
        />

        <div className="mt-6 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-center">
          {/* Comparativo de arrastar */}
          <div className="lg:col-span-7">
            <div
              role="tablist"
              aria-label="Escolha o antes e depois"
              className="mb-3 max-w-[520px] mx-auto lg:mx-0 inline-flex rounded-full bg-[#FFFFFF] p-1 shadow-[0_6px_18px_-10px_rgba(163,38,79,0.45)]"
            >
              {PAIRS.map((p, idx) => (
                <button
                  key={p.tab}
                  type="button"
                  role="tab"
                  aria-selected={pairIdx === idx}
                  onClick={() => {
                    setPairIdx(idx);
                    setSliderPos(50);
                  }}
                  className={`min-h-[44px] px-5 rounded-full text-[15px] font-semibold transition-colors cursor-pointer ${
                    pairIdx === idx ? 'jb-rose-bg text-[#FFFFFF]' : 'text-[#6B4A57] hover:text-[#A3264F]'
                  }`}
                >
                  {p.tab}
                </button>
              ))}
            </div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: ATELIER_EASE }}
              className="relative aspect-square sm:aspect-[4/5] w-full max-w-[520px] mx-auto lg:mx-0 overflow-hidden rounded-[24px] bg-[#2B1620] ring-1 ring-[#D4B47A]/50 shadow-[0_24px_50px_-24px_rgba(163,38,79,0.6)] select-none"
            >
              <img
                key={pair.after.id}
                src={pair.after.src}
                alt={pair.after.alt}
                width={pair.after.width}
                height={pair.after.height}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center pointer-events-none"
              />
              <div
                className="absolute inset-0 overflow-hidden pointer-events-none"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                <img
                  key={pair.before.id}
                  src={pair.before.src}
                  alt={pair.before.alt}
                  width={pair.before.width}
                  height={pair.before.height}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              {/* Linha e controle dourado de arrastar */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 w-[2px] bg-[#F9C9D8] shadow-[0_0_10px_rgba(0,0,0,0.5)] pointer-events-none"
                style={{ left: `${sliderPos}%` }}
              >
                <div
                  className={`absolute top-1/2 left-1/2 w-12 h-12 rounded-full jb-rose-bg text-[#FFFFFF] ring-4 ring-white/70 shadow-[0_6px_18px_rgba(0,0,0,0.35)] flex items-center justify-center ${
                    touched ? '-translate-x-1/2 -translate-y-1/2' : 'jb-nudge'
                  }`}
                >
                  <MoveHorizontal className="w-5 h-5" strokeWidth={2} />
                </div>
              </div>
              <span className="absolute top-3 left-3 rounded-full px-3 py-1 bg-[#FFFFFF] text-[#2B1620] text-[13px] font-semibold shadow pointer-events-none">
                Antes
              </span>
              <span className="absolute top-3 right-3 rounded-full px-3 py-1 jb-rose-bg text-[#FFFFFF] text-[13px] font-semibold shadow pointer-events-none">
                Depois
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={sliderPos}
                onChange={(e) => {
                  setTouched(true);
                  setSliderPos(Number(e.target.value));
                }}
                aria-label={`Comparar antes e depois, ${pair.tab}`}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
              />
            </motion.div>
            <div className="mt-3 max-w-[520px] mx-auto lg:mx-0 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[14px] text-[#6B4A57]">
              <span>{REAL_RESULTS_CONTENT.dragHint}</span>
              <span className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setLightboxItem(pair.before)}
                  className="min-h-[44px] text-[#2B1620] underline underline-offset-4 hover:text-[#A3264F] cursor-pointer"
                >
                  Ampliar antes
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxItem(pair.after)}
                  className="min-h-[44px] text-[#2B1620] underline underline-offset-4 hover:text-[#A3264F] cursor-pointer"
                >
                  Ampliar depois
                </button>
              </span>
            </div>
          </div>

          {/* O que muda */}
          <div className="lg:col-span-5">
            <EditorialReveal>
              <p className="font-display text-[22px] font-medium text-[#2B1620] leading-snug">
                {pair.heading}
              </p>
              <p className="mt-2 text-[15px] leading-[1.6] text-[#6B4A57]">
                {pair.caption} {REAL_RESULTS_CONTENT.honestNote}
              </p>
            </EditorialReveal>

            <ul className="mt-5 space-y-3">
              {REAL_RESULTS_CONTENT.points.map((point, idx) => {
                const Icon = POINT_ICONS[idx % POINT_ICONS.length];
                return (
                  <motion.li
                    key={point.title}
                    initial={{ opacity: 0, x: 16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.5, delay: idx * 0.1, ease: ATELIER_EASE }}
                    className="jb-card flex items-start gap-3.5 p-4"
                  >
                    <span className="w-10 h-10 shrink-0 rounded-full bg-[#FBE3EA] text-[#A3264F] flex items-center justify-center">
                      <Icon className="w-5 h-5" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[16px] font-semibold text-[#2B1620]">{point.title}</p>
                      <p className="mt-0.5 text-[15px] leading-[1.5] text-[#6B4A57]">{point.text}</p>
                    </div>
                  </motion.li>
                );
              })}
            </ul>

            <PrimaryButton onClick={onStartBooking} full className="mt-6 sm:w-auto">
              {REAL_RESULTS_CONTENT.ctaLabel}
            </PrimaryButton>
          </div>
        </div>

        {/* Outros atendimentos: fileira que arrasta para o lado no celular */}
        <div className="mt-10 sm:mt-14">
          <p className="text-[17px] font-semibold text-[#2B1620]">{REAL_RESULTS_CONTENT.otherHeading}</p>
          <div className="mt-3 -mx-5 px-5 sm:mx-0 sm:px-0 pb-2 flex sm:grid sm:grid-cols-2 gap-3 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory">
            {INDIVIDUAL_ITEMS.map((item) => (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                whileTap={{ scale: 0.98 }}
                className="jb-card snap-start shrink-0 w-[80%] sm:w-auto text-left group cursor-pointer flex items-center gap-4 p-3"
              >
                <div className="w-20 sm:w-24 aspect-[3/4] shrink-0 overflow-hidden rounded-[14px] bg-[#FBEFF3]">
                  <img
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center group-hover:scale-[1.05] transition-transform duration-500 ease-out"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold text-[#2B1620]">{item.label}</span>
                  <p className="mt-1 text-[14px] leading-[1.5] text-[#6B4A57]">{item.caption}</p>
                  <span className="mt-1.5 inline-block text-[14px] font-medium text-[#A3264F] underline underline-offset-4">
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
            className="fixed inset-0 z-50 bg-[#2B1620]/82 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setLightboxItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.24, ease: ATELIER_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FFFFFF] rounded-[24px] max-w-lg w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 space-y-4 text-[#2B1620]"
            >
              <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#F3DDE4]">
                <div>
                  <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#A3264F]">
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
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#2B1620] hover:text-[#A3264F] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.4} />
                </button>
              </div>

              <div className="aspect-[3/4] w-full overflow-hidden rounded-[16px] bg-[#FBEFF3]">
                <img
                  src={lightboxItem.src}
                  alt={lightboxItem.alt}
                  width={lightboxItem.width}
                  height={lightboxItem.height}
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <p className="text-[15px] leading-relaxed text-[#6B4A57]">{lightboxItem.caption}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
