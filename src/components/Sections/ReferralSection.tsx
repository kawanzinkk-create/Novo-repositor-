import React, { useState } from 'react';
import { JULIA_INFO } from '../../config/juliaInfo';
import { SHARE_CONTENT } from '../../data/content';
import { buildReferralLink, buildReferralMessage, buildReferralShareUrl, referralFirstName } from '../../services/referral';
import { drawReferralCard } from '../../services/referralCard';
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
  const shownName = referralFirstName(name);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  // Gera a imagem e abre o menu de compartilhar do celular. No computador,
  // baixa a imagem e copia o link.
  const shareCard = async () => {
    if (busy) return;
    setBusy(true);
    setStatus('');
    try {
      const blob = await drawReferralCard(shownName, buildReferralLink(name));
      const file = new File([blob], 'indicacao-julia-beauty.png', { type: 'image/png' });
      const text = buildReferralMessage(name);
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text });
        } catch (err) {
          if ((err as Error)?.name !== 'AbortError') throw err;
        }
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      try {
        await navigator.clipboard.writeText(buildReferralLink(name));
        setStatus('Cartão baixado e link copiado. É só mandar para a sua amiga.');
      } catch {
        setStatus('Cartão baixado. Mande a imagem para a sua amiga.');
      }
    } catch {
      setStatus('Não deu para criar o cartão agora. Use o botão do WhatsApp.');
    } finally {
      setBusy(false);
    }
  };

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
            <button type="submit" className="jb-btn jb-btn--outline">
              {SHARE_CONTENT.button}
            </button>
          </form>
          <button
            type="button"
            onClick={shareCard}
            disabled={busy}
            className="jb-btn mt-3 w-full max-w-lg disabled:opacity-60"
          >
            {busy ? 'Criando o cartão...' : 'Compartilhar meu cartão'}
          </button>
          <p className="mt-2 text-[14px] text-[#66625B] max-w-lg" aria-live="polite">
            {status || 'Seu nome vai no cartão e no link, para a Julia saber que foi você que indicou.'}
          </p>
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
                <span className="text-[#C9A46A]">{shownName ? `de ${shownName}` : 'de uma amiga'}</span>
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
