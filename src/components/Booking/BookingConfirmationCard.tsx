import React from 'react';
import { motion } from 'framer-motion';
import { Copy, RotateCcw } from 'lucide-react';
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
      className="bg-[#FFFFFF] border-2 border-[#0E7A40] p-5 sm:p-8 max-w-2xl focus:outline-none"
    >
      <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#0E7A40]">Falta só um passo</p>
      <h3 className="mt-2 font-display text-[26px] sm:text-[30px] font-medium leading-[1.2] text-[#111111]">
        Seu pedido ainda não chegou no meu WhatsApp
      </h3>
      <p className="mt-3 text-[16px] leading-[1.6] text-[#333333]">
        Toque no botão verde abaixo. Ele abre meu WhatsApp com a mensagem pronta. É só enviar, e eu
        respondo confirmando se consigo ir até você nesse horário.
      </p>

      <div className="mt-5">
        <WhatsAppButton href={buildClientToStudioWhatsAppUrl(settings, submittedRequest)} full>
          Enviar no WhatsApp
        </WhatsAppButton>
      </div>

      <dl className="mt-6 border-t border-[#E5E5E5] divide-y divide-[#E5E5E5] text-[15px]">
        {rows.map((row) => (
          <div key={row.label} className="py-2.5 flex justify-between gap-4">
            <dt className="text-[#5C5C5C] shrink-0">{row.label}</dt>
            <dd className="font-medium text-[#111111] text-right break-words">{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[14px] text-[#5C5C5C]">
        {BOOKING_SECTION_CONTENT.paymentNotice} Número do pedido: {submittedRequest.code}.
      </p>

      <div className="mt-5 pt-4 border-t border-[#E5E5E5] flex flex-wrap items-center gap-x-6 gap-y-2">
        <button
          type="button"
          onClick={onCopyConfirmation}
          className="min-h-[44px] inline-flex items-center gap-1.5 text-[14px] text-[#111111] underline underline-offset-4 hover:text-[#7A5B24] cursor-pointer"
        >
          <Copy className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          <span>{copiedMessage ? 'Mensagem copiada!' : 'Copiar a mensagem'}</span>
        </button>
        <button
          type="button"
          onClick={onResetBooking}
          className="min-h-[44px] inline-flex items-center gap-1.5 text-[14px] text-[#5C5C5C] underline underline-offset-4 hover:text-[#111111] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
          <span>Fazer outro pedido</span>
        </button>
      </div>
    </motion.div>
  );
};
