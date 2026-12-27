import React from 'react';
import { Clock, Save, X } from 'lucide-react';
import { WEEKDAY_NAMES_SHORT } from '../../data/schedule';
import { BookedSlot, StudioSettings } from '../../types';
import { formatDateReadable } from '../../utils/formatters';

interface ProfessionalAvailabilityTabProps {
  settings: StudioSettings;
  draftSettings: StudioSettings;
  setDraftSettings: React.Dispatch<React.SetStateAction<StudioSettings>>;
  savingSettings: boolean;
  newSlot: string;
  setNewSlot: React.Dispatch<React.SetStateAction<string>>;
  newBlockedDate: string;
  setNewBlockedDate: React.Dispatch<React.SetStateAction<string>>;
  blockSlotDate: string;
  setBlockSlotDate: React.Dispatch<React.SetStateAction<string>>;
  blockSlotTime: string;
  setBlockSlotTime: React.Dispatch<React.SetStateAction<string>>;
  blockSlotError: string | null;
  blockedTimeSlots: BookedSlot[];
  onSaveStudio: (e: React.FormEvent) => void;
  onToggleDay: (idx: number) => void;
  onAddSlot: () => void;
  onRemoveSlot: (slot: string) => void;
  onAddBlockedDate: () => void;
  onRemoveBlockedDate: (iso: string) => void;
  onBlockSpecificSlot: () => Promise<void>;
  onUnblockTimeSlot: (slotId: string) => Promise<void>;
}

