import React from 'react';
import { ButterflyMark } from './ButterflyMark';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Erro capturado pela aplicação:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBEFF3] text-[#2B1620] flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-[#FFFFFF] border border-[#F1D3DD] p-8 text-center space-y-5">
            <div className="w-11 h-11 mx-auto bg-[#A3264F]/10 border border-[#A3264F]/30 flex items-center justify-center text-[#A3264F]">
              <ButterflyMark className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-semibold text-[#2B1620]">
                Algo saiu do esperado
              </h1>
              <p className="text-sm text-[#6B4A57] leading-relaxed">
                Ocorreu uma instabilidade temporária ao carregar a agenda. Toque no botão abaixo
                para atualizar a página.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[46px] px-6 py-3 bg-[#2B1620] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#A3264F] transition-colors cursor-pointer"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
