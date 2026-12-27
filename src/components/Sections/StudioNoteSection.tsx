import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { ABOUT_PROFESSIONAL_CONTENT, CERTIFICATE_CONTENT, PRIMARY_CTA_LABEL } from '../../data/content';
import { StudioSettings } from '../../types';
import { buildInstagramUrl, formatInstagramHandle } from '../../utils/formatters';
import { ATELIER_EASE } from '../MotionPrimitives';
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
    <section id="sobre" className={`scroll-mt-16 ${SECTION_PADDING} bg-[#1E332C] text-[#FFFFFF]`}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
        <div className="lg:col-span-7">
          <SectionHeading index="04" title={ABOUT_PROFESSIONAL_CONTENT.title} tone="dark" />

          <p className="mt-6 text-[17px] sm:text-[19px] leading-[1.65] text-[#D5DDD7] max-w-[52ch]">
            {settings.professionalBio || ABOUT_PROFESSIONAL_CONTENT.defaultBio}
          </p>

          <p className="mt-8 border-l-4 border-[#A8461F] pl-5 font-display text-[24px] sm:text-[30px] font-semibold leading-[1.2] tracking-[-0.02em] max-w-[24ch]">
            {ABOUT_PROFESSIONAL_CONTENT.defaultPhilosophy}
          </p>

          {onStartBooking && (
            <PrimaryButton onClick={onStartBooking} variant="bone" full className="mt-10 sm:w-auto sm:min-w-[260px]">
              {PRIMARY_CTA_LABEL}
            </PrimaryButton>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setCertOpen(true)}
            className="w-full text-left rounded-[16px] bg-[#F3EEE5] text-[#17201C] p-4 cursor-pointer group hover:bg-[#FFFFFF] transition-colors"
          >
            {!certImageError && (
              <span className="block aspect-[4/3] overflow-hidden rounded-[10px] bg-[#FFFFFF]">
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
            <span className="mt-4 flex items-center justify-between gap-3">
              <span>
                <span className="block text-[16px] font-bold">{CERTIFICATE_CONTENT.shortLabel}</span>
                <span className="block text-[15px] font-semibold text-[#A8461F]">{CERTIFICATE_CONTENT.actionLabel}</span>
              </span>
              <ArrowUpRight className="w-5 h-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} aria-hidden="true" />
            </span>
          </button>

          {instagramUrl && instagramLabel && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-[16px] border border-white/20 px-4 min-h-[64px] text-[16px] font-semibold hover:border-[#E9A57F] hover:text-[#E9A57F] transition-colors"
            >
              <span>
                Instagram <span className="font-normal text-[#D5DDD7]">{instagramLabel}</span>
              </span>
              <ArrowUpRight className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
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
            className="fixed inset-0 z-50 bg-[#17201C]/80 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setCertOpen(false)}
          >
            <motion.div
              ref={certDialogRef}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.26, ease: ATELIER_EASE }}
              className="bg-[#FFFFFF] rounded-[18px] max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 text-[#17201C]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DCD3C4]">
                <div className="space-y-1">
                  <p className="text-[14px] font-semibold text-[#A8461F]">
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
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[#17201C] hover:text-[#A8461F] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.4} />
                </button>
              </div>

              {!certImageError && (
                <div className="bg-[#FAF7F1] rounded-[16px] overflow-hidden">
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

              <div className="space-y-1 text-[15px] leading-relaxed text-[#59635D]">
                <p className="font-medium text-[#17201C]">
                  {CERTIFICATE_CONTENT.course} · {CERTIFICATE_CONTENT.workload} ·{' '}
                  {CERTIFICATE_CONTENT.year}
                </p>
                <p>Emitido por {CERTIFICATE_CONTENT.issuer}.</p>
                <p>
                  {CERTIFICATE_CONTENT.project}. {CERTIFICATE_CONTENT.support}
                </p>
              </div>

              <div className="pt-3 border-t border-[#DCD3C4] flex justify-end">
                <button
                  type="button"
                  onClick={() => setCertOpen(false)}
                  className="jb-btn jb-btn--ink px-7 items-center"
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
