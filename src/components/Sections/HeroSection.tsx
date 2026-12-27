import React from 'react';
import { motion } from 'framer-motion';
import { normalizeLegacyMediaUrl } from '../../config/siteConfig';
import { formatNeighborhoodList, JULIA_INFO } from '../../config/juliaInfo';
import { HERO_CONTENT } from '../../data/content';
import { buildDirectContactWhatsAppUrl } from '../../services/whatsapp';
import { StudioSettings, Treatment } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';
import { PrimaryButton } from '../Layout/PrimaryButton';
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
  return 'Atendo na sua casa, em São Paulo';
}

/**
 * Capa. A foto da Julia sorrindo, grande, ocupa a tela do celular e o texto
 * entra por baixo, sobre um degradê ameixa. Em um segundo a pessoa vê quem
 * atende, o que é, quanto custa e onde tocar. No computador, texto à esquerda
 * e foto à direita.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({ settings, primaryTreatment, onStartBooking }) => {
  const durationMinutes = primaryTreatment?.durationMinutes ?? 60;
  const price = primaryTreatment?.price ?? 70;
  const durationLabel = durationMinutes === 60 ? '1 hora' : `${durationMinutes} minutos`;
  const portrait = normalizeLegacyMediaUrl(settings.heroImage);

  return (
    <section id="inicio" className="relative bg-[#2B1620] text-[#FFFFFF] pt-14 overflow-hidden">
      <div className="relative max-w-6xl mx-auto lg:px-8 lg:py-20 grid grid-cols-1 lg:grid-cols-12 lg:gap-14 items-center">
        {/* Foto da Julia: de ponta a ponta no celular */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: ATELIER_EASE }}
          className="lg:order-2 lg:col-span-5 relative"
        >
          <div className="relative h-[56svh] min-h-[340px] max-h-[560px] lg:h-auto lg:max-h-none lg:aspect-[4/5] overflow-hidden lg:rounded-[20px]">
            <img
              src={portrait}
              alt={`${settings.professionalName}, esteticista, sorrindo`}
              width={900}
              height={1600}
              fetchPriority="high"
              className="w-full h-full object-cover object-[center_22%]"
            />
            <div
              aria-hidden="true"
              className="lg:hidden absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-[#2B1620]"
            />
          </div>
        </motion.div>

        {/* Texto */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: ATELIER_EASE }}
          className="lg:order-1 lg:col-span-7 relative -mt-28 lg:mt-0 px-5 sm:px-8 lg:px-0 pb-12 lg:pb-0"
        >
          <p className="text-[15px] font-medium text-[#F7B6CB]">{HERO_CONTENT.eyebrow}</p>

          <h1 className="mt-2 font-display text-[42px] sm:text-[58px] lg:text-[68px] leading-[1.04] tracking-[-0.015em] font-medium text-[#FFFFFF]">
            {HERO_CONTENT.title} <em className="italic text-[#F7B6CB]">{HERO_CONTENT.titleAccent}</em>
          </h1>

          <p className="mt-4 text-[18px] font-semibold text-[#FFFFFF] tabular-nums">
            {formatCurrencyBRL(price)} · {durationLabel}
          </p>
          <p className="mt-1 text-[16px] leading-[1.55] text-[#F1DCE4] max-w-[40ch]">{HERO_CONTENT.payLine}.</p>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
            <PrimaryButton onClick={onStartBooking} full className="sm:w-auto">
              {HERO_CONTENT.primaryCta}
            </PrimaryButton>
            <a
              href={buildDirectContactWhatsAppUrl(settings)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center text-[15px] font-medium text-[#FFFFFF] underline underline-offset-4 decoration-white/40 hover:text-[#F7B6CB] transition-colors"
            >
              {HERO_CONTENT.secondaryCta}
            </a>
          </div>

          <p className="mt-4 text-[14px] text-[#CDB3BE]">{buildAreaLine()}</p>
        </motion.div>
      </div>
    </section>
  );
};
