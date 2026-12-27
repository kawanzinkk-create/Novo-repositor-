import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, MessageCircle } from 'lucide-react';
import { BOOKING_SECTION_CONTENT, SKIN_SIGNS_CONTENT } from '../../data/content';
import { SITE_CONFIG } from '../../config/siteConfig';
import {
  buildOccupiedSlotMap,
  getCalendarMonthGrid,
  getDayAvailability,
  getUpcomingAvailabilityDays,
  validateBookingForm,
} from '../../services/booking';
import { SlotAlreadyBookedError, toSlotId } from '../../services/database';
import { buildConfirmationMessage } from '../../services/whatsapp';
import { Appointment, BookedSlot, StudioSettings, Treatment } from '../../types';
import {
  formatCurrencyBRL,
  formatDateISO,
  formatDateReadable,
  formatPhoneMask,
} from '../../utils/formatters';
import { ATELIER_EASE, EditorialReveal } from '../MotionPrimitives';
import { BookingConfirmationCard } from './BookingConfirmationCard';
import { BookingSchedulePanel } from './BookingSchedulePanel';

interface BookingSectionProps {
  settings: StudioSettings;
  treatments: Treatment[];
  bookedSlots: BookedSlot[];
  appointments: Appointment[];
  slotsSynced: boolean;
  syncWarning: string | null;
  selectedTreatmentId: string;
  onSelectTreatmentId: (id: string) => void;
  onCreateAppointment: (appointment: Appointment) => Promise<void>;
  prefilledSkinNotes?: { text: string; id: number } | null;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  settings,
  treatments,
  bookedSlots,
  appointments,
  slotsSynced,
  syncWarning,
  selectedTreatmentId,
  onSelectTreatmentId,
  onCreateAppointment,
  prefilledSkinNotes,
}) => {
  const activeTreatments = useMemo(() => treatments.filter((t) => t.active), [treatments]);

  const selectedTreatment =
    activeTreatments.find((t) => t.id === selectedTreatmentId) || activeTreatments[0];

  const occupiedMap = useMemo(
    () => buildOccupiedSlotMap(bookedSlots, appointments),
    [bookedSlots, appointments]
  );

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const upcomingDays = useMemo(
    () => getUpcomingAvailabilityDays(settings, occupiedMap),
    [settings, occupiedMap]
  );

  const firstAvailableDay =
    upcomingDays.find((d) => d.isOpen && d.freeCount > 0)?.iso ||
    upcomingDays.find((d) => d.isOpen)?.iso ||
    '';

  const [selectedDate, setSelectedDate] = useState<string>(firstAvailableDay);
  const [calendarMonth, setCalendarMonth] = useState<{ year: number; month: number }>(() => {
    if (firstAvailableDay) {
      const [y, m] = firstAvailableDay.split('-').map(Number);
      if (y && m) return { year: y, month: m - 1 };
    }
    return {
      year: today.getFullYear(),
      month: today.getMonth(),
    };
  });

  const [selectedTime, setSelectedTime] = useState<string>('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [clientNeighborhood, setClientNeighborhood] = useState('');
  const [clientComplement, setClientComplement] = useState('');
  const [skinNotes, setSkinNotes] = useState('');
  const [lgpdConsent, setLgpdConsent] = useState(false);
  const [skinConsent, setSkinConsent] = useState(false);
  const [mapImported, setMapImported] = useState(false);
  const [showSkinNotes, setShowSkinNotes] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<Appointment | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const reviewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!prefilledSkinNotes?.text) return;
    setSkinNotes(prefilledSkinNotes.text);
    // Keep LGPD art. 11 consent explicit after importing notes from the facial map
    setSkinConsent(false);
    setMapImported(true);
    setShowSkinNotes(true);
  }, [prefilledSkinNotes?.id, prefilledSkinNotes?.text]);

  const effectiveDate = useMemo(() => {
    if (selectedDate) {
      const avail = getDayAvailability(selectedDate, settings, occupiedMap);
      if (avail.isOpen && avail.freeCount > 0) {
        return selectedDate;
      }
    }
    return firstAvailableDay;
  }, [selectedDate, settings, occupiedMap, firstAvailableDay]);

  const calendarCells = useMemo(
    () => getCalendarMonthGrid(calendarMonth.year, calendarMonth.month, settings, occupiedMap),
    [calendarMonth.year, calendarMonth.month, settings, occupiedMap]
  );

  const maxHorizonDate = useMemo(() => {
    const d = new Date(today);
    d.setDate(today.getDate() + Math.max(0, SITE_CONFIG.schedule.bookingHorizonDays - 1));
    return d;
  }, [today]);

  const canGoPrevMonth =
    calendarMonth.year > today.getFullYear() ||
    (calendarMonth.year === today.getFullYear() && calendarMonth.month > today.getMonth());

  const canGoNextMonth =
    calendarMonth.year < maxHorizonDate.getFullYear() ||
    (calendarMonth.year === maxHorizonDate.getFullYear() &&
      calendarMonth.month < maxHorizonDate.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    setCalendarMonth((prev) => {
      if (prev.month === 0) return { year: prev.year - 1, month: 11 };
      return { year: prev.year, month: prev.month - 1 };
    });
  };

  const handleNextMonth = () => {
    if (!canGoNextMonth) return;
    setCalendarMonth((prev) => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 };
      return { year: prev.year, month: prev.month + 1 };
    });
  };

  const activeDayAvailability = useMemo(
    () => (effectiveDate ? getDayAvailability(effectiveDate, settings, occupiedMap) : null),
    [effectiveDate, settings, occupiedMap]
  );

  const bookedTimesForDate = useMemo(() => {
    return effectiveDate ? occupiedMap.get(effectiveDate) || new Set<string>() : new Set<string>();
  }, [occupiedMap, effectiveDate]);

  const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes();
  const isToday = effectiveDate === formatDateISO(new Date());

  const slotStatusDetailMap = useMemo(() => {
    const map = new Map<string, 'pendente' | 'confirmado' | 'concluido' | 'bloqueado'>();
    for (const slot of bookedSlots) {
      if (slot.date === effectiveDate) {
        map.set(slot.time, slot.status);
      }
    }
    for (const apt of appointments) {
      if (apt.date === effectiveDate && apt.status !== 'cancelado' && !map.has(apt.time)) {
        map.set(apt.time, apt.status);
      }
    }
    return map;
  }, [bookedSlots, appointments, effectiveDate]);

  const slotStatuses = useMemo(() => {
    return settings.timeSlots.map((slot) => {
      const [hh, mm] = slot.split(':').map(Number);
      const hour = hh || 0;
      const slotMinutes = hour * 60 + (mm || 0);
      const isPastToday = isToday && slotMinutes <= nowMinutes + 30;
      const detailStatus = slotStatusDetailMap.get(slot);
      const isBooked = bookedTimesForDate.has(slot) || Boolean(detailStatus);
      const dayOpen = Boolean(activeDayAvailability?.isOpen);

      let state: 'available' | 'pending' | 'reserved' | 'blocked' | 'past' = 'available';
      let reason = 'Livre';

      if (!dayOpen) {
        state = 'blocked';
        reason = 'Fechado';
      } else if (isBooked) {
        if (detailStatus === 'bloqueado') {
          state = 'blocked';
          reason = 'Bloqueado';
        } else if (detailStatus === 'pendente') {
          state = 'pending';
          reason = 'Aguardando';
        } else {
          state = 'reserved';
          reason = 'Reservado';
        }
      } else if (isPastToday) {
        state = 'past';
        reason = 'Encerrado';
      }

      const period: 'manha' | 'tarde' | 'noite' =
        hour < 12 ? 'manha' : hour < 18 ? 'tarde' : 'noite';

      return {
        time: slot,
        available: !isBooked && !isPastToday && dayOpen,
        state,
        reason,
        period,
      };
    });
  }, [settings.timeSlots, isToday, nowMinutes, slotStatusDetailMap, bookedTimesForDate, activeDayAvailability]);

  const groupedSlots = useMemo(() => {
    const groups: Array<{
      key: 'manha' | 'tarde' | 'noite';
      label: string;
      items: typeof slotStatuses;
    }> = [
      { key: 'manha', label: 'Manhã', items: slotStatuses.filter((s) => s.period === 'manha') },
      { key: 'tarde', label: 'Tarde', items: slotStatuses.filter((s) => s.period === 'tarde') },
      { key: 'noite', label: 'Noite', items: slotStatuses.filter((s) => s.period === 'noite') },
    ];
    return groups.filter((g) => g.items.length > 0);
  }, [slotStatuses]);

  const freeSlotsCount = useMemo(
    () => slotStatuses.filter((s) => s.available).length,
    [slotStatuses]
  );

  const effectiveTime = useMemo(() => {
    const stillAvailable = slotStatuses.some((s) => s.time === selectedTime && s.available);
    if (stillAvailable) return selectedTime;
    return slotStatuses.find((s) => s.available)?.time || '';
  }, [slotStatuses, selectedTime]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);

    const validationError = validateBookingForm({
      treatmentId: selectedTreatment?.id,
      date: effectiveDate,
      time: effectiveTime,
      clientName,
      clientPhone,
      clientAddress,
      clientNeighborhood,
      isTimeBooked: bookedTimesForDate.has(effectiveTime),
    });

    if (validationError) {
      setFormError(validationError);
      if (bookedTimesForDate.has(effectiveTime)) {
        setSelectedTime('');
      }
      return;
    }

    // Revalidate slot expiration right before submitting (N11)
    if (effectiveDate && effectiveTime) {
      const [sy, sm, sd] = effectiveDate.split('-').map(Number);
      const [sh, smin] = effectiveTime.split(':').map(Number);
      const slotMs = new Date(sy, (sm || 1) - 1, sd || 1, sh || 0, smin || 0).getTime();
      if (slotMs - Date.now() <= SITE_CONFIG.schedule.minLeadMinutesToday * 60 * 1000) {
        setFormError('Esse horário acabou de expirar. Escolha outro horário disponível.');
        setSelectedTime('');
        return;
      }
    }

    if (!lgpdConsent) {
      setFormError('Marque a opção autorizando usar seus dados para eu responder seu pedido.');
      return;
    }

    if (skinNotes.trim().length > 0 && !skinConsent) {
      setFormError(
        'Autorize separadamente o envio da informação sobre a sua pele (dado sensível — LGPD, art. 11).'
      );
      return;
    }

    if (!selectedTreatment) return;

    const randomCode = `JB-${Math.floor(100 + Math.random() * 900)}`;
    const newAppointment: Appointment = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      slotId: toSlotId(effectiveDate, effectiveTime),
      code: randomCode,
      treatmentId: selectedTreatment.id,
      treatmentName: selectedTreatment.name,
      treatmentPrice: selectedTreatment.price,
      treatmentDuration: selectedTreatment.durationMinutes,
      date: effectiveDate,
      time: effectiveTime,
      clientName: clientName.trim(),
      clientPhone: formatPhoneMask(clientPhone),
      clientAddress: clientAddress.trim(),
      clientNeighborhood: clientNeighborhood.trim(),
      clientComplement: clientComplement.trim(),
      skinNotes: skinNotes.trim(),
      status: 'pendente',
      createdAt: new Date().toISOString(),
    };

    setIsSubmitting(true);
    try {
      await onCreateAppointment(newAppointment);
      setSubmittedRequest(newAppointment);
      setSelectedTime('');
      setCopiedMessage(false);
      requestAnimationFrame(() => reviewRef.current?.focus());
    } catch (error) {
      if (error instanceof SlotAlreadyBookedError) {
        setFormError(error.message);
        setSelectedTime('');
      } else {
        setFormError(
          'Não consegui enviar seu pedido agora. Confira sua internet e tente de novo.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyConfirmation = async () => {
    if (!submittedRequest) return;
    try {
      await navigator.clipboard.writeText(buildConfirmationMessage(settings, submittedRequest));
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      // Clipboard may be unavailable
    }
  };

  const handleResetBooking = () => {
    setSubmittedRequest(null);
    setClientName('');
    setClientPhone('');
    setClientAddress('');
    setClientNeighborhood('');
    setClientComplement('');
    setSkinNotes('');
    setLgpdConsent(false);
    setSkinConsent(false);
    setFormError(null);
  };

  return (
    <section
      id="agendamento"
      className="scroll-mt-14 py-20 sm:py-24 bg-[#FFFFFF] text-[#111111]"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <EditorialReveal className="mb-10 pb-6 border-b border-[#E5E5E5]">
          <div className="max-w-xl space-y-2.5">
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#7A5B24]">
              {BOOKING_SECTION_CONTENT.kicker}
            </p>
            <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.6rem)] font-medium text-[#111111] leading-[1.1]">
              {BOOKING_SECTION_CONTENT.title}
            </h2>
            <p className="text-[14px] leading-[1.65] text-[#5C5C5C]">
              {BOOKING_SECTION_CONTENT.description}
            </p>
          </div>
        </EditorialReveal>

        {(!slotsSynced || syncWarning) && (
          <div className="mb-8 rounded-none border border-[#7A5B24]/50 bg-[#FAFAFA] p-4 flex items-start gap-3 text-xs text-[#5C5C5C] max-w-3xl">
            <Info className="w-4 h-4 text-[#7A5B24] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              {syncWarning ||
                'Atualizando os horários livres agora. Assim que você enviar, eu confirmo tudo com você.'}
            </p>
          </div>
        )}

        <AnimatePresence mode="wait">
        {submittedRequest ? (
          <BookingConfirmationCard
            settings={settings}
            submittedRequest={submittedRequest}
            copiedMessage={copiedMessage}
            reviewRef={reviewRef}
            onCopyConfirmation={handleCopyConfirmation}
            onResetBooking={handleResetBooking}
          />
        ) : (
          <motion.form
            key="booking-form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: ATELIER_EASE }}
            onSubmit={handleSubmit}
            className="space-y-10"
          >
            {/* Clean 3-step editorial progress line */}
            <div className="pb-4 border-b border-[#E5E5E5] grid grid-cols-3 gap-2 text-[11px] font-medium tracking-[0.14em] uppercase">
              <div
                className={`flex items-center gap-1.5 ${
                  effectiveDate ? 'text-[#7A5B24]' : 'text-[#5C5C5C]'
                }`}
              >
                <span className="tabular-nums">{effectiveDate ? '✓' : '01.'}</span>
                <span>Data</span>
              </div>
              <div
                className={`flex items-center justify-center gap-1.5 ${
                  effectiveTime ? 'text-[#7A5B24]' : 'text-[#5C5C5C]'
                }`}
              >
                <span className="tabular-nums">{effectiveTime ? '✓' : '02.'}</span>
                <span>Horário</span>
              </div>
              <div
                className={`flex items-center justify-end gap-1.5 ${
                  clientName.trim() && clientPhone.trim() && clientAddress.trim() && clientNeighborhood.trim()
                    ? 'text-[#7A5B24]'
                    : 'text-[#5C5C5C]'
                }`}
              >
                <span className="tabular-nums">
                  {clientName.trim() && clientPhone.trim() && clientAddress.trim() && clientNeighborhood.trim()
                    ? '✓'
                    : '03.'}
                </span>
                <span>Endereço</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            {/* Left 7 Cols: Editorial Calendar & Tabbed Slots */}
            <BookingSchedulePanel
              settings={settings}
              activeTreatments={activeTreatments}
              selectedTreatment={selectedTreatment}
              onSelectTreatmentId={onSelectTreatmentId}
              upcomingDays={upcomingDays}
              calendarMonth={calendarMonth}
              calendarCells={calendarCells}
              canGoPrevMonth={canGoPrevMonth}
              canGoNextMonth={canGoNextMonth}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              effectiveDate={effectiveDate}
              onSelectDate={(iso) => {
                setSelectedDate(iso);
                setSelectedTime('');
                const [y, m] = iso.split('-').map(Number);
                if (y && m) setCalendarMonth({ year: y, month: m - 1 });
              }}
              effectiveTime={effectiveTime}
              onSelectTime={setSelectedTime}
              groupedSlots={groupedSlots}
              freeSlotsCount={freeSlotsCount}
            />

            {/* Right 5 Cols: Dados & Resumo (sticky for balanced desktop layout) */}
            <div className="lg:col-span-5 lg:sticky lg:top-20 lg:border-l lg:border-[#E5E5E5] lg:pl-12 pt-8 border-t border-[#E5E5E5] lg:pt-0 lg:border-t-0 space-y-6">
              <div className="space-y-1">
                <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#7A5B24]">
                  03 · Seus dados
                </p>
                <h3 className="font-display text-2xl font-medium text-[#111111]">
                  Endereço e contato
                </h3>
              </div>

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="client-name"
                    className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#5C5C5C] mb-1"
                  >
                    Nome completo *
                  </label>
                  <input
                    id="client-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Seu nome completo"
                    className="w-full min-h-[46px] px-0 py-2 rounded-none border-0 border-b border-[#D8D3CA] bg-transparent text-base sm:text-[15px] text-[#111111] placeholder:text-[#6E6A63] focus:border-[#111111] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="client-phone"
                    className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#5C5C5C] mb-1"
                  >
                    Telefone com DDD *
                  </label>
                  <input
                    id="client-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(formatPhoneMask(e.target.value))}
                    placeholder="(11) 90000-0000"
                    className="w-full min-h-[46px] px-0 py-2 rounded-none border-0 border-b border-[#D8D3CA] bg-transparent text-base sm:text-[15px] text-[#111111] tabular-nums placeholder:text-[#6E6A63] focus:border-[#111111] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="client-address"
                    className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#5C5C5C] mb-1"
                  >
                    Endereço completo *
                  </label>
                  <input
                    id="client-address"
                    type="text"
                    autoComplete="street-address"
                    required
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    placeholder="Rua, avenida e número"
                    className="w-full min-h-[46px] px-0 py-2 rounded-none border-0 border-b border-[#D8D3CA] bg-transparent text-base sm:text-[15px] text-[#111111] placeholder:text-[#6E6A63] focus:border-[#111111] focus:outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="client-neighborhood"
                      className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#5C5C5C] mb-1"
                    >
                      Bairro *
                    </label>
                    <input
                      id="client-neighborhood"
                      type="text"
                      required
                      value={clientNeighborhood}
                      onChange={(e) => setClientNeighborhood(e.target.value)}
                      placeholder="Nome do bairro"
                      className="w-full min-h-[46px] px-0 py-2 rounded-none border-0 border-b border-[#D8D3CA] bg-transparent text-base sm:text-[15px] text-[#111111] placeholder:text-[#6E6A63] focus:border-[#111111] focus:outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-complement"
                      className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#5C5C5C] mb-1"
                    >
                      Complemento
                    </label>
                    <input
                      id="client-complement"
                      type="text"
                      value={clientComplement}
                      onChange={(e) => setClientComplement(e.target.value)}
                      placeholder="Apto, bloco, casa"
                      className="w-full min-h-[46px] px-0 py-2 rounded-none border-0 border-b border-[#D8D3CA] bg-transparent text-base sm:text-[15px] text-[#111111] placeholder:text-[#6E6A63] focus:border-[#111111] focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {settings.serviceArea && (
                  <p className="text-[11px] text-[#5C5C5C] leading-relaxed">
                    {settings.serviceArea}
                  </p>
                )}

                {!showSkinNotes && !skinNotes.trim() ? (
                  <button
                    type="button"
                    onClick={() => setShowSkinNotes(true)}
                    className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#7A5B24] hover:text-[#111111] underline underline-offset-4 py-2 cursor-pointer"
                  >
                    + Me contar como sua pele está hoje (opcional)
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="skin-notes"
                        className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#5C5C5C]"
                      >
                        Observação sobre a pele
                      </label>
                      {mapImported && (
                        <span className="text-[11px] font-medium text-[#7A5B24]">
                          Notas adicionadas
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {SKIN_SIGNS_CONTENT.items.map((item) => {
                        const included = skinNotes.includes(item.technicalName);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setMapImported(false);
                              setSkinConsent(false);
                              setSkinNotes((prev) => {
                                if (prev.includes(item.technicalName)) {
                                  return prev
                                    .replace(new RegExp(`(^|,\\s*)${item.technicalName}`), '')
                                    .replace(/^,\s*/, '')
                                    .trim();
                                }
                                return prev.trim()
                                  ? `${prev.trim()}, ${item.technicalName}`
                                  : item.technicalName;
                              });
                            }}
                            className={`px-3 py-1.5 text-[11px] font-medium border rounded-none transition-colors cursor-pointer ${
                              included
                                ? 'border-[#111111] bg-[#111111] text-[#FFFFFF]'
                                : 'border-[#D8D3CA] bg-[#FAFAFA] text-[#5C5C5C] hover:border-[#111111] hover:text-[#111111]'
                            }`}
                          >
                            {item.technicalName}
                          </button>
                        );
                      })}
                    </div>

                    <textarea
                      id="skin-notes"
                      rows={2}
                      value={skinNotes}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSkinNotes(val);
                        setMapImported(false);
                        if (!val.trim()) setSkinConsent(false);
                      }}
                      placeholder="Opcional: sensibilidade, uso de ácidos ou dúvida"
                      className="w-full px-0 py-2 rounded-none border-0 border-b border-[#D8D3CA] bg-transparent text-base sm:text-[14px] text-[#111111] placeholder:text-[#6E6A63] focus:border-[#111111] focus:outline-none transition-colors"
                    />
                  </div>
                )}

                {skinNotes.trim().length > 0 && (
                  <label className="flex items-start gap-2.5 p-3 rounded-none border border-[#7A5B24]/50 bg-[#FAFAFA] text-xs text-[#5C5C5C] leading-relaxed cursor-pointer">
                    <input
                      type="checkbox"
                      checked={skinConsent}
                      onChange={(e) => setSkinConsent(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#111111] shrink-0"
                    />
                    <span>
                      Autorizo o uso da informação sobre a minha pele (dado sensível — LGPD, art.
                      11) apenas para preparo do atendimento.
                    </span>
                  </label>
                )}

                <label className="flex items-start gap-2.5 pt-1 text-xs text-[#5C5C5C] leading-relaxed cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lgpdConsent}
                    onChange={(e) => setLgpdConsent(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#111111] shrink-0"
                  />
                  <span>
                    Autorizo usar esses dados apenas para confirmar meu horário e me responder no
                    WhatsApp.
                  </span>
                </label>
              </div>

              {/* Resumo */}
              {selectedTreatment && (
                <div className="pt-4 border-t border-[#E5E5E5] space-y-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#5C5C5C]">Procedimento</span>
                    <span className="font-medium text-[#111111] text-right">
                      {selectedTreatment.name}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#5C5C5C]">Data e horário</span>
                    <span className="font-medium text-[#111111] tabular-nums text-right">
                      {effectiveDate && effectiveTime
                        ? `${formatDateReadable(effectiveDate)} · ${effectiveTime}`
                        : effectiveDate
                        ? `${formatDateReadable(effectiveDate)} · escolha um horário`
                        : 'A escolher'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-[#5C5C5C]">Duração</span>
                    <span className="font-medium text-[#111111] tabular-nums text-right">
                      {selectedTreatment.durationMinutes} min
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-3 pt-3 mt-1 border-t border-[#E5E5E5]">
                    <span className="text-[#5C5C5C] font-medium">Total</span>
                    <span className="text-2xl font-semibold text-[#111111] tabular-nums">
                      {formatCurrencyBRL(selectedTreatment.price)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5C5C5C]">
                    {BOOKING_SECTION_CONTENT.paymentNotice}
                  </p>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-none bg-[#FDF2F2] border border-[#8C2D2D] text-xs font-medium text-[#8C2D2D]"
                >
                  {formError}
                </div>
              )}

              <div className="space-y-2.5 pt-1">
                <p className="text-[11px] text-[#5C5C5C] text-center leading-relaxed">
                  Você já vai falar direto comigo para combinarmos os detalhes finais da visita.
                </p>

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.99 }}
                  disabled={isSubmitting}
                  className="w-full min-h-[48px] px-5 py-3 rounded-none bg-[#111111] text-[#FFFFFF] text-[12px] tracking-[0.14em] uppercase font-medium flex items-center justify-center gap-2 hover:bg-[#7A5B24] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" strokeWidth={1.4} aria-hidden="true" />
                  <span>
                    {isSubmitting ? 'Enviando pedido...' : BOOKING_SECTION_CONTENT.ctaLabel}
                  </span>
                </motion.button>
              </div>
            </div>
            </div>
          </motion.form>
        )}
        </AnimatePresence>
      </div>
    </section>
  );
};
