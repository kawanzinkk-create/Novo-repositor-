import { Appointment, StudioSettings } from '../types';
import {
  formatCurrencyBRL,
  formatDateReadable,
  sanitizeWhatsAppDigits,
} from '../utils/formatters';
import { getReferrerName } from './referral';

/** Mensagem que a cliente manda para a Julia depois de fazer o pedido no site. */
export function buildConfirmationMessage(
  settings: StudioSettings,
  appointment: Appointment
): string {
  const addressParts = [
    appointment.clientAddress?.trim(),
    appointment.clientComplement?.trim(),
    appointment.clientNeighborhood?.trim(),
  ].filter(Boolean);

  const lines = [
    `Oi, ${firstName(settings.professionalName)}! Fiz um pedido pelo seu site.`,
    '',
    `*${appointment.treatmentName}* (${formatCurrencyBRL(appointment.treatmentPrice)})`,
    `Dia: ${formatDateReadable(appointment.date)}, às ${appointment.time}`,
    `Nome: ${appointment.clientName}`,
    `WhatsApp: ${appointment.clientPhone}`,
  ];

  if (addressParts.length > 0) {
    lines.push(`Endereço: ${addressParts.join(', ')}`);
  }

  if (appointment.skinNotes.trim()) {
    lines.push(`Sobre minha pele: ${appointment.skinNotes.trim()}`);
  }

  const referrer = getReferrerName();
  if (referrer) {
    lines.push(`Quem me indicou: ${referrer}`);
  }

  lines.push(`Pedido nº ${appointment.code}`, '', 'Você consegue vir nesse horário?');
  return lines.join('\n');
}

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
}

export function buildClientToStudioWhatsAppUrl(
  settings: StudioSettings,
  appointment: Appointment
): string {
  const targetDigits = sanitizeWhatsAppDigits(settings.whatsappNumber);
  const text = encodeURIComponent(buildConfirmationMessage(settings, appointment));
  if (!targetDigits) {
    return `https://wa.me/?text=${text}`;
  }
  return `https://wa.me/${targetDigits}?text=${text}`;
}

/** Mensagem que a Julia manda confirmando o horário (botão do painel). */
export function buildStudioToClientWhatsAppUrl(
  settings: StudioSettings,
  appointment: Appointment
): string {
  const clientDigits = sanitizeWhatsAppDigits(appointment.clientPhone);
  const address = [appointment.clientAddress?.trim(), appointment.clientComplement?.trim()]
    .filter(Boolean)
    .join(', ');
  const message = [
    `Oi, ${firstName(appointment.clientName)}! Aqui é a ${firstName(settings.professionalName)}.`,
    '',
    `Tá confirmado: ${appointment.treatmentName.toLowerCase()} para ${formatDateReadable(appointment.date).toLowerCase()}, às ${appointment.time}${address ? `, aí na ${address}` : ''}.`,
    '',
    `Só deixa separado um lugar para você deitar e uma tomada perto. O pagamento é no dia, no Pix ou em dinheiro (${formatCurrencyBRL(appointment.treatmentPrice)}).`,
    '',
    'Qualquer coisa, é só me chamar por aqui!',
  ].join('\n');

  return `https://wa.me/${clientDigits}?text=${encodeURIComponent(message)}`;
}

export function buildDirectContactWhatsAppUrl(settings: StudioSettings): string {
  const targetDigits = sanitizeWhatsAppDigits(settings.whatsappNumber);
  const text = encodeURIComponent(
    `Oi, ${firstName(settings.professionalName)}! Vi seu site e queria tirar uma dúvida.`
  );
  return targetDigits ? `https://wa.me/${targetDigits}?text=${text}` : `https://wa.me/?text=${text}`;
}
