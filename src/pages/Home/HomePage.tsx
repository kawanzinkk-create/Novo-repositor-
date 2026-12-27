import React, { useMemo, useState } from 'react';
import { BookingSection } from '../../components/Booking/BookingSection';
import { Footer } from '../../components/Footer/Footer';
import { Header } from '../../components/Header/Header';
import { AtendimentosSection } from '../../components/Sections/AtendimentosSection';
import { BenefitsStrip } from '../../components/Layout/BenefitsStrip';
import { FaqSection } from '../../components/Sections/FaqSection';
import { HeroSection } from '../../components/Sections/HeroSection';
import { ProtocolSection } from '../../components/Sections/ProtocolSection';
import { RealResultsSection } from '../../components/Sections/RealResultsSection';
import { StudioNoteSection } from '../../components/Sections/StudioNoteSection';
import { TestimonialsSection } from '../../components/Sections/TestimonialsSection';
import { StickyActions } from '../../components/Layout/StickyActions';
import { upgradeSettingsCopy, upgradeTreatmentsCopy } from '../../data/legacyCopy';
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
  settings: rawSettings,
  treatments: rawTreatments,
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
  // Troca textos antigos salvos no banco pelos novos, só na hora de mostrar (ver legacyCopy.ts).
  const settings = useMemo(() => upgradeSettingsCopy(rawSettings), [rawSettings]);
  const treatments = useMemo(() => upgradeTreatmentsCopy(rawTreatments), [rawTreatments]);
  const primaryTreatment = treatments.find((t) => t.active) || treatments[0];
  const hasActiveTestimonials = testimonials.some((t) => t.active);
  const [prefilledSkinNotes] = useState<{ text: string; id: number } | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#2B1620]">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#2B1620] focus:text-[#FFFFFF] focus:px-4 focus:py-2.5 focus:text-xs focus:font-medium focus:tracking-[0.14em] focus:uppercase"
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
        {/* 1. Capa: o que é, quanto custa, onde e como marcar */}
        <HeroSection
          settings={settings}
          primaryTreatment={primaryTreatment}
          onStartBooking={() => onNavigateSection('agendamento')}
        />

        {/* Faixa de benefícios correndo */}
        <BenefitsStrip />

        {/* 2. Atendimentos reais em vídeo (a prova logo no topo) */}
        <AtendimentosSection />

        {/* 3. Antes e depois */}
        <RealResultsSection onStartBooking={() => onNavigateSection('agendamento')} />

        {/* 4. Como é a limpeza (6 passos) */}
        <ProtocolSection
          treatments={treatments}
          selectedTreatmentId={selectedTreatmentId}
          onSelectTreatment={onSelectTreatmentAndScroll}
        />

        {/* 5. Quem é a Julia */}
        <StudioNoteSection settings={settings} />

        {hasActiveTestimonials && <TestimonialsSection testimonials={testimonials} />}

        {/* 6. Agenda (com onde atende, taxa e pagamento) */}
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

        {/* 7. Dúvidas */}
        <FaqSection settings={settings} />
      </main>

      <StickyActions
        settings={settings}
        price={primaryTreatment?.price ?? 70}
        onStartBooking={() => onNavigateSection('agendamento')}
      />

      <Footer
        settings={settings}
        onNavigateSection={onNavigateSection}
        onOpenOwnerPanel={onOpenOwnerPanel}
        onOpenPrivacy={onOpenPrivacy}
      />
    </div>
  );
};
