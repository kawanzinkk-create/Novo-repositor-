import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { Appointment, AppointmentStatus, BookedSlot } from '../../types';
import { generateBookingCode } from '../../utils/formatters';
import { notifyNewBookingByEmail } from '../notifications';
import { SlotAlreadyBookedError, timestampToIso, toSlotId } from './core';

export function subscribeBookedSlots(
  fromIso: string,
  onData: (slots: BookedSlot[]) => void,
  onSyncError?: (message: string) => void
): () => void {
  const path = 'bookedSlots';
  const q = query(collection(db, 'bookedSlots'), where('date', '>=', fromIso), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const items: BookedSlot[] = snap.docs.map((d) => {
        const data = d.data();
        const rawStatus = data.status;
        const status: BookedSlot['status'] =
          rawStatus === 'concluido' || rawStatus === 'confirmado' || rawStatus === 'bloqueado'
            ? rawStatus
            : 'pendente';
        return {
          id: d.id,
          date: String(data.date || ''),
          time: String(data.time || ''),
          status,
          createdAt: timestampToIso(data.createdAt),
        };
      });
      onData(items);
    },
    (error) => {
      console.error(`Firestore snapshot error at ${path}:`, error);
      onSyncError?.('Não foi possível verificar a disponibilidade em tempo real.');
    }
  );
}

