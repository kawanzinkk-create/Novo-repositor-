import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { normalizeLegacyMediaUrl } from '../../config/siteConfig';
import { DEFAULT_STUDIO_SETTINGS } from '../../data/defaults';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { AdminUser, OwnerUser, StudioSettings } from '../../types';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'kawancardozokk@gmail.com';
export const BOOTSTRAPPED_ADMIN_EMAILS = [
  'kawancardozokk@gmail.com',
  'kawanzinkk@gmail.com',
] as const;

export function isBootstrappedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return BOOTSTRAPPED_ADMIN_EMAILS.includes(
    email.trim().toLowerCase() as (typeof BOOTSTRAPPED_ADMIN_EMAILS)[number]
  );
}

export class SlotAlreadyBookedError extends Error {
  constructor() {
    super('Esse horário acabou de ser reservado ou bloqueado. Escolha outro horário livre.');
    this.name = 'SlotAlreadyBookedError';
  }
}

export function toSlotId(date: string, time: string): string {
  return `${date}_${time.replace(':', '-')}`;
}

export function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') {
    return val;
  }
  return new Date().toISOString();
}

export function isPlaceholderOrEmptyPhone(raw: unknown): boolean {
  if (typeof raw !== 'string') return true;
  const digits = raw.replace(/\D/g, '');
  return digits.length < 10 || digits === '5511999999999' || digits === '11999999999';
}

const LEGACY_TIME_SLOTS_SIGNATURE = '09:00,10:30,13:30,15:00,16:30,18:00';

export function resolveTimeSlots(raw: unknown): string[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_STUDIO_SETTINGS.timeSlots;
  }
  const clean = raw.map((item) => String(item).trim()).filter(Boolean);
  if (clean.join(',') === LEGACY_TIME_SLOTS_SIGNATURE) {
    return DEFAULT_STUDIO_SETTINGS.timeSlots;
  }
  return clean;
}

export function resolveWhatsAppNumber(raw: unknown): string {
  if (isPlaceholderOrEmptyPhone(raw)) {
    return DEFAULT_STUDIO_SETTINGS.whatsappNumber;
  }
  return String(raw).replace(/\D/g, '').slice(0, 20);
}

export function buildStudioPayload(settings: StudioSettings) {
  const cleanPhone = settings.whatsappNumber.replace(/\D/g, '').slice(0, 20);
  return {
    studioName: settings.studioName.trim().slice(0, 80) || DEFAULT_STUDIO_SETTINGS.studioName,
    professionalName:
      settings.professionalName.trim().slice(0, 80) || DEFAULT_STUDIO_SETTINGS.professionalName,
    professionalRole:
      settings.professionalRole.trim().slice(0, 80) || DEFAULT_STUDIO_SETTINGS.professionalRole,
    whatsappNumber: !isPlaceholderOrEmptyPhone(cleanPhone)
      ? cleanPhone
      : DEFAULT_STUDIO_SETTINGS.whatsappNumber,
    instagramHandle: (settings.instagramHandle || '').trim().slice(0, 80),
    neighborhood:
      settings.neighborhood.trim().slice(0, 120) || DEFAULT_STUDIO_SETTINGS.neighborhood,
    serviceArea: (settings.serviceArea || '').trim().slice(0, 180),
    addressNote: (settings.addressNote || '').trim().slice(0, 250),
    openingDays: settings.openingDays.slice(0, 7),
    timeSlots: settings.timeSlots.slice(0, 20),
    blockedDates: settings.blockedDates.slice(0, 60),
    heroImage: normalizeLegacyMediaUrl(
      settings.heroImage || DEFAULT_STUDIO_SETTINGS.heroImage
    ).slice(0, 300),
    professionalBio: (settings.professionalBio || '').trim().slice(0, 1200),
    professionalEducation: (settings.professionalEducation || '').trim().slice(0, 500),
    professionalCourses: (settings.professionalCourses || '').trim().slice(0, 500),
    professionalSpecializations: (settings.professionalSpecializations || '').trim().slice(0, 500),
    professionalExperience: (settings.professionalExperience || '').trim().slice(0, 500),
    professionalPhilosophy: (settings.professionalPhilosophy || '').trim().slice(0, 600),
    updatedAt: serverTimestamp(),
  };
}

export function normalizeOwnerEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidOwnerEmail(email: string): boolean {
  const clean = normalizeOwnerEmail(email);
  return clean.length >= 5 && clean.length <= 120 && /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(clean);
}

/**
 * Dona do painel: conta Google cadastrada pelo e-mail na coleção "owners".
 * Tem acesso total, inclusive para liberar ou remover outras contas.
 */
export async function checkOwnerAccess(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified || !user.email) return false;
  try {
    const snap = await getDoc(doc(db, 'owners', normalizeOwnerEmail(user.email)));
    return snap.exists();
  } catch {
    return false;
  }
}

export function subscribeOwnersList(
  onData: (owners: OwnerUser[]) => void
): () => void {
  const q = query(collection(db, 'owners'), limit(20));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          email: d.id,
          createdAt: timestampToIso(d.data().createdAt),
        }))
      );
    },
    (error) => {
      console.error('Firestore snapshot error at owners:', error);
    }
  );
}

export async function grantOwnerAccessCloud(email: string): Promise<void> {
  const clean = normalizeOwnerEmail(email);
  if (!isValidOwnerEmail(clean)) {
    throw new Error('Digite um e-mail Google válido, como nome@gmail.com.');
  }
  try {
    await setDoc(doc(db, 'owners', clean), {
      email: clean,
      role: 'owner',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `owners/${clean}`);
  }
}

export async function revokeOwnerAccessCloud(email: string): Promise<void> {
  const clean = normalizeOwnerEmail(email);
  const batch = writeBatch(db);
  batch.delete(doc(db, 'owners', clean));
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `owners/${clean}`);
  }
}

export async function checkAdminAccess(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (isBootstrappedAdminEmail(user.email)) return true;
  if (await checkOwnerAccess(user)) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export function subscribeAdminsList(onData: (admins: AdminUser[]) => void): () => void {
  const q = query(collection(db, 'admins'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list: AdminUser[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          uid: d.id,
          email: String(data.email || ''),
          role: 'admin',
          createdAt: timestampToIso(data.createdAt),
        };
      });
      onData(list);
    },
    (error) => {
      console.error('Firestore snapshot error at admins:', error);
    }
  );
}

export async function grantAdminAccessCloud(uid: string, email: string): Promise<void> {
  const cleanUid = uid.trim();
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanUid || !cleanEmail) return;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      email: cleanEmail.slice(0, 120),
      role: 'admin',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${cleanUid}`);
  }
}

export async function revokeAdminAccessCloud(uid: string): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'admins', uid));
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}
