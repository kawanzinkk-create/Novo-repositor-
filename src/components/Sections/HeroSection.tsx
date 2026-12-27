import React from 'react';
import { motion } from 'framer-motion';
import { normalizeLegacyMediaUrl } from '../../config/siteConfig';
import { formatNeighborhoodList, JULIA_INFO } from '../../config/juliaInfo';
import { HERO_CONTENT, HERO_FACTS } from '../../data/content';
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

/** Selo redondo com o texto girando devagar. Fica sobre a foto. */
const Seal: React.FC = () => (
  <div className="absolute -bottom-7 right-4 sm:right-6 w-[108px] h-[108px] rounded-full bg-[#A8461F] text-[#FFFFFF] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)]">
    <svg viewBox="0 0 100 100" className="jb-seal-ring absolute inset-0 w-full h-full" aria-hidden="true">
      <defs>
        <path id="jb-seal-path" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
      </defs>
      <text fontSize="9.2" fontWeight="700" letterSpacing="0.6" fill="currentColor">
        <textPath href="#jb-seal-path">{HERO_CONTENT.seal.repeat(1)}</textPath>
      </text>
    </svg>
    <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
      <span className="font-display text-[26px] font-bold tracking-[-0.03em]">200h</span>
      <span className="mt-1 text-[10px] font-semibold opacity-90">de curso</span>
    </div>
    <span className="sr-only">Esteticista formada em curso de estética de 200 horas</span>
  </div>
);

/**
 * Capa. Fundo verde-mata, foto da Julia num quadro com o selo de argila,
 * título firme. Em um segundo a pessoa vê quem atende, o que é, quanto custa
 * e onde tocar. Embaixo, três fatos que tiram as dúvidas de sempre.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({ settings, primaryTreatment, onStartBooking }) => {
  const durationMinutes = primaryTreatment?.durationMinutes ?? 60;
  const price = primaryTreatment?.price ?? 70;
  const durationLabel = durationMinutes === 60 ? 'cerca de 1 hora' : `cerca de ${durationMinutes} minutos`;
  const portrait = normalizeLegacyMediaUrl(settings.heroImage);

  return (
    <section id="inicio" className="relative bg-[#1E332C] text-[#FFFFFF] pt-[60px] overflow-hidden">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-6 sm:pt-14 pb-14 sm:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Foto */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: ATELIER_EASE }}
          className="lg:order-2 lg:col-span-5 relative"
        >
          <div className="relative h-[44svh] min-h-[300px] max-h-[460px] lg:h-auto lg:max-h-none lg:aspect-[4/5] overflow-hidden rounded-[18px] bg-[#2A443B]">
            <img
              src={portrait}
              alt={`${settings.professionalName}, esteticista, sorrindo`}
              width={900}
              height={1600}
              fetchPriority="high"
              className="w-full h-full object-cover object-[center_24%]"
            />
          </div>
          <Seal />
        </motion.div>

        {/* Texto */}
        <div className="lg:order-1 lg:col-span-7">
          <p className="text-[15px] font-semibold text-[#E9A57F]">{HERO_CONTENT.eyebrow}</p>

          <h1 className="mt-3 font-display text-[44px] sm:text-[64px] lg:text-[76px] leading-[0.98] tracking-[-0.035em] font-semibold">
            {HERO_CONTENT.title} <span className="text-[#E9A57F]">{HERO_CONTENT.titleAccent}</span>
          </h1>

          <p className="mt-5 text-[17px] sm:text-[19px] leading-[1.55] text-[#D5DDD7] max-w-[44ch]">
            {HERO_CONTENT.description}
          </p>

          <div className="mt-7 flex items-end gap-5 border-t border-white/15 pt-5 max-w-md">
            <p className="font-display text-[44px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
              {formatCurrencyBRL(price)}
            </p>
            <p className="pb-1 text-[15px] leading-[1.4] text-[#D5DDD7]">
              {durationLabel}
              <br />
              {HERO_CONTENT.payLine.toLowerCase().replace('você só paga', 'paga só')}
            </p>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-7">
            <PrimaryButton onClick={onStartBooking} full className="sm:w-auto sm:min-w-[260px]">
              {HERO_CONTENT.primaryCta}
            </PrimaryButton>
            <a
              href={buildDirectContactWhatsAppUrl(settings)}
              target="_blank"
              rel="noopener noreferrer"
              className="jb-link jb-link--light self-center sm:self-auto text-[16px] text-[#FFFFFF]"
            >
              {HERO_CONTENT.secondaryCta}
            </a>
          </div>

          <p className="mt-5 text-[14px] text-[#AEBBB3]">{buildAreaLine()}</p>
        </div>
      </div>

      {/* Três fatos */}
      <div className="border-t border-white/12">
        <ul className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 sm:grid-cols-3">
          {HERO_FACTS.map((fact, i) => (
            <li
              key={fact.title}
              className={`py-5 sm:py-7 sm:pr-8 flex gap-4 ${i > 0 ? 'border-t sm:border-t-0 sm:border-l border-white/12 sm:pl-8' : ''}`}
            >
              <span className="font-display text-[15px] font-semibold text-[#E9A57F] tabular-nums pt-0.5">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span>
                <span className="block text-[17px] font-semibold">{fact.title}</span>
                <span className="mt-1 block text-[15px] leading-[1.5] text-[#D5DDD7]">{fact.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
