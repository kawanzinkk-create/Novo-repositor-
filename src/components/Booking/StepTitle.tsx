import React from 'react';

interface StepTitleProps {
  number: string;
  title: string;
  icon: React.ReactNode;
  aside?: React.ReactNode;
}

/** Título de etapa da agenda: "01. Escolha a data" com ícone dourado. */
export const StepTitle: React.FC<StepTitleProps> = ({ number, title, icon, aside }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pb-4 border-b border-[#2B2823]">
    <div className="flex items-center gap-3.5">
      <span
        aria-hidden="true"
        className="inline-flex w-10 h-10 shrink-0 items-center justify-center border border-[#C9A46A]/50 text-[#C9A46A]"
      >
        {icon}
      </span>
      <h3 className="font-display text-[22px] sm:text-[26px] font-medium tracking-[-0.01em] text-[#F3EFE7] leading-tight">
        <span className="text-[#C9A46A] tabular-nums">{number}.</span> {title}
      </h3>
    </div>
    {aside}
  </div>
);
