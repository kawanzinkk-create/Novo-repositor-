import React from 'react';
import { ArrowRight } from 'lucide-react';

/**
 * Botão da marca. Bloco de argila com a seta num quadro próprio à direita.
 * - clay: o principal ("Marcar horário"), um por tela.
 * - ink: verde quase preto, para ações de apoio em fundo claro.
 * - bone: claro, para usar em cima do fundo verde.
 * O nome "gold"/"dark" continua aceito para não quebrar quem já usa.
 */
interface PrimaryButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'clay' | 'ink' | 'bone' | 'gold' | 'dark';
  full?: boolean;
  arrow?: boolean;
  disabled?: boolean;
  className?: string;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  onClick,
  type = 'button',
  variant = 'clay',
  full = false,
  arrow = true,
  disabled = false,
  className = '',
}) => {
  const look =
    variant === 'ink' || variant === 'dark' ? 'jb-btn--ink' : variant === 'bone' ? 'jb-btn--bone' : '';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`jb-btn ${look} ${full ? 'w-full' : ''} ${className}`}
    >
      <span className={`jb-btn__label ${arrow ? '' : 'justify-center'}`}>{children}</span>
      {arrow && (
        <span className="jb-btn__icon" aria-hidden="true">
          <ArrowRight className="w-5 h-5" strokeWidth={2.2} />
        </span>
      )}
    </button>
  );
};
