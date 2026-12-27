import React from 'react';
import { EditorialReveal } from '../MotionPrimitives';

/**
 * Título padrão de todas as seções.
 * Medidas fixas para o site inteiro ter o mesmo ritmo:
 * etiqueta 12px · 8px de espaço · título 30px (celular) / 44px (computador)
 * · 12px · texto 16px. O espaço até o conteúdo fica com a seção (mt-6 / mt-10).
 */
interface SectionHeadingProps {
  kicker: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  tone?: 'light' | 'dark';
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  kicker,
  title,
  description,
  tone = 'light',
  align = 'left',
  className = '',
}) => {
  const dark = tone === 'dark';
  return (
    <EditorialReveal
      className={`max-w-2xl ${align === 'center' ? 'mx-auto text-center' : ''} ${className}`}
    >
      <p
        className={`text-[12px] font-semibold tracking-[0.12em] uppercase ${
          dark ? 'text-[#D4B47A]' : 'text-[#7A5B24]'
        }`}
      >
        {kicker}
      </p>
      <h2
        className={`mt-2 font-display text-[30px] sm:text-[44px] font-medium leading-[1.15] tracking-[-0.01em] ${
          dark ? 'text-[#FFFFFF]' : 'text-[#111111]'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`mt-3 text-[16px] leading-[1.6] ${dark ? 'text-[#D4D4D4]' : 'text-[#5C5C5C]'}`}
        >
          {description}
        </p>
      )}
    </EditorialReveal>
  );
};

/** Espaço padrão de seção: 56px no celular, 96px no computador. */
export const SECTION_PADDING = 'py-14 sm:py-24';
