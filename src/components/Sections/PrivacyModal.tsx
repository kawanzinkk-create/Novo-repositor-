import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { PRIVACY_POLICY_CONTENT } from '../../data/content';
import { ButterflyMark } from '../ButterflyMark';

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ open, onClose }) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      className="fixed inset-0 z-50 bg-[#17201C]/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="bg-[#FFFFFF] border border-[#DCD3C4] max-w-xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-6 text-[#17201C]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#F3EEE5]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#A8461F]">
              <ButterflyMark className="w-3.5 h-3.5 text-[#A8461F]" />
              <span>Seus dados</span>
            </div>
            <h2 id="privacy-modal-title" className="font-display text-2xl font-semibold">
              {PRIVACY_POLICY_CONTENT.title}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar política de privacidade"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center text-[#59635D] hover:text-[#17201C] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5">
          {PRIVACY_POLICY_CONTENT.sections.map((section) => (
            <div key={section.heading} className="space-y-1.5">
              <h3 className="font-sans text-[16px] font-semibold text-[#17201C]">{section.heading}</h3>
              <p className="text-[15px] leading-[1.65] text-[#59635D]">{section.body}</p>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-[#F3EEE5] flex items-center justify-between gap-4">
          <span className="text-[13px] text-[#59635D]">{PRIVACY_POLICY_CONTENT.updatedAt}</span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 bg-[#17201C] text-[#FFFFFF] text-[14px] font-medium hover:bg-[#A8461F] transition-colors cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
