import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { normalizeLegacyMediaUrl } from '../../config/siteConfig';
import { ABOUT_PROFESSIONAL_CONTENT, CERTIFICATE_CONTENT } from '../../data/content';
import { StudioSettings } from '../../types';
import { buildInstagramUrl } from '../../utils/formatters';
import { ActionButton } from '../Buttons/ActionButton';
import { ATELIER_EASE, EditorialReveal } from '../MotionPrimitives';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';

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
    <section id="sobre" className={`scroll-mt-14 ${SECTION_PADDING} bg-[#F4F2EE] text-[#111111]`}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-14 items-center">
        {/* Foto real da Julia */}
        <EditorialReveal className="md:col-span-5">
          <figure className="max-w-[240px] sm:max-w-[300px] md:max-w-none mx-auto md:mx-0">
            {!portraitError && (
              <div className="aspect-[3/4] w-full overflow-hidden bg-[#E5E5E5] border border-[#D8D3CA]">
                <img
                  src={normalizeLegacyMediaUrl(settings.heroImage)}
                  alt={`${settings.professionalName}, ${settings.professionalRole.toLowerCase()}`}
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
          </figure>
        </EditorialReveal>

        {/* Quem é, certificado e Instagram */}
        <div className="md:col-span-7">
          <SectionHeading kicker={ABOUT_PROFESSIONAL_CONTENT.kicker} title={ABOUT_PROFESSIONAL_CONTENT.title} />

          <EditorialReveal delay={0.06} className="mt-5 space-y-5">
            <p className="text-[16px] sm:text-[17px] leading-[1.65] text-[#333333] max-w-[52ch]">
              {settings.professionalBio || ABOUT_PROFESSIONAL_CONTENT.defaultBio}
            </p>

            <p className="text-[16px] leading-[1.6] text-[#111111] border-l-2 border-[#7A5B24] pl-4 max-w-[48ch]">
              {ABOUT_PROFESSIONAL_CONTENT.defaultPhilosophy}
            </p>

            <button
              type="button"
              onClick={() => setCertOpen(true)}
              className="w-full max-w-md flex items-center gap-4 p-3 bg-[#FFFFFF] border border-[#D8D3CA] hover:border-[#111111] transition-colors text-left group cursor-pointer"
            >
              {!certImageError && (
                <div className="w-20 aspect-[16/10] shrink-0 overflow-hidden bg-[#FAFAFA] border border-[#E5E5E5]">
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
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-[#111111]">{CERTIFICATE_CONTENT.shortLabel}</p>
                <p className="mt-0.5 text-[14px] text-[#7A5B24] underline underline-offset-4">
                  {CERTIFICATE_CONTENT.actionLabel}
                </p>
              </div>
            </button>

            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] text-[15px] font-medium text-[#111111] underline underline-offset-4 hover:text-[#7A5B24] transition-colors"
              >
                <span>
                  Meu Instagram:{' '}
                  {settings.instagramHandle.startsWith('@')
                    ? settings.instagramHandle
                    : `@${settings.instagramHandle}`}
                </span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
              </a>
            )}
          </EditorialReveal>
        </div>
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
                  <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#7A5B24]">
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
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#111111] hover:text-[#7A5B24] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.4} />
                </button>
              </div>

              {!certImageError && (
                <div className="bg-[#FAFAFA] border border-[#E5E5E5]">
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

              <div className="space-y-1 text-[15px] leading-relaxed text-[#5C5C5C]">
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
