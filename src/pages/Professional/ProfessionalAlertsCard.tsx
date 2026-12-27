import React, { useEffect, useState } from 'react';
import { Bell, BellOff, Mail, Volume2, VolumeX } from 'lucide-react';
import {
  isValidEmailAccessKey,
  loadNotificationSettings,
  saveNotificationSettingsCloud,
  sendTestNotificationEmail,
} from '../../services/notifications';

interface ProfessionalAlertsCardProps {
  permission: 'unsupported' | 'default' | 'granted' | 'denied';
  soundOn: boolean;
  onRequestPermission: () => Promise<void>;
  onToggleSound: () => void;
}

/**
 * Cartão "Avisos de pedido novo" no topo da agenda do painel:
 * notificação neste aparelho, som e aviso por e-mail (Web3Forms).
 */
export const ProfessionalAlertsCard: React.FC<ProfessionalAlertsCardProps> = ({
  permission,
  soundOn,
  onRequestPermission,
  onToggleSound,
}) => {
  const [emailKey, setEmailKey] = useState('');
  const [savedKey, setSavedKey] = useState('');
  const [loadingKey, setLoadingKey] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    let alive = true;
    void loadNotificationSettings().then((s) => {
      if (!alive) return;
      setEmailKey(s.emailAccessKey);
      setSavedKey(s.emailAccessKey);
      setLoadingKey(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const handleSave = async () => {
    setMsg(null);
    const key = emailKey.trim();
    if (!isValidEmailAccessKey(key)) {
      setMsg({ text: 'A chave tem só letras, números e traços, sem espaços.', ok: false });
      return;
    }
    setBusy(true);
    try {
      await saveNotificationSettingsCloud({ emailAccessKey: key });
      setSavedKey(key);
      if (!key) {
        setMsg({ text: 'Aviso por e-mail desligado.', ok: true });
        return;
      }
      const ok = await sendTestNotificationEmail(key);
      setMsg(
        ok
          ? { text: 'Chave salva. Mandei um e-mail de teste: confira a caixa de entrada e o spam.', ok: true }
          : {
              text: 'Chave salva, mas o serviço não aceitou o e-mail de teste. Confira se copiou a chave inteira.',
              ok: false,
            }
      );
    } catch (err) {
      setMsg({
        text: err instanceof Error && err.message.length < 120 ? err.message : 'Não foi possível salvar agora.',
        ok: false,
      });
    } finally {
      setBusy(false);
    }
  };

  const permissionLabel =
    permission === 'granted'
      ? 'Notificações ligadas neste aparelho'
      : permission === 'denied'
      ? 'Notificações bloqueadas neste navegador (libere nas configurações do site)'
      : permission === 'unsupported'
      ? 'Este navegador não mostra notificações; o som e o número na aba continuam funcionando'
      : 'Notificações ainda não ligadas neste aparelho';

  return (
    <div className="bg-[#FFFFFF] border border-[#D8D3CA] p-5 sm:p-6 space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7A5B24]">
          Avisos de pedido novo
        </p>
        <p className="text-[13px] text-[#5C5C5C] leading-relaxed mt-1">
          Com o painel aberto, cada pedido novo toca um som e aparece como notificação. Com o aviso
          por e-mail, você fica sabendo mesmo com o painel fechado.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {permission !== 'granted' && permission !== 'unsupported' && permission !== 'denied' && (
          <button
            type="button"
            onClick={() => void onRequestPermission()}
            className="min-h-[40px] px-4 bg-[#111111] text-[#FFFFFF] text-[13px] font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            Ligar notificações neste aparelho
          </button>
        )}
        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundOn}
          className="min-h-[40px] px-4 border border-[#D8D3CA] text-[13px] text-[#111111] inline-flex items-center gap-2 cursor-pointer"
        >
          {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          {soundOn ? 'Som ligado' : 'Som desligado'}
        </button>
      </div>
      <p className="text-xs text-[#5C5C5C] inline-flex items-center gap-1.5">
        {permission === 'granted' ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
        {permissionLabel}
      </p>

      <div className="border-t border-[#F4F2EE] pt-4 space-y-2">
        <label htmlFor="email-alert-key" className="text-[13px] font-medium text-[#111111] inline-flex items-center gap-2">
          <Mail className="w-4 h-4 text-[#7A5B24]" />
          Aviso por e-mail (chave do Web3Forms)
        </label>
        <p className="text-xs text-[#5C5C5C] leading-relaxed">
          Crie a chave grátis em web3forms.com com o seu e-mail e cole aqui. O e-mail de aviso leva só
          o código, o serviço, o dia e o horário; os dados da cliente ficam aqui no painel.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id="email-alert-key"
            type="text"
            inputMode="text"
            autoComplete="off"
            spellCheck={false}
            value={emailKey}
            disabled={loadingKey}
            onChange={(e) => setEmailKey(e.target.value)}
            placeholder={loadingKey ? 'Carregando...' : 'Cole a chave aqui'}
            className="flex-1 min-h-[40px] px-3 border border-[#D8D3CA] bg-[#F4F2EE] text-[13px] font-mono"
          />
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={busy || loadingKey || emailKey.trim() === savedKey}
            className="min-h-[40px] px-5 bg-[#111111] text-[#FFFFFF] text-[13px] font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {busy ? 'Salvando...' : 'Salvar e testar'}
          </button>
        </div>
        {savedKey && !msg && (
          <p className="text-xs text-[#7A5B24]">Aviso por e-mail ligado.</p>
        )}
        {msg && (
          <p className={`text-xs ${msg.ok ? 'text-[#7A5B24]' : 'text-[#8C2D2D]'}`} role="status">
            {msg.text}
          </p>
        )}
      </div>
    </div>
  );
};
