import React, { useState } from 'react';
import { Crown } from 'lucide-react';
import { OwnerUser } from '../../types';

interface ProfessionalOwnersSectionProps {
  ownersList: OwnerUser[];
  currentEmail: string | null;
  onGrantOwner: (email: string) => Promise<void>;
  onRevokeOwner: (email: string) => Promise<void>;
}

/**
 * "Donas do painel": contas Google com acesso total, cadastradas só pelo e-mail.
 * A pessoa não precisa copiar código nenhum: basta entrar com essa conta Google.
 */
export const ProfessionalOwnersSection: React.FC<ProfessionalOwnersSectionProps> = ({
  ownersList,
  currentEmail,
  onGrantOwner,
  onRevokeOwner,
}) => {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const me = (currentEmail || '').toLowerCase();

  const handleAdd = async () => {
    setMsg(null);
    setBusy(true);
    try {
      await onGrantOwner(email);
      setEmail('');
      setMsg({ text: 'Pronto. Essa conta já entra no painel com acesso total.', ok: true });
    } catch (err) {
      const text =
        err instanceof Error && err.message.length < 120
          ? err.message
          : 'Não deu para salvar. Confira se as regras novas do banco já foram publicadas.';
      setMsg({ text, ok: false });
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (target: string) => {
    if (target === me && !window.confirm('Remover o seu próprio acesso total?')) return;
    setMsg(null);
    try {
      await onRevokeOwner(target);
    } catch {
      setMsg({ text: 'Não deu para remover agora.', ok: false });
    }
  };

  return (
    <div className="space-y-3 pb-5 border-b border-[#F8F6F1]">
      <div className="flex items-center gap-2">
        <Crown className="w-4 h-4 text-[#7E5F2C]" />
        <h4 className="text-sm font-semibold text-[#111012]">Donas do painel</h4>
      </div>
      <p className="text-xs text-[#66625B] leading-relaxed">
        Digite o e-mail Google da Julia. Depois é só ela entrar na Área Profissional com essa conta:
        ela terá acesso total, inclusive para liberar ou remover outras contas.
      </p>

      {ownersList.length > 0 && (
        <div className="divide-y divide-[#F8F6F1] border-y border-[#F8F6F1]">
          {ownersList.map((owner) => (
            <div key={owner.email} className="py-3 flex items-center justify-between gap-3 text-xs">
              <p className="font-medium text-[#111012] break-all">{owner.email}</p>
              <button
                type="button"
                onClick={() => void handleRemove(owner.email)}
                className="min-h-[34px] px-3 border border-[#E7E2D8] text-[#8C2D2D] hover:bg-[#FDF2F2] cursor-pointer shrink-0"
              >
                Remover
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          autoComplete="off"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E-mail Google, ex.: nome@gmail.com"
          className="flex-1 min-h-[40px] px-3 border border-[#E7E2D8] bg-[#F8F6F1] text-[13px]"
        />
        <button
          type="button"
          onClick={() => void handleAdd()}
          disabled={busy || email.trim().length < 5}
          className="min-h-[40px] px-5 bg-[#111012] text-[#FFFFFF] text-[13px] font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {busy ? 'Salvando...' : 'Tornar dona do painel'}
        </button>
      </div>
      {msg && (
        <p className={`text-xs ${msg.ok ? 'text-[#7E5F2C]' : 'text-[#8C2D2D]'}`} role="status">
          {msg.text}
        </p>
      )}
    </div>
  );
};