export const ProfessionalAvailabilityTab: React.FC<ProfessionalAvailabilityTabProps> = ({
  settings,
  draftSettings,
  setDraftSettings,
  savingSettings,
  newSlot,
  setNewSlot,
  newBlockedDate,
  setNewBlockedDate,
  blockSlotDate,
  setBlockSlotDate,
  blockSlotTime,
  setBlockSlotTime,
  blockSlotError,
  blockedTimeSlots,
  onSaveStudio,
  onToggleDay,
  onAddSlot,
  onRemoveSlot,
  onAddBlockedDate,
  onRemoveBlockedDate,
  onBlockSpecificSlot,
  onUnblockTimeSlot,
}) => {
  return (
    <div className="space-y-6">
      <form
        onSubmit={onSaveStudio}
        className="bg-[#FFFFFF] border border-[#DCD3C4] p-6 sm:p-8 space-y-6"
      >
        <div className="space-y-1">
          <h3 className="font-display text-2xl font-semibold text-[#17201C]">
            Dias, horários e datas fechadas
          </h3>
          <p className="text-xs text-[#59635D]">
            As alterações refletem imediatamente no calendário público de agendamento.
          </p>
        </div>

        <div className="pt-2 border-t border-[#F3EEE5]">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F3A18] mb-3">
            Dias de funcionamento
          </p>
          <div className="flex flex-wrap gap-2">
            {WEEKDAY_NAMES_SHORT.map((name, idx) => {
              const active = draftSettings.openingDays.includes(idx);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => onToggleDay(idx)}
                  className={`min-h-[40px] px-4 py-2 rounded-none text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#17201C] border-[#17201C] text-[#FFFFFF]'
                      : 'bg-[#FFFFFF] border-[#DCD3C4] text-[#59635D]'
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-[#F3EEE5]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F3A18]">
              Horários padrão disponíveis
            </p>
            <button
              type="button"
              onClick={() =>
                setDraftSettings((prev) => ({
                  ...prev,
                  timeSlots: [
                    '09:00',
                    '10:00',
                    '11:00',
                    '13:00',
                    '14:00',
                    '15:00',
                    '16:00',
                    '17:00',
                    '18:00',
                    '19:00',
                  ],
                }))
              }
              className="text-xs font-medium text-[#8F3A18] underline underline-offset-4 hover:text-[#17201C] cursor-pointer"
            >
              Aplicar padrão de 1h em 1h (09h–19h)
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mb-3">
            {draftSettings.timeSlots.map((slot) => (
              <div
                key={slot}
                className="inline-flex items-center gap-2 bg-[#F3EEE5] border border-[#DCD3C4] rounded-none px-3 min-h-[38px] text-[13px] tabular-nums"
              >
                <span>{slot}</span>
                <button
                  type="button"
                  onClick={() => onRemoveSlot(slot)}
                  aria-label={`Remover horário ${slot}`}
                  className="text-[#59635D] hover:text-[#8C2D2D] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2 max-w-xs">
            <input
              type="time"
              value={newSlot}
              onChange={(e) => setNewSlot(e.target.value)}
              className="flex-1 min-h-[40px] px-3 rounded-none border border-[#DCD3C4] bg-[#F3EEE5] text-[13px] tabular-nums"
            />
            <button
              type="button"
              onClick={onAddSlot}
              className="min-h-[40px] px-4 rounded-none bg-[#17201C] text-[#FFFFFF] text-xs font-medium cursor-pointer"
            >
              Adicionar
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-[#F3EEE5]">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8F3A18] mb-3">
            Bloquear dia inteiro
          </p>
          {draftSettings.blockedDates.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {draftSettings.blockedDates.map((iso) => (
                <div
                  key={iso}
                  className="inline-flex items-center gap-2 bg-[#F3EEE5] border border-[#DCD3C4] rounded-none px-3 min-h-[38px] text-xs"
                >
                  <span>{formatDateReadable(iso)}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveBlockedDate(iso)}
                    aria-label={`Desbloquear ${iso}`}
                    className="text-[#59635D] hover:text-[#8C2D2D] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2 max-w-xs">
            <input
              type="date"
              value={newBlockedDate}
              onChange={(e) => setNewBlockedDate(e.target.value)}
              className="flex-1 min-h-[40px] px-3 rounded-none border border-[#DCD3C4] bg-[#F3EEE5] text-[13px]"
            />
            <button
              type="button"
              onClick={onAddBlockedDate}
              className="min-h-[40px] px-4 rounded-none bg-[#F3EEE5] border border-[#DCD3C4] text-xs font-medium text-[#17201C] hover:bg-[#F3EEE5] cursor-pointer"
            >
              Bloquear dia
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-[#F3EEE5] flex justify-end">
          <button
            type="submit"
            disabled={savingSettings}
            className="min-h-[44px] px-6 py-2.5 rounded-none bg-[#17201C] text-[#FFFFFF] text-[13px] font-medium inline-flex items-center justify-center gap-2 hover:bg-[#8F3A18] disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{savingSettings ? 'Salvando...' : 'Salvar disponibilidade'}</span>
          </button>
        </div>
      </form>

      {/* Block Specific Date+Time Slot */}
      <div className="bg-[#FFFFFF] border border-[#DCD3C4] p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#8F3A18]" />
          <h3 className="font-display text-xl font-semibold text-[#17201C]">
            Bloquear horário específico
          </h3>
        </div>
        <p className="text-xs text-[#59635D]">
          Use esta opção quando precisar reservar ou bloquear apenas um horário pontual sem fechar
          o dia inteiro.
        </p>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs font-medium text-[#59635D] mb-1">Data</label>
            <input
              type="date"
              value={blockSlotDate}
              onChange={(e) => setBlockSlotDate(e.target.value)}
              className="min-h-[40px] px-3 border border-[#DCD3C4] bg-[#F3EEE5] text-[13px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#59635D] mb-1">Horário</label>
            <select
              value={blockSlotTime}
              onChange={(e) => setBlockSlotTime(e.target.value)}
              className="min-h-[40px] px-3 border border-[#DCD3C4] bg-[#F3EEE5] text-[13px] tabular-nums"
            >
              {settings.timeSlots.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={() => void onBlockSpecificSlot()}
            className="min-h-[40px] px-5 bg-[#17201C] text-[#FFFFFF] text-xs font-medium hover:bg-[#8F3A18] cursor-pointer"
          >
            Bloquear horário
          </button>
        </div>

        {blockSlotError && <p className="text-xs text-[#8C2D2D]">{blockSlotError}</p>}

        {blockedTimeSlots.length > 0 && (
          <div className="pt-3 border-t border-[#F3EEE5] space-y-2">
            <p className="text-xs font-semibold text-[#59635D]">Horários bloqueados</p>
            <div className="flex flex-wrap gap-2">
              {blockedTimeSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="inline-flex items-center gap-2 bg-[#F3EEE5] border border-[#DCD3C4] px-3 min-h-[38px] text-xs tabular-nums"
                >
                  <span>
                    {formatDateReadable(slot.date)} · {slot.time}
                  </span>
                  <button
                    type="button"
                    onClick={() => void onUnblockTimeSlot(slot.id)}
                    aria-label={`Desbloquear ${slot.date} ${slot.time}`}
                    className="text-[#59635D] hover:text-[#8C2D2D] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
