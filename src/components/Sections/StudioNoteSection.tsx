import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { normalizeLegacyMediaUrl } from '../../config/siteConfig';
import { ABOUT_PROFESSIONAL_CONTENT, CERTIFICATE_CONTENT } from '../../data/content';
import { StudioSettings } from '../../types';
import { buildInstagramUrl } from '../../utils/formatters';
import { ActionButton } from '../Buttons/ActionButton';
import { ATELIER_EASE, EditorialReveal } from '../MotionPrimitives';

interface StudioNoteSectionProps {
  settings: StudioSettings;
}

export const StudioNoteSection: React.FC<StudioNoteSectionProps> = ({ settings }) => {
  const [certOpen, setCertOpen] = useState(false);
  const [certImageError, setCertImageError] = useState(false);
  const [portraitError, setPortraitError] = useState(false);
  const closeCertBtnRef = useRef<HTMLButtonElement>(null);
  const certDialogRef = useRef<HTMLDivElement>(null);
  const instagramUrl = buildInstagramUrl(settings.instagramHandle);

  useEffect(() => {
    if (!certOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeCertBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCertOpen(false);
        return;
      }
      if (e.key === 'Tab' && certDialogRef.current) {
        const focusable = certDialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus();
    };
  }, [certOpen]);

  return (
    <section
      id="sobre"
      className="scroll-mt-14 bg-[#111111] text-[#FFFFFF] py-20 sm:py-24"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        {/* Left: Honest contained real portrait */}
        <EditorialReveal className="lg:col-span-5">
          <figure className="max-w-[300px] sm:max-w-[320px] mx-auto lg:mx-0 lg:max-w-none space-y-3">
            {!portraitError && (
              <div className="aspect-[3/4] w-full overflow-hidden bg-[#1B1B1B] border border-white/15">
                <img
                  src={normalizeLegacyMediaUrl(settings.heroImage)}
                  alt={`${settings.professionalName}, ${settings.professionalRole}`}
                  width={900}
                  height={1600}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitError(true)}
                  className="w-full h-full object-cover object-[center_18%]"
                />
              </div>
            )}
            <figcaption className="flex items-center justify-between gap-3 text-[11px] font-medium tracking-[0.14em] uppercase text-[#D4D4D4]">
              <span>{settings.professionalName}</span>
              <span>{settings.professionalRole}</span>
            </figcaption>
          </figure>
        </EditorialReveal>

        {/* Right: Story, Instagram & real 200h certificate */}
        <EditorialReveal delay={0.08} className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#D4B47A]">
              {ABOUT_PROFESSIONAL_CONTENT.kicker}
            </p>
            <h2 className="font-display text-[clamp(2rem,4vw,3rem)] font-medium text-[#FFFFFF] leading-[1.08] tracking-[-0.02em]">
              {settings.professionalName}{' '}
              <em className="italic font-medium text-[#E7D8B8] block sm:inline">
                · Esteticista formada (200h)
              </em>
            </h2>
          </div>

          <p className="text-[15px] leading-[1.85] text-[#D4D4D4] max-w-[52ch]">
            {settings.professionalBio || ABOUT_PROFESSIONAL_CONTENT.defaultBio}
          </p>

          <p className="text-[14px] leading-[1.8] text-[#FFFFFF] border-l border-[#D4B47A] pl-5 max-w-[48ch]">
            {ABOUT_PROFESSIONAL_CONTENT.defaultPhilosophy}
          </p>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-1">
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[12px] font-medium tracking-[0.14em] uppercase text-[#FFFFFF] underline underline-offset-6 hover:text-[#D4B47A] transition-colors py-1 min-h-[44px]"
              >
                <span>
                  {settings.instagramHandle.startsWith('@')
                    ? settings.instagramHandle
                    : `@${settings.instagramHandle}`}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.4} aria-hidden="true" />
              </a>
            )}
          </div>

          {/* Sharp real certificate trigger */}
          <button
            type="button"
            onClick={() => setCertOpen(true)}
            className="w-full max-w-md flex items-center gap-4 p-3 bg-[#1B1B1B] border border-white/15 rounded-none hover:border-[#D4B47A] transition-colors text-left group cursor-pointer"
          >
            {!certImageError && (
              <div className="w-24 aspect-[16/10] shrink-0 overflow-hidden bg-[#FFFFFF]">
                <img
                  src={CERTIFICATE_CONTENT.imageUrl}
                  alt={`Certificado de Conclusão — ${CERTIFICATE_CONTENT.course}`}
                  width={1600}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setCertImageError(true)}
                  className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#D4B47A]">
                Formação concluída
              </p>
              <p className="text-[13px] font-medium text-[#FFFFFF] truncate">
                {CERTIFICATE_CONTENT.shortLabel}
              </p>
            </div>
            <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#D4D4D4] group-hover:text-[#D4B47A] shrink-0 pr-1">
              Abrir
            </span>
          </button>
        </EditorialReveal>
      </div>

      {/* Sharp Lightbox Certificate Modal */}
      <AnimatePresence>
        {certOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-modal-title"
            className="fixed inset-0 z-50 bg-[#111111]/80 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setCertOpen(false)}
          >
            <motion.div
              ref={certDialogRef}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.26, ease: ATELIER_EASE }}
              className="bg-[#FFFFFF] border border-[#111111] rounded-none max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 text-[#111111]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E5E5]">
                <div className="space-y-1">
                  <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#7A5B24]">
                    Formação verificada
                  </p>
                  <h2 id="cert-modal-title" className="font-display text-2xl font-medium">
                    {CERTIFICATE_CONTENT.modalTitle}
                  </h2>
                </div>
                <button
                  ref={closeCertBtnRef}
                  type="button"
                  onClick={() => setCertOpen(false)}
                  aria-label="Fechar certificado"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#111111] hover:text-[#7A5B24] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.4} />
                </button>
              </div>

              {!certImageError && (
                <div className="bg-[#FAFAFA] border border-[#E5E5E5]">
                  <img
                    src={CERTIFICATE_CONTENT.imageUrl}
                    alt={`Certificado de Conclusão — ${CERTIFICATE_CONTENT.course} — ${CERTIFICATE_CONTENT.studentName}`}
                    width={1600}
                    height={1200}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setCertImageError(true)}
                    className="w-full h-auto block object-contain"
                  />
                </div>
              )}

              <div className="space-y-1 text-[13px] leading-relaxed text-[#5C5C5C]">
                <p className="font-medium text-[#111111]">
                  {CERTIFICATE_CONTENT.course} · {CERTIFICATE_CONTENT.workload} ·{' '}
                  {CERTIFICATE_CONTENT.year}
                </p>
                <p>Emitido por {CERTIFICATE_CONTENT.issuer}.</p>
                <p>
                  {CERTIFICATE_CONTENT.project}. {CERTIFICATE_CONTENT.support}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E5E5E5] flex justify-end">
                <ActionButton
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => setCertOpen(false)}
                >
                  Fechar
                </ActionButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
