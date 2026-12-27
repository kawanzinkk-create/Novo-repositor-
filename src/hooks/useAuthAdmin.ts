import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { useEffect, useRef, useState } from 'react';
import { auth, googleProvider } from '../firebase';
import {
  checkAdminAccess,
  checkOwnerAccess,
  isBootstrappedAdminEmail,
  seedInitialCloudDataIfEmpty,
  subscribeAdminAppointments,
  subscribeAdminsList,
  subscribeAdminTestimonials,
  subscribeOwnersList,
} from '../services/database';
import {
  AdminUser,
  Appointment,
  OwnerUser,
  StudioSettings,
  Testimonial,
  Treatment,
} from '../types';

export function useAuthAdmin(settings: StudioSettings, treatments: Treatment[]) {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [adminTestimonials, setAdminTestimonials] = useState<Testimonial[]>([]);
  const [adminsList, setAdminsList] = useState<AdminUser[]>([]);
  const [ownersList, setOwnersList] = useState<OwnerUser[]>([]);
  // Pode liberar e remover acessos: e-mails fixos de suporte ou donas do painel.
  const [canManageAccess, setCanManageAccess] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  const settingsRef = useRef(settings);
  const treatmentsRef = useRef(treatments);
  settingsRef.current = settings;
  treatmentsRef.current = treatments;

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      setAuthLoading(true);
      setAuthUser(user);
      setAdminError(null);
      if (!user) {
        setIsAdmin(false);
        setCanManageAccess(false);
        setAppointments([]);
        setAdminTestimonials([]);
        setAdminsList([]);
        setOwnersList([]);
        setAuthLoading(false);
        return;
      }

      const isSupport = isBootstrappedAdminEmail(user.email) && user.emailVerified;
      const isOwner = isSupport ? false : await checkOwnerAccess(user);
      const allowed = isSupport || isOwner || (await checkAdminAccess(user));
      setCanManageAccess(isSupport || isOwner);
      setIsAdmin(allowed);
      setAuthLoading(false);

      if (allowed) {
        void seedInitialCloudDataIfEmpty(settingsRef.current, treatmentsRef.current);
      } else {
        setAppointments([]);
        setAdminTestimonials([]);
        setAdminsList([]);
        setOwnersList([]);
      }
    });

    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!isAdmin || !authUser) {
      return;
    }

    const unsubAppointments = subscribeAdminAppointments(
      (items) => {
        setAppointments(items);
        setAdminError(null);
      },
      (msg) => {
        setAdminError(msg);
      }
    );

    const unsubTestimonials = subscribeAdminTestimonials(
      (items) => {
        setAdminTestimonials(items);
      },
      (msg) => {
        setAdminError(msg);
      }
    );

    let unsubAdmins: (() => void) | undefined;
    let unsubOwners: (() => void) | undefined;
    if (canManageAccess) {
      unsubAdmins = subscribeAdminsList((list) => {
        setAdminsList(list);
      });
      unsubOwners = subscribeOwnersList((list) => {
        setOwnersList(list);
      });
    }

    return () => {
      unsubAppointments();
      unsubTestimonials();
      unsubAdmins?.();
      unsubOwners?.();
    };
  }, [isAdmin, authUser, canManageAccess]);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signOutAdmin = async () => {
    await signOut(auth);
  };

  return {
    authUser,
    isAdmin,
    authLoading,
    appointments,
    adminTestimonials,
    adminsList,
    ownersList,
    canManageAccess,
    adminError,
    signInWithGoogle,
    signOutAdmin,
  };
}