export function subscribeAdminAppointments(
  onData: (appointments: Appointment[]) => void,
  onSyncError?: (message: string) => void
): () => void {
  const path = 'appointments';
  const q = query(collection(db, 'appointments'), orderBy('date', 'asc'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const items: Appointment[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          slotId: typeof data.slotId === 'string' ? data.slotId : undefined,
          code: String(data.code || ''),
          treatmentId: String(data.treatmentId || ''),
          treatmentName: String(data.treatmentName || ''),
          treatmentPrice: Number(data.treatmentPrice) || 0,
          treatmentDuration: Number(data.treatmentDuration) || 60,
          date: String(data.date || ''),
          time: String(data.time || ''),
          clientName: String(data.clientName || ''),
          clientPhone: String(data.clientPhone || ''),
          clientAddress: typeof data.clientAddress === 'string' ? data.clientAddress : '',
          clientNeighborhood:
            typeof data.clientNeighborhood === 'string' ? data.clientNeighborhood : '',
          clientComplement:
            typeof data.clientComplement === 'string' ? data.clientComplement : '',
          skinNotes: typeof data.skinNotes === 'string' ? data.skinNotes : '',
          status: (data.status as AppointmentStatus) || 'pendente',
          createdAt: timestampToIso(data.createdAt),
          updatedAt: timestampToIso(data.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      console.error(`Firestore snapshot error at ${path}:`, error);
      onSyncError?.('Erro ao carregar a agenda administrativa.');
    }
  );
}

export async function createAtomicBooking(
  appointment: Appointment,
  options?: { isAdminManual?: boolean }
): Promise<void> {
  const slotId = toSlotId(appointment.date, appointment.time);
  const slotRef = doc(db, 'bookedSlots', slotId);
  const aptRef = doc(db, 'appointments', appointment.id);

  try {
    const existingSlot = await getDocFromServer(slotRef);
    if (existingSlot.exists()) {
      throw new SlotAlreadyBookedError();
    }
  } catch (err) {
    if (err instanceof SlotAlreadyBookedError) {
      throw err;
    }
  }

  const cleanCode = /^JB-[0-9]{3,6}$/.test(appointment.code)
    ? appointment.code
    : generateBookingCode();

  const initialStatus: 'pendente' | 'confirmado' = options?.isAdminManual
    ? 'confirmado'
    : 'pendente';

  const slotData = {
    date: appointment.date,
    time: appointment.time,
    status: initialStatus,
    createdAt: serverTimestamp(),
  };
  const appointmentData = {
    slotId,
    code: cleanCode,
    treatmentId: appointment.treatmentId.slice(0, 64),
    treatmentName: appointment.treatmentName.slice(0, 100),
    treatmentPrice: Math.max(1, Number(appointment.treatmentPrice) || 70),
    treatmentDuration: Math.max(15, Number(appointment.treatmentDuration) || 60),
    date: appointment.date,
    time: appointment.time,
    clientName: appointment.clientName.trim().slice(0, 120),
    clientPhone: (appointment.clientPhone.trim() || 'Não informado').slice(0, 24),
    clientAddress: (appointment.clientAddress || '').trim().slice(0, 240),
    clientNeighborhood: (appointment.clientNeighborhood || '').trim().slice(0, 120),
    clientComplement: (appointment.clientComplement || '').trim().slice(0, 120),
    skinNotes: (appointment.skinNotes || '').trim().slice(0, 500),
    status: initialStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  // appointmentId liga o horário ao pedido: as regras novas do banco só aceitam
  // um horário pendente de visitante se o pedido for criado junto, no mesmo envio.
  const commitBooking = (linkSlotToAppointment: boolean) => {
    const batch = writeBatch(db);
    batch.set(
      slotRef,
      linkSlotToAppointment ? { ...slotData, appointmentId: appointment.id } : slotData
    );
    batch.set(aptRef, appointmentData);
    return batch.commit();
  };

  const isPermissionError = (error: unknown) => {
    const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    return msg.includes('permission') || msg.includes('already-exists');
  };

  try {
    try {
      await commitBooking(true);
    } catch (firstError) {
      if (!isPermissionError(firstError)) throw firstError;
      // COMPATIBILIDADE TEMPORÁRIA: enquanto as regras antigas do banco ainda
      // estiverem publicadas, elas recusam o campo appointmentId. Tenta de novo
      // sem ele. Depois que as regras novas forem publicadas, este segundo envio
      // é recusado também (o que é o certo) e pode ser apagado.
      await commitBooking(false);
    }
  } catch (error) {
    if (isPermissionError(error)) {
      throw new SlotAlreadyBookedError();
    }
    handleFirestoreError(error, OperationType.WRITE, `appointments/${appointment.id}`);
  }

  if (!options?.isAdminManual) {
    void notifyNewBookingByEmail({
      code: cleanCode,
      treatmentName: appointment.treatmentName,
      date: appointment.date,
      time: appointment.time,
    });
  }
}

export async function blockTimeSlotCloud(date: string, time: string): Promise<void> {
  const slotId = toSlotId(date, time);
  const slotRef = doc(db, 'bookedSlots', slotId);
  try {
    const existing = await getDocFromServer(slotRef);
    if (existing.exists()) {
      throw new SlotAlreadyBookedError();
    }
    await setDoc(slotRef, {
      date,
      time,
      status: 'bloqueado',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    if (error instanceof SlotAlreadyBookedError) throw error;
    handleFirestoreError(error, OperationType.CREATE, `bookedSlots/${slotId}`);
  }
}

export async function unblockTimeSlotCloud(slotId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'bookedSlots', slotId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `bookedSlots/${slotId}`);
  }
}

export async function updateAppointmentStatusCloud(
  appointment: Appointment,
  nextStatus: AppointmentStatus
): Promise<void> {
  const slotId = appointment.slotId || toSlotId(appointment.date, appointment.time);
  const aptRef = doc(db, 'appointments', appointment.id);
  const slotRef = doc(db, 'bookedSlots', slotId);

  try {
    const slotSnap = await getDoc(slotRef);
    const batch = writeBatch(db);

    batch.update(aptRef, {
      status: nextStatus,
      clientNeighborhood: String(appointment.clientNeighborhood || '').trim().slice(0, 120),
      clientComplement: String(appointment.clientComplement || '').trim().slice(0, 120),
      updatedAt: serverTimestamp(),
    });

    if (nextStatus === 'cancelado') {
      if (slotSnap.exists()) {
        batch.delete(slotRef);
      }
    } else {
      const slotStatus =
        nextStatus === 'concluido'
          ? 'concluido'
          : nextStatus === 'pendente'
          ? 'pendente'
          : 'confirmado';

      if (slotSnap.exists()) {
        batch.update(slotRef, { status: slotStatus });
      } else {
        batch.set(slotRef, {
          date: appointment.date,
          time: appointment.time,
          status: slotStatus,
          createdAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `appointments/${appointment.id}`);
  }
}

export async function deleteAppointmentCloud(appointment: Appointment): Promise<void> {
  const slotId = appointment.slotId || toSlotId(appointment.date, appointment.time);
  const aptRef = doc(db, 'appointments', appointment.id);
  const slotRef = doc(db, 'bookedSlots', slotId);

  try {
    const slotSnap = await getDoc(slotRef);
    const batch = writeBatch(db);
    batch.delete(aptRef);
    if (slotSnap.exists()) {
      batch.delete(slotRef);
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `appointments/${appointment.id}`);
  }
}

export async function clearAllBookingsCloud(): Promise<{ appointments: number; slots: number }> {
  try {
    const [aptSnap, slotSnap] = await Promise.all([
      getDocs(query(collection(db, 'appointments'), limit(200))),
      getDocs(query(collection(db, 'bookedSlots'), limit(200))),
    ]);

    const batch = writeBatch(db);
    aptSnap.docs.forEach((d) => batch.delete(d.ref));
    slotSnap.docs.forEach((d) => batch.delete(d.ref));

    if (!aptSnap.empty || !slotSnap.empty) {
      await batch.commit();
    }

    return {
      appointments: aptSnap.size,
      slots: slotSnap.size,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'appointments');
  }
}
