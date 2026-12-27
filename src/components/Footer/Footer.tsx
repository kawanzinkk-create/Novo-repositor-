import React from 'react';
import { ArrowRight, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { StudioSettings } from '../../types';
import { buildInstagramUrl } from '../../utils/formatters';
import { buildDirectContactWhatsAppUrl } from '../../services/whatsapp';

interface FooterProps {
  settings: StudioSettings;
  onNavigateSection: (sectionId: string) => void;
  onOpenOwnerPanel: () => void;
  onOpenPrivacy: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  settings,
  onNavigateSection,
  onOpenOwnerPanel,
  onOpenPrivacy,
}) => {
  const instagramUrl = buildInstagramUrl(settings.instagramHandle);
  const whatsappUrl = buildDirectContactWhatsAppUrl(settings);

  const formattedPhone = (() => {
    const digits = settings.whatsappNumber.replace(/\D/g, '');
    const local = digits.startsWith('55') && digits.length >= 12 ? digits.slice(2) : digits;
    if (local.length === 11) {
      return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
    }
    return 'WhatsApp';
  })();

  return (
    <footer id="contato" className="bg-[#111111] text-[#FFFFFF] border-t border-white/15">
      {/* Breadcrumb strip */}
      <div className="py-6 text-center text-[12px] tracking-[0.06em] text-[#D4D4D4] border-b border-white/15">
        <span>{settings.studioName}</span>
        <span aria-hidden="true" className="mx-2.5 text-white/30">
          /
        </span>
        <span>{settings.professionalRole}</span>
        <span aria-hidden="true" className="mx-2.5 text-white/30">
          /
        </span>
        <span className="text-[#FFFFFF]">A domicílio</span>
      </div>

      {/* Minimal Social Row */}
      <div className="py-8 flex flex-wrap items-center justify-center gap-7 border-b border-white/15 px-5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          className="inline-flex items-center gap-2 text-[#FFFFFF] hover:text-[#E7D8B8] transition-colors text-[12px] tracking-[0.08em] tabular-nums min-h-[44px]"
        >
          <MessageCircle className="w-[18px] h-[18px]" strokeWidth={1.4} aria-hidden="true" />
          <span>{formattedPhone}</span>
        </a>

        {instagramUrl && (
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="inline-flex items-center gap-2 text-[#FFFFFF] hover:text-[#E7D8B8] transition-colors text-[12px] tracking-[0.08em] min-h-[44px]"
          >
            <Instagram className="w-[18px] h-[18px]" strokeWidth={1.4} aria-hidden="true" />
            <span>
              {settings.instagramHandle.startsWith('@')
                ? settings.instagramHandle
                : `@${settings.instagramHandle}`}
            </span>
          </a>
        )}
      </div>

      {/* Full-Width Stacked Flagship Rows */}
      <div className="divide-y divide-white/15 border-b border-white/15">
        <a
          href="#agendamento"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('agendamento');
          }}
          className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between text-[12px] font-medium tracking-[0.14em] uppercase text-[#FFFFFF] hover:text-[#E7D8B8] transition-colors"
        >
          <span>Agendamento</span>
          <ArrowRight className="w-4 h-4" strokeWidth={1.4} aria-hidden="true" />
        </a>

        <button
          type="button"
          onClick={onOpenPrivacy}
          className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between text-[12px] font-medium tracking-[0.14em] uppercase text-[#FFFFFF] hover:text-[#E7D8B8] transition-colors cursor-pointer"
        >
          <span>Política de privacidade</span>
          <ArrowRight className="w-4 h-4" strokeWidth={1.4} aria-hidden="true" />
        </button>
      </div>

      {/* Location & Legal */}
      <div className="py-7 px-5 text-center border-b border-white/15">
        <p className="inline-flex items-center justify-center gap-2 text-[11px] font-medium tracking-[0.14em] uppercase text-[#FFFFFF]">
          <MapPin className="w-3.5 h-3.5 text-[#D4B47A]" strokeWidth={1.4} aria-hidden="true" />
          <span className="underline underline-offset-4 decoration-white/60">
            Atendimento em São Paulo
          </span>
        </p>
      </div>

      <div className="py-8 px-5 flex flex-col items-center gap-3 text-center text-[11px] tracking-[0.08em] uppercase text-[#D4D4D4] leading-relaxed">
        <p>
          © {new Date().getFullYear()} {settings.studioName} · {settings.professionalName} · Todos
          os direitos reservados
        </p>
        <button
          type="button"
          onClick={onOpenOwnerPanel}
          className="text-[11px] tracking-[0.12em] uppercase text-[#D4B47A] hover:text-[#FFFFFF] underline underline-offset-4 transition-colors cursor-pointer min-h-[44px] inline-flex items-center"
        >
          Área profissional
        </button>
      </div>
    </footer>
  );
};
