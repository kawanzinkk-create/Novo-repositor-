import { lazy, Suspense, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { PrivacyModal } from './components/Sections/PrivacyModal';
import { SITE_CONFIG } from './config/siteConfig';
import { useAuthAdmin } from './hooks/useAuthAdmin';
import { useStudioData } from './hooks/useStudioData';
import { HomePage } from './pages/Home/HomePage';

const BookingPage = lazy(() =>
  import('./pages/Booking/BookingPage').then((m) => ({ default: m.BookingPage }))
);
const ProfessionalPage = lazy(() =>
  import('./pages/Professional/ProfessionalPage').then((m) => ({ default: m.ProfessionalPage }))
);
import {
  blockTimeSlotCloud,
  clearAllBookingsCloud,
  createAtomicBooking,
  deleteAppointmentCloud,
  deleteTestimonialCloud,
  grantAdminAccessCloud,
  grantOwnerAccessCloud,
  revokeAdminAccessCloud,
  revokeOwnerAccessCloud,
  saveStudioSettingsCloud,
  saveTestimonialCloud,
  saveTreatmentsCloud,
  unblockTimeSlotCloud,
  updateAppointmentStatusCloud,
} from './services/database';
import { Appointment, AppointmentStatus, StudioSettings, Testimonial, Treatment } from './types';
import { saveSettings, saveTreatments } from './utils/storage';

type RouteView = 'home' | 'booking' | 'professional' | 'not-found';

function getInitialRoute(): RouteView {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.toLowerCase();
  if (!hash || !hash.startsWith('#/')) return 'home';
  if (hash === '#/profissional') return 'professional';
  if (hash === '#/agendar') return 'booking';
  return 'not-found';
}

function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFFFF] text-[#66625B] px-6">
      <p className="text-[11px] font-medium tracking-[0.22em] uppercase">Carregando...</p>
    </div>
  );
}

