import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTH_NAMES_FULL, WEEKDAY_NAMES_SHORT } from '../../data/schedule';
import { getCalendarMonthGrid } from '../../services/booking';
import { DayAvailability, StudioSettings, Treatment } from '../../types';
import { formatCurrencyBRL, formatDateReadable } from '../../utils/formatters';
import { ATELIER_EASE } from '../MotionPrimitives';

export interface BookingSlotOption {
  time: string;
  available: boolean;
  state: 'available' | 'pending' | 'reserved' | 'blocked' | 'past';
  reason: string;
  period: 'manha' | 'tarde' | 'noite';
}

export interface BookingSlotGroup {
  key: 'manha' | 'tarde' | 'noite';
  label: string;
  items: BookingSlotOption[];
}

interface BookingSchedulePanelProps {
  settings: StudioSettings;
  activeTreatments: Treatment[];
  selectedTreatment?: Treatment;
  onSelectTreatmentId: (id: string) => void;
  upcomingDays: DayAvailability[];
  calendarMonth: { year: number; month: number };
  calendarCells: ReturnType<typeof getCalendarMonthGrid>;
  canGoPrevMonth: boolean;
  canGoNextMonth: boolean;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  effectiveDate: string;
  onSelectDate: (iso: string) => void;
  effectiveTime: string;
  onSelectTime: (time: string) => void;
  groupedSlots: BookingSlotGroup[];
  freeSlotsCount: number;
}

