import React from 'react';
import { BEFORE_BOOKING_CONTENT } from '../../data/content';

/**
 * "Antes de marcar, me conta se você...". Protege a cliente e a Julia:
 * fica na página inicial (com as dúvidas) e na agenda, antes de enviar o pedido.
 */
export const BeforeBookingCard: React.FC<{ tone?: 'light' | 'dark'; className?: string }> = ({
  tone = 'dark',
  className = '',
}) => {
  const dark = tone === 'dark';
  return (
    <div
      className={`border p-6 sm:p-8 ${
        dark ? 'border-[#C9A46A]/35 bg-[#141317] text-[#FFFFFF]' : 'border-[#D9C9A8] bg-[#F8F6F1] text-[#111012]'
      } ${className}`}
    >
      <p className="font-display text-[22px] sm:text-[24px] font-medium leading-tight">
        Antes de marcar, <em className={`jb-accent ${dark ? 'jb-accent--light' : ''}`}>me conta</em> se você
      </p>
      <ul className="mt-5 grid gap-3">
        {BEFORE_BOOKING_CONTENT.items.map((item) => (
          <li key={item} className={`flex gap-3 text-[16px] leading-[1.6] ${dark ? 'text-[#D9D4CA]' : 'text-[#3D3A35]'}`}>
            <span aria-hidden="true" className="mt-[10px] w-1.5 h-1.5 rotate-45 bg-[#B8935A] shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <p className={`mt-5 pt-5 border-t text-[15px] leading-[1.6] ${dark ? 'border-white/10 text-[#FFFFFF]' : 'border-[#E2DCD0] text-[#111012]'}`}>
        {BEFORE_BOOKING_CONTENT.note}
      </p>
    </div>
  );
};
