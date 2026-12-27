import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { MONTH_NAMES_FULL, WEEKDAY_NAMES_SHORT } from '../../data/schedule';
import { getCalendarMonthGrid } from '../../services/booking';
import { DayAvailability, StudioSettings, Treatment } from '../../types';
import { formatCurrencyBRL, formatDateReadable } from '../../utils/formatters';
import { ATELIER_EASE } from '../MotionPrimitives';
import { StepTitle } from './StepTitle';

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
  /** Problema achado no envio: a etapa mostra o aviso logo embaixo do título. */
  problem?: { field: string; message: string } | null;
}

const StepProblem: React.FC<{ message?: string }> = ({ message }) =>
  message ? (
    <p role="alert" className="border-l-2 border-[#E0A3A3] bg-[#2A1414] px-4 py-3 text-[14px] font-medium text-[#F2B8B8]">
      {message}
    </p>
  ) : null;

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
  problem,
}) => {
  const [showMobileCalendar, setShowMobileCalendar] = useState(false);

  const quickDates = useMemo(
    () => upcomingDays.filter((d) => d.isOpen && d.freeCount > 0).slice(0, 8),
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

  // Abre a aba do horário escolhido só quando o horário muda. Antes isso rodava
  // também quando a cliente trocava de aba, e a aba voltava sozinha para a manhã.
  const lastSyncedTime = useRef('');
  useEffect(() => {
    if (!effectiveTime || effectiveTime === lastSyncedTime.current) return;
    lastSyncedTime.current = effectiveTime;
    const owner = groupedSlots.find((g) => g.items.some((s) => s.time === effectiveTime));
    if (owner) setActivePeriod(owner.key);
  }, [effectiveTime, groupedSlots]);

  const currentPeriodGroup =
    groupedSlots.find((g) => g.key === activePeriod) || groupedSlots[0];

  const availableInPeriod = currentPeriodGroup
    ? currentPeriodGroup.items.filter((s) => s.available)
    : [];

  return (
    <div className="lg:col-span-7 space-y-10">
      {activeTreatments.length > 1 && (
        <div className="pb-6 border-b border-[#2B2823]">
          <label
            htmlFor="treatment-select"
            className="block text-[14px] font-bold text-[#C9A46A] mb-1.5"
          >
            Procedimento
          </label>
          <select
            id="treatment-select"
            value={selectedTreatment?.id || ''}
            onChange={(e) => onSelectTreatmentId(e.target.value)}
            className="w-full min-h-[44px] px-4 py-2 border border-[#2B2823] bg-[#141317] text-[15px] font-medium text-[#F3EFE7] focus:border-[#C9A46A] focus:outline-none"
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
      <div id="passo-data" className="space-y-7 scroll-mt-24">
        <StepTitle
          number="01"
          title="Escolha a data"
          icon={<CalendarDays className="w-[18px] h-[18px]" strokeWidth={1.4} />}
          aside={
            effectiveDate ? (
              <span className="text-[13px] text-[#A8A39A]">
                <strong className="font-medium text-[#F3EFE7]">{formatDateReadable(effectiveDate)}</strong>
              </span>
            ) : undefined
          }
        />
        {problem?.field === 'data' && <StepProblem message={problem.message} />}

        {/* Atalho rápido: próximas datas com vaga */}
        {quickDates.length > 0 && (
          <div className="space-y-3.5">
            <p className="text-[12px] font-semibold tracking-[0.16em] uppercase text-[#A8A39A]">
              Próximas datas livres
            </p>
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {quickDates.map((day) => {
                const isSelected = effectiveDate === day.iso;
                return (
                  <button
                    key={day.iso}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectDate(day.iso)}
                    className={`min-h-[92px] px-1 py-3.5 border text-center flex flex-col items-center justify-center transition-all cursor-pointer active:scale-[0.97] ${
                      isSelected
                        ? 'jb-gold-bg border-[#D4B07A] text-[#111012]'
                        : 'bg-[#141317] border-[#2B2823] text-[#F3EFE7] hover:border-[#C9A46A]'
                    }`}
                  >
                    <span
                      className={`block text-[12px] font-semibold tracking-[0.14em] uppercase ${
                        isSelected ? 'text-[#111012]' : 'text-[#A8A39A]'
                      }`}
                    >
                      {day.weekdayShort}
                    </span>
                    <span className="block font-display text-[26px] font-medium tabular-nums mt-1.5 leading-none">
                      {day.dayNum}
                    </span>
                    <span
                      className={`block text-[12px] uppercase tracking-[0.1em] mt-1 leading-none ${
                        isSelected ? 'text-[#111012]' : 'text-[#D9D4CA]'
                      }`}
                    >
                      {day.monthShort}
                    </span>
                    <span
                      className={`block text-[11px] sm:text-[12px] tabular-nums mt-2 leading-none ${
                        isSelected ? 'text-[#111012] font-semibold' : 'text-[#C9A46A]'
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
          className="sm:hidden w-full inline-flex items-center justify-center gap-2 border border-[#2B2823] text-[14px] font-medium text-[#F3EFE7] min-h-[48px] cursor-pointer hover:border-[#C9A46A]"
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
          } sm:block pt-1 sm:pt-5 sm:border-t sm:border-[#2B2823] space-y-4`}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-semibold tracking-[0.12em] uppercase text-[#F3EFE7]">
              {MONTH_NAMES_FULL[calendarMonth.month]} {calendarMonth.year}
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onPrevMonth}
                disabled={!canGoPrevMonth}
                aria-label="Mês anterior"
                className="min-h-[40px] min-w-[40px] rounded-full inline-flex items-center justify-center text-[#F3EFE7] hover:text-[#C9A46A] hover:bg-[#1E1C20] disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.4} />
              </button>
              <button
                type="button"
                onClick={onNextMonth}
                disabled={!canGoNextMonth}
                aria-label="Próximo mês"
                className="min-h-[40px] min-w-[40px] rounded-full inline-flex items-center justify-center text-[#F3EFE7] hover:text-[#C9A46A] hover:bg-[#1E1C20] disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.4} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center border-b border-[#2B2823] pb-2">
            {WEEKDAY_NAMES_SHORT.map((dayName) => (
              <div
                key={dayName}
                className="text-[13px] font-medium tracking-[0.08em] uppercase text-[#A8A39A]"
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
                    className={`min-h-[44px] py-1.5 flex flex-col items-center justify-center gap-1 transition-colors duration-150 ${
                      disabled
                        ? 'text-[#8A857C]/70 cursor-not-allowed'
                        : isSelected
                        ? 'jb-gold-bg text-[#111012] cursor-pointer'
                        : 'text-[#F3EFE7] hover:bg-[#1E1C20] cursor-pointer'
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
                          ? 'bg-[#111012]'
                          : 'bg-[#B8935A]'
                      }`}
                    />
                  </button>
                );
              })}
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-2 text-[13px] text-[#A8A39A]">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#C9A46A]" />
              <span>Horário livre</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="line-through text-[#8A857C]">12</span>
              <span>Indisponível ou fechado</span>
            </span>
          </div>
        </div>
      </div>

      {/* Passo 2: horário */}
      <div id="passo-horario" className="space-y-7 pt-2 scroll-mt-24">
        <StepTitle
          number="02"
          title="Escolha o horário"
          icon={<Clock className="w-[18px] h-[18px]" strokeWidth={1.4} />}
          aside={
            settings.timeSlots.length > 0 ? (
              <span className="text-[13px] text-[#A8A39A] tabular-nums">
                {freeSlotsCount > 0
                  ? `${freeSlotsCount} ${freeSlotsCount === 1 ? 'horário livre' : 'horários livres'}`
                  : 'Dia cheio'}
              </span>
            ) : undefined
          }
        />
        {problem?.field === 'horario' && <StepProblem message={problem.message} />}

        {settings.timeSlots.length === 0 ? (
          <p className="text-[15px] text-[#A8A39A] py-2">
            Ainda não abri horários aqui. Me chama no WhatsApp que a gente combina.
          </p>
        ) : (
          <div className="space-y-5">
            {/* Abas de período */}
            {groupedSlots.length > 1 && (
              <div
                role="tablist"
                aria-label="Período do dia"
                className="grid gap-2"
                style={{ gridTemplateColumns: `repeat(${groupedSlots.length}, minmax(0, 1fr))` }}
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
                      className={`min-h-[44px] px-2 text-[14px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-[#D4B07A] border-[#D4B07A] text-[#111012]'
                          : 'bg-[#141317] border-[#2B2823] text-[#D9D4CA] hover:border-[#C9A46A]'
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
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {availableInPeriod.map((slot) => {
                  const isPicked = effectiveTime === slot.time;
                  return (
                    <button
                      key={slot.time}
                      type="button"
                      aria-pressed={isPicked}
                      onClick={() => onSelectTime(slot.time)}
                      className={`min-h-[56px] px-4 sm:px-5 border flex items-center justify-between gap-2 transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                        isPicked
                          ? 'jb-gold-bg border-[#D4B07A] text-[#111012]'
                          : 'bg-[#141317] border-[#2B2823] text-[#F3EFE7] hover:border-[#C9A46A]'
                      }`}
                    >
                      <span className="font-display text-[20px] font-medium tabular-nums leading-none">
                        {slot.time}
                      </span>
                      <span
                        className={`text-[12px] font-semibold tracking-[0.12em] uppercase ${
                          isPicked ? 'text-[#111012]' : 'text-[#C9A46A]'
                        }`}
                      >
                        {isPicked ? 'Escolhido' : 'Livre'}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-[15px] text-[#A8A39A] py-2">
                Esse período já está cheio. Veja outro período ou outro dia.
              </p>
            )}

          </div>
        )}

        <p className="text-[13px] text-[#A8A39A] leading-relaxed">
          Seus dados ficam guardados: só eu vejo.
        </p>
      </div>
    </div>
  );
};
