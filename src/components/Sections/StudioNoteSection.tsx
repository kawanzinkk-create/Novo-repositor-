import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { ABOUT_PROFESSIONAL_CONTENT, CERTIFICATE_CONTENT, PRIMARY_CTA_LABEL } from '../../data/content';
import { StudioSettings } from '../../types';
import { buildInstagramUrl, formatInstagramHandle } from '../../utils/formatters';
import { ATELIER_EASE } from '../MotionPrimitives';
import { SECTION_PADDING, SectionHeading, Watermark, GoldDivider } from '../Layout/SectionHeading';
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
  const instagramLabel = formatInstagramHandle(settings.instagramHandle);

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
    <section id="sobre" className={`relative scroll-mt-20 ${SECTION_PADDING} jb-night text-[#FFFFFF] overflow-hidden`}>
      <GoldDivider className="absolute top-0 inset-x-0 z-10" />
      <Watermark tone="dark" className="-left-40 bottom-0 w-[520px] h-[520px]" />
      <div className="relative max-w-6xl mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
        <div className="lg:col-span-7">
          <SectionHeading
            index="03"
            label={ABOUT_PROFESSIONAL_CONTENT.kicker}
            title={ABOUT_PROFESSIONAL_CONTENT.title}
            accent={ABOUT_PROFESSIONAL_CONTENT.titleAccent}
            accentUpright
            tone="dark"
          />

          <p className="mt-8 text-[17px] sm:text-[19px] leading-[1.75] text-[#C9C4BA] max-w-[52ch]">
            {settings.professionalBio || ABOUT_PROFESSIONAL_CONTENT.defaultBio}
          </p>

          <p className="mt-10 font-display italic text-[26px] sm:text-[32px] leading-[1.3] text-[#C9A46A] max-w-[24ch]">
            “{ABOUT_PROFESSIONAL_CONTENT.defaultPhilosophy}”
          </p>

          {onStartBooking && (
            <PrimaryButton onClick={onStartBooking} variant="gold" full className="mt-12 sm:w-auto sm:min-w-[280px]">
              {PRIMARY_CTA_LABEL}
            </PrimaryButton>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col">
          <button
            type="button"
            onClick={() => setCertOpen(true)}
            className="w-full text-left border border-[#C9A46A]/35 bg-[#141317] p-4 cursor-pointer group hover:border-[#C9A46A] transition-colors"
          >
            {!certImageError && (
              <span className="block aspect-[4/3] overflow-hidden bg-[#FFFFFF]">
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
            <span className="mt-5 flex items-center justify-between gap-3 px-1 pb-1">
              <span>
                <span className="block text-[16px] font-medium text-[#FFFFFF]">{CERTIFICATE_CONTENT.shortLabel}</span>
                <span className="mt-1 block text-[15px] text-[#C9A46A]">{CERTIFICATE_CONTENT.actionLabel}</span>
              </span>
              <ArrowUpRight className="w-5 h-5 shrink-0 text-[#C9A46A] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.4} aria-hidden="true" />
            </span>
          </button>

          {instagramUrl && instagramLabel && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-px flex items-center justify-between gap-3 border border-[#C9A46A]/35 border-t-0 bg-[#141317] px-5 min-h-[64px] text-[16px] hover:text-[#C9A46A] transition-colors"
            >
              <span>
                Instagram <span className="text-[#A8A39A]">{instagramLabel}</span>
              </span>
              <ArrowUpRight className="w-5 h-5 text-[#C9A46A]" strokeWidth={1.4} aria-hidden="true" />
            </a>
          )}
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
            className="fixed inset-0 z-50 bg-[#111012]/80 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setCertOpen(false)}
          >
            <motion.div
              ref={certDialogRef}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.26, ease: ATELIER_EASE }}
              className="bg-[#FFFFFF] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 text-[#111012]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E7E2D8]">
                <div className="space-y-1">
                  <p className="text-[14px] font-semibold text-[#7E5F2C]">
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
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#111012] hover:text-[#7E5F2C] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.4} />
                </button>
              </div>

              {!certImageError && (
                <div className="bg-[#FAF9F6] overflow-hidden">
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

              <div className="space-y-1 text-[15px] leading-relaxed text-[#66625B]">
                <p className="font-medium text-[#111012]">
                  {CERTIFICATE_CONTENT.course} · {CERTIFICATE_CONTENT.workload} ·{' '}
                  {CERTIFICATE_CONTENT.year}
                </p>
                <p>Emitido por {CERTIFICATE_CONTENT.issuer}.</p>
                <p>
                  {CERTIFICATE_CONTENT.project}. {CERTIFICATE_CONTENT.support}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E7E2D8] flex justify-end">
                <button
                  type="button"
                  onClick={() => setCertOpen(false)}
                  className="jb-btn"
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
