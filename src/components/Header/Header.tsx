import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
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
      const threshold = heroDark ? Math.min(window.innerHeight * 0.8, 620) : 24;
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

  const dark = heroDark && !scrolled;
  const name = studioName.trim() || 'Julia Beauty';
  const titleCase = name
    .toLowerCase()
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
          dark
            ? 'bg-[#1E332C] text-[#FFFFFF] border-b border-white/10'
            : 'bg-[#FFFFFF]/95 backdrop-blur-md text-[#17201C] border-b border-[#DCD3C4]'
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-[60px] flex items-center justify-between gap-4">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              go('inicio');
            }}
            className="flex items-center gap-2.5 shrink-0"
          >
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-[9px] bg-[#A8461F] text-[#FFFFFF] inline-flex items-center justify-center font-display text-[17px] font-bold"
            >
              J
            </span>
            <span className="font-display text-[19px] font-semibold tracking-[-0.02em]">{titleCase}</span>
          </a>

          <nav aria-label="Seções" className="hidden lg:flex items-center gap-7">
            {MENU_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(item.id);
                }}
                className={`text-[15px] font-semibold transition-colors ${
                  dark ? 'text-[#D5DDD7] hover:text-[#FFFFFF]' : 'text-[#39443E] hover:text-[#A8461F]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => go('agendamento')}
              className={`min-h-[40px] px-4 rounded-[10px] text-[15px] font-bold cursor-pointer transition-colors ${
                dark ? 'bg-[#F3EEE5] text-[#17201C] hover:bg-[#FFFFFF]' : 'bg-[#A8461F] text-[#FFFFFF] hover:bg-[#9A3F1B]'
              }`}
            >
              Marcar
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
              aria-controls="menu-principal"
              className="lg:hidden min-h-[44px] min-w-[44px] -mr-2 inline-flex flex-col items-center justify-center gap-[5px] cursor-pointer"
            >
              <span className="block w-5 h-[2px] rounded bg-current" />
              <span className="block w-5 h-[2px] rounded bg-current" />
              <span className="block w-3.5 h-[2px] rounded bg-current self-end mr-[12px]" />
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
            className="fixed inset-0 z-50 bg-[#17201C]/50"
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
              className="w-full bg-[#1E332C] text-[#FFFFFF] px-5 pt-3 pb-8 rounded-b-[20px]"
            >
              <div className="flex items-center justify-between h-[48px]">
                <span className="font-display text-[19px] font-semibold tracking-[-0.02em]">{titleCase}</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Fechar menu"
                  className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>
              <ul className="mt-2">
                {MENU_ITEMS.map((item, i) => (
                  <li key={item.id} className="border-b border-white/12">
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        go(item.id);
                      }}
                      className="flex items-center gap-4 min-h-[60px] font-display text-[24px] font-semibold tracking-[-0.02em] hover:text-[#E9A57F] transition-colors"
                    >
                      <span className="text-[14px] text-[#E9A57F] tabular-nums w-6">{String(i + 1).padStart(2, '0')}</span>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => go('agendamento')}
                className="jb-btn jb-btn--bone w-full mt-6"
              >
                <span className="jb-btn__label">Marcar horário</span>
              </button>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
