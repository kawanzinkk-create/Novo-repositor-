import React from 'react';
import { User } from 'firebase/auth';
import { ArrowLeft, Lock } from 'lucide-react';
import { ButterflyMark } from '../../components/ButterflyMark';

interface ProfessionalAuthGateProps {
  authLoading: boolean;
  authUser: User | null;
  authError: string | null;
  signingIn: boolean;
  onGoogleLogin: () => void;
  onSignOut: () => void;
  onClose: () => void;
}

export const ProfessionalAuthGate: React.FC<ProfessionalAuthGateProps> = ({
  authLoading,
  authUser,
  authError,
  signingIn,
  onGoogleLogin,
  onSignOut,
  onClose,
}) => {
  const header = (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#D8D3CA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 min-h-[44px] px-2 -ml-2 text-[13px] font-medium text-[#111111] hover:text-[#7A5B24] cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para o site</span>
        </button>
        <span className="inline-flex items-center gap-2 font-display text-lg font-semibold tracking-[0.12em] uppercase text-[#111111]">
          <ButterflyMark className="w-4 h-4 text-[#7A5B24]" />
          <span>Área Profissional</span>
        </span>
      </div>
    </header>
  );

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F4F2EE] text-[#111111] flex flex-col">
        {header}
        <div className="flex-1 flex items-center justify-center p-6">
          <p className="text-sm text-[#5C5C5C]">Verificando credenciais de acesso...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F2EE] text-[#111111] flex flex-col">
      {header}

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-[#FFFFFF] border border-[#D8D3CA] p-7 sm:p-9 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 bg-[#F4F2EE] border border-[#7A5B24]/50 text-[#7A5B24] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7A5B24] mb-1">
                Acesso protegido
              </p>
              <h1 className="font-display text-2xl font-semibold text-[#111111]">
                {authUser ? 'Conta sem permissão' : 'Entrar na Área Profissional'}
              </h1>
            </div>
          </div>

          {!authUser ? (
            <>
              <p className="text-[13px] leading-relaxed text-[#5C5C5C]">
                Para proteger os dados pessoais e endereços das clientes, o painel
                administrativo exige autenticação com a conta Google autorizada da profissional.
              </p>

              {authError && (
                <div className="p-3 bg-[#FDF2F2] border border-[#E5B8B8] text-xs text-[#8C2D2D]">
                  {authError}
                </div>
              )}

              <button
                type="button"
                disabled={signingIn}
                onClick={onGoogleLogin}
                className="w-full min-h-[48px] px-6 py-3 bg-[#111111] text-[#FFFFFF] text-[13px] font-semibold tracking-wide hover:bg-[#7A5B24] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {signingIn ? 'Abrindo login Google...' : 'Entrar com Google'}
              </button>
            </>
          ) : (
            <div className="space-y-4">
              <p className="text-[13px] leading-relaxed text-[#5C5C5C]">
                A conta <strong className="text-[#111111]">{authUser.email}</strong> não está
                autorizada para acessar os agendamentos.
              </p>

              <div className="bg-[#F4F2EE] border border-[#D8D3CA] p-3.5 text-xs space-y-1">
                <p className="text-[#5C5C5C]">Código UID desta conta:</p>
                <p className="font-mono text-[11px] text-[#111111] break-all select-all">
                  {authUser.uid}
                </p>
              </div>

              <button
                type="button"
                onClick={onSignOut}
                className="w-full min-h-[46px] px-5 py-2.5 border border-[#111111] text-[#111111] text-[13px] font-medium hover:bg-[#111111] hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                Sair e entrar com outra conta
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
