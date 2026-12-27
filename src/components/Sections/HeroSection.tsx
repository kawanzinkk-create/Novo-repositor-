import React from 'react';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { REAL_MEDIA } from '../../config/siteConfig';
import { formatNeighborhoodList, JULIA_INFO } from '../../config/juliaInfo';
import { HERO_CONTENT } from '../../data/content';
import { buildDirectContactWhatsAppUrl } from '../../services/whatsapp';
import { StudioSettings, Treatment } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';
import { ATELIER_EASE } from '../MotionPrimitives';

interface HeroSectionProps {
  settings: StudioSettings;
  primaryTreatment?: Treatment;
  onStartBooking: () => void;
}

/** Frase de onde ela atende. Só cita bairros ou região depois que a Julia confirmar. */
function buildAreaLine(): string {
  if (JULIA_INFO.neighborhoods.length > 0) {
    return `Atendo em ${formatNeighborhoodList(JULIA_INFO.neighborhoods)}`;
  }
  if (JULIA_INFO.region.trim()) return `Atendo na ${JULIA_INFO.region.trim()}`;
  return 'Atendo na casa da cliente, em São Paulo';
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  primaryTreatment,
  onStartBooking,
}) => {
  const durationMinutes = primaryTreatment?.durationMinutes ?? 60;
  const price = primaryTreatment?.price ?? 70;
  const durationLabel = durationMinutes === 60 ? '1 hora' : `${durationMinutes} minutos`;

  return (
    <section
      id="inicio"
      className="relative bg-[#111111] text-[#FFFFFF] pt-14 overflow-x-clip"
    >
      <div className="w-full max-w-6xl mx-auto px-5 sm:px-8 pt-8 pb-12 sm:pt-16 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: ATELIER_EASE }}
          className="lg:col-span-7"
        >
          <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#D4B47A]">
            {HERO_CONTENT.eyebrow}
          </p>

          <h1 className="mt-3 font-display text-[40px] sm:text-[56px] lg:text-[72px] leading-[1.1] tracking-[-0.015em] font-medium text-[#FFFFFF]">
            {HERO_CONTENT.title}{' '}
            <span className="italic text-[#E7D8B8]">{HERO_CONTENT.titleAccent}</span>
          </h1>

          <p className="mt-5 text-[17px] sm:text-[18px] text-[#FFFFFF] tabular-nums">
            <span className="font-semibold text-[22px] sm:text-[24px]">{formatCurrencyBRL(price)}</span>
            <span className="mx-2 text-white/40" aria-hidden="true">·</span>
            <span>{durationLabel}</span>
          </p>
          <p className="mt-1 text-[15px] sm:text-[16px] text-[#E7D8B8]">{HERO_CONTENT.payLine}</p>

          <p className="mt-5 text-[16px] sm:text-[17px] leading-[1.6] text-[#D4D4D4] max-w-[46ch]">
            {HERO_CONTENT.description} {HERO_CONTENT.homeNeeds}
          </p>

          <div className="mt-7 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
            <button
              type="button"
              onClick={onStartBooking}
              className="min-h-[52px] px-8 bg-[#FFFFFF] text-[#111111] text-[16px] font-semibold inline-flex items-center justify-center hover:bg-[#E7D8B8] transition-colors cursor-pointer"
            >
              {HERO_CONTENT.primaryCta}
            </button>
            <a
              href={buildDirectContactWhatsAppUrl(settings)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center text-[15px] font-medium text-[#FFFFFF] underline underline-offset-4 decoration-white/60 hover:text-[#E7D8B8] hover:decoration-[#E7D8B8] transition-colors"
            >
              {HERO_CONTENT.secondaryCta}
            </a>
          </div>

          <p className="mt-6 inline-flex items-start gap-2 text-[14px] text-[#D4D4D4]">
            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#D4B47A]" strokeWidth={1.6} aria-hidden="true" />
            <span>{buildAreaLine()}</span>
          </p>
        </motion.div>

        <motion.figure
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.12, ease: ATELIER_EASE }}
          className="lg:col-span-5 w-full max-w-[420px] mx-auto lg:mx-0 lg:justify-self-end"
        >
          <div className="relative aspect-[4/3] lg:aspect-[4/5] w-full overflow-hidden bg-[#1B1B1B] border border-white/15">
            <img
              src={REAL_MEDIA.finishedSkin}
              alt="Foto real, sem filtro, da pele de uma cliente logo depois da limpeza feita pela Julia"
              width={1200}
              height={1600}
              fetchPriority="high"
              className="w-full h-full object-cover object-[center_40%]"
            />
          </div>
          <figcaption className="mt-2 text-[13px] text-[#D4D4D4]">{HERO_CONTENT.photoCaption}</figcaption>
        </motion.figure>
      </div>
    </section>
  );
};
