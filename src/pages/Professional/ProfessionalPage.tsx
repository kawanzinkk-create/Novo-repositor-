import { User } from 'firebase/auth';
import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  LogOut,
  MessageCircle,
  Plus,
  Save,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { ButterflyMark } from '../../components/ButterflyMark';
import { JULIA_PORTRAIT_IMAGE } from '../../config/siteConfig';
import { SlotAlreadyBookedError, toSlotId } from '../../services/database';
import { usePendingAppointmentAlerts } from '../../hooks/usePendingAppointmentAlerts';
import { ProfessionalAlertsCard } from './ProfessionalAlertsCard';
import { ProfessionalOwnersSection } from './ProfessionalOwnersSection';
import { ProfessionalAuthGate } from './ProfessionalAuthGate';
import { ProfessionalAvailabilityTab } from './ProfessionalAvailabilityTab';
import { buildStudioToClientWhatsAppUrl } from '../../services/whatsapp';
import {
  AdminUser,
  Appointment,
  AppointmentStatus,
  OwnerUser,
  BookedSlot,
  StudioSettings,
  Testimonial,
  Treatment,
  TreatmentCategory,
} from '../../types';
import {
  formatCurrencyBRL,
  formatDateISO,
  formatDateReadable,
  formatPhoneMask,
  generateBookingCode,
} from '../../utils/formatters';

interface ProfessionalPageProps {
  settings: StudioSettings;
  treatments: Treatment[];
  appointments: Appointment[];
  bookedSlots: BookedSlot[];
  testimonials: Testimonial[];
  authUser: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  adminsList: AdminUser[];
  ownersList: OwnerUser[];
  canManageAccess: boolean;
  adminError?: string | null;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onGrantAdmin: (uid: string, email: string) => Promise<void>;
  onRevokeAdmin: (uid: string) => Promise<void>;
  onGrantOwner: (email: string) => Promise<void>;
  onRevokeOwner: (email: string) => Promise<void>;
  onSaveSettings: (next: StudioSettings) => Promise<void>;
  onSaveTreatments: (next: Treatment[]) => Promise<void>;
  onUpdateAppointmentStatus: (id: string, status: AppointmentStatus) => Promise<void>;
  onCreateAppointment: (appointment: Appointment) => Promise<void>;
  onDeleteAppointment: (id: string) => Promise<void>;
  onClearAllBookings: () => Promise<{ appointments: number; slots: number }>;
  onBlockTimeSlot: (date: string, time: string) => Promise<void>;
  onUnblockTimeSlot: (slotId: string) => Promise<void>;
  onSaveTestimonial: (
    testimonial: Omit<Testimonial, 'createdAt' | 'updatedAt'> & { isNew?: boolean }
  ) => Promise<void>;
  onDeleteTestimonial: (id: string) => Promise<void>;
  onClose: () => void;
}

type AdminTab = 'agenda' | 'disponibilidade' | 'protocolos' | 'perfil';

