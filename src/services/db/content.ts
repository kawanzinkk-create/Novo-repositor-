import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { normalizeLegacyMediaUrl } from '../../config/siteConfig';
import { DEFAULT_STUDIO_SETTINGS, DEFAULT_TREATMENTS } from '../../data/defaults';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { StudioSettings, Testimonial, Treatment } from '../../types';
import {
  buildStudioPayload,
  isPlaceholderOrEmptyPhone,
  resolveTimeSlots,
  resolveWhatsAppNumber,
  timestampToIso,
} from './core';

export function subscribePublicStudio(
  onData: (settings: StudioSettings) => void,
  onSyncError?: (message: string) => void
): () => void {
  const path = 'studio/public';
  return onSnapshot(
    doc(db, 'studio', 'public'),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      onData({
        studioName:
          typeof data.studioName === 'string'
            ? data.studioName
            : DEFAULT_STUDIO_SETTINGS.studioName,
        professionalName:
          typeof data.professionalName === 'string'
            ? data.professionalName
            : DEFAULT_STUDIO_SETTINGS.professionalName,
        professionalRole:
          typeof data.professionalRole === 'string'
            ? data.professionalRole
            : DEFAULT_STUDIO_SETTINGS.professionalRole,
        whatsappNumber: resolveWhatsAppNumber(data.whatsappNumber),
        instagramHandle:
          typeof data.instagramHandle === 'string' && data.instagramHandle.trim().length > 0
            ? data.instagramHandle
            : DEFAULT_STUDIO_SETTINGS.instagramHandle,
        neighborhood:
          typeof data.neighborhood === 'string'
            ? data.neighborhood
            : DEFAULT_STUDIO_SETTINGS.neighborhood,
        serviceArea:
          typeof data.serviceArea === 'string' &&
          data.serviceArea.trim().length > 0 &&
          !data.serviceArea.toLowerCase().includes('configurável pela profissional')
            ? data.serviceArea
            : DEFAULT_STUDIO_SETTINGS.serviceArea,
        addressNote:
          typeof data.addressNote === 'string'
            ? data.addressNote
            : DEFAULT_STUDIO_SETTINGS.addressNote,
        openingDays: Array.isArray(data.openingDays)
          ? data.openingDays
          : DEFAULT_STUDIO_SETTINGS.openingDays,
        timeSlots: resolveTimeSlots(data.timeSlots),
        blockedDates: Array.isArray(data.blockedDates) ? data.blockedDates : [],
        heroImage:
          typeof data.heroImage === 'string'
            ? normalizeLegacyMediaUrl(data.heroImage)
            : DEFAULT_STUDIO_SETTINGS.heroImage,
        professionalBio:
          typeof data.professionalBio === 'string'
            ? data.professionalBio
            : DEFAULT_STUDIO_SETTINGS.professionalBio,
        professionalEducation:
          typeof data.professionalEducation === 'string'
            ? data.professionalEducation
            : DEFAULT_STUDIO_SETTINGS.professionalEducation,
        professionalCourses:
          typeof data.professionalCourses === 'string'
            ? data.professionalCourses
            : DEFAULT_STUDIO_SETTINGS.professionalCourses,
        professionalSpecializations:
          typeof data.professionalSpecializations === 'string'
            ? data.professionalSpecializations
            : DEFAULT_STUDIO_SETTINGS.professionalSpecializations,
        professionalExperience:
          typeof data.professionalExperience === 'string'
            ? data.professionalExperience
            : DEFAULT_STUDIO_SETTINGS.professionalExperience,
        professionalPhilosophy:
          typeof data.professionalPhilosophy === 'string'
            ? data.professionalPhilosophy
            : DEFAULT_STUDIO_SETTINGS.professionalPhilosophy,
      });
    },
    (error) => {
      console.error(`Firestore snapshot error at ${path}:`, error);
      onSyncError?.('Não foi possível sincronizar as configurações no momento.');
    }
  );
}

export function subscribeTreatments(
  onData: (treatments: Treatment[]) => void,
  onSyncError?: (message: string) => void
): () => void {
  const path = 'treatments';
  const q = query(collection(db, 'treatments'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) return;
      const items: Treatment[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name || ''),
          category: (data.category as Treatment['category']) || 'Limpeza',
          durationMinutes: Number(data.durationMinutes) || 60,
          price: Number(data.price) || 70,
          shortDescription: String(data.shortDescription || ''),
          idealFor: String(data.idealFor || ''),
          steps: Array.isArray(data.steps)
            ? data.steps.map((s) =>
                String(s).replace(/\s*\(Conteúdo configurável pela profissional\)\s*/gi, '').trim()
              )
            : [],
          image: String(data.image || DEFAULT_TREATMENTS[0].image),
          active: Boolean(data.active),
        };
      });
      onData(items);
    },
    (error) => {
      console.error(`Firestore snapshot error at ${path}:`, error);
      onSyncError?.('Não foi possível sincronizar os protocolos no momento.');
    }
  );
}

