import { useCallback, useEffect, useRef, useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { Appointment } from '../types';
import { formatDateReadable } from '../utils/formatters';

const SOUND_PREF_KEY = 'jb-panel-alert-sound';

type PermissionState = 'unsupported' | 'default' | 'granted' | 'denied';

function readPermission(): PermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission as PermissionState;
}

/** Dois toques curtos e suaves, gerados no próprio navegador (sem arquivo de áudio). */
function playChime() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const notes = [880, 1320];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.22;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.22);
    });
    setTimeout(() => void ctx.close(), 800);
  } catch {
    // Som é só um extra: se o aparelho bloquear, segue sem som.
  }
}

/**
 * Avisa a Julia de cada pedido novo enquanto o painel está aberto:
 * som, notificação do navegador (se ela permitir) e o número de pedidos
 * pendentes no título da aba, por exemplo "(2) Painel · Julia Beauty".
 */
export function usePendingAppointmentAlerts(appointments: Appointment[], enabled: boolean) {
  const [permission, setPermission] = useState<PermissionState>(() => readPermission());
  const [soundOn, setSoundOn] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SOUND_PREF_KEY) !== 'off';
    } catch {
      return true;
    }
  });
  const [lastNewCode, setLastNewCode] = useState<string | null>(null);
  const seenIds = useRef<Set<string> | null>(null);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  const pending = appointments.filter((a) => a.status === 'pendente');

  useEffect(() => {
    if (!enabled) {
      seenIds.current = null;
      return;
    }
    const ids = new Set(pending.map((a) => a.id));
    // Primeira carga: só registra o que já existe, sem tocar aviso.
    if (seenIds.current === null) {
      seenIds.current = ids;
      return;
    }
    const fresh = pending.filter((a) => !seenIds.current!.has(a.id));
    seenIds.current = new Set([...seenIds.current, ...ids]);
    if (fresh.length === 0) return;

    const newest = fresh[fresh.length - 1];
    setLastNewCode(newest.code);
    if (soundRef.current) playChime();

    if (readPermission() === 'granted') {
      try {
        const body =
          fresh.length === 1
            ? `${newest.treatmentName} · ${formatDateReadable(newest.date)} às ${newest.time}`
            : `${fresh.length} pedidos novos esperando confirmação`;
        new Notification(`Pedido novo ${fresh.length === 1 ? newest.code : ''}`.trim(), {
          body,
          tag: 'julia-beauty-pedido',
          icon: '/apple-touch-icon.png',
        });
      } catch {
        // Alguns celulares só mostram notificação por app instalado; segue sem ela.
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, appointments]);

  useEffect(() => {
    if (!enabled) return;
    const base = 'Painel · Julia Beauty';
    document.title = pending.length > 0 ? `(${pending.length}) ${base}` : base;
    return () => {
      document.title = SITE_CONFIG.seo.title;
    };
  }, [enabled, pending.length]);

  const requestPermission = useCallback(async () => {
    if (readPermission() === 'unsupported') return;
    try {
      const result = await Notification.requestPermission();
      setPermission(result as PermissionState);
      if (result === 'granted') playChime();
    } catch {
      setPermission(readPermission());
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_PREF_KEY, next ? 'on' : 'off');
      } catch {
        // ignora
      }
      if (next) playChime();
      return next;
    });
  }, []);

  return {
    permission,
    soundOn,
    lastNewCode,
    clearLastNew: () => setLastNewCode(null),
    requestPermission,
    toggleSound,
  };
}
