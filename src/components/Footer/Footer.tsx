import React from 'react';
import { Instagram, MapPin, MessageCircle } from 'lucide-react';
import { JULIA_INFO } from '../../config/juliaInfo';
import { StudioSettings } from '../../types';
import { buildInstagramUrl, formatInstagramHandle } from '../../utils/formatters';
import { buildDirectContactWhatsAppUrl } from '../../services/whatsapp';
import { ButterflyMark } from '../ButterflyMark';
import { GoldDivider } from '../Layout/SectionHeading';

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

  const handle = formatInstagramHandle(settings.instagramHandle);

  return (
    <footer id="contato" className="relative jb-night text-[#FFFFFF] pb-24 sm:pb-0">
      <GoldDivider className="relative -top-[5px]" />
      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-14 sm:py-20 grid grid-cols-1 sm:grid-cols-2 gap-10">
        <div>
          <p className="flex items-center gap-3 font-display text-[26px] sm:text-[32px] tracking-[0.2em] uppercase">
            <ButterflyMark className="w-6 h-6 text-[#C9A46A]" />
            Julia Beauty
          </p>
          <p className="mt-4 text-[15px] text-[#C9C4BA]">
            {settings.professionalName}, {settings.professionalRole.toLowerCase()}
          </p>
          <p className="mt-3 inline-flex items-start gap-2 text-[15px] text-[#C9C4BA]">
            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#C9A46A]" strokeWidth={1.6} aria-hidden="true" />
            <span>{region ? `Atendo em casa na ${region}` : 'Atendo na sua casa, em São Paulo'}</span>
          </p>
        </div>

        <div className="flex flex-col gap-1 sm:items-end">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[44px] text-[16px] text-[#FFFFFF] hover:text-[#C9A46A] transition-colors tabular-nums"
          >
            <MessageCircle className="w-5 h-5 text-[#C9A46A]" strokeWidth={1.4} aria-hidden="true" />
            <span>WhatsApp {formattedPhone}</span>
          </a>
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] text-[16px] text-[#FFFFFF] hover:text-[#C9A46A] transition-colors"
            >
              <Instagram className="w-5 h-5 text-[#C9A46A]" strokeWidth={1.4} aria-hidden="true" />
              <span>{handle}</span>
            </a>
          )}
          <a
            href="#agendamento"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('agendamento');
            }}
            className="mt-4 jb-btn jb-btn--gold"
          >
            Marcar horário
          </a>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[13px] text-[#A8A39A]">
          <p>
            © {new Date().getFullYear()} Julia Beauty · {settings.professionalName}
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
