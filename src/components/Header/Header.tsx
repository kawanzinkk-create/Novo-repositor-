import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { ButterflyMark } from '../ButterflyMark';
import { ATELIER_EASE } from '../MotionPrimitives';

interface HeaderProps {
  studioName: string;
  heroDark?: boolean;
  onNavigateSection: (sectionId: string) => void;
  onOpenOwnerPanel?: () => void;
}

/** Mesmos nomes dos títulos das seções, na mesma ordem da página. */
const MENU_ITEMS = [
  { id: 'tratamentos', label: 'Etapas da limpeza' },
  { id: 'atendimentos', label: 'Vídeos' },
  { id: 'resultados', label: 'Antes e depois' },
  { id: 'sobre', label: 'Quem é a Julia' },
  { id: 'duvidas', label: 'Dúvidas' },
] as const;

/**
 * Topo fixo. Nome da marca à esquerda, escrito como marca (não em caixa alta
 * espaçada de loja de luxo). No computador, os links ficam à vista; no
 * celular, "Marcar" e o menu ficam ao alcance do polegar.
 */
export const Header: React.FC<HeaderProps> = ({ studioName, heroDark = false, onNavigateSection }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const threshold = 16;
      setScrolled(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [heroDark]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const go = (sectionId: string) => {
    setMenuOpen(false);
    onNavigateSection(sectionId);
  };


  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 bg-[#FFFFFF] text-[#111012] border-b transition-colors duration-300 ${
          scrolled ? 'border-[#E2DCD0]' : 'border-transparent'
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              go('inicio');
            }}
            className="flex items-center gap-2.5 shrink-0"
            aria-label="Julia Beauty, voltar ao início"
          >
            <ButterflyMark className="w-[22px] h-[22px] text-[#B8935A]" />
            <span className="font-display text-[19px] sm:text-[21px] font-medium tracking-[0.2em] uppercase">Julia Beauty</span>
          </a>

          <nav aria-label="Seções" className="hidden lg:flex items-center gap-8">
            {MENU_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(item.id);
                }}
                className="text-[15px] text-[#3D3A35] hover:text-[#8A6A32] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => go('agendamento')}
              className="min-h-[44px] px-5 bg-[#111012] text-[#FFFFFF] text-[15px] font-medium hover:bg-[#2A2826] transition-colors cursor-pointer"
            >
              Agendar
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
              aria-controls="menu-principal"
              className="lg:hidden min-h-[44px] min-w-[44px] -mr-2 inline-flex flex-col items-center justify-center gap-[6px] cursor-pointer"
            >
              <span className="block w-6 h-[1.5px] bg-current" />
              <span className="block w-6 h-[1.5px] bg-current" />
              <span className="block w-6 h-[1.5px] bg-current" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#111012]/50"
            onClick={() => setMenuOpen(false)}
          >
            <motion.nav
              id="menu-principal"
              aria-label="Menu principal"
              initial={{ y: '-100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.32, ease: ATELIER_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full min-h-[70svh] jb-night text-[#FFFFFF] px-6 pt-3 pb-10"
            >
              <div className="flex items-center justify-between h-[60px]">
                <span className="flex items-center gap-2.5 font-display text-[19px] tracking-[0.2em] uppercase">
                  <ButterflyMark className="w-5 h-5 text-[#C9A46A]" />
                  Julia Beauty
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Fechar menu"
                  className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-6 h-6" strokeWidth={1.3} aria-hidden="true" />
                </button>
              </div>
              <ul className="mt-2">
                {MENU_ITEMS.map((item, i) => (
                  <li key={item.id} className="border-b border-white/10">
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        go(item.id);
                      }}
                      className="flex items-center gap-5 min-h-[64px] font-display text-[26px] hover:text-[#C9A46A] transition-colors"
                    >
                      <span className="font-display text-[16px] text-[#C9A46A] tabular-nums w-6">{String(i + 1).padStart(2, '0')}</span>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => go('agendamento')} className="jb-btn jb-btn--gold w-full mt-8">
                Marcar horário
              </button>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
