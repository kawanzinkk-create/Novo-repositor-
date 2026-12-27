import React, { useState } from 'react';
import { JULIA_INFO } from '../../config/juliaInfo';
import { SHARE_CONTENT } from '../../data/content';
import { buildReferralShareUrl } from '../../services/referral';

/**
 * Indicação. No bairro, quem fecha serviço é a amiga que indica.
 * A cliente põe o primeiro nome (opcional) e manda o site pelo WhatsApp.
 * O nome vai junto no endereço; quando a amiga marcar, a Julia vê quem indicou.
 * O cartão mostra o nome dela, para ficar com cara de convite pessoal.
 * O prêmio só aparece se JULIA_INFO.referralReward estiver preenchido.
 */
export const ReferralSection: React.FC = () => {
  const [name, setName] = useState('');
  const reward = JULIA_INFO.referralReward.trim();
  const shownName = name.trim().split(/\s+/)[0] || '';

  return (
    <section id="indicar" className="scroll-mt-16 py-16 sm:py-24 bg-[#F3EEE5] text-[#17201C]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <h2 className="font-display text-[32px] sm:text-[44px] font-semibold leading-[1.04] tracking-[-0.025em]">
            {SHARE_CONTENT.title}
          </h2>
          <p className="mt-4 text-[17px] leading-[1.6] text-[#59635D] max-w-[44ch]">{SHARE_CONTENT.text}</p>
          {reward && <p className="mt-4 text-[17px] leading-[1.6] font-semibold max-w-[44ch]">{reward}</p>}

          <form
            className="mt-7 flex flex-col sm:flex-row gap-3 max-w-lg"
            onSubmit={(e) => {
              e.preventDefault();
              window.open(buildReferralShareUrl(name), '_blank', 'noopener,noreferrer');
            }}
          >
            <label className="sr-only" htmlFor="indicacao-nome">
              Seu primeiro nome
            </label>
            <input
              id="indicacao-nome"
              type="text"
              autoComplete="given-name"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu primeiro nome (opcional)"
              className="min-h-[56px] flex-1 rounded-[12px] border-2 border-[#CFC4B2] bg-[#FFFFFF] px-4 text-[16px] placeholder:text-[#6B736E] focus:border-[#17201C] focus:outline-none"
            />
            <button type="submit" className="jb-btn jb-btn--ink">
              <span className="jb-btn__label">{SHARE_CONTENT.button}</span>
            </button>
          </form>
        </div>

        {/* Cartão de indicação */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end" aria-hidden="true">
          <div className="relative w-full max-w-[380px] aspect-[1.6] rounded-[18px] bg-[#1E332C] text-[#FFFFFF] p-6 flex flex-col justify-between overflow-hidden rotate-[-2deg] shadow-[0_24px_50px_-24px_rgba(23,32,28,0.6)]">
            <span className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-[#A8461F]" />
            <span className="relative font-display text-[15px] font-semibold tracking-[-0.01em]">Julia Beauty</span>
            <span className="relative">
              <span className="block text-[13px] font-semibold text-[#E9A57F]">Cartão de indicação</span>
              <span className="mt-1 block font-display text-[30px] font-semibold leading-tight tracking-[-0.02em] break-words">
                {shownName ? `Indicação da ${shownName}` : 'Indicação de uma amiga'}
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
