import { SHARE_CONTENT } from '../data/content';

/**
 * INDICAÇÃO
 *
 * A cliente manda o site para uma amiga com o nome dela no endereço
 * (ex.: .../?indicacao=Ana). Quando a amiga abre e faz o pedido, a mensagem
 * que chega para a Julia no WhatsApp já diz "Quem me indicou: Ana".
 * O que a cliente ganha por indicar fica em JULIA_INFO.referralReward:
 * vazio = o site não promete nada.
 */
const STORAGE_KEY = 'jb-indicacao';

function cleanName(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}' -]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
}

/** Lê o nome de quem indicou (do endereço, ou guardado nesta visita). */
export function getReferrerName(): string {
  if (typeof window === 'undefined') return '';
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('indicacao');
    if (fromUrl) {
      const name = cleanName(fromUrl);
      if (name) {
        window.sessionStorage.setItem(STORAGE_KEY, name);
        return name;
      }
    }
    return cleanName(window.sessionStorage.getItem(STORAGE_KEY) || '');
  } catch {
    return '';
  }
}

/** Endereço do WhatsApp para a cliente mandar o site para uma amiga (sem número: ela escolhe o contato). */
export function buildReferralShareUrl(referrerName: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const name = cleanName(referrerName);
  const link = name ? `${origin}/?indicacao=${encodeURIComponent(name)}` : `${origin}/`;
  const intro = name ? `${SHARE_CONTENT.message} (fala que foi a ${name} que indicou)` : SHARE_CONTENT.message;
  return `https://wa.me/?text=${encodeURIComponent(`${intro}\n${link}`)}`;
}
