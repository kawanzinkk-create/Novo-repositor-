import React from 'react';
import { motion } from 'framer-motion';
import { Copy, MessageCircle, RotateCcw } from 'lucide-react';
import { BOOKING_SECTION_CONTENT } from '../../data/content';
import { buildClientToStudioWhatsAppUrl } from '../../services/whatsapp';
import { Appointment, StudioSettings } from '../../types';
import { formatCurrencyBRL, formatDateReadable } from '../../utils/formatters';
import { ActionButton } from '../Buttons/ActionButton';
import { ButterflyMark } from '../ButterflyMark';
import { ATELIER_EASE } from '../MotionPrimitives';

interface BookingConfirmationCardProps {
  settings: StudioSettings;
  submittedRequest: Appointment;
  copiedMessage: boolean;
  reviewRef: React.RefObject<HTMLDivElement | null>;
  onCopyConfirmation: () => void;
  onResetBooking: () => void;
}

export const BookingConfirmationCard: React.FC<BookingConfirmationCardProps> = ({
  settings,
  submittedRequest,
  copiedMessage,
  reviewRef,
  onCopyConfirmation,
  onResetBooking,
}) => {
  return (
    <motion.div
      key="submitted-summary"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: ATELIER_EASE }}
      ref={reviewRef}
      tabIndex={-1}
      className="bg-[#FFFFFF] border border-[#111111] rounded-none p-6 sm:p-8 max-w-2xl focus:outline-none"
    >
      <div className="flex items-start gap-3.5 mb-5">
        <div className="w-10 h-10 rounded-none bg-[#111111] text-[#FFFFFF] flex items-center justify-center shrink-0">
          <ButterflyMark className="w-5 h-5" />
        </div>
        <div>
          <p className="text-[11px] tracking-[0.14em] uppercase text-[#7A5B24] font-medium mb-0.5 tabular-nums">
            Aguardando confirmação · Código {submittedRequest.code}
          </p>
          <h3 className="font-display text-2xl font-medium text-[#111111]">
            Agora é só me mandar o resumo
          </h3>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-[#5C5C5C] mb-5">
        Falta só este toque para eu receber seu pedido e confirmar rapidinho que consigo ir até
        você nesse horário.
      </p>

      <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-none p-4 mb-5 space-y-2.5 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-[#5C5C5C]">Procedimento</span>
          <span className="font-medium text-[#111111] text-right">
            {submittedRequest.treatmentName} ({submittedRequest.treatmentDuration} min)
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#5C5C5C]">Data e horário</span>
          <span className="font-medium text-[#111111] tabular-nums text-right">
            {formatDateReadable(submittedRequest.date)} às {submittedRequest.time}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#5C5C5C]">Cliente</span>
          <span className="font-medium text-[#111111] text-right">
            {submittedRequest.clientName}
          </span>
        </div>
        {submittedRequest.clientAddress && (
          <div className="flex justify-between gap-4">
            <span className="text-[#5C5C5C]">Endereço</span>
            <span className="font-medium text-[#111111] text-right">
              {submittedRequest.clientAddress}
              {submittedRequest.clientComplement ? `, ${submittedRequest.clientComplement}` : ''}
              {submittedRequest.clientNeighborhood
                ? ` · ${submittedRequest.clientNeighborhood}`
                : ''}
            </span>
          </div>
        )}
        <div className="flex justify-between items-baseline gap-4 pt-3 border-t border-[#E5E5E5]">
          <span className="text-[#5C5C5C] font-medium">Valor</span>
          <span className="font-semibold text-xl text-[#111111] tabular-nums">
            {formatCurrencyBRL(submittedRequest.treatmentPrice)}
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <a
          href={buildClientToStudioWhatsAppUrl(settings, submittedRequest)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-h-[48px] px-5 py-3 rounded-none bg-[#111111] text-[#FFFFFF] text-[12px] tracking-[0.14em] uppercase font-medium flex items-center justify-center gap-2 hover:bg-[#7A5B24] transition-colors"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>Mandar mensagem para a Julia</span>
        </a>

        <ActionButton
          type="button"
          variant="outline-dark"
          size="md"
          onClick={onCopyConfirmation}
        >
          <Copy className="w-4 h-4" aria-hidden="true" />
          <span>{copiedMessage ? 'Resumo copiado!' : 'Copiar resumo'}</span>
        </ActionButton>
      </div>

      <div className="mt-5 pt-4 border-t border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4">
        <span className="text-xs text-[#5C5C5C]">
          {BOOKING_SECTION_CONTENT.paymentNotice}
        </span>
        <button
          type="button"
          onClick={onResetBooking}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111111] hover:text-[#7A5B24] hover:underline cursor-pointer min-h-[36px]"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Fazer novo pedido</span>
        </button>
      </div>
    </motion.div>
  );
};
