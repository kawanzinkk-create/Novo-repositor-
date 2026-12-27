import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

/**
 * Botão principal do site.
 * - gold: dourado com brilho passando, texto escuro (contraste 6:1 ou mais).
 *   É o botão de "Marcar horário": o que o dedo deve procurar.
 * - dark: preto, para ações de apoio sobre fundo claro.
 * Afunda um pouco ao tocar, para a pessoa sentir que tocou.
 */
interface PrimaryButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'gold' | 'dark';
  full?: boolean;
  arrow?: boolean;
  disabled?: boolean;
  className?: string;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  onClick,
  type = 'button',
  variant = 'gold',
  full = false,
  arrow = true,
  disabled = false,
  className = '',
}) => {
  const look =
    variant === 'gold'
      ? 'jb-gold-bg jb-shine text-[#111111] shadow-[0_10px_28px_-10px_rgba(184,137,47,0.85)]'
      : 'bg-[#111111] text-[#FFFFFF] hover:bg-[#2A2A2A] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.6)]';

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.97 }}
      className={`${full ? 'w-full' : ''} min-h-[54px] px-8 rounded-full text-[16px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${look} ${className}`}
    >
      <span>{children}</span>
      {arrow && <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />}
    </motion.button>
  );
};
