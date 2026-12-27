import React from 'react';

/** Shared silky deceleration curve calibrated for skincare / editorial calm */
export const ATELIER_EASE = [0.22, 1, 0.36, 1] as const;

export const ATELIER_VIEWPORT = {
  once: true,
  amount: 0.2,
} as const;

interface EditorialRevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

/**
 * Antes as seções "apareciam" ao rolar. Em celular fraco, print de tela inteira
 * e leitor de tela, o conteúdo ficava invisível. Agora o conteúdo já está lá.
 */
export const EditorialReveal: React.FC<EditorialRevealProps> = ({ children, className = '' }) => (
  <div className={className}>{children}</div>
);
