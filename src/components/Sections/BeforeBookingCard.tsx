import React, { useId } from 'react';
import { ShieldCheck } from 'lucide-react';
import { BEFORE_BOOKING_CONTENT } from '../../data/content';

/**
 * "Antes de marcar, me conta se você...". Protege a cliente e a Julia:
 * fica na página inicial (com as dúvidas) e na agenda, antes de enviar o pedido.
 * Moldura dupla dourada para ser impossível de passar batido, sem cara de erro.
 */
export const BeforeBookingCard: React.FC<{
  tone?: 'light' | 'dark';
  wide?: boolean;
  className?: string;
}> = ({ tone = 'dark', wide = false, className = '' }) => {
  const dark = tone === 'dark';
  const titleId = useId();

  return (
    <aside
      role="note"
      aria-labelledby={titleId}
      className={`p-[5px] border ${
        dark ? 'border-[#C9A46A]/70 bg-[#141317]' : 'border-[#B8935A] bg-[#FFFFFF]'
      } ${className}`}
    >
      <div
        className={`relative border px-6 py-8 sm:px-10 sm:py-10 ${
          dark ? 'border-[#C9A46A]/25' : 'border-[#E2D3B4]'
        }`}
      >
        {/* Losangos nos cantos: detalhe de cuidado, puramente decorativo */}
        {['-top-[4px] -left-[4px]', '-top-[4px] -right-[4px]', '-bottom-[4px] -left-[4px]', '-bottom-[4px] -right-[4px]'].map(
          (pos) => (
            <span
              key={pos}
              aria-hidden="true"
              className={`absolute ${pos} w-[7px] h-[7px] rotate-45 ${dark ? 'bg-[#C9A46A]' : 'bg-[#B8935A]'}`}
            />
          )
        )}

        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={`inline-flex w-10 h-10 items-center justify-center border ${
              dark ? 'border-[#C9A46A]/50 text-[#C9A46A]' : 'border-[#D9C9A8] text-[#8A6A32]'
            }`}
          >
            <ShieldCheck className="w-[18px] h-[18px]" strokeWidth={1.4} />
          </span>
          <p
            className={`text-[12px] font-semibold tracking-[0.18em] uppercase ${
              dark ? 'text-[#C9A46A]' : 'text-[#7E5F2C]'
            }`}
          >
            Para o seu cuidado
          </p>
        </div>

        <h3
          id={titleId}
          className={`mt-5 font-display text-[26px] sm:text-[30px] font-medium leading-[1.15] tracking-[-0.01em] ${
            dark ? 'text-[#F3EFE7]' : 'text-[#111012]'
          }`}
        >
          Antes de marcar, <em className={`jb-accent ${dark ? 'jb-accent--light' : ''}`}>me conta</em> se você:
        </h3>

        <ul className={`mt-6 grid gap-y-4 ${wide ? 'md:grid-cols-2 md:gap-x-10' : ''}`}>
          {BEFORE_BOOKING_CONTENT.items.map((item) => (
            <li
              key={item}
              className={`flex gap-3.5 text-[16px] leading-[1.6] ${dark ? 'text-[#D9D4CA]' : 'text-[#3D3A35]'}`}
            >
              <span
                aria-hidden="true"
                className={`mt-[9px] w-[7px] h-[7px] rotate-45 shrink-0 ${dark ? 'bg-[#C9A46A]' : 'bg-[#B8935A]'}`}
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <p
          className={`mt-7 border-l-2 px-4 py-3.5 text-[15px] leading-[1.6] ${
            dark
              ? 'border-[#C9A46A] bg-[#C9A46A]/10 text-[#F3EFE7]'
              : 'border-[#B8935A] bg-[#F8F3E8] text-[#111012]'
          }`}
        >
          {BEFORE_BOOKING_CONTENT.note}
        </p>
      </div>
    </aside>
  );
};