export default function App() {
  const {
    settings,
    setSettings,
    treatments,
    setTreatments,
    bookedSlots,
    testimonials,
    slotsSynced,
    syncWarning,
  } = useStudioData();

  const {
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
  } = useAuthAdmin(settings, treatments);

  const [selectedTreatmentId, setSelectedTreatmentId] = useState<string>(
    () => treatments.find((t) => t.active)?.id || ''
  );
  const [routeView, setRouteView] = useState<RouteView>(() => getInitialRoute());
  const [privacyOpen, setPrivacyOpen] = useState(false);

  useEffect(() => {
    if (!selectedTreatmentId || !treatments.some((t) => t.id === selectedTreatmentId && t.active)) {
      const firstActive = treatments.find((t) => t.active)?.id || treatments[0]?.id || '';
      if (firstActive) {
        setSelectedTreatmentId(firstActive);
      }
    }
  }, [treatments, selectedTreatmentId]);

  useEffect(() => {
    document.title = SITE_CONFIG.seo.title;
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRouteView(getInitialRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateToRoute = (next: RouteView) => {
    setRouteView(next);
    if (next === 'professional') {
      window.location.hash = '#/profissional';
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (next === 'booking') {
      window.location.hash = '#/agendar';
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const scrollToSection = (sectionId: string) => {
    // A agenda tem tela própria: "Marcar horário" abre essa tela em vez de rolar a página.
    if (sectionId === 'agendamento') {
      navigateToRoute('booking');
      return;
    }
    if (routeView !== 'home') {
      navigateToRoute('home');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }

    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectTreatment = (treatmentId: string) => {
    setSelectedTreatmentId(treatmentId);
    scrollToSection('agendamento');
  };

  const handleCreateAppointment = async (appointment: Appointment) => {
    await createAtomicBooking(appointment, { isAdminManual: false });
  };

  const handleCreateManualAppointment = async (appointment: Appointment) => {
    await createAtomicBooking(appointment, { isAdminManual: true });
  };

  const handleUpdateAppointmentStatus = async (id: string, status: AppointmentStatus) => {
    const target = appointments.find((a) => a.id === id);
    if (!target) return;
    await updateAppointmentStatusCloud(target, status);
  };

  const handleDeleteAppointment = async (id: string) => {
    const target = appointments.find((a) => a.id === id);
    if (!target) return;
    await deleteAppointmentCloud(target);
  };

  const handleSaveSettings = async (next: StudioSettings) => {
    await saveStudioSettingsCloud(next);
    setSettings(next);
    saveSettings(next);
  };

  const handleSaveTreatments = async (next: Treatment[]) => {
    await saveTreatmentsCloud(next);
    setTreatments(next);
    saveTreatments(next);
  };

  const handleSaveTestimonial = async (
    testimonial: Omit<Testimonial, 'createdAt' | 'updatedAt'> & { isNew?: boolean }
  ) => {
    await saveTestimonialCloud(testimonial);
  };

  const handleDeleteTestimonial = async (id: string) => {
    await deleteTestimonialCloud(id);
  };

  if (routeView === 'not-found') {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#FFFFFF] text-[#111012] px-6 text-center space-y-5">
          <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#7E5F2C]">
            Página não encontrada
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium">
            Esse endereço não existe
          </h1>
          <p className="text-[14px] leading-relaxed text-[#66625B] max-w-sm">
            Volte para a página inicial para ver fotos reais, o que faço e os horários livres.
          </p>
          <button
            type="button"
            onClick={() => navigateToRoute('home')}
            className="min-h-[46px] px-7 bg-[#111012] text-[#FFFFFF] text-[11px] font-medium tracking-[0.2em] uppercase hover:bg-[#7E5F2C] transition-colors cursor-pointer"
          >
            Voltar para o início
          </button>
        </div>
      </MotionConfig>
    );
  }

  if (routeView === 'professional') {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense fallback={<RouteFallback />}>
          <ProfessionalPage
            settings={settings}
            treatments={treatments}
            appointments={appointments}
            bookedSlots={bookedSlots}
            testimonials={adminTestimonials}
            authUser={authUser}
            isAdmin={isAdmin}
            authLoading={authLoading}
            adminsList={adminsList}
            ownersList={ownersList}
            canManageAccess={canManageAccess}
            adminError={adminError}
            onSignInGoogle={signInWithGoogle}
            onSignOut={signOutAdmin}
            onGrantAdmin={grantAdminAccessCloud}
            onRevokeAdmin={revokeAdminAccessCloud}
            onGrantOwner={grantOwnerAccessCloud}
            onRevokeOwner={revokeOwnerAccessCloud}
            onSaveSettings={handleSaveSettings}
            onSaveTreatments={handleSaveTreatments}
            onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
            onCreateAppointment={handleCreateManualAppointment}
            onDeleteAppointment={handleDeleteAppointment}
            onClearAllBookings={clearAllBookingsCloud}
            onBlockTimeSlot={blockTimeSlotCloud}
            onUnblockTimeSlot={unblockTimeSlotCloud}
            onSaveTestimonial={handleSaveTestimonial}
            onDeleteTestimonial={handleDeleteTestimonial}
            onClose={() => navigateToRoute('home')}
          />
        </Suspense>
      </MotionConfig>
    );
  }

  if (routeView === 'booking') {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense fallback={<RouteFallback />}>
          <BookingPage
            settings={settings}
            treatments={treatments}
            bookedSlots={bookedSlots}
            appointments={appointments}
            slotsSynced={slotsSynced}
            syncWarning={syncWarning}
            selectedTreatmentId={selectedTreatmentId || SITE_CONFIG.primaryOffer.id}
            onSelectTreatmentId={setSelectedTreatmentId}
            onCreateAppointment={handleCreateAppointment}
            onBackHome={() => navigateToRoute('home')}
            onOpenOwnerPanel={() => navigateToRoute('professional')}
            onOpenPrivacy={() => setPrivacyOpen(true)}
          />
        </Suspense>
        <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <HomePage
        settings={settings}
        treatments={treatments}
        bookedSlots={bookedSlots}
        appointments={appointments}
        testimonials={testimonials}
        slotsSynced={slotsSynced}
        syncWarning={syncWarning}
        selectedTreatmentId={selectedTreatmentId || SITE_CONFIG.primaryOffer.id}
        onSelectTreatmentId={setSelectedTreatmentId}
        onSelectTreatmentAndScroll={handleSelectTreatment}
        onNavigateSection={scrollToSection}
        onCreateAppointment={handleCreateAppointment}
        onOpenOwnerPanel={() => navigateToRoute('professional')}
        onOpenPrivacy={() => setPrivacyOpen(true)}
      />
      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />
    </MotionConfig>
  );
}
