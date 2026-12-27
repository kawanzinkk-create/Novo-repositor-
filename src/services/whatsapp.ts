import { Appointment, StudioSettings } from '../types';
import {
  formatCurrencyBRL,
  formatDateReadable,
  sanitizeWhatsAppDigits,
} from '../utils/formatters';

export function buildConfirmationMessage(
  settings: StudioSettings,
  appointment: Appointment
): string {
  const addressParts = [
    appointment.clientAddress?.trim(),
    appointment.clientComplement?.trim(),
    appointment.clientNeighborhood?.trim() ? `Bairro: ${appointment.clientNeighborhood.trim()}` : '',
  ].filter(Boolean);

  const lines = [
    `Olá, ${settings.professionalName}! Gostaria de solicitar um agendamento pela *${settings.studioName}*.`,
    '',
    `*Código da solicitação:* ${appointment.code}`,
    `*Procedimento:* ${appointment.treatmentName}`,
    `*Duração estimada:* ${appointment.treatmentDuration} minutos`,
    `*Valor:* ${formatCurrencyBRL(appointment.treatmentPrice)} (Pix ou dinheiro, somente no dia do atendimento)`,
    `*Data desejada:* ${formatDateReadable(appointment.date)}`,
    `*Horário desejado:* ${appointment.time}`,
    `*Nome:* ${appointment.clientName}`,
    `*WhatsApp:* ${appointment.clientPhone}`,
  ];

  if (addressParts.length > 0) {
    lines.push(`*Endereço (domicílio):* ${addressParts.join(' · ')}`);
  }

  if (appointment.skinNotes.trim()) {
    lines.push(`*Observação sobre a pele:* ${appointment.skinNotes.trim()}`);
  }

  lines.push(
    '',
    'Fico no aguardo da sua confirmação de disponibilidade. Muito obrigada!'
  );
  return lines.join('\n');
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

export function buildStudioToClientWhatsAppUrl(
  settings: StudioSettings,
  appointment: Appointment
): string {
  const clientDigits = sanitizeWhatsAppDigits(appointment.clientPhone);
  const message = [
    `Olá, ${appointment.clientName}! Aqui é ${settings.professionalName}, da *${settings.studioName}*.`,
    '',
    `Estou entrando em contato sobre a sua solicitação (${appointment.code}) de *${appointment.treatmentName}* para *${formatDateReadable(appointment.date)}*, às *${appointment.time}*.`,
    '',
    'Seu horário está confirmado! Se precisar de alguma orientação antes do atendimento, é só me responder por aqui.',
  ].join('\n');

  return `https://wa.me/${clientDigits}?text=${encodeURIComponent(message)}`;
}

export function buildDirectContactWhatsAppUrl(settings: StudioSettings): string {
  const targetDigits = sanitizeWhatsAppDigits(settings.whatsappNumber);
  const text = encodeURIComponent(
    `Olá, ${settings.professionalName}! Visitei o site da ${settings.studioName} e gostaria de tirar uma dúvida sobre o atendimento facial a domicílio.`
  );
  return targetDigits ? `https://wa.me/${targetDigits}?text=${text}` : `https://wa.me/?text=${text}`;
}
