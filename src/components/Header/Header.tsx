import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Calendar, X } from 'lucide-react';
import { ATELIER_EASE } from '../MotionPrimitives';

interface HeaderProps {
  studioName: string;
  heroDark?: boolean;
  onNavigateSection: (sectionId: string) => void;
  onOpenOwnerPanel?: () => void;
}

const MENU_ITEMS = [
  { id: 'resultados', label: 'Antes e depois', num: '01' },
  { id: 'tratamentos', label: 'O que está incluso', num: '02' },
  { id: 'sobre', label: 'Sobre a Julia', num: '03' },
  { id: 'agendamento', label: 'Agendamento', num: '04' },
  { id: 'duvidas', label: 'Dúvidas rápidas', num: '05' },
] as const;

export const Header: React.FC<HeaderProps> = ({
  studioName,
  heroDark = false,
  onNavigateSection,
  onOpenOwnerPanel,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      const threshold = heroDark ? Math.min(window.innerHeight * 0.72, 540) : 24;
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

  const handleLinkClick = (sectionId: string) => {
    setMenuOpen(false);
    onNavigateSection(sectionId);
  };

  const isDarkSurface = heroDark && !scrolled;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
          isDarkSurface
            ? 'bg-[#111111]/92 backdrop-blur-sm text-[#FFFFFF] border-b border-white/10'
            : scrolled
            ? 'bg-[#FFFFFF]/96 backdrop-blur-md text-[#111111] border-b border-[#E5E5E5]'
            : 'bg-[#FFFFFF] text-[#111111] border-b border-transparent'
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 grid grid-cols-3 items-center">
          {/* Left: Two-line minimal menu button */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
              aria-controls="flagship-drawer"
              className="min-h-[44px] min-w-[44px] -ml-2 inline-flex flex-col items-start justify-center gap-[6px] pl-2 cursor-pointer hover:opacity-60 transition-opacity"
            >
              <span className="block w-6 h-[1.25px] bg-current" />
              <span className="block w-6 h-[1.25px] bg-current" />
            </button>
          </div>

          {/* Center: Wordmark */}
          <div className="flex items-center justify-center">
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('inicio');
              }}
              className="font-display text-[17px] sm:text-[19px] font-semibold tracking-[0.18em] uppercase whitespace-nowrap shrink-0 hover:opacity-70 transition-opacity"
            >
              {studioName}
            </a>
          </div>

          {/* Right: Direct booking action */}
          <div className="flex items-center justify-end gap-5">
            <button
              type="button"
              onClick={() => handleLinkClick('agendamento')}
              className={`hidden sm:inline-flex text-[11px] font-medium tracking-[0.18em] uppercase underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isDarkSurface ? 'hover:text-[#E7D8B8]' : 'hover:text-[#7A5B24]'
              }`}
            >
              Agendar
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('agendamento')}
              aria-label="Ir para agendamento"
              className={`sm:hidden min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center transition-colors cursor-pointer ${
                isDarkSurface ? 'hover:text-[#E7D8B8]' : 'hover:text-[#7A5B24]'
              }`}
            >
              <Calendar className="w-[18px] h-[18px]" strokeWidth={1.4} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Fine gold scroll hairline */}
        <div
          aria-hidden="true"
          className={`h-[1.5px] w-full bg-transparent overflow-hidden transition-opacity duration-300 ${
            scrolled ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <motion.div
            className="h-full bg-[#7A5B24] origin-left will-change-transform"
            style={{ scaleX: smoothProgress }}
          />
        </div>
      </header>

      {/* Slide-Over Drawer with 5 concise destinations */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-50 bg-[#111111]/45 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          >
            <motion.nav
              id="flagship-drawer"
              aria-label="Menu principal"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.34, ease: ATELIER_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[360px] h-full bg-[#FFFFFF] text-[#111111] flex flex-col justify-between px-6 sm:px-8 py-6 overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-7 border-b border-[#E5E5E5]">
                  <span className="font-display text-[17px] font-semibold tracking-[0.18em] uppercase">
                    {studioName}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Fechar menu"
                    className="min-h-[44px] min-w-[44px] -mr-2 inline-flex items-center justify-center text-[#111111] hover:text-[#7A5B24] transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" strokeWidth={1.4} aria-hidden="true" />
                  </button>
                </div>

                <ul className="divide-y divide-[#E5E5E5]">
                  {MENU_ITEMS.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleLinkClick(item.id);
                        }}
                        className="flex items-baseline gap-4 py-5 text-[13px] font-medium tracking-[0.14em] uppercase text-[#111111] hover:text-[#7A5B24] transition-colors"
                      >
                        <span className="text-[11px] text-[#7A5B24] tabular-nums shrink-0">
                          {item.num}
                        </span>
                        <span>{item.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8 border-t border-[#E5E5E5] space-y-4">
                <p className="text-[11px] tracking-[0.06em] text-[#5C5C5C]">
                  Estética facial a domicílio · São Paulo
                </p>
                {onOpenOwnerPanel && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenOwnerPanel();
                    }}
                    className="block text-[11px] font-medium tracking-[0.12em] uppercase text-[#5C5C5C] hover:text-[#111111] underline underline-offset-4 cursor-pointer"
                  >
                    Área profissional
                  </button>
                )}
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
