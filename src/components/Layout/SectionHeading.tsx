import React from 'react';
import { Sparkles } from 'lucide-react';
import { EditorialReveal } from '../MotionPrimitives';

/**
 * Título padrão de todas as seções.
 * Medidas fixas para o site inteiro ter o mesmo ritmo:
 * etiqueta em pílula 12px · 12px de espaço · título 30px (celular) / 44px
 * (computador) · 12px · texto 16px. O espaço até o conteúdo fica com a seção.
 * A parte "accent" do título ganha destaque dourado.
 */
interface SectionHeadingProps {
  kicker: string;
  title: React.ReactNode;
  accent?: string;
  description?: React.ReactNode;
  tone?: 'light' | 'dark';
  align?: 'left' | 'center';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  kicker,
  title,
  accent,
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
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold tracking-[0.1em] uppercase ${
          dark ? 'bg-white/10 text-[#E7D8B8]' : 'bg-[#F3E6CC] text-[#6B4F1D]'
        }`}
      >
        <Sparkles className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
        {kicker}
      </p>
      <h2
        className={`mt-3 font-display text-[30px] sm:text-[44px] font-medium leading-[1.15] tracking-[-0.01em] ${
          dark ? 'text-[#FFFFFF]' : 'text-[#111111]'
        }`}
      >
        {title}
        {accent && (
          <>
            {' '}
            <em className={`italic ${dark ? 'jb-gold-text' : 'text-[#7A5B24]'}`}>{accent}</em>
          </>
        )}
      </h2>
      {description && (
        <p className={`mt-3 text-[16px] leading-[1.6] ${dark ? 'text-[#D4D4D4]' : 'text-[#5C5C5C]'}`}>
          {description}
        </p>
      )}
    </EditorialReveal>
  );
};

/** Espaço padrão de seção: 56px no celular, 96px no computador. */
export const SECTION_PADDING = 'py-14 sm:py-24';
