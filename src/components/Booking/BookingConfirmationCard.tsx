import React from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, RotateCcw, Sparkle } from 'lucide-react';
import { BOOKING_SECTION_CONTENT } from '../../data/content';
import { buildClientToStudioWhatsAppUrl } from '../../services/whatsapp';
import { Appointment, StudioSettings } from '../../types';
import { formatCurrencyBRL, formatDateReadable } from '../../utils/formatters';
import { WhatsAppButton } from '../Layout/WhatsAppButton';
import { ATELIER_EASE } from '../MotionPrimitives';

interface BookingConfirmationCardProps {
  settings: StudioSettings;
  submittedRequest: Appointment;
  copiedMessage: boolean;
  reviewRef: React.RefObject<HTMLDivElement | null>;
  onCopyConfirmation: () => void;
  onResetBooking: () => void;
}

/**
 * Tela depois de enviar. É a mais importante do site: o pedido fica salvo,
 * mas a Julia só fica sabendo na hora se a cliente mandar a mensagem.
 * Por isso o aviso é direto e o botão é verde, como o WhatsApp.
 */
export const BookingConfirmationCard: React.FC<BookingConfirmationCardProps> = ({
  settings,
  submittedRequest,
  copiedMessage,
  reviewRef,
  onCopyConfirmation,
  onResetBooking,
}) => {
  const address = [
    submittedRequest.clientAddress,
    submittedRequest.clientComplement,
    submittedRequest.clientNeighborhood,
  ]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(', ');

  const rows: { label: string; value: string }[] = [
    { label: 'Serviço', value: `${submittedRequest.treatmentName} (${submittedRequest.treatmentDuration} min)` },
    { label: 'Dia e hora', value: `${formatDateReadable(submittedRequest.date)}, às ${submittedRequest.time}` },
    { label: 'Nome', value: submittedRequest.clientName },
    ...(address ? [{ label: 'Endereço', value: address }] : []),
    { label: 'Valor', value: formatCurrencyBRL(submittedRequest.treatmentPrice) },
  ];

  return (
    <motion.div
      key="submitted-summary"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: ATELIER_EASE }}
      ref={reviewRef}
      tabIndex={-1}
      className="rounded-[16px] bg-[#141317] border-2 border-[#C9A46A] p-5 sm:p-8 max-w-2xl focus:outline-none"
    >
      {/* Comemoração rápida: o pedido foi guardado */}
      <div className="relative w-14 h-14 mb-4">
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 380, damping: 16, delay: 0.1 }}
          className="absolute inset-0 rounded-full jb-gold-bg flex items-center justify-center shadow-[0_10px_24px_-8px_rgba(168,70,31,0.6)]"
        >
          <Check className="w-7 h-7 text-[#111012]" strokeWidth={2.5} aria-hidden="true" />
        </motion.span>
        {[
          { top: '-10px', left: '-12px', delay: '0.25s' },
          { top: '-14px', left: '44px', delay: '0.4s' },
          { top: '40px', left: '56px', delay: '0.55s' },
          { top: '44px', left: '-14px', delay: '0.7s' },
        ].map((spark, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="jb-sparkle absolute text-[#C9A46A]"
            style={{ top: spark.top, left: spark.left, animationDelay: spark.delay }}
          >
            <Sparkle className="w-4 h-4 fill-current" strokeWidth={0} />
          </span>
        ))}
      </div>

      <p className="text-[14px] font-bold text-[#C9A46A]">Pedido guardado. Falta só um passo</p>
      <h3 className="mt-2 font-display text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#F3EFE7]">
        Toque em Enviar no WhatsApp para eu confirmar
      </h3>
      <p className="mt-3 text-[16px] leading-[1.6] text-[#D9D4CA]">
        Seu pedido já ficou guardado aqui. A mensagem pronta abre no meu WhatsApp: é só tocar em
        Enviar, e eu respondo confirmando se consigo ir até você nesse horário. Se o WhatsApp não
        abriu, ou se você voltou sem enviar, toque no botão abaixo.
      </p>

      <div className="mt-5">
        <WhatsAppButton href={buildClientToStudioWhatsAppUrl(settings, submittedRequest)} full>
          Abrir o WhatsApp com a mensagem
        </WhatsAppButton>
      </div>

      <dl className="mt-6 bg-[#0C0B0E] px-4 divide-y divide-[#2B2823] text-[15px]">
        {rows.map((row) => (
          <div key={row.label} className="py-2.5 flex justify-between gap-4">
            <dt className="text-[#A8A39A] shrink-0">{row.label}</dt>
            <dd className="font-medium text-[#F3EFE7] text-right break-words">{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[14px] text-[#A8A39A]">
        {BOOKING_SECTION_CONTENT.paymentNotice} Número do pedido: {submittedRequest.code}.
      </p>

      <div className="mt-5 pt-4 border-t border-[#2B2823] flex flex-wrap items-center gap-x-6 gap-y-2">
        <button
          type="button"
          onClick={onCopyConfirmation}
          className="min-h-[44px] inline-flex items-center gap-1.5 text-[14px] text-[#F3EFE7] underline underline-offset-4 hover:text-[#C9A46A] cursor-pointer"
        >
          <Copy className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          <span>{copiedMessage ? 'Mensagem copiada!' : 'Copiar a mensagem'}</span>
        </button>
        <button
          type="button"
          onClick={onResetBooking}
          className="min-h-[44px] inline-flex items-center gap-1.5 text-[14px] text-[#A8A39A] underline underline-offset-4 hover:text-[#F3EFE7] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          <span>Fazer outro pedido</span>
        </button>
      </div>
    </motion.div>
  );
};
