import React, { useState } from 'react';
import { JULIA_INFO } from '../../config/juliaInfo';
import { SHARE_CONTENT } from '../../data/content';
import { buildReferralShareUrl } from '../../services/referral';
import { ButterflyMark } from '../ButterflyMark';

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
    <section id="indicar" className="scroll-mt-20 py-[72px] sm:py-[120px] bg-[#F8F6F1] text-[#111012]">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6">
          <p className="inline-flex items-center gap-2.5 text-[15px] font-medium text-[#7E5F2C]">
            <ButterflyMark className="w-[18px] h-[18px]" />
            Indicação
          </p>
          <h2 className="mt-4 font-display text-[38px] sm:text-[54px] font-semibold leading-[1.06] tracking-[-0.015em]">
            {SHARE_CONTENT.title} <em className="jb-accent">{SHARE_CONTENT.titleAccent}</em>
          </h2>
          <p className="mt-5 text-[17px] leading-[1.7] text-[#66625B] max-w-[44ch]">{SHARE_CONTENT.text}</p>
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
              className="min-h-[56px] flex-1 border border-[#D9D2C4] bg-[#FFFFFF] px-4 text-[16px] placeholder:text-[#74706A] focus:border-[#111012] focus:outline-none"
            />
            <button type="submit" className="jb-btn">
              {SHARE_CONTENT.button}
            </button>
          </form>
        </div>

        {/* Cartão de indicação */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end" aria-hidden="true">
          <div className="relative w-full max-w-[400px] aspect-[1.6] bg-[#0C0B0E] text-[#FFFFFF] p-7 flex flex-col justify-between overflow-hidden">
            <span className="absolute inset-[10px] border border-[#C9A46A]/40 pointer-events-none" />
            <ButterflyMark className="absolute -right-6 -bottom-8 w-44 h-44 text-[#C9A46A]/10" />
            <span className="relative flex items-center gap-2 font-display text-[15px] tracking-[0.22em] uppercase">
              <ButterflyMark className="w-4 h-4 text-[#C9A46A]" />
              Julia Beauty
            </span>
            <span className="relative">
              <span className="block text-[13px] text-[#C9A46A]">Cartão de indicação</span>
              <span className="mt-1 block font-display text-[30px] leading-tight break-words">
                Indicação{' '}
                <em className="jb-accent jb-accent--light">{shownName ? `da ${shownName}` : 'de uma amiga'}</em>
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
