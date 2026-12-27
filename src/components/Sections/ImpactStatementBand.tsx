import React from 'react';
import { EditorialReveal } from '../MotionPrimitives';

export const ImpactStatementBand: React.FC = () => {
  return (
    <section
      aria-label="Experiência em domicílio"
      className="bg-[#111111] text-[#FFFFFF] py-12 sm:py-14 border-y border-white/10"
    >
      <EditorialReveal className="max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-3">
        <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#D4B47A]">
          Atendimento em domicílio
        </p>
        <h2 className="font-display text-[clamp(1.65rem,3.6vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.015em] text-[#FFFFFF]">
          Sem trânsito. Sem sala de espera.{' '}
          <em className="italic font-medium text-[#E7D8B8]">Uma hora só sua.</em>
        </h2>
        <p className="text-[13px] sm:text-[14px] text-[#D4D4D4]">
          Você só precisa de um lugar confortável e uma tomada — o restante vai comigo.
        </p>
      </EditorialReveal>
    </section>
  );
};
