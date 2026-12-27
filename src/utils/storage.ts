import { normalizeLegacyMediaUrl } from '../config/siteConfig';
import { DEFAULT_STUDIO_SETTINGS, DEFAULT_TREATMENTS } from '../data/defaults';
import { Appointment, StudioSettings, Treatment } from '../types';

const KEYS = {
  SETTINGS: 'julia_beauty_settings_v7',
  TREATMENTS: 'julia_beauty_treatments_v10',
  APPOINTMENTS: 'julia_beauty_appointments_v1',
};

export function loadSettings(): StudioSettings {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_STUDIO_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<StudioSettings>;
    const rawDigits = typeof parsed.whatsappNumber === 'string' ? parsed.whatsappNumber.replace(/\D/g, '') : '';
    const validPhone =
      rawDigits.length >= 10 && rawDigits !== '5511999999999' && rawDigits !== '11999999999'
        ? rawDigits
        : DEFAULT_STUDIO_SETTINGS.whatsappNumber;

    return {
      ...DEFAULT_STUDIO_SETTINGS,
      ...parsed,
      heroImage:
        typeof parsed.heroImage === 'string' && parsed.heroImage.trim().length > 0
          ? normalizeLegacyMediaUrl(parsed.heroImage)
          : DEFAULT_STUDIO_SETTINGS.heroImage,
      whatsappNumber: validPhone,
      serviceArea:
        typeof parsed.serviceArea === 'string' &&
        parsed.serviceArea.trim().length > 0 &&
        !parsed.serviceArea.toLowerCase().includes('configurável pela profissional')
          ? parsed.serviceArea
          : DEFAULT_STUDIO_SETTINGS.serviceArea,
      openingDays:
        Array.isArray(parsed.openingDays) && parsed.openingDays.length > 0
          ? parsed.openingDays
          : DEFAULT_STUDIO_SETTINGS.openingDays,
      timeSlots:
        Array.isArray(parsed.timeSlots) &&
        parsed.timeSlots.length > 0 &&
        parsed.timeSlots.join(',') !== '09:00,10:30,13:30,15:00,16:30,18:00'
          ? parsed.timeSlots
          : DEFAULT_STUDIO_SETTINGS.timeSlots,
      blockedDates: Array.isArray(parsed.blockedDates) ? parsed.blockedDates : [],
    };
  } catch {
    return DEFAULT_STUDIO_SETTINGS;
  }
}

export function saveSettings(settings: StudioSettings): void {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadTreatments(): Treatment[] {
  try {
    const raw = localStorage.getItem(KEYS.TREATMENTS);
    if (!raw) return DEFAULT_TREATMENTS;
    const parsed = JSON.parse(raw) as Treatment[];
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_TREATMENTS;
    return parsed;
  } catch {
    return DEFAULT_TREATMENTS;
  }
}

export function saveTreatments(treatments: Treatment[]): void {
  try {
    localStorage.setItem(KEYS.TREATMENTS, JSON.stringify(treatments));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadAppointments(): Appointment[] {
  try {
    const raw = localStorage.getItem(KEYS.APPOINTMENTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Appointment[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveAppointments(appointments: Appointment[]): void {
  try {
    localStorage.setItem(KEYS.APPOINTMENTS, JSON.stringify(appointments));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
