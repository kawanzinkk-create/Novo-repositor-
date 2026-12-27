import React from 'react';
import { Sparkles } from 'lucide-react';
import { BENEFITS_STRIP } from '../../data/content';

/**
 * Faixa rosa que corre devagar logo abaixo da capa, como a faixa de
 * benefícios das lojas (frete, parcelamento, troca). Repete os itens duas
 * vezes para o movimento não ter emenda. Quem pediu menos movimento vê a
 * faixa parada.
 */
export const BenefitsStrip: React.FC = () => {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-8 pr-8" aria-hidden={hidden || undefined}>
      {BENEFITS_STRIP.map((item) => (
        <li key={item} className="inline-flex items-center gap-2 whitespace-nowrap text-[15px] font-semibold">
          <Sparkles className="w-4 h-4 text-[#F7D9A8]" strokeWidth={1.8} aria-hidden="true" />
          {item}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="jb-rose-bg text-[#FFFFFF] py-3 overflow-hidden" aria-label="Resumo do atendimento">
      <div className="jb-marquee flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
};
