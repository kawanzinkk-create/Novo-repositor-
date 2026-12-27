import React from 'react';
import { motion } from 'framer-motion';
import { Clock, MapPin, Wallet } from 'lucide-react';
import { normalizeLegacyMediaUrl, REAL_MEDIA } from '../../config/siteConfig';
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
 * Capa. No celular, a foto real vem grande, de ponta a ponta, e o texto entra
 * por cima do degradê, para a primeira tela já mostrar resultado, preço e o
 * botão de marcar. No computador, texto à esquerda e foto com moldura à direita.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  primaryTreatment,
  onStartBooking,
}) => {
  const durationMinutes = primaryTreatment?.durationMinutes ?? 60;
  const price = primaryTreatment?.price ?? 70;
  const durationLabel = durationMinutes === 60 ? '1 hora' : `${durationMinutes} min`;
  const portrait = normalizeLegacyMediaUrl(settings.heroImage);

  const badges = [
    { icon: Wallet, label: formatCurrencyBRL(price), strong: true },
    { icon: Clock, label: durationLabel, strong: false },
    { icon: null, label: 'Paga só no dia', strong: false },
  ];

  return (
    <section id="inicio" className="relative bg-[#111111] text-[#FFFFFF] pt-14 overflow-hidden">
      {/* Brilho dourado de fundo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full opacity-40 blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(212,180,122,0.55), transparent 65%)' }}
      />

      <div className="relative max-w-6xl mx-auto lg:px-8 lg:py-20 grid grid-cols-1 lg:grid-cols-12 lg:gap-14 items-center">
        {/* Foto: de ponta a ponta no celular, com moldura no computador */}
        <motion.div
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: ATELIER_EASE }}
          className="lg:order-2 lg:col-span-5 relative"
        >
          <div className="relative h-[44svh] min-h-[280px] max-h-[440px] lg:h-auto lg:max-h-none lg:aspect-[4/5] overflow-hidden lg:rounded-[28px] lg:ring-1 lg:ring-[#D4B47A]/50 lg:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.6)]">
            <img
              src={REAL_MEDIA.finishedSkin}
              alt="Foto real, sem filtro, da pele de uma cliente logo depois da limpeza feita pela Julia"
              width={1200}
              height={1600}
              fetchPriority="high"
              className="w-full h-full object-cover object-[center_45%]"
            />
            {/* Degradê para o texto entrar por cima no celular */}
            <div
              aria-hidden="true"
              className="lg:hidden absolute inset-0 bg-gradient-to-b from-black/10 via-black/10 to-[#111111]"
            />
            <span className="absolute bottom-4 right-4 lg:bottom-5 lg:right-5 rounded-full bg-black/55 backdrop-blur-sm px-3 py-1.5 text-[12px] font-medium text-[#FFFFFF]">
              {HERO_CONTENT.photoCaption}
            </span>
          </div>
        </motion.div>

        {/* Texto */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: ATELIER_EASE }}
          className="lg:order-1 lg:col-span-7 relative -mt-20 lg:mt-0 px-5 sm:px-8 lg:px-0 pb-12 lg:pb-0"
        >
          {/* Quem atende: foto redonda da Julia com aro dourado */}
          <div className="inline-flex items-center gap-2.5 rounded-full bg-white/10 backdrop-blur-sm pl-1 pr-4 py-1">
            <span className="w-9 h-9 rounded-full p-[2px] jb-gold-bg">
              <img
                src={portrait}
                alt=""
                width={72}
                height={72}
                className="w-full h-full rounded-full object-cover object-[center_25%]"
              />
            </span>
            <span className="text-[13px] font-medium text-[#FFFFFF]">{HERO_CONTENT.eyebrow}</span>
          </div>

          <h1 className="mt-4 font-display text-[40px] sm:text-[56px] lg:text-[68px] leading-[1.08] tracking-[-0.015em] font-medium text-[#FFFFFF]">
            {HERO_CONTENT.title} <em className="italic jb-gold-text">{HERO_CONTENT.titleAccent}</em>
          </h1>

          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Preço, duração e pagamento">
            {badges.map(({ icon: Icon, label, strong }) => (
              <li
                key={label}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[14px] tabular-nums ${
                  strong
                    ? 'jb-gold-bg text-[#111111] font-bold text-[16px]'
                    : 'bg-white/10 border border-white/15 text-[#FFFFFF] font-medium'
                }`}
              >
                {Icon && <Icon className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />}
                {label}
              </li>
            ))}
          </ul>

          <p className="mt-5 text-[16px] sm:text-[17px] leading-[1.6] text-[#D4D4D4] max-w-[44ch]">
            {HERO_CONTENT.description}
          </p>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
            <PrimaryButton onClick={onStartBooking} full className="sm:w-auto">
              {HERO_CONTENT.primaryCta}
            </PrimaryButton>
            <a
              href={buildDirectContactWhatsAppUrl(settings)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center text-[15px] font-medium text-[#FFFFFF] underline underline-offset-4 decoration-white/50 hover:text-[#E7D8B8] transition-colors"
            >
              {HERO_CONTENT.secondaryCta}
            </a>
          </div>

          <p className="mt-5 inline-flex items-start gap-2 text-[14px] text-[#D4D4D4]">
            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#D4B47A]" strokeWidth={1.8} aria-hidden="true" />
            <span>{buildAreaLine()}</span>
          </p>
        </motion.div>
      </div>
    </section>
  );
};
