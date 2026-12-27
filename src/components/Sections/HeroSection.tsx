import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { REAL_MEDIA } from '../../config/siteConfig';
import { HERO_CONTENT } from '../../data/content';
import { buildDirectContactWhatsAppUrl } from '../../services/whatsapp';
import { StudioSettings, Treatment } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';
import { ButterflyMark } from '../ButterflyMark';
import { ATELIER_EASE } from '../MotionPrimitives';

interface HeroSectionProps {
  settings: StudioSettings;
  primaryTreatment?: Treatment;
  onStartBooking: () => void;
  onScrollDown?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  primaryTreatment,
  onStartBooking,
  onScrollDown,
}) => {
  const durationMinutes = primaryTreatment?.durationMinutes ?? 60;
  const price = primaryTreatment?.price ?? 70;

  return (
    <section
      id="inicio"
      className="relative bg-[#111111] text-[#FFFFFF] min-h-[100svh] pt-14 flex flex-col justify-between overflow-x-clip"
    >
      {/* Subtle top hairline coordinate bar */}
      <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 sm:pt-8 flex items-center justify-between gap-4 text-[11px] font-medium tracking-[0.18em] uppercase text-[#D4D4D4]">
        <span className="inline-flex items-center gap-2">
          <ButterflyMark className="w-3.5 h-3.5 text-[#D4B47A]" />
          <span>São Paulo</span>
        </span>
        <span className="h-px flex-1 max-w-[180px] bg-white/15 hidden md:block" aria-hidden="true" />
        <span className="hidden sm:inline tabular-nums">Atendimento individual</span>
      </div>

      {/* Flagship asymmetric cover split */}
      <div className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: ATELIER_EASE }}
          className="lg:col-span-6 space-y-6 sm:space-y-7 text-center lg:text-left"
        >
          <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#D4B47A]">
            {HERO_CONTENT.eyebrow} · {settings.professionalName}
          </p>

          <h1 className="font-display text-[clamp(2.85rem,7.2vw,5.6rem)] leading-[0.96] tracking-[-0.02em] font-medium text-[#FFFFFF]">
            Limpeza de Pele{' '}
            <span className="italic font-medium text-[#E7D8B8] block sm:inline">Completa</span>
          </h1>

          <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 py-4 border-t border-b border-white/15 text-[13px] sm:text-[14px] tabular-nums">
            <span className="font-semibold text-[#FFFFFF] text-[18px] sm:text-[19px]">
              {formatCurrencyBRL(price)}
            </span>
            <span aria-hidden="true" className="text-white/25">/</span>
            <span className="text-[#D4D4D4]">{durationMinutes} minutos</span>
            <span aria-hidden="true" className="text-white/25">/</span>
            <span className="text-[#E7D8B8]">Sem sinal · Pix ou dinheiro</span>
          </div>

          <p className="text-[14px] sm:text-[15px] leading-[1.75] text-[#D4D4D4] max-w-[44ch] mx-auto lg:mx-0">
            {HERO_CONTENT.description}
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 sm:gap-8 pt-2">
            <button
              type="button"
              onClick={onStartBooking}
              className="min-h-[48px] px-8 bg-[#FFFFFF] text-[#111111] text-[11px] font-medium tracking-[0.18em] uppercase rounded-none inline-flex items-center gap-2.5 hover:bg-[#E7D8B8] transition-colors cursor-pointer"
            >
              <span>{HERO_CONTENT.primaryCta}</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.4} aria-hidden="true" />
            </button>

            <a
              href={buildDirectContactWhatsAppUrl(settings)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] py-2 text-[12px] font-medium tracking-[0.14em] uppercase text-[#FFFFFF] underline underline-offset-6 decoration-white/60 hover:text-[#E7D8B8] hover:decoration-[#E7D8B8] transition-colors"
            >
              {HERO_CONTENT.secondaryCta}
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.12, ease: ATELIER_EASE }}
          className="lg:col-span-6 flex justify-center lg:justify-end"
        >
          <figure className="w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[460px] space-y-3">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#1B1B1B] border border-white/15">
              <img
                src={REAL_MEDIA.finishedSkin}
                alt="Registro real sem filtro de pele finalizada após limpeza facial feita por Julia Sbampato"
                width={1200}
                height={1600}
                fetchPriority="high"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <figcaption className="flex items-center justify-between gap-3 text-[11px] font-medium tracking-[0.12em] uppercase text-[#D4D4D4]">
              <span>{HERO_CONTENT.photoCaption}</span>
              <button
                type="button"
                onClick={() => onScrollDown?.()}
                className="text-[#E7D8B8] underline underline-offset-4 hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                {HERO_CONTENT.photoLinkLabel}
              </button>
            </figcaption>
          </figure>
        </motion.div>
      </div>

      {/* Minimal vertical scroll cue anchoring transition to light results band */}
      <div className="w-full pb-6 sm:pb-8 flex justify-center">
        <button
          type="button"
          onClick={() => onScrollDown?.()}
          aria-label="Rolar para baixo"
          className="flex flex-col items-center gap-2.5 text-[11px] font-medium tracking-[0.18em] uppercase text-[#D4D4D4] hover:text-[#FFFFFF] transition-colors cursor-pointer min-h-[44px]"
        >
          <span>Rolar para baixo</span>
          <span
            aria-hidden="true"
            className="relative block w-px h-9 bg-white/20 overflow-hidden"
          >
            <span className="absolute inset-0 bg-[#E7D8B8] jb-scroll-pulse" />
          </span>
        </button>
      </div>
    </section>
  );
};
