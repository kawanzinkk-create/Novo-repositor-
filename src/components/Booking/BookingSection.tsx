import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarClock, Car, House, Info, MapPin, UserRound, Wallet } from 'lucide-react';
import { BOOKING_SECTION_CONTENT, HERO_CONTENT, SKIN_SIGNS_CONTENT } from '../../data/content';
import { SITE_CONFIG } from '../../config/siteConfig';
import { formatNeighborhoodList, JULIA_INFO } from '../../config/juliaInfo';
import {
  buildOccupiedSlotMap,
  getCalendarMonthGrid,
  getDayAvailability,
  getUpcomingAvailabilityDays,
  validateBookingForm,
  BookingField,
} from '../../services/booking';
import { SlotAlreadyBookedError, toSlotId } from '../../services/database';
import { buildClientToStudioWhatsAppUrl, buildConfirmationMessage } from '../../services/whatsapp';
import { Appointment, BookedSlot, StudioSettings, Treatment } from '../../types';
import {
  formatCurrencyBRL,
  formatDateISO,
  formatDateReadable,
  formatPhoneMask,
  generateBookingCode,
} from '../../utils/formatters';
import { ATELIER_EASE } from '../MotionPrimitives';
import { SECTION_PADDING, SectionHeading } from '../Layout/SectionHeading';
import { PrimaryButton } from '../Layout/PrimaryButton';
import { BeforeBookingCard } from '../Sections/BeforeBookingCard';
import { BookingConfirmationCard } from './BookingConfirmationCard';
import { BookingSchedulePanel } from './BookingSchedulePanel';
import { StepTitle } from './StepTitle';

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

type ProblemField = BookingField | 'lgpd' | 'skin';

/** Onde cada problema mora na tela: a etapa ou o campo que a cliente precisa arrumar. */
const PROBLEM_TARGET: Record<ProblemField, string> = {
  data: 'passo-data',
  horario: 'passo-horario',
  name: 'client-name',
  phone: 'client-phone',
  address: 'client-address',
  neighborhood: 'client-neighborhood',
  lgpd: 'client-lgpd',
  skin: 'client-skin-consent',
};

const ERROR_RING = ' !border-[#E0A3A3]';

