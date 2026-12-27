import React, { useState } from 'react';
import { BookingSection } from '../../components/Booking/BookingSection';
import { Footer } from '../../components/Footer/Footer';
import { Header } from '../../components/Header/Header';
import { FaqSection } from '../../components/Sections/FaqSection';
import { HeroSection } from '../../components/Sections/HeroSection';
import { ImpactStatementBand } from '../../components/Sections/ImpactStatementBand';
import { ProtocolSection } from '../../components/Sections/ProtocolSection';
import { RealResultsSection } from '../../components/Sections/RealResultsSection';
import { StudioNoteSection } from '../../components/Sections/StudioNoteSection';
import { TestimonialsSection } from '../../components/Sections/TestimonialsSection';
import { Appointment, BookedSlot, StudioSettings, Testimonial, Treatment } from '../../types';

interface HomePageProps {
  settings: StudioSettings;
  treatments: Treatment[];
  bookedSlots: BookedSlot[];
  appointments: Appointment[];
  testimonials: Testimonial[];
  slotsSynced: boolean;
  syncWarning: string | null;
  selectedTreatmentId: string;
  onSelectTreatmentId: (id: string) => void;
  onSelectTreatmentAndScroll: (id: string) => void;
  onNavigateSection: (sectionId: string) => void;
  onCreateAppointment: (appointment: Appointment) => Promise<void>;
  onOpenOwnerPanel: () => void;
  onOpenPrivacy: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  settings,
  treatments,
  bookedSlots,
  appointments,
  testimonials,
  slotsSynced,
  syncWarning,
  selectedTreatmentId,
  onSelectTreatmentId,
  onSelectTreatmentAndScroll,
  onNavigateSection,
  onCreateAppointment,
  onOpenOwnerPanel,
  onOpenPrivacy,
}) => {
  const primaryTreatment = treatments.find((t) => t.active) || treatments[0];
  const hasActiveTestimonials = testimonials.some((t) => t.active);
  const [prefilledSkinNotes] = useState<{ text: string; id: number } | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#111111]">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#111111] focus:text-[#FFFFFF] focus:px-4 focus:py-2.5 focus:text-xs focus:font-medium focus:tracking-[0.14em] focus:uppercase"
      >
        Pular para o conteúdo
      </a>

      <Header
        studioName={settings.studioName}
        heroDark
        onNavigateSection={onNavigateSection}
        onOpenOwnerPanel={onOpenOwnerPanel}
      />

      <main id="conteudo-principal" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* 00 — Capa escura de alto impacto */}
        <HeroSection
          settings={settings}
          primaryTreatment={primaryTreatment}
          onStartBooking={() => onNavigateSection('agendamento')}
          onScrollDown={() => onNavigateSection('resultados')}
        />

        {/* 01 — Comparativo interativo antes e depois */}
        <RealResultsSection onNextSection={() => onNavigateSection('tratamentos')} />

        {/* Pausa editorial de alto impacto */}
        <ImpactStatementBand />

        {/* 02 — As 6 etapas completas em 60 minutos */}
        <ProtocolSection
          treatments={treatments}
          selectedTreatmentId={selectedTreatmentId}
          onSelectTreatment={onSelectTreatmentAndScroll}
        />

        {/* 03 — Sobre a Julia + retrato real + certificado 200h */}
        <StudioNoteSection settings={settings} />

        {hasActiveTestimonials && <TestimonialsSection testimonials={testimonials} />}

        {/* 04 — Agendamento direto */}
        <BookingSection
          settings={settings}
          treatments={treatments}
          bookedSlots={bookedSlots}
          appointments={appointments}
          slotsSynced={slotsSynced}
          syncWarning={syncWarning}
          selectedTreatmentId={selectedTreatmentId}
          onSelectTreatmentId={onSelectTreatmentId}
          onCreateAppointment={onCreateAppointment}
          prefilledSkinNotes={prefilledSkinNotes}
        />

        {/* Dúvidas rápidas e compactas antes do rodapé */}
        <FaqSection settings={settings} />
      </main>

      <Footer
        settings={settings}
        onNavigateSection={onNavigateSection}
        onOpenOwnerPanel={onOpenOwnerPanel}
        onOpenPrivacy={onOpenPrivacy}
      />
    </div>
  );
};
