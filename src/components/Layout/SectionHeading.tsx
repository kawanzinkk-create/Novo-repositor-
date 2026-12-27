import React from 'react';

/**
 * Título das seções. Número da seção em argila + título grande e firme.
 * O número dá ritmo de documento (como um prontuário bem feito), sem enfeite.
 * "kicker" continua aceito para não quebrar quem já usa, mas não aparece.
 */
interface SectionHeadingProps {
  kicker?: string;
  index?: string;
  title: React.ReactNode;
  accent?: string;
  description?: React.ReactNode;
  tone?: 'light' | 'dark';
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  index,
  title,
  accent,
  description,
  tone = 'light',
  align = 'left',
  className = '',
}) => {
  const dark = tone === 'dark';
  return (
    <div className={`max-w-2xl ${align === 'center' ? 'mx-auto text-center' : ''} ${className}`}>
      {index && (
        <p
          className={`font-display text-[15px] font-semibold tabular-nums ${dark ? 'text-[#E9A57F]' : 'text-[#A8461F]'}`}
        >
          {index}
        </p>
      )}
      <h2
        className={`${index ? 'mt-2' : ''} font-display text-[32px] sm:text-[46px] font-semibold leading-[1.04] tracking-[-0.025em] ${
          dark ? 'text-[#FFFFFF]' : 'text-[#17201C]'
        }`}
      >
        {title}
        {accent ? ` ${accent}` : null}
      </h2>
      {description && (
        <p className={`mt-4 text-[17px] leading-[1.6] ${dark ? 'text-[#D5DDD7]' : 'text-[#59635D]'}`}>
          {description}
        </p>
      )}
    </div>
  );
};

/** Espaço padrão de seção: 64px no celular, 112px no computador. */
export const SECTION_PADDING = 'py-16 sm:py-28';