const FieldHint: React.FC<{ show: boolean; message?: string }> = ({ show, message }) =>
  show && message ? (
    <p role="alert" className="mt-1.5 text-[13px] font-medium text-[#F2B8B8]">
      {message}
    </p>
  ) : null;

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
  const [fieldError, setFieldError] = useState<{ field: ProblemField; message: string } | null>(null);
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

  // Quando a cliente mexe no que faltava, o aviso some.
  useEffect(() => {
    setFieldError(null);
  }, [clientName, clientPhone, clientAddress, clientNeighborhood, lgpdConsent, skinConsent, effectiveDate, effectiveTime]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);
    setFieldError(null);

    const showProblem = (field: ProblemField, message: string) => {
      setFieldError({ field, message });
      setFormError(message);
      requestAnimationFrame(() => {
        const el = document.getElementById(PROBLEM_TARGET[field]);
        if (!el) return;
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
          el.focus({ preventScroll: true });
        }
      });
    };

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
      showProblem(validationError.field, validationError.message);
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
        showProblem('horario', 'Esse horário acabou de passar. Escolha outro.');
        setSelectedTime('');
        return;
      }
    }

    if (!lgpdConsent) {
      showProblem('lgpd', 'Marque a caixinha de autorização para eu poder te responder.');
      return;
    }

    if (skinNotes.trim().length > 0 && !skinConsent) {
      showProblem('skin', 'Marque também a caixinha sobre a sua pele, ou apague o que escreveu.');
      return;
    }

    if (!selectedTreatment) return;

    const randomCode = generateBookingCode();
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
      // No celular, abre o WhatsApp sozinho com a mensagem pronta para a Julia.
      // O site não consegue enviar pela cliente: ela ainda precisa tocar em Enviar.
      // O pedido já está guardado no painel antes disso.
      const isPhone =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(pointer: coarse)').matches &&
        window.innerWidth < 900;
      if (isPhone) {
        const url = buildClientToStudioWhatsAppUrl(settings, newAppointment);
        window.setTimeout(() => window.location.assign(url), 700);
      }
    } catch (error) {
      if (error instanceof SlotAlreadyBookedError) {
        setFormError(error.message);
        setSelectedTime('');
      } else {
        setFormError(
          'Não consegui enviar seu pedido agora. Confira sua internet e tente de novo. Se não der, me chama no WhatsApp.'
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

  const neighborhoodText = formatNeighborhoodList(JULIA_INFO.neighborhoods);

  return (
    <section
      id="agendamento"
      className={`scroll-mt-14 ${SECTION_PADDING} bg-[#0C0B0E] text-[#F3EFE7]`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading
          kicker={BOOKING_SECTION_CONTENT.kicker}
          title={BOOKING_SECTION_CONTENT.title}
          accent={BOOKING_SECTION_CONTENT.titleAccent}
          description={BOOKING_SECTION_CONTENT.description}
          tone="dark"
          className="mb-6 sm:mb-10"
        />

        {(!slotsSynced || syncWarning) && (
          <div className="mb-8 border border-[#2B2823] bg-[#141317] p-4 flex items-start gap-3 text-[14px] text-[#A8A39A] max-w-3xl">
            <Info className="w-4 h-4 text-[#C9A46A] shrink-0 mt-0.5" aria-hidden="true" />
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
            // Sem o balão do navegador: ele some no iPhone e a cliente acha que o botão não funciona.
            // A tela leva ela até o que falta, com a frase embaixo do campo.
            noValidate
            className="space-y-8"
          >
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
              problem={fieldError}
            />

            {/* Right 5 Cols: Dados & Resumo (sticky for balanced desktop layout) */}
            <div className="lg:col-span-5 lg:sticky lg:top-20 lg:border-l lg:border-[#2B2823] lg:pl-12 pt-8 border-t border-[#2B2823] lg:pt-0 lg:border-t-0 space-y-7">
              <StepTitle
                number="03"
                title="Seus dados"
                icon={<UserRound className="w-[18px] h-[18px]" strokeWidth={1.4} />}
              />

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="client-name"
                    className="block text-[14px] font-semibold text-[#F3EFE7] mb-1"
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
                    placeholder="Ex.: Maria da Silva"
                    aria-invalid={fieldError?.field === 'name' || undefined}
                    className={`w-full min-h-[50px] px-4 py-2 border border-[#2B2823] bg-[#141317] text-base sm:text-[15px] text-[#F3EFE7] placeholder:text-[#8A857C] focus:border-[#C9A46A] focus:ring-2 focus:ring-[#2B2823] focus:outline-none transition-colors${fieldError?.field === 'name' ? ERROR_RING : ''}`}
                  />
                  <FieldHint show={fieldError?.field === 'name'} message={fieldError?.message} />
                </div>

                <div>
                  <label
                    htmlFor="client-phone"
                    className="block text-[14px] font-semibold text-[#F3EFE7] mb-1"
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
                    aria-invalid={fieldError?.field === 'phone' || undefined}
                    className={`w-full min-h-[50px] px-4 py-2 border border-[#2B2823] bg-[#141317] text-base sm:text-[15px] text-[#F3EFE7] tabular-nums placeholder:text-[#8A857C] focus:border-[#C9A46A] focus:ring-2 focus:ring-[#2B2823] focus:outline-none transition-colors${fieldError?.field === 'phone' ? ERROR_RING : ''}`}
                  />
                  <FieldHint show={fieldError?.field === 'phone'} message={fieldError?.message} />
                </div>

                <div>
                  <label
                    htmlFor="client-address"
                    className="block text-[14px] font-semibold text-[#F3EFE7] mb-1"
                  >
                    Rua e número *
                  </label>
                  <input
                    id="client-address"
                    type="text"
                    autoComplete="street-address"
                    required
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    placeholder="Ex.: Rua das Flores, 120"
                    aria-invalid={fieldError?.field === 'address' || undefined}
                    className={`w-full min-h-[50px] px-4 py-2 border border-[#2B2823] bg-[#141317] text-base sm:text-[15px] text-[#F3EFE7] placeholder:text-[#8A857C] focus:border-[#C9A46A] focus:ring-2 focus:ring-[#2B2823] focus:outline-none transition-colors${fieldError?.field === 'address' ? ERROR_RING : ''}`}
                  />
                  <FieldHint show={fieldError?.field === 'address'} message={fieldError?.message} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="client-neighborhood"
                      className="block text-[14px] font-semibold text-[#F3EFE7] mb-1"
                    >
                      Bairro *
                    </label>
                    <input
                      id="client-neighborhood"
                      type="text"
                      required
                      value={clientNeighborhood}
                      onChange={(e) => setClientNeighborhood(e.target.value)}
                      placeholder="Ex.: Penha"
                      aria-invalid={fieldError?.field === 'neighborhood' || undefined}
                    className={`w-full min-h-[50px] px-4 py-2 border border-[#2B2823] bg-[#141317] text-base sm:text-[15px] text-[#F3EFE7] placeholder:text-[#8A857C] focus:border-[#C9A46A] focus:ring-2 focus:ring-[#2B2823] focus:outline-none transition-colors${fieldError?.field === 'neighborhood' ? ERROR_RING : ''}`}
                    />
                  <FieldHint show={fieldError?.field === 'neighborhood'} message={fieldError?.message} />
                  </div>

                  <div>
                    <label
                      htmlFor="client-complement"
                      className="block text-[14px] font-semibold text-[#F3EFE7] mb-1"
                    >
                      Complemento
                    </label>
                    <input
                      id="client-complement"
                      type="text"
                      value={clientComplement}
                      onChange={(e) => setClientComplement(e.target.value)}
                      placeholder="Ex.: casa 2, bloco B"
                      className="w-full min-h-[50px] px-4 py-2 border border-[#2B2823] bg-[#141317] text-base sm:text-[15px] text-[#F3EFE7] placeholder:text-[#8A857C] focus:border-[#C9A46A] focus:ring-2 focus:ring-[#2B2823] focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {!showSkinNotes && !skinNotes.trim() ? (
                  <button
                    type="button"
                    onClick={() => setShowSkinNotes(true)}
                    className="text-[15px] font-medium text-[#C9A46A] hover:text-[#F3EFE7] underline underline-offset-4 min-h-[44px] cursor-pointer"
                  >
                    + Me contar como sua pele está hoje (opcional)
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="skin-notes"
                        className="block text-[14px] font-semibold text-[#F3EFE7]"
                      >
                        Observação sobre a pele
                      </label>
                      {mapImported && (
                        <span className="text-[13px] font-medium text-[#C9A46A]">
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
                            className={`px-4 min-h-[40px] text-[14px] font-medium border transition-colors cursor-pointer ${
                              included
                                ? 'border-[#D4B07A] jb-gold-bg text-[#111012]'
                                : 'border-[#2B2823] bg-[#141317] text-[#D9D4CA] hover:border-[#C9A46A]'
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
                      placeholder="Ex.: tenho pele sensível, uso ácido, estou grávida"
                      className="w-full px-4 py-2 border border-[#2B2823] bg-[#141317] text-base sm:text-[14px] text-[#F3EFE7] placeholder:text-[#8A857C] focus:border-[#C9A46A] focus:ring-2 focus:ring-[#2B2823] focus:outline-none transition-colors"
                    />
                  </div>
                )}

                {skinNotes.trim().length > 0 && (
                  <label className="flex items-start gap-2.5 p-3.5 border border-[#2B2823] bg-[#0C0B0E] text-[14px] text-[#D9D4CA] leading-relaxed cursor-pointer">
                    <input
                      id="client-skin-consent"
                      type="checkbox"
                      checked={skinConsent}
                      onChange={(e) => setSkinConsent(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#C9A46A] shrink-0"
                    />
                    <span>
                      Pode usar o que eu contei sobre a minha pele só para preparar o atendimento.
                      <span className="block mt-0.5 text-[13px]">É uma informação de saúde, protegida pela LGPD.</span>
                    </span>
                  </label>
                )}
                {skinNotes.trim().length > 0 && (
                  <FieldHint show={fieldError?.field === 'skin'} message={fieldError?.message} />
                )}

                <label className="flex items-start gap-2.5 pt-1 text-[14px] text-[#D9D4CA] leading-relaxed cursor-pointer">
                  <input
                    id="client-lgpd"
                    type="checkbox"
                    checked={lgpdConsent}
                    onChange={(e) => setLgpdConsent(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#C9A46A] shrink-0"
                  />
                  <span>
                    Pode usar esses dados só para confirmar meu horário e me responder no WhatsApp.
                  </span>
                </label>
                <FieldHint show={fieldError?.field === 'lgpd'} message={fieldError?.message} />
              </div>

              {/* Resumo */}
              {selectedTreatment && (
                <div className="border border-[#2B2823] bg-[#141317] p-5 sm:p-6">
                  <p className="text-[12px] font-semibold tracking-[0.16em] uppercase text-[#A8A39A]">
                    Resumo
                  </p>
                  <dl className="mt-4 divide-y divide-[#2B2823] text-[15px]">
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[#A8A39A]">Sessão</dt>
                      <dd className="font-medium text-[#F3EFE7] text-right">
                        {selectedTreatment.name}
                        <span className="block text-[13px] font-normal text-[#A8A39A] tabular-nums">
                          {selectedTreatment.durationMinutes} min
                        </span>
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[#A8A39A]">Horário</dt>
                      <dd className="font-medium text-[#F3EFE7] tabular-nums text-right">
                        {effectiveDate && effectiveTime
                          ? `${formatDateReadable(effectiveDate)}, às ${effectiveTime}`
                          : effectiveDate
                          ? `${formatDateReadable(effectiveDate)}, falta a hora`
                          : 'Falta escolher'}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 pt-4">
                      <dt className="text-[#F3EFE7] font-medium">Total</dt>
                      <dd className="font-display text-[34px] font-medium text-[#C9A46A] tabular-nums leading-none">
                        {formatCurrencyBRL(selectedTreatment.price)}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-[13px] text-[#A8A39A]">Pago só no dia, no Pix ou em dinheiro.</p>
                </div>
              )}


              <BeforeBookingCard tone="dark" />

              {formError && (
                <div
                  role={fieldError ? undefined : 'alert'}
                  className="p-3.5 bg-[#2A1414] border border-[#8C2D2D] text-[15px] font-medium text-[#F2B8B8]"
                >
                  {formError}
                </div>
              )}

              <div className="space-y-2.5 pt-1">
                <p className="text-[14px] text-[#A8A39A] text-center leading-relaxed">
                  {BOOKING_SECTION_CONTENT.pendingNotice}
                </p>

                <PrimaryButton type="submit" variant="gold" full disabled={isSubmitting}>
                  {isSubmitting ? 'Enviando...' : BOOKING_SECTION_CONTENT.ctaLabel}
                </PrimaryButton>
              </div>
            </div>
            </div>
          </motion.form>
        )}
        </AnimatePresence>

        {/* Bom saber: onde, o que ter em casa, taxa, pagamento e remarcação. Fica depois do formulário, para dia e hora virem primeiro. */}
        <div className="mt-12 max-w-3xl border-t border-[#2B2823] pt-8">
          <p className="text-[17px] font-semibold text-[#F3EFE7]">{BOOKING_SECTION_CONTENT.areaHeading}</p>
          <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-[15px] leading-[1.5] text-[#D9D4CA]">
            {[
              {
                icon: MapPin,
                label: 'Onde',
                text: neighborhoodText
                  ? `Atendo em ${neighborhoodText}. Outro bairro? Me chama no WhatsApp antes.`
                  : 'Na sua casa. Quer confirmar seu bairro antes? Me chama no WhatsApp.',
              },
              { icon: House, label: 'Em casa', text: HERO_CONTENT.homeNeeds },
              {
                icon: Car,
                label: 'Taxa',
                text: JULIA_INFO.travelFee.trim() || 'Depende da distância. Eu te aviso antes de confirmar.',
              },
              {
                icon: Wallet,
                label: 'Pagamento',
                text: `No dia, ${formatCurrencyBRL(SITE_CONFIG.primaryOffer.price)}, no Pix ou em dinheiro. Nada antes.`,
              },
              {
                icon: CalendarClock,
                label: 'Remarcar',
                text: JULIA_INFO.rescheduleNotice.trim()
                  ? `Me avisa com pelo menos ${JULIA_INFO.rescheduleNotice.trim()} de antecedência.`
                  : 'Me avisa pelo WhatsApp o quanto antes.',
              },
            ].map(({ icon: Icon, label, text }) => (
              <li key={label} className="flex items-start gap-3">
                <span className="w-9 h-9 shrink-0 rounded-full bg-[#0C0B0E] text-[#C9A46A] flex items-center justify-center">
                  <Icon className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span>
                  <strong className="block font-semibold text-[#F3EFE7]">{label}</strong>
                  {text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