export const BookingSchedulePanel: React.FC<BookingSchedulePanelProps> = ({
  settings,
  activeTreatments,
  selectedTreatment,
  onSelectTreatmentId,
  upcomingDays,
  calendarMonth,
  calendarCells,
  canGoPrevMonth,
  canGoNextMonth,
  onPrevMonth,
  onNextMonth,
  effectiveDate,
  onSelectDate,
  effectiveTime,
  onSelectTime,
  groupedSlots,
  freeSlotsCount,
}) => {
  const [showMobileCalendar, setShowMobileCalendar] = useState(false);

  const quickDates = useMemo(
    () => upcomingDays.filter((d) => d.isOpen && d.freeCount > 0).slice(0, 6),
    [upcomingDays]
  );

  const firstGroupWithSlots = useMemo(() => {
    const withFree = groupedSlots.find((g) => g.items.some((s) => s.available));
    return withFree?.key || groupedSlots[0]?.key || 'manha';
  }, [groupedSlots]);

  const [activePeriod, setActivePeriod] = useState<'manha' | 'tarde' | 'noite'>(
    firstGroupWithSlots
  );

  useEffect(() => {
    const currentGroup = groupedSlots.find((g) => g.key === activePeriod);
    if (!currentGroup || !currentGroup.items.some((s) => s.available)) {
      const fallback = groupedSlots.find((g) => g.items.some((s) => s.available));
      if (fallback) {
        setActivePeriod(fallback.key);
      } else if (groupedSlots[0]) {
        setActivePeriod(groupedSlots[0].key);
      }
    }
  }, [effectiveDate, groupedSlots, activePeriod]);

  useEffect(() => {
    if (!effectiveTime) return;
    const owner = groupedSlots.find((g) => g.items.some((s) => s.time === effectiveTime));
    if (owner && owner.key !== activePeriod) {
      setActivePeriod(owner.key);
    }
  }, [effectiveTime, groupedSlots, activePeriod]);

  const currentPeriodGroup =
    groupedSlots.find((g) => g.key === activePeriod) || groupedSlots[0];

  const availableInPeriod = currentPeriodGroup
    ? currentPeriodGroup.items.filter((s) => s.available)
    : [];

  return (
    <div className="lg:col-span-7 space-y-10">
      {activeTreatments.length > 1 && (
        <div className="pb-6 border-b border-[#E5E5E5]">
          <label
            htmlFor="treatment-select"
            className="block text-[12px] font-semibold tracking-[0.12em] uppercase text-[#7A5B24] mb-1.5"
          >
            Procedimento
          </label>
          <select
            id="treatment-select"
            value={selectedTreatment?.id || ''}
            onChange={(e) => onSelectTreatmentId(e.target.value)}
            className="w-full min-h-[44px] px-4 py-2 rounded-[14px] border border-[#E2D8C8] bg-[#FFFFFF] text-[15px] font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
          >
            {activeTreatments.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({t.durationMinutes} min · {formatCurrencyBRL(t.price)})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Passo 1: dia */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#7A5B24]">
              1. Dia
            </p>
            <h3 className="font-display text-2xl font-medium text-[#111111]">
              Escolha o dia
            </h3>
          </div>

          {effectiveDate && (
            <span className="text-[12px] font-medium text-[#5C5C5C]">
              Escolhido: <strong className="text-[#111111]">{formatDateReadable(effectiveDate)}</strong>
            </span>
          )}
        </div>

        {/* Atalho rápido: próximas datas com vaga */}
        {quickDates.length > 0 && (
          <div className="space-y-2.5">
            <p className="text-[13px] font-semibold text-[#111111]">
              Próximas datas livres
            </p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
              {quickDates.map((day) => {
                const isSelected = effectiveDate === day.iso;
                return (
                  <button
                    key={day.iso}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectDate(day.iso)}
                    className={`shrink-0 min-w-[80px] px-3.5 py-3 rounded-[18px] border text-center transition-all cursor-pointer active:scale-[0.97] ${
                      isSelected
                        ? 'jb-gold-bg border-[#C9A15A] text-[#111111] shadow-[0_8px_20px_-8px_rgba(184,137,47,0.8)]'
                        : 'bg-[#FFFFFF] border-[#E2D8C8] text-[#111111] hover:border-[#C9A15A]'
                    }`}
                  >
                    <span
                      className={`block text-[13px] tracking-[0.12em] uppercase ${
                        isSelected ? 'text-[#111111]' : 'text-[#5C5C5C]'
                      }`}
                    >
                      {day.weekdayShort}
                    </span>
                    <span className="block text-[15px] font-semibold tabular-nums mt-0.5 leading-none">
                      {day.dayNum} {day.monthShort}
                    </span>
                    <span
                      className={`block text-[13px] tabular-nums mt-1.5 leading-none ${
                        isSelected ? 'text-[#111111]' : 'text-[#7A5B24]'
                      }`}
                    >
                      {day.freeCount} {day.freeCount === 1 ? 'vaga' : 'vagas'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Mobile toggle to keep mobile booking compact */}
        <button
          type="button"
          onClick={() => setShowMobileCalendar((prev) => !prev)}
          aria-expanded={showMobileCalendar}
          className="sm:hidden inline-flex items-center gap-2 text-[15px] font-medium text-[#111111] underline underline-offset-4 min-h-[44px] cursor-pointer"
        >
          <span>{showMobileCalendar ? 'Fechar calendário' : 'Ver mais datas'}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${
              showMobileCalendar ? 'rotate-180' : ''
            }`}
            strokeWidth={1.4}
            aria-hidden="true"
          />
        </button>

        {/* Calendário mensal editorial sem caixinhas pesadas */}
        <div
          className={`${
            showMobileCalendar ? 'block' : 'hidden'
          } sm:block pt-5 border-t border-[#E5E5E5] space-y-4`}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-semibold tracking-[0.12em] uppercase text-[#111111]">
              {MONTH_NAMES_FULL[calendarMonth.month]} {calendarMonth.year}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onPrevMonth}
                disabled={!canGoPrevMonth}
                aria-label="Mês anterior"
                className="min-h-[40px] min-w-[40px] rounded-full inline-flex items-center justify-center text-[#111111] hover:text-[#7A5B24] hover:bg-[#F3E6CC] disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.4} />
              </button>
              <button
                type="button"
                onClick={onNextMonth}
                disabled={!canGoNextMonth}
                aria-label="Próximo mês"
                className="min-h-[40px] min-w-[40px] rounded-full inline-flex items-center justify-center text-[#111111] hover:text-[#7A5B24] hover:bg-[#F3E6CC] disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.4} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center border-b border-[#E5E5E5] pb-2">
            {WEEKDAY_NAMES_SHORT.map((dayName) => (
              <div
                key={dayName}
                className="text-[13px] font-medium tracking-[0.08em] uppercase text-[#5C5C5C]"
              >
                {dayName}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${calendarMonth.year}-${calendarMonth.month}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: ATELIER_EASE }}
              className="grid grid-cols-7 gap-y-1.5 gap-x-1"
            >
              {calendarCells.map((cell, index) => {
                if (!cell) {
                  return <div key={`empty-${index}`} className="min-h-[44px]" />;
                }

                const isSelected = effectiveDate === cell.iso;
                const disabled = !cell.isOpen || cell.freeCount === 0;
                const showStrike = !cell.isPast && !cell.isBeyondHorizon && (!cell.isOpen || cell.freeCount === 0);

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={disabled}
                    aria-pressed={isSelected}
                    onClick={() => onSelectDate(cell.iso)}
                    aria-label={`${cell.dayNum} de ${cell.monthShort}: ${cell.statusLabel}${
                      cell.isOpen && cell.freeCount > 0
                        ? `, ${cell.freeCount} horários disponíveis`
                        : ''
                    }`}
                    className={`min-h-[44px] py-1.5 rounded-full flex flex-col items-center justify-center gap-1 transition-colors duration-150 ${
                      disabled
                        ? 'text-[#6E6A63]/70 cursor-not-allowed'
                        : isSelected
                        ? 'jb-gold-bg text-[#111111] cursor-pointer'
                        : 'text-[#111111] hover:bg-[#F3E6CC] cursor-pointer'
                    }`}
                  >
                    <span
                      className={`text-[14px] tabular-nums leading-none ${
                        isSelected
                          ? 'font-semibold'
                          : disabled
                          ? showStrike
                            ? 'line-through font-normal'
                            : 'font-normal'
                          : 'font-medium'
                      }`}
                    >
                      {cell.dayNum}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`block w-1 h-1 rounded-full ${
                        disabled
                          ? 'bg-transparent'
                          : isSelected
                          ? 'bg-[#E7D8B8]'
                          : 'bg-[#7A5B24]'
                      }`}
                    />
                  </button>
                );
              })}
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-2 text-[13px] text-[#5C5C5C]">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#7A5B24]" />
              <span>Horário livre</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="line-through text-[#6E6A63]">12</span>
              <span>Indisponível ou fechado</span>
            </span>
          </div>
        </div>
      </div>

      {/* Passo 2: horário */}
      <div className="space-y-5 pt-8 border-t border-[#E5E5E5]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-[#7A5B24]">
              2. Horário
            </p>
            <h3 className="font-display text-2xl font-medium text-[#111111]">
              Escolha o horário
            </h3>
          </div>

          {settings.timeSlots.length > 0 && (
            <span className="text-[12px] font-medium text-[#5C5C5C] tabular-nums">
              {freeSlotsCount > 0
                ? `${freeSlotsCount} ${freeSlotsCount === 1 ? 'horário livre' : 'horários livres'}`
                : 'Dia cheio'}
            </span>
          )}
        </div>

        {settings.timeSlots.length === 0 ? (
          <p className="text-[15px] text-[#5C5C5C] py-2">
            Ainda não abri horários aqui. Me chama no WhatsApp que a gente combina.
          </p>
        ) : (
          <div className="space-y-5">
            {/* Abas de período */}
            {groupedSlots.length > 1 && (
              <div
                role="tablist"
                aria-label="Período do dia"
                className="flex items-center gap-2 overflow-x-auto no-scrollbar"
              >
                {groupedSlots.map((group) => {
                  const isActive = currentPeriodGroup?.key === group.key;
                  const freeCount = group.items.filter((s) => s.available).length;
                  return (
                    <button
                      key={group.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActivePeriod(group.key)}
                      className={`min-h-[40px] px-4 rounded-full text-[14px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-[#111111] border-[#111111] text-[#FFFFFF]'
                          : 'bg-[#FFFFFF] border-[#E2D8C8] text-[#333333] hover:border-[#C9A15A]'
                      }`}
                    >
                      {group.label}{' '}
                      <span className="tabular-nums text-[13px] opacity-75">({freeCount})</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Apenas horários livres em destaque */}
            {availableInPeriod.length > 0 ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {availableInPeriod.map((slot) => {
                  const isPicked = effectiveTime === slot.time;
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      aria-pressed={isPicked}
                      onClick={() => onSelectTime(slot.time)}
                      className={`min-h-[48px] px-3 rounded-full border text-[16px] font-semibold tabular-nums transition-all duration-150 cursor-pointer active:scale-[0.96] ${
                        isPicked
                          ? 'jb-gold-bg border-[#C9A15A] text-[#111111] shadow-[0_8px_20px_-8px_rgba(184,137,47,0.8)]'
                          : 'bg-[#FFFFFF] border-[#E2D8C8] text-[#111111] hover:border-[#C9A15A]'
                      }`}
                    >
                      {slot.time}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-[15px] text-[#5C5C5C] py-2">
                Esse período já está cheio. Veja outro período ou outro dia.
              </p>
            )}

          </div>
        )}

        <p className="text-[13px] text-[#5C5C5C] leading-relaxed">
          Seus dados ficam guardados: só eu vejo.
        </p>
      </div>
    </div>
  );
};
