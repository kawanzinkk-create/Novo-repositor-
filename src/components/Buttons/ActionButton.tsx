import React from 'react';

interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'gold' | 'ghost' | 'outline-light' | 'outline-dark';
  size?: 'sm' | 'md' | 'lg';
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const variantClasses: Record<NonNullable<ActionButtonProps['variant']>, string> = {
    primary:
      'bg-[#111111] text-[#FFFFFF] border border-[#111111] hover:bg-[#FFFFFF] hover:text-[#111111]',
    gold:
      'bg-[#111111] text-[#FFFFFF] border border-[#111111] hover:bg-[#7A5B24] hover:border-[#7A5B24]',
    ghost:
      'bg-transparent text-[#111111] underline underline-offset-6 decoration-[#111111] hover:text-[#7A5B24] hover:decoration-[#7A5B24]',
    'outline-light':
      'border border-[#FFFFFF] bg-transparent text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#111111]',
    'outline-dark':
      'border border-[#111111] bg-[#FFFFFF] text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF]',
  };

  const sizeClasses: Record<NonNullable<ActionButtonProps['size']>, string> = {
    sm: 'min-h-[40px] px-5 py-2 text-[11px] tracking-[0.14em] uppercase',
    md: 'min-h-[46px] px-6 py-2.5 text-[12px] tracking-[0.14em] uppercase',
    lg: 'min-h-[50px] px-8 py-3 text-[12px] tracking-[0.16em] uppercase',
  };

  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-none font-medium whitespace-nowrap shrink-0 transition-colors duration-200 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {children}
    </button>
  );
};
