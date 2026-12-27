import { SITE_CONFIG } from '../config/siteConfig';
import { MONTH_NAMES_SHORT, WEEKDAY_NAMES_SHORT } from '../data/schedule';
import { Appointment, BookedSlot, DayAvailability, StudioSettings } from '../types';
import { formatDateISO, parseDateISO } from '../utils/formatters';

export function buildOccupiedSlotMap(
  bookedSlots: BookedSlot[],
  appointments: Appointment[]
): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>();
  const addSlot = (date: string, time: string) => {
    if (!date || !time) return;
    const existing = map.get(date);
    if (existing) {
      existing.add(time);
    } else {
      map.set(date, new Set([time]));
    }
  };

  for (const slot of bookedSlots) {
    addSlot(slot.date, slot.time);
  }
  for (const apt of appointments) {
    if (apt.status !== 'cancelado') {
      addSlot(apt.date, apt.time);
    }
  }
  return map;
}

export function countFreeSlotsForDay(
  iso: string,
  isOpen: boolean,
  settings: StudioSettings,
  occupiedMap: Map<string, Set<string>>,
  now: Date = new Date()
): number {
  if (!isOpen) return 0;
  const todayIso = formatDateISO(now);
  if (iso < todayIso) return 0;

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const booked = occupiedMap.get(iso) || new Set<string>();

  return settings.timeSlots.filter((slot) => {
    if (booked.has(slot)) return false;
    if (iso === todayIso) {
      const [hh, mm] = slot.split(':').map(Number);
      return (hh || 0) * 60 + (mm || 0) > nowMinutes + SITE_CONFIG.schedule.minLeadMinutesToday;
    }
    return true;
  }).length;
}

export function getDayAvailability(
  iso: string,
  settings: StudioSettings,
  occupiedMap: Map<string, Set<string>>,
  now: Date = new Date()
): DayAvailability {
  const date = parseDateISO(iso);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const todayIso = formatDateISO(today);

  const maxDate = new Date(today);
  maxDate.setDate(today.getDate() + Math.max(0, SITE_CONFIG.schedule.bookingHorizonDays - 1));
  const maxIso = formatDateISO(maxDate);

  const monthDay = iso.slice(5);
  const isHoliday = monthDay === '12-25' || monthDay === '01-01';
  const dayOfWeek = date.getDay();
  const isPast = iso < todayIso;
  const isBeyondHorizon = iso > maxIso;
  const isOpenDay = settings.openingDays.includes(dayOfWeek);
  const isBlockedDate = settings.blockedDates.includes(iso) || isHoliday;
  const isOpen = !isPast && !isBeyondHorizon && isOpenDay && !isBlockedDate;
  const freeCount = countFreeSlotsForDay(iso, isOpen, settings, occupiedMap, now);
  const totalSlots = settings.timeSlots.length;

  let statusLabel: DayAvailability['statusLabel'] = 'Disponível';
  if (isPast) {
    statusLabel = 'Passado';
  } else if (isBeyondHorizon) {
    statusLabel = 'Fora do prazo';
  } else if (!isOpen) {
    statusLabel = 'Fechado';
  } else if (freeCount === 0) {
    statusLabel = 'Lotado';
  }

  return {
    iso,
    date,
    weekdayShort: iso === todayIso ? 'Hoje' : WEEKDAY_NAMES_SHORT[dayOfWeek],
    dayNum: String(date.getDate()).padStart(2, '0'),
    monthShort: MONTH_NAMES_SHORT[date.getMonth()],
    isPast,
    isBeyondHorizon,
    isOpenDay,
    isBlockedDate,
    isOpen,
    freeCount,
    totalSlots,
    statusLabel,
  };
}

export function getUpcomingAvailabilityDays(
  settings: StudioSettings,
  occupiedMap: Map<string, Set<string>>,
  horizonDays: number = SITE_CONFIG.schedule.bookingHorizonDays,
  now: Date = new Date()
): DayAvailability[] {
  const base = new Date(now);
  base.setHours(0, 0, 0, 0);
  const days: DayAvailability[] = [];

  for (let i = 0; i < horizonDays; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    days.push(getDayAvailability(formatDateISO(d), settings, occupiedMap, now));
  }

  return days;
}

export function getCalendarMonthGrid(
  year: number,
  monthIndex: number,
  settings: StudioSettings,
  occupiedMap: Map<string, Set<string>>,
  now: Date = new Date()
): Array<DayAvailability | null> {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const leadingEmpty = firstDay.getDay();
  const grid: Array<DayAvailability | null> = [];

  for (let i = 0; i < leadingEmpty; i++) {
    grid.push(null);
  }

  for (let day = 1; day <= lastDay.getDate(); day++) {
    const d = new Date(year, monthIndex, day);
    grid.push(getDayAvailability(formatDateISO(d), settings, occupiedMap, now));
  }

  return grid;
}

export interface BookingValidationInput {
  treatmentId?: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  clientNeighborhood: string;
  isTimeBooked: boolean;
}

export type BookingField = 'data' | 'horario' | 'name' | 'phone' | 'address' | 'neighborhood';

/** Devolve o primeiro problema do formulário e em qual campo ele está, para a tela rolar até lá. */
export function validateBookingForm(
  input: BookingValidationInput
): { field: BookingField; message: string } | null {
  if (!input.treatmentId) {
    return { field: 'data', message: 'Nenhum serviço disponível agora. Me chama no WhatsApp.' };
  }
  if (!input.date) {
    return { field: 'data', message: 'Escolha um dia livre.' };
  }
  if (!input.time) {
    return { field: 'horario', message: 'Escolha um horário livre.' };
  }
  if (input.isTimeBooked) {
    return { field: 'horario', message: 'Esse horário acabou de ser reservado. Escolha outro.' };
  }
  if (input.clientName.trim().length < 2) {
    return { field: 'name', message: 'Escreva seu nome completo.' };
  }
  let phoneDigits = input.clientPhone.replace(/\D/g, '');
  if (phoneDigits.length > 11 && phoneDigits.startsWith('55')) {
    phoneDigits = phoneDigits.slice(2);
  }
  if (!/^[1-9]{2}9\d{8}$/.test(phoneDigits)) {
    return { field: 'phone', message: 'Confira o celular: DDD e 9 números, como (11) 98765-4321.' };
  }
  if (input.clientAddress.trim().length < 4) {
    return { field: 'address', message: 'Escreva a rua e o número da sua casa.' };
  }
  if (input.clientNeighborhood.trim().length < 2) {
    return { field: 'neighborhood', message: 'Escreva o seu bairro, para eu ver se consigo ir até você.' };
  }
  return null;
}
