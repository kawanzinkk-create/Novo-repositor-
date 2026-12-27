import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { useEffect, useRef, useState } from 'react';
import { auth, googleProvider } from '../firebase';
import {
  checkAdminAccess,
  isBootstrappedAdminEmail,
  seedInitialCloudDataIfEmpty,
  subscribeAdminAppointments,
  subscribeAdminsList,
  subscribeAdminTestimonials,
} from '../services/database';
import { AdminUser, Appointment, StudioSettings, Testimonial, Treatment } from '../types';

export function useAuthAdmin(settings: StudioSettings, treatments: Treatment[]) {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [adminTestimonials, setAdminTestimonials] = useState<Testimonial[]>([]);
  const [adminsList, setAdminsList] = useState<AdminUser[]>([]);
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
        setAppointments([]);
        setAdminTestimonials([]);
        setAdminsList([]);
        setAuthLoading(false);
        return;
      }

      const allowed = await checkAdminAccess(user);
      setIsAdmin(allowed);
      setAuthLoading(false);

      if (allowed) {
        void seedInitialCloudDataIfEmpty(settingsRef.current, treatmentsRef.current);
      } else {
        setAppointments([]);
        setAdminTestimonials([]);
        setAdminsList([]);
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
    if (isBootstrappedAdminEmail(authUser.email) && authUser.emailVerified) {
      unsubAdmins = subscribeAdminsList((list) => {
        setAdminsList(list);
      });
    }

    return () => {
      unsubAppointments();
      unsubTestimonials();
      unsubAdmins?.();
    };
  }, [isAdmin, authUser]);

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
    adminError,
    signInWithGoogle,
    signOutAdmin,
  };
}
