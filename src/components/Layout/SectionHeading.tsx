import React from 'react';
import { EditorialReveal } from '../MotionPrimitives';

/**
 * Título padrão das seções. Só o título e, se houver, uma frase embaixo.
 * Sem etiqueta em pílula e sem palavra colorida em itálico: cada seção se
 * diferencia pelo fundo e pelo jeito de mostrar o conteúdo, não por enfeite.
 * Medidas: título 30px no celular e 44px no computador, frase de 16px.
 * "kicker" continua aceito para não quebrar quem já usa, mas não aparece.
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
      <h2
        className={`font-display text-[30px] sm:text-[44px] font-medium leading-[1.12] tracking-[-0.01em] ${
          dark ? 'text-[#FFFFFF]' : 'text-[#2B1620]'
        }`}
      >
        {title}
        {accent ? ` ${accent}` : null}
      </h2>
      {description && (
        <p className={`mt-3 text-[16px] leading-[1.6] ${dark ? 'text-[#F1DCE4]' : 'text-[#6B4A57]'}`}>
          {description}
        </p>
      )}
    </EditorialReveal>
  );
};

/** Espaço padrão de seção: 56px no celular, 96px no computador. */
export const SECTION_PADDING = 'py-14 sm:py-24';