export function subscribePublicTestimonials(
  onData: (items: Testimonial[]) => void,
  onSyncError?: (message: string) => void
): () => void {
  const path = 'testimonials';
  const q = query(collection(db, 'testimonials'), where('active', '==', true), limit(30));
  return onSnapshot(
    q,
    (snap) => {
      const items: Testimonial[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          clientName: String(data.clientName || ''),
          rating: Number(data.rating) || 5,
          comment: String(data.comment || ''),
          dateLabel: String(data.dateLabel || ''),
          active: Boolean(data.active),
          createdAt: timestampToIso(data.createdAt),
          updatedAt: timestampToIso(data.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      console.error(`Firestore snapshot error at ${path}:`, error);
      onSyncError?.('Não foi possível carregar os depoimentos no momento.');
    }
  );
}

export function subscribeAdminTestimonials(
  onData: (items: Testimonial[]) => void,
  onSyncError?: (message: string) => void
): () => void {
  const path = 'testimonials';
  const q = query(collection(db, 'testimonials'), limit(30));
  return onSnapshot(
    q,
    (snap) => {
      const items: Testimonial[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          clientName: String(data.clientName || ''),
          rating: Number(data.rating) || 5,
          comment: String(data.comment || ''),
          dateLabel: String(data.dateLabel || ''),
          active: Boolean(data.active),
          createdAt: timestampToIso(data.createdAt),
          updatedAt: timestampToIso(data.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      console.error(`Firestore snapshot error at ${path}:`, error);
      onSyncError?.('Erro ao carregar depoimentos na área profissional.');
    }
  );
}

export async function saveStudioSettingsCloud(settings: StudioSettings): Promise<void> {
  const path = 'studio/public';
  try {
    await setDoc(doc(db, 'studio', 'public'), buildStudioPayload(settings));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveTreatmentsCloud(treatments: Treatment[]): Promise<void> {
  const path = 'treatments';
  try {
    const batch = writeBatch(db);
    for (const t of treatments) {
      batch.set(doc(db, 'treatments', t.id), {
        name: t.name.trim().slice(0, 100),
        category: t.category,
        durationMinutes: Math.max(15, Number(t.durationMinutes) || 60),
        price: Math.max(1, Number(t.price) || 70),
        shortDescription: t.shortDescription.trim().slice(0, 500),
        idealFor: t.idealFor.trim().slice(0, 400),
        steps: t.steps.slice(0, 12),
        image: t.image.slice(0, 300),
        active: Boolean(t.active),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveTestimonialCloud(
  testimonial: Omit<Testimonial, 'createdAt' | 'updatedAt'> & { isNew?: boolean }
): Promise<void> {
  const ref = doc(db, 'testimonials', testimonial.id);
  try {
    if (testimonial.isNew) {
      await setDoc(ref, {
        clientName: testimonial.clientName.trim().slice(0, 80),
        rating: Math.min(5, Math.max(1, Number(testimonial.rating) || 5)),
        comment: testimonial.comment.trim().slice(0, 600),
        dateLabel: testimonial.dateLabel.trim().slice(0, 40),
        active: Boolean(testimonial.active),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const batch = writeBatch(db);
      batch.update(ref, {
        clientName: testimonial.clientName.trim().slice(0, 80),
        rating: Math.min(5, Math.max(1, Number(testimonial.rating) || 5)),
        comment: testimonial.comment.trim().slice(0, 600),
        dateLabel: testimonial.dateLabel.trim().slice(0, 40),
        active: Boolean(testimonial.active),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `testimonials/${testimonial.id}`);
  }
}

export async function deleteTestimonialCloud(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `testimonials/${id}`);
  }
}

export async function seedInitialCloudDataIfEmpty(
  currentSettings: StudioSettings,
  currentTreatments: Treatment[]
): Promise<void> {
  try {
    const [studioSnap, treatmentsSnap] = await Promise.all([
      getDoc(doc(db, 'studio', 'public')),
      getDocs(query(collection(db, 'treatments'), limit(1))),
    ]);

    const batch = writeBatch(db);
    let hasWrites = false;

    if (!studioSnap.exists()) {
      batch.set(doc(db, 'studio', 'public'), buildStudioPayload(currentSettings));
      hasWrites = true;
    } else if (isPlaceholderOrEmptyPhone(studioSnap.data()?.whatsappNumber)) {
      batch.update(doc(db, 'studio', 'public'), {
        whatsappNumber: DEFAULT_STUDIO_SETTINGS.whatsappNumber,
        updatedAt: serverTimestamp(),
      });
      hasWrites = true;
    }

    if (treatmentsSnap.empty) {
      for (const t of currentTreatments) {
        batch.set(doc(db, 'treatments', t.id), {
          name: t.name.trim().slice(0, 100),
          category: t.category,
          durationMinutes: Math.max(15, Number(t.durationMinutes) || 60),
          price: Math.max(1, Number(t.price) || 70),
          shortDescription: t.shortDescription.trim().slice(0, 500),
          idealFor: t.idealFor.trim().slice(0, 400),
          steps: t.steps.slice(0, 12),
          image: t.image.slice(0, 300),
          active: Boolean(t.active),
          updatedAt: serverTimestamp(),
        });
      }
      hasWrites = true;
    }

    if (hasWrites) {
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'studio/public');
  }
}
