import React from 'react';
import { Instagram, MapPin, MessageCircle } from 'lucide-react';
import { JULIA_INFO } from '../../config/juliaInfo';
import { StudioSettings } from '../../types';
import { buildInstagramUrl } from '../../utils/formatters';
import { buildDirectContactWhatsAppUrl } from '../../services/whatsapp';

interface FooterProps {
  settings: StudioSettings;
  onNavigateSection: (sectionId: string) => void;
  onOpenOwnerPanel: () => void;
  onOpenPrivacy: () => void;
}

/** Rodapé em um bloco só: contato, onde atende, links e a área da Julia discreta. */
export const Footer: React.FC<FooterProps> = ({
  settings,
  onNavigateSection,
  onOpenOwnerPanel,
  onOpenPrivacy,
}) => {
  const instagramUrl = buildInstagramUrl(settings.instagramHandle);
  const whatsappUrl = buildDirectContactWhatsAppUrl(settings);
  const region = JULIA_INFO.region.trim();

  const formattedPhone = (() => {
    const digits = settings.whatsappNumber.replace(/\D/g, '');
    const local = digits.startsWith('55') && digits.length >= 12 ? digits.slice(2) : digits;
    if (local.length === 11) {
      return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
    }
    return 'WhatsApp';
  })();

  const handle = settings.instagramHandle.startsWith('@')
    ? settings.instagramHandle
    : `@${settings.instagramHandle}`;

  return (
    <footer id="contato" className="relative bg-[#111111] text-[#FFFFFF] pb-24 sm:pb-0">
      <div aria-hidden="true" className="h-[3px] w-full jb-gold-bg" />
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-16 grid grid-cols-1 sm:grid-cols-2 gap-8">
        <div>
          <p className="font-display text-[22px] font-semibold tracking-[0.12em] uppercase">
            {settings.studioName}
          </p>
          <p className="mt-2 text-[15px] text-[#D4D4D4]">
            {settings.professionalName}, {settings.professionalRole.toLowerCase()}
          </p>
          <p className="mt-3 inline-flex items-start gap-2 text-[15px] text-[#D4D4D4]">
            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#D4B47A]" strokeWidth={1.6} aria-hidden="true" />
            <span>{region ? `Atendo em casa na ${region}` : 'Atendo na sua casa, em São Paulo'}</span>
          </p>
        </div>

        <div className="flex flex-col gap-1 sm:items-end">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[44px] text-[16px] text-[#FFFFFF] hover:text-[#E7D8B8] transition-colors tabular-nums"
          >
            <MessageCircle className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
            <span>WhatsApp {formattedPhone}</span>
          </a>
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] text-[16px] text-[#FFFFFF] hover:text-[#E7D8B8] transition-colors"
            >
              <Instagram className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              <span>{handle}</span>
            </a>
          )}
          <a
            href="#agendamento"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('agendamento');
            }}
            className="inline-flex items-center min-h-[44px] text-[16px] text-[#FFFFFF] underline underline-offset-4 hover:text-[#E7D8B8] transition-colors"
          >
            Marcar horário
          </a>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[13px] text-[#A3A3A3]">
          <p>
            © {new Date().getFullYear()} {settings.studioName} · {settings.professionalName}
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="min-h-[44px] underline underline-offset-4 hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              Política de privacidade
            </button>
            <button
              type="button"
              onClick={onOpenOwnerPanel}
              className="min-h-[44px] hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              Área da Julia
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
