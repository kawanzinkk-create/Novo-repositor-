import React from 'react';
import { ArrowRight } from 'lucide-react';

/**
 * Botão da marca: retângulo, sem canto arredondado.
 * - ink: preto, o principal em fundo claro ("Agendar horário").
 * - gold: dourado com texto preto, o principal em fundo escuro.
 * - outline: só o contorno fino, para ação de apoio.
 * Os nomes antigos (clay, dark, bone) continuam aceitos.
 */
interface PrimaryButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'ink' | 'gold' | 'outline' | 'clay' | 'dark' | 'bone';
  full?: boolean;
  arrow?: boolean;
  disabled?: boolean;
  className?: string;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  onClick,
  type = 'button',
  variant = 'ink',
  full = false,
  arrow = true,
  disabled = false,
  className = '',
}) => {
  const look =
    variant === 'gold' || variant === 'bone' ? 'jb-btn--gold' : variant === 'outline' ? 'jb-btn--outline' : '';

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`jb-btn ${look} ${full ? 'w-full' : ''} ${className}`}>
      <span>{children}</span>
      {arrow && <ArrowRight className="w-[18px] h-[18px]" strokeWidth={1.6} aria-hidden="true" />}
    </button>
  );
};
