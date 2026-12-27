import React, { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';

/**
 * Vídeo curto que toca sozinho, sem som e em loop, só quando aparece na tela.
 * - Enquanto não aparece, mostra só a imagem de capa (não baixa o vídeo).
 * - Para quem pediu menos movimento no celular, não toca sozinho: mostra um
 *   botão de play.
 * - Pausa quando sai da tela, para não gastar bateria nem internet.
 */
interface AutoVideoProps {
  src: string;
  poster: string;
  label: string;
  className?: string;
  /** Capa do site: começa a carregar na hora, sem esperar a rolagem. */
  eager?: boolean;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const AutoVideo: React.FC<AutoVideoProps> = ({ src, poster, label, className = '', eager = false }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(eager);
  const [reduced] = useState(prefersReducedMotion);
  const [manualPlay, setManualPlay] = useState(false);
  const [ready, setReady] = useState(false);
  // O navegador recusou tocar sozinho (ex.: iPhone no modo economia de bateria).
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: '120px 0px', threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // O iPhone só deixa tocar sozinho se o vídeo estiver mudo de verdade, com o atributo
    // "muted" no HTML. O React liga só a propriedade, então marcamos as duas aqui.
    el.muted = true;
    el.defaultMuted = true;
    el.setAttribute('muted', '');
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');
    const shouldPlay = visible && (!reduced || manualPlay);
    if (shouldPlay) {
      el.play()
        .then(() => setBlocked(false))
        .catch((err: unknown) => {
          // Só mostra o botão quando o celular recusou de verdade. Rolar a tela rápido
          // interrompe o play() com outro erro, e aí o vídeo volta a tocar sozinho.
          if ((err as { name?: string })?.name === 'NotAllowedError') setBlocked(true);
        });
    } else {
      el.pause();
    }
  }, [visible, reduced, manualPlay]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* A capa fica por baixo; o vídeo aparece por cima com um esmaecer suave quando já tem imagem, sem pulo. */}
      <img src={poster} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover" />
      <video
        ref={ref}
        src={visible || eager ? src : undefined}
        poster={poster}
        muted
        loop
        playsInline
        preload={eager ? 'auto' : visible ? 'metadata' : 'none'}
        aria-label={label}
        onLoadedData={() => setReady(true)}
        onPlaying={() => {
          setReady(true);
          setBlocked(false);
        }}
        className={`relative w-full h-full object-cover transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
      {((reduced && !manualPlay) || blocked) && (
        <button
          type="button"
          onClick={() => {
            setManualPlay(true);
            // Toque da pessoa: o navegador deixa tocar mesmo quando bloqueia o automático.
            ref.current?.play().then(() => setBlocked(false)).catch(() => setBlocked(true));
          }}
          aria-label={`Ver vídeo: ${label}`}
          className="absolute inset-0 flex items-center justify-center bg-black/15 cursor-pointer"
        >
          <span className="w-14 h-14 bg-white/90 text-[#111012] flex items-center justify-center">
            <Play className="w-6 h-6 ml-0.5" strokeWidth={2} aria-hidden="true" />
          </span>
        </button>
      )}
    </div>
  );
};
