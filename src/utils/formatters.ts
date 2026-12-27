import { MONTH_NAMES_SHORT, WEEKDAY_NAMES_FULL } from '../data/schedule';

export function sanitizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('55') && digits.length >= 12) {
    return digits;
  }
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

export function formatPhoneMask(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length > 11 && digits.startsWith('55')) {
    digits = digits.slice(2);
  }
  digits = digits.slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatDateReadable(iso: string): string {
  const date = parseDateISO(iso);
  const weekday = WEEKDAY_NAMES_FULL[date.getDay()];
  const day = String(date.getDate()).padStart(2, '0');
  const month = MONTH_NAMES_SHORT[date.getMonth()];
  const currentYear = new Date().getFullYear();
  return date.getFullYear() !== currentYear
    ? `${weekday}, ${day} de ${month} de ${date.getFullYear()}`
    : `${weekday}, ${day} de ${month}`;
}

export function formatCurrencyBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function buildInstagramUrl(handle: string): string | null {
  const clean = handle.trim().replace(/^@+/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/+$/, '');
  if (!clean) return null;
  return `https://instagram.com/${clean}`;
}

/**
 * Código do pedido mostrado para a cliente e para a Julia (ex.: JB-482913).
 * Seis dígitos dão 900 mil combinações, então dois pedidos quase nunca
 * saem com o mesmo código. Continua aceito pelas regras do banco (3 a 6 dígitos).
 */
export function generateBookingCode(): string {
  const range = 900000;
  let n: number;
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    n = buf[0] % range;
  } else {
    n = Math.floor(Math.random() * range);
  }
  return `JB-${100000 + n}`;
}

/** Mostra "@usuario" mesmo quando o painel guardou o endereço inteiro do Instagram. */
export function formatInstagramHandle(handle: string): string {
  const clean = handle
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/[/?#].*$/, '')
    .replace(/^@+/, '');
  return clean ? `@${clean}` : '';
}
