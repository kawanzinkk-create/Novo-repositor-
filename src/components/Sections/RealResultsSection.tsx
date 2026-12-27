import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { REAL_MEDIA } from '../../config/siteConfig';
import { REAL_RESULTS_CONTENT } from '../../data/content';
import { ATELIER_EASE } from '../MotionPrimitives';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';

interface RealResultsSectionProps {
  onStartBooking?: () => void;
}

interface Photo {
  id: string;
  label: 'Antes' | 'Depois';
  caption: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Ponto da foto que fica no centro do quadrado (a área tratada). */
  focus: string;
}

interface Pair {
  tab: string;
  heading: string;
  caption: string;
  before: Photo;
  after: Photo;
}

const PAIRS: readonly Pair[] = [
  {
    ...REAL_RESULTS_CONTENT.pairs[0],
    before: {
      id: 'c1-antes',
      label: 'Antes',
      caption: 'Pele oleosa, com brilho e poros carregados, antes da limpeza.',
      src: REAL_MEDIA.pair2Before,
      alt: 'Antes da limpeza: testa e nariz com brilho de oleosidade e poros carregados',
      width: 900,
      height: 1200,
      focus: 'center 85%',
    },
    after: {
      id: 'c1-depois',
      label: 'Depois',
      caption: 'Menos brilho e poros mais limpos, logo depois da limpeza.',
      src: REAL_MEDIA.pair2After,
      alt: 'Depois da limpeza, mesma cliente: pele sem brilho de oleosidade e poros mais limpos',
      width: 900,
      height: 1200,
      focus: 'center 85%',
    },
  },
  {
    ...REAL_RESULTS_CONTENT.pairs[1],
    before: {
      id: 'c2-antes',
      label: 'Antes',
      caption: 'Cravos aparecendo no nariz, antes da limpeza.',
      src: REAL_MEDIA.pairBefore,
      alt: 'Antes da limpeza: nariz com cravos e poros carregados',
      width: 1200,
      height: 1600,
      focus: 'center 45%',
    },
    after: {
      id: 'c2-depois',
      label: 'Depois',
      caption: 'Nariz limpo e pele mais lisa, logo depois da limpeza.',
      src: REAL_MEDIA.pairAfter,
      alt: 'Depois da limpeza, mesma cliente: nariz limpo e pele mais lisa',
      width: 1324,
      height: 1600,
      focus: 'center 45%',
    },
  },
];

/**
 * Antes e depois lado a lado, do mesmo tamanho, recortados na área tratada.
 * Duas clientes em abas simples. Tocar numa foto abre ela inteira.
 */
export const RealResultsSection: React.FC<RealResultsSectionProps> = () => {
  const [pairIdx, setPairIdx] = useState(0);
  const [zoom, setZoom] = useState<Photo | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const pair = PAIRS[pairIdx];

  useEffect(() => {
    if (!zoom) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoom(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [zoom]);

  return (
    <section id="resultados" className={`scroll-mt-14 ${SECTION_PADDING} bg-[#FFFFFF] text-[#2B1620]`}>
      <div className="max-w-4xl mx-auto px-5 sm:px-8">
        <SectionHeading kicker={REAL_RESULTS_CONTENT.chapter} title={REAL_RESULTS_CONTENT.title} />

        {/* Abas simples, sublinhadas */}
        <div role="tablist" aria-label="Escolha a cliente" className="mt-5 flex gap-6 border-b border-[#F3DDE4]">
          {PAIRS.map((p, idx) => (
            <button
              key={p.tab}
              type="button"
              role="tab"
              aria-selected={pairIdx === idx}
              onClick={() => setPairIdx(idx)}
              className={`min-h-[44px] -mb-px border-b-2 text-[16px] font-semibold transition-colors cursor-pointer ${
                pairIdx === idx ? 'border-[#B81D57] text-[#2B1620]' : 'border-transparent text-[#6B4A57] hover:text-[#2B1620]'
              }`}
            >
              {p.tab}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={pair.tab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: ATELIER_EASE }}
          >
            <div className="mt-5 grid grid-cols-2 gap-2 sm:gap-4">
              {[pair.before, pair.after].map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setZoom(photo)}
                  aria-label={`Ampliar foto: ${photo.label.toLowerCase()}`}
                  className="relative aspect-square overflow-hidden rounded-[12px] bg-[#FBEFF3] cursor-zoom-in"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: photo.focus }}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute left-2 top-2 rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${
                      photo.label === 'Depois' ? 'bg-[#B81D57] text-[#FFFFFF]' : 'bg-[#FFFFFF] text-[#2B1620]'
                    }`}
                  >
                    {photo.label}
                  </span>
                </button>
              ))}
            </div>

            <p className="mt-5 font-display text-[22px] sm:text-[26px] font-medium leading-snug text-[#2B1620]">
              {pair.heading}
            </p>
            <p className="mt-2 text-[16px] leading-[1.6] text-[#4A2E3A] max-w-[56ch]">{pair.caption}</p>
          </motion.div>
        </AnimatePresence>

        <p className="mt-3 text-[14px] text-[#6B4A57]">{REAL_RESULTS_CONTENT.honestNote}</p>
      </div>

      {/* Foto inteira */}
      <AnimatePresence>
        {zoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={zoom.caption}
            className="fixed inset-0 z-50 bg-[#2B1620]/90 flex flex-col items-center justify-center p-4"
            onClick={() => setZoom(null)}
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setZoom(null)}
              aria-label="Fechar foto"
              className="absolute top-3 right-3 min-h-[48px] min-w-[48px] inline-flex items-center justify-center text-[#FFFFFF] cursor-pointer"
            >
              <X className="w-6 h-6" strokeWidth={1.6} />
            </button>
            <img
              src={zoom.src}
              alt={zoom.alt}
              width={zoom.width}
              height={zoom.height}
              decoding="async"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[78vh] w-auto max-w-full rounded-[12px] object-contain"
            />
            <p className="mt-3 max-w-md text-center text-[15px] text-[#F1DCE4]">{zoom.caption}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
