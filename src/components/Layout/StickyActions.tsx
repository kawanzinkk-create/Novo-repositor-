import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { PRIMARY_CTA_LABEL } from '../../data/content';
import { buildDirectContactWhatsAppUrl } from '../../services/whatsapp';
import { StudioSettings } from '../../types';
import { formatCurrencyBRL } from '../../utils/formatters';

interface StickyActionsProps {
  settings: StudioSettings;
  price: number;
  onStartBooking: () => void;
}

/**
 * Atalhos que acompanham a rolagem, para nunca existir uma tela sem jeito
 * de marcar ou de chamar no WhatsApp.
 * - Celular: barra fina embaixo com "Marcar horário · R$ 70" e o WhatsApp.
 * - Computador: botão redondo ameixa do WhatsApp no canto.
 * Aparecem depois da capa e somem quando a agenda está na tela.
 */
export const StickyActions: React.FC<StickyActionsProps> = ({ settings, price, onStartBooking }) => {
  const [pastHero, setPastHero] = useState(false);
  const [bookingVisible, setBookingVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById('inicio');
    if (!hero || typeof IntersectionObserver === 'undefined') return;

    const heroObserver = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting), {
      rootMargin: '-56px 0px 0px 0px',
    });
    heroObserver.observe(hero);

    // A agenda agora fica numa tela própria; se um dia voltar para a página, a barra some sobre ela.
    const booking = document.getElementById('agendamento');
    const bookingObserver = booking
      ? new IntersectionObserver(([entry]) => setBookingVisible(entry.isIntersecting), { threshold: 0.05 })
      : null;
    if (booking && bookingObserver) bookingObserver.observe(booking);

    return () => {
      heroObserver.disconnect();
      bookingObserver?.disconnect();
    };
  }, []);

  const visible = pastHero && !bookingVisible;
  const whatsappUrl = buildDirectContactWhatsAppUrl(settings);

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Celular */}
          <motion.div
            key="mobile-bar"
            initial={{ y: 80 }}
            animate={{ y: 0 }}
            exit={{ y: 80 }}
            transition={{ duration: 0.25 }}
            className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF]/96 backdrop-blur-md border-t border-[#DCD3C4] px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] flex items-center gap-3"
          >
            <button
              type="button"
              onClick={onStartBooking}
              className="jb-btn flex-1 min-h-[52px]"
            >
              <span className="jb-btn__label justify-between">
                <span>{PRIMARY_CTA_LABEL}</span>
                <span className="tabular-nums opacity-90">{formatCurrencyBRL(price)}</span>
              </span>
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Falar com a Julia no WhatsApp"
              className="w-[52px] h-[52px] shrink-0 rounded-[12px] border-2 border-[#17201C] bg-[#FFFFFF] text-[#17201C] inline-flex items-center justify-center active:scale-[0.95] transition-transform"
            >
              <MessageCircle className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
            </a>
          </motion.div>

          {/* Computador */}
          <motion.a
            key="desktop-whatsapp"
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Falar com a Julia no WhatsApp"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="hidden sm:inline-flex fixed bottom-6 right-6 z-30 w-14 h-14 rounded-[14px] bg-[#17201C] hover:bg-[#2A443B] text-[#FFFFFF] items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.25)] transition-colors"
          >
            <MessageCircle className="w-7 h-7" strokeWidth={1.8} aria-hidden="true" />
          </motion.a>
        </>
      )}
    </AnimatePresence>
  );
};
