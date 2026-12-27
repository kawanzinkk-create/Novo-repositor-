import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Home, ShieldCheck, Wallet } from 'lucide-react';
import { formatNeighborhoodList, JULIA_INFO } from '../../config/juliaInfo';
import { HERO_CONTENT, HERO_FACTS } from '../../data/content';
import { buildDirectContactWhatsAppUrl } from '../../services/whatsapp';
import { StudioSettings, Treatment } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';
import { ButterflyMark } from '../ButterflyMark';
import { PrimaryButton } from '../Layout/PrimaryButton';
import { Watermark } from '../Layout/SectionHeading';
import { ATELIER_EASE } from '../MotionPrimitives';

interface HeroSectionProps {
  settings: StudioSettings;
  primaryTreatment?: Treatment;
  onStartBooking: () => void;
  onSeeSteps?: () => void;
}

/** Frase de onde ela atende. Só cita bairros ou região depois que a Julia confirmar. */
function buildAreaLine(): string {
  if (JULIA_INFO.neighborhoods.length > 0) {
    return `Atendo em ${formatNeighborhoodList(JULIA_INFO.neighborhoods)}`;
  }
  if (JULIA_INFO.region.trim()) return `Atendo na ${JULIA_INFO.region.trim()}`;
  return 'Atendo na sua casa, em São Paulo';
}

const FACT_ICONS = { clock: Clock, home: Home, shield: ShieldCheck, wallet: Wallet } as const;

/**
 * Capa. Fundo off-white, borboleta apagada ao fundo, título grande em Playfair
 * com uma palavra em itálico dourado. Sem foto: a força está na tipografia,
 * como nas capas de revista e nas lojas de moda.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({ settings, primaryTreatment, onStartBooking, onSeeSteps }) => (
  <section id="inicio" className="relative bg-[#F8F6F1] text-[#111012] pt-[72px] overflow-hidden">
    <Watermark className="-left-24 top-16 w-[520px] h-[520px] sm:left-auto sm:-right-20 sm:top-10 sm:w-[640px] sm:h-[640px]" />

    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: ATELIER_EASE }}
      className="relative max-w-6xl mx-auto px-6 sm:px-8 pt-12 sm:pt-24 pb-16 sm:pb-24"
    >
      <p className="inline-flex items-center gap-2.5 text-[15px] font-medium text-[#7E5F2C]">
        <ButterflyMark className="w-[18px] h-[18px]" />
        {HERO_CONTENT.eyebrow}
      </p>

      <h1 className="mt-6 font-display text-[54px] sm:text-[84px] lg:text-[100px] leading-[1.02] tracking-[-0.02em] font-semibold max-w-[11ch]">
        {HERO_CONTENT.title} <em className="jb-accent">{HERO_CONTENT.titleAccent}</em>
        {HERO_CONTENT.titleAfter}
      </h1>

      <p className="mt-8 text-[18px] sm:text-[20px] leading-[1.7] text-[#55514A] max-w-[46ch]">
        {HERO_CONTENT.description}
      </p>

      <ul className="mt-10 py-6 border-y border-[#E2DCD0] grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4 max-w-3xl">
        {HERO_FACTS.map((fact) => {
          const Icon = FACT_ICONS[fact.icon];
          return (
            <li key={fact.title} className="flex items-center gap-3 text-[15px] leading-snug text-[#111012]">
              <Icon className="w-5 h-5 shrink-0 text-[#B8935A]" strokeWidth={1.5} aria-hidden="true" />
              <span>
                {fact.icon === 'wallet' ? `${formatCurrencyBRL(primaryTreatment?.price ?? 70)}, pago só no dia` : fact.title}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-10 flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-10">
        <PrimaryButton onClick={onStartBooking} full className="sm:w-auto sm:min-w-[280px]">
          {HERO_CONTENT.primaryCta}
        </PrimaryButton>
        <div className="flex items-center justify-center gap-8">
          {onSeeSteps && (
            <button type="button" onClick={onSeeSteps} className="jb-link text-[16px] cursor-pointer">
              Ver antes e depois
            </button>
          )}
          <a
            href={buildDirectContactWhatsAppUrl(settings)}
            target="_blank"
            rel="noopener noreferrer"
            className="jb-link text-[16px]"
          >
            {HERO_CONTENT.secondaryCta.replace('Tirar dúvida no ', '')}
          </a>
        </div>
      </div>

      <p className="mt-8 text-[14px] text-[#66625B]">{buildAreaLine()}</p>
    </motion.div>
  </section>
);
