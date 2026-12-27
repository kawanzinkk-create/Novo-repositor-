import { useEffect, useState } from 'react';
import {
  subscribeBookedSlots,
  subscribePublicStudio,
  subscribePublicTestimonials,
  subscribeTreatments,
} from '../services/database';
import { BookedSlot, StudioSettings, Testimonial, Treatment } from '../types';
import { formatDateISO } from '../utils/formatters';
import { loadSettings, loadTreatments, saveSettings, saveTreatments } from '../utils/storage';

export function useStudioData() {
  const [settings, setSettings] = useState<StudioSettings>(() => loadSettings());
  const [treatments, setTreatments] = useState<Treatment[]>(() => loadTreatments());
  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [slotsSynced, setSlotsSynced] = useState(false);
  const [syncWarning, setSyncWarning] = useState<string | null>(null);

  useEffect(() => {
    const todayIso = formatDateISO(new Date());

    const unsubStudio = subscribePublicStudio(
      (cloudSettings) => {
        setSettings(cloudSettings);
        saveSettings(cloudSettings);
      },
      (msg) => setSyncWarning(msg)
    );

    const unsubTreatments = subscribeTreatments(
      (cloudTreatments) => {
        setTreatments(cloudTreatments);
        saveTreatments(cloudTreatments);
      },
      (msg) => setSyncWarning(msg)
    );

    const unsubSlots = subscribeBookedSlots(
      todayIso,
      (slots) => {
        setBookedSlots(slots);
        setSlotsSynced(true);
        setSyncWarning(null);
      },
      (msg) => {
        setSlotsSynced(false);
        setSyncWarning(msg);
      }
    );

    const unsubTestimonials = subscribePublicTestimonials((items) => {
      setTestimonials(items);
    });

    return () => {
      unsubStudio();
      unsubTreatments();
      unsubSlots();
      unsubTestimonials();
    };
  }, []);

  return {
    settings,
    setSettings,
    treatments,
    setTreatments,
    bookedSlots,
    testimonials,
    slotsSynced,
    syncWarning,
  };
}
