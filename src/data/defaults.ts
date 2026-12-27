import { ABOUT_PROFESSIONAL_CONTENT } from './content';
import { DEFAULT_OPENING_DAYS, DEFAULT_TIME_SLOTS, MONTH_NAMES_SHORT, WEEKDAY_NAMES_FULL, WEEKDAY_NAMES_SHORT } from './schedule';
import { DEFAULT_TREATMENTS } from './treatments';
import { JULIA_PORTRAIT_IMAGE, SITE_CONFIG } from '../config/siteConfig';
import { StudioSettings } from '../types';

export {
  DEFAULT_TREATMENTS,
  JULIA_PORTRAIT_IMAGE,
  MONTH_NAMES_SHORT,
  WEEKDAY_NAMES_FULL,
  WEEKDAY_NAMES_SHORT,
};

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  studioName: SITE_CONFIG.brand.displayName,
  professionalName: SITE_CONFIG.professional.name,
  professionalRole: SITE_CONFIG.professional.role,
  whatsappNumber: SITE_CONFIG.contact.whatsappNumber,
  instagramHandle: SITE_CONFIG.contact.instagramHandle,
  neighborhood: SITE_CONFIG.professional.modality,
  serviceArea: SITE_CONFIG.contact.serviceArea,
  addressNote: SITE_CONFIG.contact.homeCareNote,
  openingDays: DEFAULT_OPENING_DAYS,
  timeSlots: DEFAULT_TIME_SLOTS,
  blockedDates: [],
  heroImage: JULIA_PORTRAIT_IMAGE,
  professionalBio: ABOUT_PROFESSIONAL_CONTENT.defaultBio,
  professionalEducation: '',
  professionalCourses: '',
  professionalSpecializations: '',
  professionalExperience: '',
  professionalPhilosophy: ABOUT_PROFESSIONAL_CONTENT.defaultPhilosophy,
};
