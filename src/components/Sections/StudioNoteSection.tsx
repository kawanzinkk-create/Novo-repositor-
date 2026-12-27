import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { ABOUT_PROFESSIONAL_CONTENT, CERTIFICATE_CONTENT, PRIMARY_CTA_LABEL } from '../../data/content';
import { StudioSettings } from '../../types';
import { buildInstagramUrl } from '../../utils/formatters';
import { ATELIER_EASE, EditorialReveal } from '../MotionPrimitives';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';
import { PrimaryButton } from '../Layout/PrimaryButton';

interface StudioNoteSectionProps {
  settings: StudioSettings;
  onStartBooking?: () => void;
}

export const StudioNoteSection: React.FC<StudioNoteSectionProps> = ({ settings, onStartBooking }) => {
  const [certOpen, setCertOpen] = useState(false);
  const [certImageError, setCertImageError] = useState(false);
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
    <section id="sobre" className={`scroll-mt-14 ${SECTION_PADDING} bg-[#FFF5F7] text-[#2B1620]`}>
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <SectionHeading kicker={ABOUT_PROFESSIONAL_CONTENT.kicker} title={ABOUT_PROFESSIONAL_CONTENT.title} />

        <EditorialReveal delay={0.06} className="mt-5">
          <p className="text-[17px] sm:text-[18px] leading-[1.7] text-[#4A2E3A] max-w-[54ch]">
            {settings.professionalBio || ABOUT_PROFESSIONAL_CONTENT.defaultBio}
          </p>

          <p className="mt-6 font-display text-[24px] sm:text-[28px] leading-[1.3] text-[#A3264F] max-w-[26ch]">
            {ABOUT_PROFESSIONAL_CONTENT.defaultPhilosophy}
          </p>

          <div className="mt-8 border-y border-[#F1D3DD] divide-y divide-[#F1D3DD]">
            <button
              type="button"
              onClick={() => setCertOpen(true)}
              className="w-full flex items-center gap-4 py-3 text-left cursor-pointer group"
            >
              {!certImageError && (
                <span className="w-16 aspect-[4/3] shrink-0 overflow-hidden rounded-[8px] bg-[#FFFFFF]">
                  <img
                    src={CERTIFICATE_CONTENT.imageUrl}
                    alt={`Certificado de conclusão do ${CERTIFICATE_CONTENT.course.toLowerCase()}`}
                    width={1600}
                    height={1200}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setCertImageError(true)}
                    className="w-full h-full object-cover object-center"
                  />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] font-semibold text-[#2B1620]">{CERTIFICATE_CONTENT.shortLabel}</span>
                <span className="block text-[15px] text-[#A3264F] underline underline-offset-4 group-hover:text-[#2B1620]">
                  {CERTIFICATE_CONTENT.actionLabel}
                </span>
              </span>
            </button>

            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 py-4 text-[16px] font-semibold text-[#2B1620] hover:text-[#A3264F] transition-colors"
              >
                <span>
                  Instagram{' '}
                  <span className="font-normal text-[#6B4A57]">
                    {settings.instagramHandle.startsWith('@')
                      ? settings.instagramHandle
                      : `@${settings.instagramHandle}`}
                  </span>
                </span>
                <ArrowUpRight className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
              </a>
            )}
          </div>

          {onStartBooking && (
            <PrimaryButton onClick={onStartBooking} full className="mt-8 sm:w-auto">
              {PRIMARY_CTA_LABEL}
            </PrimaryButton>
          )}
        </EditorialReveal>
      </div>

      {/* Janela do certificado */}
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
            className="fixed inset-0 z-50 bg-[#2B1620]/80 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setCertOpen(false)}
          >
            <motion.div
              ref={certDialogRef}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.26, ease: ATELIER_EASE }}
              className="bg-[#FFFFFF] rounded-[24px] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 text-[#2B1620]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#F3DDE4]">
                <div className="space-y-1">
                  <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#A3264F]">
                    {CERTIFICATE_CONTENT.modalKicker}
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
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#2B1620] hover:text-[#A3264F] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.4} />
                </button>
              </div>

              {!certImageError && (
                <div className="bg-[#FAFAFA] rounded-[16px] overflow-hidden">
                  <img
                    src={CERTIFICATE_CONTENT.imageUrl}
                    alt={`Certificado de conclusão do ${CERTIFICATE_CONTENT.course.toLowerCase()}, em nome de ${CERTIFICATE_CONTENT.studentName}`}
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

              <div className="space-y-1 text-[15px] leading-relaxed text-[#6B4A57]">
                <p className="font-medium text-[#2B1620]">
                  {CERTIFICATE_CONTENT.course} · {CERTIFICATE_CONTENT.workload} ·{' '}
                  {CERTIFICATE_CONTENT.year}
                </p>
                <p>Emitido por {CERTIFICATE_CONTENT.issuer}.</p>
                <p>
                  {CERTIFICATE_CONTENT.project}. {CERTIFICATE_CONTENT.support}
                </p>
              </div>

              <div className="pt-3 border-t border-[#F3DDE4] flex justify-end">
                <button
                  type="button"
                  onClick={() => setCertOpen(false)}
                  className="min-h-[48px] px-7 rounded-full bg-[#2B1620] text-[#FFFFFF] text-[15px] font-semibold hover:bg-[#3E2230] transition-colors cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