export const ProfessionalPage: React.FC<ProfessionalPageProps> = ({
  settings,
  treatments,
  appointments,
  bookedSlots,
  testimonials,
  authUser,
  isAdmin,
  authLoading,
  adminsList,
  ownersList,
  canManageAccess,
  adminError = null,
  onSignInGoogle,
  onSignOut,
  onGrantAdmin,
  onRevokeAdmin,
  onGrantOwner,
  onRevokeOwner,
  onSaveSettings,
  onSaveTreatments,
  onUpdateAppointmentStatus,
  onCreateAppointment,
  onDeleteAppointment,
  onClearAllBookings,
  onBlockTimeSlot,
  onUnblockTimeSlot,
  onSaveTestimonial,
  onDeleteTestimonial,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('agenda');
  const [statusFilter, setStatusFilter] = useState<'todos' | AppointmentStatus>('pendente');
  const [dayOverviewDate, setDayOverviewDate] = useState<string>(formatDateISO(new Date()));
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resettingBookings, setResettingBookings] = useState(false);
  const [updatingAptId, setUpdatingAptId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedOverviewSlot, setSelectedOverviewSlot] = useState<string | null>(null);

  const [draftSettings, setDraftSettings] = useState<StudioSettings>(settings);
  const [draftTreatments, setDraftTreatments] = useState<Treatment[]>(treatments);
  const [newSlot, setNewSlot] = useState('');
  const [newBlockedDate, setNewBlockedDate] = useState('');
  const [blockSlotDate, setBlockSlotDate] = useState(formatDateISO(new Date()));
  const [blockSlotTime, setBlockSlotTime] = useState(settings.timeSlots[0] || '09:00');
  const [blockSlotError, setBlockSlotError] = useState<string | null>(null);

  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingTreatments, setSavingTreatments] = useState(false);

  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Manual appointment form
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualAddress, setManualAddress] = useState('');
  const [manualNeighborhood, setManualNeighborhood] = useState('');
  const [manualDate, setManualDate] = useState(formatDateISO(new Date()));
  const [manualTime, setManualTime] = useState(settings.timeSlots[0] || '09:00');
  const [manualTreatmentId, setManualTreatmentId] = useState(treatments[0]?.id || '');
  const [manualError, setManualError] = useState<string | null>(null);
  const [savingManual, setSavingManual] = useState(false);

  // New treatment form
  const [showNewTreatment, setShowNewTreatment] = useState(false);
  const [newTreatName, setNewTreatName] = useState('');
  const [newTreatCategory, setNewTreatCategory] = useState<TreatmentCategory>('Limpeza');
  const [newTreatDuration, setNewTreatDuration] = useState('60');
  const [newTreatPrice, setNewTreatPrice] = useState('70');
  const [newTreatDesc, setNewTreatDesc] = useState('');

  // New testimonial form
  const [revName, setRevName] = useState('');
  const [revRating, setRevRating] = useState('5');
  const [revComment, setRevComment] = useState('');
  const [revDateLabel, setRevDateLabel] = useState('');
  const [savingTestimonial, setSavingTestimonial] = useState(false);

  // Admin management
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminActionMsg, setAdminActionMsg] = useState<string | null>(null);

  const alerts = usePendingAppointmentAlerts(appointments, isAdmin && !!authUser);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  useEffect(() => {
    setDraftTreatments(treatments);
  }, [treatments]);

  const showToast = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 4000);
  };

  const handleStatusChange = async (apt: Appointment, nextStatus: AppointmentStatus) => {
    setActionError(null);
    setUpdatingAptId(apt.id);
    try {
      await onUpdateAppointmentStatus(apt.id, nextStatus);
      const label =
        nextStatus === 'confirmado'
          ? `Horário de ${apt.clientName} (${apt.time}) confirmado!`
          : nextStatus === 'concluido'
          ? `Atendimento de ${apt.clientName} marcado como concluído.`
          : nextStatus === 'cancelado'
          ? `Horário de ${apt.clientName} cancelado e liberado no site.`
          : `Status atualizado.`;
      showToast(label);
    } catch (err) {
      console.error('Erro ao atualizar status:', err);
      setActionError(
        'Não foi possível salvar essa alteração na agenda. Verifique sua conexão e se você está logada com a conta autorizada.'
      );
    } finally {
      setUpdatingAptId(null);
    }
  };

  const handleDeleteSafe = async (apt: Appointment) => {
    setActionError(null);
    setUpdatingAptId(apt.id);
    try {
      await onDeleteAppointment(apt.id);
      showToast(`Registro de ${apt.clientName} removido.`);
    } catch (err) {
      console.error('Erro ao excluir agendamento:', err);
      setActionError('Não foi possível excluir esse registro agora. Tente novamente.');
    } finally {
      setUpdatingAptId(null);
    }
  };

  const handleGoogleLoginClick = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await onSignInGoogle();
    } catch {
      setAuthError('Não foi possível concluir o login com o Google. Tente novamente.');
    } finally {
      setSigningIn(false);
    }
  };

  if (authLoading || !authUser || !isAdmin) {
    return (
      <ProfessionalAuthGate
        authLoading={authLoading}
        authUser={authUser}
        authError={authError}
        signingIn={signingIn}
        onGoogleLogin={handleGoogleLoginClick}
        onSignOut={onSignOut}
        onClose={onClose}
      />
    );
  }

  const sortedAppointments = [...appointments].sort((a, b) =>
    `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
  );

  const filteredAppointments =
    statusFilter === 'todos'
      ? sortedAppointments
      : sortedAppointments.filter((a) => a.status === statusFilter);

  const pendingCount = appointments.filter((a) => a.status === 'pendente').length;
  const confirmedCount = appointments.filter((a) => a.status === 'confirmado').length;
  const completedAppointments = appointments.filter((a) => a.status === 'concluido');
  const completedRevenue = completedAppointments.reduce((sum, a) => sum + a.treatmentPrice, 0);

  const blockedTimeSlots = bookedSlots
    .filter((s) => s.status === 'bloqueado')
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));


  const handleSaveStudio = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await onSaveSettings(draftSettings);
      showToast('Configurações salvas e publicadas.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleToggleDay = (dayIdx: number) => {
    setDraftSettings((prev) => {
      const exists = prev.openingDays.includes(dayIdx);
      const nextDays = exists
        ? prev.openingDays.filter((d) => d !== dayIdx)
        : [...prev.openingDays, dayIdx].sort((a, b) => a - b);
      return { ...prev, openingDays: nextDays };
    });
  };

  const handleAddSlot = () => {
    const clean = newSlot.trim();
    if (!/^\d{2}:\d{2}$/.test(clean)) return;
    if (draftSettings.timeSlots.includes(clean)) return;
    setDraftSettings((prev) => ({
      ...prev,
      timeSlots: [...prev.timeSlots, clean].sort(),
    }));
    setNewSlot('');
  };

  const handleRemoveSlot = (slot: string) => {
    setDraftSettings((prev) => ({
      ...prev,
      timeSlots: prev.timeSlots.filter((s) => s !== slot),
    }));
  };

  const handleAddBlockedDate = () => {
    if (!newBlockedDate || draftSettings.blockedDates.includes(newBlockedDate)) return;
    setDraftSettings((prev) => ({
      ...prev,
      blockedDates: [...prev.blockedDates, newBlockedDate].sort(),
    }));
    setNewBlockedDate('');
  };

  const handleRemoveBlockedDate = (iso: string) => {
    setDraftSettings((prev) => ({
      ...prev,
      blockedDates: prev.blockedDates.filter((d) => d !== iso),
    }));
  };

  const handleBlockSpecificSlot = async () => {
    setBlockSlotError(null);
    if (!blockSlotDate || !blockSlotTime) return;
    try {
      await onBlockTimeSlot(blockSlotDate, blockSlotTime);
      showToast(`Horário ${blockSlotTime} de ${formatDateReadable(blockSlotDate)} bloqueado.`);
    } catch (error) {
      if (error instanceof SlotAlreadyBookedError) {
        setBlockSlotError('Esse horário já está reservado ou bloqueado.');
      } else {
        setBlockSlotError('Não foi possível bloquear o horário.');
      }
    }
  };

  const handleAddManualAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setManualError(null);
    const t = treatments.find((item) => item.id === manualTreatmentId) || treatments[0];
    if (!t || !manualName.trim()) return;

    setSavingManual(true);
    try {
      await onCreateAppointment({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        slotId: toSlotId(manualDate, manualTime),
        code: generateBookingCode(),
        treatmentId: t.id,
        treatmentName: t.name,
        treatmentPrice: t.price,
        treatmentDuration: t.durationMinutes,
        date: manualDate,
        time: manualTime,
        clientName: manualName.trim(),
        clientPhone: manualPhone.trim() || 'Não informado',
        clientAddress: manualAddress.trim(),
        clientNeighborhood: manualNeighborhood.trim(),
        clientComplement: '',
        skinNotes: 'Registrado pela profissional',
        status: 'confirmado',
        createdAt: new Date().toISOString(),
      });

      setManualName('');
      setManualPhone('');
      setManualAddress('');
      setManualNeighborhood('');
      setShowManualForm(false);
      showToast('Atendimento registrado na agenda.');
    } catch (error) {
      if (error instanceof SlotAlreadyBookedError) {
        setManualError('Já existe um agendamento ou bloqueio ativo para essa data e horário.');
      } else {
        setManualError('Erro ao salvar na nuvem. Tente novamente.');
      }
    } finally {
      setSavingManual(false);
    }
  };

  const handleDraftTreatmentChange = (
    id: string,
    field: keyof Treatment,
    value: string | number | boolean | string[]
  ) => {
    setDraftTreatments((prev) =>
      prev.map((t) => (t.id === id ? { ...t, [field]: value } : t))
    );
  };

  const handleStepChange = (treatmentId: string, stepIndex: number, value: string) => {
    setDraftTreatments((prev) =>
      prev.map((t) => {
        if (t.id !== treatmentId) return t;
        const nextSteps = [...t.steps];
        nextSteps[stepIndex] = value;
        return { ...t, steps: nextSteps };
      })
    );
  };

  const handleAddStep = (treatmentId: string) => {
    setDraftTreatments((prev) =>
      prev.map((t) => {
        if (t.id !== treatmentId || t.steps.length >= 12) return t;
        return { ...t, steps: [...t.steps, 'Nova etapa::Descrição configurável pela profissional.'] };
      })
    );
  };

  const handleRemoveStep = (treatmentId: string, stepIndex: number) => {
    setDraftTreatments((prev) =>
      prev.map((t) => {
        if (t.id !== treatmentId || t.steps.length <= 1) return t;
        return { ...t, steps: t.steps.filter((_, idx) => idx !== stepIndex) };
      })
    );
  };

  const handleSaveAllTreatments = async () => {
    setSavingTreatments(true);
    try {
      await onSaveTreatments(draftTreatments);
      showToast('Protocolos e valores atualizados no site.');
    } finally {
      setSavingTreatments(false);
    }
  };

  const handleAddTreatment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTreatName.trim()) return;
    const item: Treatment = {
      id: `custom-${Date.now()}`,
      name: newTreatName.trim(),
      category: newTreatCategory,
      durationMinutes: Math.max(15, Number(newTreatDuration) || 60),
      price: Math.max(1, Number(newTreatPrice) || 70),
      shortDescription:
        newTreatDesc.trim() || 'Atendimento facial individualizado a domicílio.',
      idealFor: 'Indicação configurável pela profissional.',
      steps: [
        'Higienização e análise individual::Limpeza inicial e avaliação das condições da pele.',
        'Etapa preparatória::Conteúdo configurável pela profissional.',
        'Fotoproteção e orientação::Finalização com proteção solar e orientações de rotina.',
      ],
      image: JULIA_PORTRAIT_IMAGE,
      active: true,
    };
    const next = [...draftTreatments, item];
    setDraftTreatments(next);
    await onSaveTreatments(next);
    setNewTreatName('');
    setNewTreatDesc('');
    setShowNewTreatment(false);
    showToast('Novo tratamento adicionado.');
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    setSavingTestimonial(true);
    try {
      await onSaveTestimonial({
        id: `rev-${Date.now()}`,
        clientName: revName.trim(),
        rating: Number(revRating) || 5,
        comment: revComment.trim(),
        dateLabel: revDateLabel.trim(),
        active: true,
        isNew: true,
      });
      setRevName('');
      setRevComment('');
      setRevDateLabel('');
      showToast('Depoimento real publicado no site.');
    } finally {
      setSavingTestimonial(false);
    }
  };

  const handleGrantAdminSubmit = async () => {
    setAdminActionMsg(null);
    if (!newAdminUid.trim() || !newAdminEmail.trim()) {
      setAdminActionMsg('Informe o UID e o e-mail Google da profissional.');
      return;
    }
    await onGrantAdmin(newAdminUid.trim(), newAdminEmail.trim());
    setNewAdminUid('');
    setNewAdminEmail('');
    setAdminActionMsg('Acesso liberado na nuvem.');
  };

  const statusLabelMap: Record<AppointmentStatus, string> = {
    pendente: 'Pendente',
    confirmado: 'Confirmado',
    concluido: 'Concluído',
    cancelado: 'Cancelado',
  };

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#111012]">
      <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E7E2D8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 min-h-[44px] px-2 -ml-2 text-[13px] font-medium text-[#111012] hover:text-[#7E5F2C] cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para o site</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 font-display text-base sm:text-lg font-semibold tracking-[0.12em] uppercase text-[#111012] truncate">
              <ButterflyMark className="w-4 h-4 text-[#7E5F2C] shrink-0" />
              <span>Área Profissional</span>
            </span>

            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sair da conta"
              className="min-h-[38px] px-3 py-1.5 border border-[#E7E2D8] bg-[#F8F6F1] text-xs font-medium text-[#66625B] hover:text-[#111012] hover:border-[#111012] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {(adminError || actionError) && (
          <div
            role="alert"
            className="bg-[#FDF2F2] border border-[#E5B8B8] text-[#8C2D2D] px-4 py-3 text-xs font-medium flex items-center justify-between gap-3"
          >
            <span>{actionError || adminError}</span>
            {actionError && (
              <button
                type="button"
                onClick={() => setActionError(null)}
                aria-label="Fechar erro"
                className="cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {savedNotice && (
          <div className="bg-[#111012] border border-[#7E5F2C]/45 text-[#C9A46A] px-4 py-3 text-xs font-medium flex items-center justify-between gap-3">
            <span>{savedNotice}</span>
            <button
              type="button"
              onClick={() => setSavedNotice(null)}
              className="text-[#C9A46A] hover:text-[#FFFFFF] cursor-pointer shrink-0"
              aria-label="Fechar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#E7E2D8] border border-[#E7E2D8]">
          <div className="bg-[#FFFFFF] p-4 sm:p-5">
            <p className="text-xs text-[#66625B] mb-1">Solicitações pendentes</p>
            <p className="font-display text-3xl font-semibold text-[#7E5F2C] tabular-nums">
              {pendingCount}
            </p>
          </div>
          <div className="bg-[#FFFFFF] p-4 sm:p-5">
            <p className="text-xs text-[#66625B] mb-1">Agendamentos confirmados</p>
            <p className="font-display text-3xl font-semibold text-[#111012] tabular-nums">
              {confirmedCount}
            </p>
          </div>
          <div className="bg-[#FFFFFF] p-4 sm:p-5">
            <p className="text-xs text-[#66625B] mb-1">Atendimentos concluídos</p>
            <p className="font-display text-3xl font-semibold text-[#111012] tabular-nums">
              {completedAppointments.length}
            </p>
          </div>
          <div className="bg-[#FFFFFF] p-4 sm:p-5">
            <p className="text-xs text-[#66625B] mb-1">Receita concluída</p>
            <p className="font-display text-3xl font-semibold text-[#111012] tabular-nums">
              {formatCurrencyBRL(completedRevenue)}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 p-1 bg-[#F8F6F1] rounded-none overflow-x-auto">
          {(
            [
              { key: 'agenda', label: `Agenda (${pendingCount + confirmedCount})` },
              { key: 'disponibilidade', label: 'Horários & Bloqueios' },
              { key: 'protocolos', label: 'Tratamentos & Etapas' },
              { key: 'perfil', label: 'Perfil, Marca & Depoimentos' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 min-h-[44px] px-4 py-2 rounded-none text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-[#FFFFFF] text-[#111012] border border-[#E7E2D8]'
                  : 'text-[#66625B] hover:text-[#111012]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: AGENDA */}
        {activeTab === 'agenda' && (
          <div className="space-y-6">
            {alerts.lastNewCode && (
              <div
                role="status"
                className="border border-[#7E5F2C] bg-[#F8F6F1] p-4 flex items-center justify-between gap-3"
              >
                <p className="text-[13px] text-[#111012]">
                  Pedido novo chegou: <strong>{alerts.lastNewCode}</strong>. Ele está na lista de
                  pendentes abaixo.
                </p>
                <button
                  type="button"
                  onClick={alerts.clearLastNew}
                  aria-label="Fechar aviso de pedido novo"
                  className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center border border-[#E7E2D8] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <ProfessionalAlertsCard
              permission={alerts.permission}
              soundOn={alerts.soundOn}
              onRequestPermission={alerts.requestPermission}
              onToggleSound={alerts.toggleSound}
            />
            {/* Mapa privado de horários do dia (nome da cliente abaixo do horário reservado) */}
            <div className="bg-[#FFFFFF] border border-[#E7E2D8] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7E5F2C]">
                    Visão interna privada
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#111012]">
                    Horários do dia
                  </h3>
                </div>
                <input
                  type="date"
                  value={dayOverviewDate}
                  onChange={(e) => setDayOverviewDate(e.target.value)}
                  aria-label="Escolher data para visualizar horários"
                  className="min-h-[40px] px-3 border border-[#E7E2D8] bg-[#F8F6F1] text-[13px] text-[#111012]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {settings.timeSlots.map((slot) => {
                  const apt = appointments.find(
                    (a) =>
                      a.date === dayOverviewDate &&
                      a.time === slot &&
                      a.status !== 'cancelado'
                  );
                  const blocked = bookedSlots.find(
                    (s) =>
                      s.date === dayOverviewDate &&
                      s.time === slot &&
                      s.status === 'bloqueado'
                  );
                  const isFocused = selectedOverviewSlot === slot;

                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => {
                        setSelectedOverviewSlot(isFocused ? null : slot);
                        if (!apt && !blocked) {
                          setManualDate(dayOverviewDate);
                          setManualTime(slot);
                          setShowManualForm(true);
                        }
                      }}
                      className={`p-3 border flex flex-col justify-between min-h-[78px] text-left transition-colors cursor-pointer ${
                        apt
                          ? apt.status === 'pendente'
                            ? 'bg-[#F8F6F1] border-[#7E5F2C] text-[#111012]'
                            : 'bg-[#111012] border-[#7E5F2C]/55 text-[#F8F6F1]'
                          : blocked
                          ? 'bg-[#F8F6F1] border-[#E7E2D8] text-[#66625B]'
                          : 'bg-[#FFFFFF] border-[#E7E2D8] text-[#111012] hover:border-[#7E5F2C]'
                      } ${isFocused ? 'ring-2 ring-[#7E5F2C]' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span className="text-sm font-semibold tabular-nums">{slot}</span>
                        <span
                          className={`text-[10px] uppercase tracking-wider font-semibold ${
                            apt
                              ? apt.status === 'pendente'
                                ? 'text-[#7E5F2C]'
                                : 'text-[#C9A46A]'
                              : blocked
                              ? 'text-[#66625B]'
                              : 'text-[#7E5F2C]'
                          }`}
                        >
                          {apt
                            ? apt.status === 'pendente'
                              ? 'Pendente'
                              : apt.status === 'concluido'
                              ? 'Concluído'
                              : 'Confirmado'
                            : blocked
                            ? 'Bloqueado'
                            : 'Livre'}
                        </span>
                      </div>

                      <p
                        className={`text-xs mt-2 truncate w-full ${
                          apt
                            ? apt.status === 'pendente'
                              ? 'text-[#111012] font-medium'
                              : 'text-[#C9A46A] font-medium'
                            : 'text-[#66625B]'
                        }`}
                        title={apt?.clientName}
                      >
                        {apt ? apt.clientName : blocked ? 'Horário fechado' : '+ Agendar manual'}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Quick inline confirm bar when tapping a reserved/pending slot */}
              {(() => {
                if (!selectedOverviewSlot) return null;
                const focusedApt = appointments.find(
                  (a) =>
                    a.date === dayOverviewDate &&
                    a.time === selectedOverviewSlot &&
                    a.status !== 'cancelado'
                );
                if (!focusedApt) return null;
                const busy = updatingAptId === focusedApt.id;
                return (
                  <div className="p-4 border border-[#7E5F2C] bg-[#F8F6F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 text-xs sm:text-[13px]">
                      <p className="font-semibold text-[#111012]">
                        {focusedApt.time} · {focusedApt.clientName} ({statusLabelMap[focusedApt.status]})
                      </p>
                      <p className="text-[#66625B] tabular-nums">
                        {focusedApt.treatmentName} · {focusedApt.clientPhone}
                        {focusedApt.clientNeighborhood ? ` · ${focusedApt.clientNeighborhood}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {focusedApt.clientPhone !== 'Não informado' && (
                        <a
                          href={buildStudioToClientWhatsAppUrl(settings, focusedApt)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] px-3.5 py-2 border border-[#7E5F2C] bg-[#FFFFFF] text-[#111012] text-xs font-medium inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#7E5F2C]" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                      {focusedApt.status === 'pendente' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleStatusChange(focusedApt, 'confirmado')}
                          className="min-h-[40px] px-4 py-2 bg-[#111012] text-[#C9A46A] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#7E5F2C] hover:text-[#FFFFFF] disabled:opacity-60 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{busy ? 'Confirmando...' : 'Aceitar e confirmar'}</span>
                        </button>
                      )}
                      {focusedApt.status === 'confirmado' && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleStatusChange(focusedApt, 'concluido')}
                          className="min-h-[40px] px-4 py-2 bg-[#111012] text-[#C9A46A] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#7E5F2C] hover:text-[#FFFFFF] disabled:opacity-60 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{busy ? 'Salvando...' : 'Concluir'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleStatusChange(focusedApt, 'cancelado')}
                        className="min-h-[40px] px-3.5 py-2 border border-[#E7E2D8] bg-[#FFFFFF] text-[#66625B] text-xs font-medium hover:bg-[#F8F6F1] disabled:opacity-60 cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-1 p-1 bg-[#F8F6F1] rounded-none self-start overflow-x-auto max-w-full">
                {(
                  [
                    { key: 'pendente', label: `Pendentes (${pendingCount})` },
                    { key: 'confirmado', label: `Confirmados (${confirmedCount})` },
                    { key: 'concluido', label: 'Concluídos' },
                    { key: 'cancelado', label: 'Cancelados' },
                    { key: 'todos', label: 'Todos' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setStatusFilter(item.key)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-none text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === item.key
                        ? 'bg-[#FFFFFF] text-[#111012] border border-[#E7E2D8]'
                        : 'text-[#66625B] hover:text-[#111012]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(appointments.length > 0 || bookedSlots.length > 0) && (
                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen((prev) => !prev)}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-none border border-[#E5B8B8] bg-[#FDF2F2] text-[#8C2D2D] text-xs font-medium hover:bg-[#FDF2F2] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Reiniciar testes</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowManualForm((prev) => !prev)}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-none bg-[#111012] text-[#FFFFFF] text-[13px] font-medium hover:bg-[#7E5F2C] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Registrar horário manual</span>
                </button>
              </div>
            </div>

            {confirmResetOpen && (
              <div className="bg-[#FDF2F2] border border-[#E5B8B8] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs sm:text-[13px] text-[#8C2D2D] leading-relaxed">
                  Isso vai apagar <strong>todos os {appointments.length} agendamentos</strong> e{' '}
                  <strong>{bookedSlots.length} horários ocupados/bloqueados</strong> salvos na
                  agenda. Serviços, perfil e certificado continuam intactos.
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={resettingBookings}
                    onClick={() => setConfirmResetOpen(false)}
                    className="min-h-[40px] px-4 border border-[#E7E2D8] bg-[#FFFFFF] text-xs font-medium text-[#111012] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={resettingBookings}
                    onClick={async () => {
                      setResettingBookings(true);
                      try {
                        await onClearAllBookings();
                        setConfirmResetOpen(false);
                        showToast('Agenda reiniciada com sucesso.');
                      } catch {
                        showToast('Não foi possível limpar agora. Verifique sua conexão e tente novamente.');
                      } finally {
                        setResettingBookings(false);
                      }
                    }}
                    className="min-h-[40px] px-4 bg-[#8C2D2D] text-[#FFFFFF] text-xs font-semibold hover:bg-[#8C2D2D] disabled:opacity-60 cursor-pointer"
                  >
                    {resettingBookings ? 'Limpando...' : 'Confirmar limpeza'}
                  </button>
                </div>
              </div>
            )}

            {showManualForm && (
              <form
                onSubmit={handleAddManualAppointment}
                className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-none p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-semibold">
                    Registrar atendimento confirmado
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowManualForm(false)}
                    aria-label="Fechar formulário"
                    className="p-2 text-[#66625B] hover:text-[#111012] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">
                      Nome da cliente
                    </label>
                    <input
                      type="text"
                      required
                      value={manualName}
                      onChange={(e) => setManualName(e.target.value)}
                      placeholder="Nome completo"
                      className="w-full min-h-[44px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">
                      WhatsApp (opcional)
                    </label>
                    <input
                      type="tel"
                      value={manualPhone}
                      onChange={(e) => setManualPhone(formatPhoneMask(e.target.value))}
                      placeholder="(00) 00000-0000"
                      className="w-full min-h-[44px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">
                      Endereço (domicílio)
                    </label>
                    <input
                      type="text"
                      value={manualAddress}
                      onChange={(e) => setManualAddress(e.target.value)}
                      placeholder="Rua e número"
                      className="w-full min-h-[44px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">Bairro</label>
                    <input
                      type="text"
                      value={manualNeighborhood}
                      onChange={(e) => setManualNeighborhood(e.target.value)}
                      placeholder="Bairro"
                      className="w-full min-h-[44px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">Data</label>
                    <input
                      type="date"
                      required
                      value={manualDate}
                      onChange={(e) => setManualDate(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">Horário</label>
                    <select
                      value={manualTime}
                      onChange={(e) => setManualTime(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    >
                      {settings.timeSlots.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {treatments.length > 1 && (
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">
                      Procedimento
                    </label>
                    <select
                      value={manualTreatmentId}
                      onChange={(e) => setManualTreatmentId(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    >
                      {treatments.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({formatCurrencyBRL(t.price)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {manualError && (
                  <p className="text-xs text-[#8C2D2D] bg-[#FDF2F2] border border-[#E5B8B8] p-2.5">
                    {manualError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingManual}
                  className="min-h-[44px] px-6 py-2 rounded-none bg-[#111012] text-[#FFFFFF] text-[13px] font-medium hover:bg-[#7E5F2C] disabled:opacity-60 cursor-pointer"
                >
                  {savingManual ? 'Salvando...' : 'Salvar na agenda'}
                </button>
              </form>
            )}

            {filteredAppointments.length === 0 ? (
              <div className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-none p-10 text-center">
                <Calendar className="w-5 h-5 text-[#7E5F2C] mx-auto mb-3" />
                <p className="text-base font-medium text-[#111012] mb-1">
                  Nenhum atendimento nesta fila
                </p>
                <p className="text-[13px] text-[#66625B]">
                  As solicitações enviadas pelo site ou registradas manualmente aparecem aqui em
                  tempo real.
                </p>
              </div>
            ) : (
              <div className="bg-[#FFFFFF] border border-[#E7E2D8] divide-y divide-[#F8F6F1]">
                {filteredAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#66625B]">
                        <span className="font-semibold text-[#111012] tabular-nums">{apt.code}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums font-medium text-[#111012]">
                          {formatDateReadable(apt.date)} às {apt.time}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#7E5F2C]">
                          {statusLabelMap[apt.status]}
                        </span>
                      </div>

                      <h3 className="text-base font-semibold text-[#111012]">{apt.clientName}</h3>

                      <p className="text-[13px] text-[#66625B]">
                        {apt.treatmentName} · {formatCurrencyBRL(apt.treatmentPrice)} ·{' '}
                        <span className="tabular-nums">{apt.clientPhone}</span>
                      </p>

                      {(apt.clientAddress || apt.clientNeighborhood || apt.clientComplement) && (
                        <p className="text-xs text-[#66625B]">
                          Endereço:{' '}
                          {[
                            apt.clientAddress,
                            apt.clientComplement,
                            apt.clientNeighborhood,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}

                      {apt.skinNotes && (
                        <p className="text-xs text-[#66625B]">Observação: {apt.skinNotes}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {apt.clientPhone !== 'Não informado' && (
                        <a
                          href={buildStudioToClientWhatsAppUrl(settings, apt)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] px-3.5 py-2 rounded-none border border-[#E7E2D8] bg-[#FFFFFF] text-[#111012] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[#111012] transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      )}

                      {apt.status === 'pendente' && (
                        <>
                          <button
                            type="button"
                            disabled={updatingAptId === apt.id}
                            onClick={() => void handleStatusChange(apt, 'confirmado')}
                            className="min-h-[40px] px-4 py-2 rounded-none bg-[#111012] text-[#C9A46A] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#7E5F2C] hover:text-[#FFFFFF] disabled:opacity-60 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>
                              {updatingAptId === apt.id ? 'Confirmando...' : 'Confirmar horário'}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={updatingAptId === apt.id}
                            onClick={() => void handleStatusChange(apt, 'cancelado')}
                            className="min-h-[40px] px-3.5 py-2 rounded-none bg-[#F8F6F1] border border-[#E7E2D8] text-[#66625B] text-xs font-medium hover:bg-[#F8F6F1] disabled:opacity-60 cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </>
                      )}

                      {apt.status === 'confirmado' && (
                        <>
                          <button
                            type="button"
                            disabled={updatingAptId === apt.id}
                            onClick={() => void handleStatusChange(apt, 'concluido')}
                            className="min-h-[40px] px-3.5 py-2 rounded-none bg-[#111012] text-[#C9A46A] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#7E5F2C] hover:text-[#FFFFFF] disabled:opacity-60 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>
                              {updatingAptId === apt.id ? 'Salvando...' : 'Concluir'}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={updatingAptId === apt.id}
                            onClick={() => void handleStatusChange(apt, 'cancelado')}
                            className="min-h-[40px] px-3.5 py-2 rounded-none bg-[#F8F6F1] border border-[#E7E2D8] text-[#66625B] text-xs font-medium hover:bg-[#F8F6F1] disabled:opacity-60 cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </>
                      )}

                      {(apt.status === 'concluido' || apt.status === 'cancelado') && (
                        <button
                          type="button"
                          disabled={updatingAptId === apt.id}
                          onClick={() => void handleDeleteSafe(apt)}
                          aria-label="Excluir registro"
                          className="min-h-[40px] min-w-[40px] px-3 py-2 rounded-none bg-[#FFFFFF] border border-[#E7E2D8] text-[#8C2D2D] text-xs font-medium inline-flex items-center justify-center hover:bg-[#FDF2F2] disabled:opacity-60 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DISPONIBILIDADE & BLOQUEIOS */}
        {activeTab === 'disponibilidade' && (
          <ProfessionalAvailabilityTab
            settings={settings}
            draftSettings={draftSettings}
            setDraftSettings={setDraftSettings}
            savingSettings={savingSettings}
            newSlot={newSlot}
            setNewSlot={setNewSlot}
            newBlockedDate={newBlockedDate}
            setNewBlockedDate={setNewBlockedDate}
            blockSlotDate={blockSlotDate}
            setBlockSlotDate={setBlockSlotDate}
            blockSlotTime={blockSlotTime}
            setBlockSlotTime={setBlockSlotTime}
            blockSlotError={blockSlotError}
            blockedTimeSlots={blockedTimeSlots}
            onSaveStudio={handleSaveStudio}
            onToggleDay={handleToggleDay}
            onAddSlot={handleAddSlot}
            onRemoveSlot={handleRemoveSlot}
            onAddBlockedDate={handleAddBlockedDate}
            onRemoveBlockedDate={handleRemoveBlockedDate}
            onBlockSpecificSlot={handleBlockSpecificSlot}
            onUnblockTimeSlot={onUnblockTimeSlot}
          />
        )}

        {/* TAB 3: TRATAMENTOS & ETAPAS */}
        {activeTab === 'protocolos' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#111012]">
                  Tratamentos, valores e etapas
                </h3>
                <p className="text-xs text-[#66625B]">
                  Edite preço, duração, descrição e cada etapa do protocolo (incluindo a Etapa 02).
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewTreatment((prev) => !prev)}
                  className="min-h-[42px] px-4 py-2 rounded-none border border-[#111012] text-[#111012] text-xs font-medium inline-flex items-center gap-2 hover:bg-[#111012] hover:text-[#FFFFFF] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo tratamento</span>
                </button>
                <button
                  type="button"
                  disabled={savingTreatments}
                  onClick={() => void handleSaveAllTreatments()}
                  className="min-h-[42px] px-5 py-2 rounded-none bg-[#111012] text-[#FFFFFF] text-xs font-medium inline-flex items-center gap-2 hover:bg-[#7E5F2C] disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingTreatments ? 'Salvando...' : 'Salvar alterações'}</span>
                </button>
              </div>
            </div>

            {showNewTreatment && (
              <form
                onSubmit={handleAddTreatment}
                className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-none p-6 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">
                      Nome do tratamento
                    </label>
                    <input
                      type="text"
                      required
                      value={newTreatName}
                      onChange={(e) => setNewTreatName(e.target.value)}
                      placeholder="Ex: Hidratação Facial"
                      className="w-full min-h-[42px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">
                      Categoria
                    </label>
                    <select
                      value={newTreatCategory}
                      onChange={(e) => setNewTreatCategory(e.target.value as TreatmentCategory)}
                      className="w-full min-h-[42px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    >
                      <option value="Limpeza">Limpeza</option>
                      <option value="Hidratação">Hidratação</option>
                      <option value="Renovação">Renovação</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">
                      Duração (min)
                    </label>
                    <input
                      type="number"
                      min={15}
                      value={newTreatDuration}
                      onChange={(e) => setNewTreatDuration(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">
                      Valor (R$)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={newTreatPrice}
                      onChange={(e) => setNewTreatPrice(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px] tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#66625B] mb-1">
                    Descrição comercial
                  </label>
                  <textarea
                    rows={2}
                    value={newTreatDesc}
                    onChange={(e) => setNewTreatDesc(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[42px] px-6 py-2 rounded-none bg-[#111012] text-[#FFFFFF] text-xs font-medium cursor-pointer"
                >
                  Adicionar tratamento
                </button>
              </form>
            )}

            <div className="space-y-6">
              {draftTreatments.map((t) => (
                <div
                  key={t.id}
                  className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-none p-6 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F8F6F1]">
                    <div>
                      <span className="text-xs text-[#7E5F2C] font-semibold uppercase tracking-[0.12em]">
                        {t.category}
                      </span>
                      <h4 className="font-display text-xl font-semibold text-[#111012]">{t.name}</h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDraftTreatmentChange(t.id, 'active', !t.active)}
                      className={`min-h-[38px] px-4 py-1.5 rounded-none text-xs font-medium cursor-pointer self-start ${
                        t.active
                          ? 'bg-[#111012] text-[#FFFFFF]'
                          : 'bg-[#F8F6F1] text-[#66625B]'
                      }`}
                    >
                      {t.active ? 'Ativo no site' : 'Pausado'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#66625B] mb-1">Nome</label>
                      <input
                        type="text"
                        value={t.name}
                        onChange={(e) => handleDraftTreatmentChange(t.id, 'name', e.target.value)}
                        className="w-full min-h-[42px] px-3 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#66625B] mb-1">
                        Duração (min)
                      </label>
                      <input
                        type="number"
                        min={15}
                        value={t.durationMinutes}
                        onChange={(e) =>
                          handleDraftTreatmentChange(
                            t.id,
                            'durationMinutes',
                            Number(e.target.value) || 30
                          )
                        }
                        className="w-full min-h-[42px] px-3 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#66625B] mb-1">
                        Valor (R$)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={t.price}
                        onChange={(e) =>
                          handleDraftTreatmentChange(t.id, 'price', Number(e.target.value) || 50)
                        }
                        className="w-full min-h-[42px] px-3 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px] tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#66625B] mb-1">
                        Descrição comercial
                      </label>
                      <textarea
                        rows={3}
                        value={t.shortDescription}
                        onChange={(e) =>
                          handleDraftTreatmentChange(t.id, 'shortDescription', e.target.value)
                        }
                        className="w-full px-3 py-2 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#66625B] mb-1">
                        Indicado para
                      </label>
                      <textarea
                        rows={3}
                        value={t.idealFor}
                        onChange={(e) =>
                          handleDraftTreatmentChange(t.id, 'idealFor', e.target.value)
                        }
                        className="w-full px-3 py-2 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-[#F8F6F1]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7E5F2C]">
                        Etapas do protocolo (use Título::Descrição)
                      </p>
                      {t.steps.length < 12 && (
                        <button
                          type="button"
                          onClick={() => handleAddStep(t.id)}
                          className="text-xs font-medium text-[#111012] hover:text-[#7E5F2C] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Adicionar etapa</span>
                        </button>
                      )}
                    </div>
                    {t.steps.map((step, sIdx) => (
                      <div key={sIdx} className="flex items-start gap-3">
                        <span className="font-display text-sm font-semibold text-[#7E5F2C] pt-2.5 w-6 tabular-nums">
                          {String(sIdx + 1).padStart(2, '0')}
                        </span>
                        <textarea
                          rows={2}
                          value={step}
                          onChange={(e) => handleStepChange(t.id, sIdx, e.target.value)}
                          className="flex-1 px-3 py-2 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-xs leading-relaxed"
                        />
                        {t.steps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveStep(t.id, sIdx)}
                            aria-label={`Remover etapa ${sIdx + 1}`}
                            className="mt-1.5 min-h-[34px] min-w-[34px] border border-[#E7E2D8] text-[#66625B] hover:text-[#8C2D2D] inline-flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: PERFIL, MARCA & DEPOIMENTOS */}
        {activeTab === 'perfil' && (
          <div className="space-y-6">
            <form
              onSubmit={handleSaveStudio}
              className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-none p-6 sm:p-8 space-y-6"
            >
              <h3 className="font-display text-2xl font-semibold text-[#111012]">
                Marca, contatos e perfil profissional
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#66625B] mb-1.5">
                    Nome da marca
                  </label>
                  <input
                    type="text"
                    required
                    value={draftSettings.studioName}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({ ...prev, studioName: e.target.value }))
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#66625B] mb-1.5">
                    Nome da profissional
                  </label>
                  <input
                    type="text"
                    required
                    value={draftSettings.professionalName}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({ ...prev, professionalName: e.target.value }))
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#66625B] mb-1.5">
                    WhatsApp oficial (55 + DDD + número)
                  </label>
                  <input
                    type="tel"
                    required
                    value={draftSettings.whatsappNumber}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        whatsappNumber: e.target.value.replace(/\D/g, ''),
                      }))
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#66625B] mb-1.5">
                    Instagram (ex: @juliabeauty)
                  </label>
                  <input
                    type="text"
                    value={draftSettings.instagramHandle}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({ ...prev, instagramHandle: e.target.value }))
                    }
                    placeholder="@seuinstagram"
                    className="w-full min-h-[44px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#66625B] mb-1.5">
                    Região de atendimento
                  </label>
                  <input
                    type="text"
                    value={draftSettings.serviceArea}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({ ...prev, serviceArea: e.target.value }))
                    }
                    placeholder="Ex: Atendimento a domicílio em..."
                    className="w-full min-h-[44px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#F8F6F1] space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7E5F2C]">
                  Seção Sobre a Profissional (editável)
                </p>

                <div>
                  <label className="block text-xs font-medium text-[#66625B] mb-1.5">
                    Apresentação pessoal
                  </label>
                  <textarea
                    rows={3}
                    value={draftSettings.professionalBio}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({ ...prev, professionalBio: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#66625B] mb-1.5">
                    Filosofia de atendimento
                  </label>
                  <textarea
                    rows={2}
                    value={draftSettings.professionalPhilosophy}
                    onChange={(e) =>
                      setDraftSettings((prev) => ({
                        ...prev,
                        professionalPhilosophy: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1.5">
                      Formação
                    </label>
                    <input
                      type="text"
                      value={draftSettings.professionalEducation}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          professionalEducation: e.target.value,
                        }))
                      }
                      placeholder="Informe sua formação real"
                      className="w-full min-h-[42px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1.5">Cursos</label>
                    <input
                      type="text"
                      value={draftSettings.professionalCourses}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          professionalCourses: e.target.value,
                        }))
                      }
                      placeholder="Informe seus cursos realizados"
                      className="w-full min-h-[42px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1.5">
                      Especializações
                    </label>
                    <input
                      type="text"
                      value={draftSettings.professionalSpecializations}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          professionalSpecializations: e.target.value,
                        }))
                      }
                      placeholder="Informe suas especializações"
                      className="w-full min-h-[42px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1.5">
                      Experiência
                    </label>
                    <input
                      type="text"
                      value={draftSettings.professionalExperience}
                      onChange={(e) =>
                        setDraftSettings((prev) => ({
                          ...prev,
                          professionalExperience: e.target.value,
                        }))
                      }
                      placeholder="Descreva sua trajetória"
                      className="w-full min-h-[42px] px-3.5 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#F8F6F1] flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="min-h-[44px] px-6 py-2.5 rounded-none bg-[#111012] text-[#FFFFFF] text-[13px] font-medium inline-flex items-center justify-center gap-2 hover:bg-[#7E5F2C] disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingSettings ? 'Salvando...' : 'Salvar perfil e marca'}</span>
                </button>
              </div>
            </form>

            {/* Real Authorized Testimonials Management */}
            <div className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-none p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <h3 className="font-display text-2xl font-semibold text-[#111012]">
                  Depoimentos autorizados de clientes
                </h3>
                <p className="text-xs text-[#66625B]">
                  Cadastre somente avaliações reais e autorizadas pelas clientes atendidas.
                </p>
              </div>

              <form onSubmit={handleAddTestimonial} className="space-y-4 pb-6 border-b border-[#F8F6F1]">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">
                      Nome ou identificação autorizada
                    </label>
                    <input
                      type="text"
                      required
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="Ex: Mariana S."
                      className="w-full min-h-[42px] px-3.5 border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">
                      Avaliação (1 a 5)
                    </label>
                    <select
                      value={revRating}
                      onChange={(e) => setRevRating(e.target.value)}
                      className="w-full min-h-[42px] px-3.5 border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    >
                      <option value="5">5 estrelas</option>
                      <option value="4">4 estrelas</option>
                      <option value="3">3 estrelas</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#66625B] mb-1">
                      Data (opcional)
                    </label>
                    <input
                      type="text"
                      value={revDateLabel}
                      onChange={(e) => setRevDateLabel(e.target.value)}
                      placeholder="Ex: Dezembro 2026"
                      className="w-full min-h-[42px] px-3.5 border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#66625B] mb-1">
                    Comentário autorizado
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Relato real da cliente"
                    className="w-full px-3.5 py-2 border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingTestimonial}
                  className="min-h-[42px] px-5 py-2 bg-[#111012] text-[#FFFFFF] text-xs font-medium hover:bg-[#7E5F2C] cursor-pointer"
                >
                  {savingTestimonial ? 'Publicando...' : 'Publicar depoimento'}
                </button>
              </form>

              {testimonials.length > 0 && (
                <div className="divide-y divide-[#F8F6F1]">
                  {testimonials.map((rev) => (
                    <div key={rev.id} className="py-4 flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-[#111012]">{rev.clientName}</span>
                          <span className="inline-flex items-center gap-0.5 text-[#7E5F2C]">
                            <Star className="w-3 h-3 fill-[#7E5F2C]" />
                            <span>{rev.rating}</span>
                          </span>
                          {rev.dateLabel && <span className="text-[#66625B]">{rev.dateLabel}</span>}
                        </div>
                        <p className="text-xs text-[#66625B]">“{rev.comment}”</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onDeleteTestimonial(rev.id)}
                        aria-label="Excluir depoimento"
                        className="min-h-[36px] min-w-[36px] border border-[#E7E2D8] text-[#8C2D2D] inline-flex items-center justify-center hover:bg-[#FDF2F2] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Admin Access Management */}
            {canManageAccess && (
              <div className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-none p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#7E5F2C]" />
                  <h3 className="text-base font-semibold text-[#111012]">
                    Contas Google liberadas na Área Profissional
                  </h3>
                </div>
                <ProfessionalOwnersSection
                  ownersList={ownersList}
                  currentEmail={authUser.email}
                  onGrantOwner={onGrantOwner}
                  onRevokeOwner={onRevokeOwner}
                />

                <h4 className="text-sm font-semibold text-[#111012]">Ajudantes (acesso à agenda)</h4>
                <p className="text-xs text-[#66625B] leading-relaxed">
                  Para liberar uma conta que cuida só da agenda, peça para a pessoa acessar a Área
                  Profissional, entrar com o Google e copiar o UID exibido.
                </p>

                {adminsList.length > 0 && (
                  <div className="divide-y divide-[#F8F6F1] border-y border-[#F8F6F1]">
                    {adminsList.map((adm) => (
                      <div
                        key={adm.uid}
                        className="py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-medium text-[#111012]">{adm.email}</p>
                          <p className="font-mono text-[11px] text-[#66625B]">{adm.uid}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void onRevokeAdmin(adm.uid)}
                          className="min-h-[34px] px-3 border border-[#E7E2D8] text-[#8C2D2D] hover:bg-[#FDF2F2] cursor-pointer"
                        >
                          Remover
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    placeholder="Código UID da conta Google"
                    className="min-h-[40px] px-3 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-xs font-mono"
                  />
                  <input
                    type="email"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="E-mail Google da profissional"
                    className="min-h-[40px] px-3 rounded-none border border-[#E7E2D8] bg-[#F8F6F1] text-xs"
                  />
                </div>

                {adminActionMsg && <p className="text-xs text-[#7E5F2C]">{adminActionMsg}</p>}

                <button
                  type="button"
                  onClick={handleGrantAdminSubmit}
                  className="min-h-[40px] px-5 bg-[#111012] text-[#FFFFFF] text-xs font-medium cursor-pointer"
                >
                  Liberar acesso
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
