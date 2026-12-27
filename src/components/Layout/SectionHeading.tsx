import React from 'react';
import { ButterflyMark } from '../ButterflyMark';

/**
 * Título das seções.
 * Rótulo dourado "01 / Etapas" com a borboleta, título grande em Playfair
 * e uma palavra em itálico dourado (accent), como em revista de moda.
 * "kicker" continua aceito para não quebrar quem já usa.
 */
interface SectionHeadingProps {
  kicker?: string;
  index?: string;
  label?: string;
  title: React.ReactNode;
  accent?: string;
  /** Palavra de destaque sem itálico (o J maiúsculo do Playfair itálico parece um F). */
  accentUpright?: boolean;
  description?: React.ReactNode;
  tone?: 'light' | 'dark';
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  index,
  label,
  title,
  accent,
  accentUpright = false,
  description,
  tone = 'light',
  align = 'left',
  className = '',
}) => {
  const dark = tone === 'dark';
  return (
    <div className={`max-w-2xl ${align === 'center' ? 'mx-auto text-center' : ''} ${className}`}>
      {(index || label) && (
        <p
          className={`inline-flex items-center gap-2.5 text-[15px] font-medium ${dark ? 'text-[#C9A46A]' : 'text-[#7E5F2C]'}`}
        >
          <ButterflyMark className="w-[18px] h-[18px]" />
          <span>{[index, label].filter(Boolean).join(' / ')}</span>
        </p>
      )}
      <h2
        className={`${index || label ? 'mt-4' : ''} font-display text-[38px] sm:text-[54px] font-semibold leading-[1.06] tracking-[-0.015em] ${
          dark ? 'text-[#FFFFFF]' : 'text-[#111012]'
        }`}
      >
        {title}
        {accent ? (
          <>
            {' '}
            <em className={`jb-accent ${dark ? 'jb-accent--light' : ''} ${accentUpright ? '!not-italic !font-medium' : ''}`}>{accent}</em>
          </>
        ) : null}
      </h2>
      {description && (
        <p className={`mt-5 text-[17px] leading-[1.7] ${dark ? 'text-[#C9C4BA]' : 'text-[#66625B]'}`}>{description}</p>
      )}
    </div>
  );
};

/** Fio dourado com losango, para separar seções. */
export const GoldDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div aria-hidden="true" className={`flex items-center justify-center gap-3 ${className}`}>
    <span className="h-px flex-1 max-w-[42%] bg-gradient-to-r from-transparent to-[#B8935A]" />
    <span className="w-1.5 h-1.5 rotate-45 bg-[#B8935A]" />
    <span className="w-2.5 h-2.5 rotate-45 bg-[#C9A46A]" />
    <span className="w-1.5 h-1.5 rotate-45 bg-[#B8935A]" />
    <span className="h-px flex-1 max-w-[42%] bg-gradient-to-l from-transparent to-[#B8935A]" />
  </div>
);

/** Borboleta grande e apagada no fundo da seção (marca d'água). */
export const Watermark: React.FC<{ tone?: 'light' | 'dark'; className?: string }> = ({ tone = 'light', className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute ${tone === 'dark' ? 'text-[#C9A46A]/[0.06]' : 'text-[#B8935A]/[0.09]'} ${className}`}
  >
    <ButterflyMark className="w-full h-full" />
  </div>
);

/** Espaço padrão de seção: 72px no celular, 120px no computador. */
export const SECTION_PADDING = 'py-[72px] sm:py-[120px]';
