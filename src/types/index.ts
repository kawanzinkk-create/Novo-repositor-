export type TreatmentCategory = 'Limpeza' | 'Hidratação' | 'Renovação';

export interface Treatment {
  id: string;
  name: string;
  category: TreatmentCategory;
  durationMinutes: number;
  price: number;
  shortDescription: string;
  idealFor: string;
  steps: string[];
  image: string;
  active: boolean;
}

export type AppointmentStatus = 'pendente' | 'confirmado' | 'concluido' | 'cancelado';

export type BookedSlotStatus = 'pendente' | 'confirmado' | 'concluido' | 'bloqueado';

export interface Appointment {
  id: string;
  slotId?: string;
  code: string;
  treatmentId: string;
  treatmentName: string;
  treatmentPrice: number;
  treatmentDuration: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  clientName: string;
  clientPhone: string;
  clientAddress?: string;
  clientNeighborhood?: string;
  clientComplement?: string;
  skinNotes: string;
  status: AppointmentStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface BookedSlot {
  id: string; // YYYY-MM-DD_HH-MM
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: BookedSlotStatus;
  createdAt: string;
}

export interface Testimonial {
  id: string;
  clientName: string;
  rating: number;
  comment: string;
  dateLabel: string;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminUser {
  uid: string;
  email: string;
  role: 'admin';
  createdAt: string;
}

/** Dona do painel, cadastrada pelo e-mail Google (acesso total). */
export interface OwnerUser {
  email: string;
  createdAt: string;
}

export interface StudioSettings {
  studioName: string;
  professionalName: string;
  professionalRole: string;
  whatsappNumber: string; // Digits only, e.g. 5511999999999
  instagramHandle: string;
  neighborhood: string;
  serviceArea: string;
  addressNote: string;
  openingDays: number[]; // 0 (Dom) - 6 (Sáb)
  timeSlots: string[]; // ['09:00', '10:30', ...]
  blockedDates: string[]; // YYYY-MM-DD
  heroImage: string;
  professionalBio: string;
  professionalEducation: string;
  professionalCourses: string;
  professionalSpecializations: string;
  professionalExperience: string;
  professionalPhilosophy: string;
}

export interface SkinSignItem {
  id: string;
  number: string;
  technicalName: string;
  accessibleTitle: string;
  description: string;
  iconKey: 'comedoes' | 'hiperqueratinizacao' | 'oleosidade' | 'desidratacao';
}

export interface DayAvailability {
  iso: string;
  date: Date;
  weekdayShort: string;
  dayNum: string;
  monthShort: string;
  isPast: boolean;
  isBeyondHorizon?: boolean;
  isOpenDay: boolean;
  isBlockedDate: boolean;
  isOpen: boolean;
  freeCount: number;
  totalSlots: number;
  statusLabel: 'Disponível' | 'Lotado' | 'Fechado' | 'Passado' | 'Fora do prazo';
}
