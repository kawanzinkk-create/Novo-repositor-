import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { BookingSection } from '../../components/Booking/BookingSection';
import { Footer } from '../../components/Footer/Footer';
import { Appointment, BookedSlot, StudioSettings, Treatment } from '../../types';

interface BookingPageProps {
  settings: StudioSettings;
  treatments: Treatment[];
  bookedSlots: BookedSlot[];
  appointments: Appointment[];
  slotsSynced: boolean;
  syncWarning: string | null;
  selectedTreatmentId: string;
  onSelectTreatmentId: (id: string) => void;
  onCreateAppointment: (appointment: Appointment) => Promise<void>;
  onBackHome: () => void;
  onOpenOwnerPanel: () => void;
  onOpenPrivacy: () => void;
}

export const BookingPage: React.FC<BookingPageProps> = ({
  settings,
  treatments,
  bookedSlots,
  appointments,
  slotsSynced,
  syncWarning,
  selectedTreatmentId,
  onSelectTreatmentId,
  onCreateAppointment,
  onBackHome,
  onOpenOwnerPanel,
  onOpenPrivacy,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#2B1620]">
      <a
        href="#conteudo-agendamento"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#2B1620] focus:text-[#FFFFFF] focus:px-4 focus:py-2.5 focus:text-xs focus:font-medium focus:tracking-[0.14em] focus:uppercase"
      >
        Pular para o agendamento
      </a>

      <header className="sticky top-0 z-40 bg-[#FFFFFF]/96 backdrop-blur-md border-b border-[#F3DDE4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 grid grid-cols-3 items-center">
          <div className="flex items-center">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 min-h-[44px] text-[11px] font-medium tracking-[0.14em] uppercase text-[#2B1620] hover:text-[#A3264F] cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.35} />
              <span className="hidden sm:inline">Voltar</span>
            </button>
          </div>

          <div className="flex items-center justify-center">
            <span className="font-display text-[17px] sm:text-[19px] font-semibold tracking-[0.2em] uppercase text-[#2B1620] whitespace-nowrap">
              {settings.studioName}
            </span>
          </div>

          <div />
        </div>
      </header>

      <main id="conteudo-agendamento" tabIndex={-1} className="flex-1 focus:outline-none">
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
        />
      </main>

      <Footer
        settings={settings}
        onNavigateSection={() => onBackHome()}
        onOpenOwnerPanel={onOpenOwnerPanel}
        onOpenPrivacy={onOpenPrivacy}
      />
    </div>
  );
};
