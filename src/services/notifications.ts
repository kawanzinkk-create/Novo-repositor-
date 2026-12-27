/**
 * AVISO AUTOMÁTICO DE PEDIDO NOVO
 *
 * 1) Aviso por e-mail: quando uma cliente faz um pedido pelo site, o site manda
 *    um e-mail curto para a Julia pelo serviço gratuito Web3Forms.
 *    A chave do Web3Forms fica salva no banco (documento settings/notifications),
 *    e a Julia cola essa chave no painel. Sem chave, nada é enviado.
 *    O e-mail leva só código, serviço, dia e horário: nenhum dado pessoal da
 *    cliente sai do site. Os dados ficam no painel, protegidos.
 *
 * 2) Aviso no aparelho: enquanto o painel está aberto, um pedido novo toca um
 *    som e mostra uma notificação do navegador (ver usePendingAppointmentAlerts).
 */
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { formatDateReadable } from '../utils/formatters';

const NOTIFICATION_SETTINGS_PATH = ['settings', 'notifications'] as const;
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

export interface NotificationSettings {
  emailAccessKey: string;
}

export function isValidEmailAccessKey(key: string): boolean {
  return /^[A-Za-z0-9-]{0,100}$/.test(key);
}

export async function loadNotificationSettings(): Promise<NotificationSettings> {
  try {
    const snap = await getDoc(doc(db, ...NOTIFICATION_SETTINGS_PATH));
    const data = snap.exists() ? snap.data() : {};
    return {
      emailAccessKey: typeof data.emailAccessKey === 'string' ? data.emailAccessKey : '',
    };
  } catch {
    return { emailAccessKey: '' };
  }
}

export async function saveNotificationSettingsCloud(settings: NotificationSettings): Promise<void> {
  const key = settings.emailAccessKey.trim();
  if (!isValidEmailAccessKey(key)) {
    throw new Error('A chave tem letras, números e traços, sem espaços.');
  }
  try {
    await setDoc(doc(db, ...NOTIFICATION_SETTINGS_PATH), {
      emailAccessKey: key,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, NOTIFICATION_SETTINGS_PATH.join('/'));
  }
}

export interface NewBookingNotice {
  code: string;
  treatmentName: string;
  date: string;
  time: string;
}

function panelUrl(): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}/#/profissional`;
}

/**
 * Manda o e-mail de aviso. Nunca trava nem quebra o pedido da cliente:
 * qualquer falha aqui é ignorada (o pedido já está salvo no banco).
 */
export async function notifyNewBookingByEmail(notice: NewBookingNotice): Promise<void> {
  try {
    const { emailAccessKey } = await loadNotificationSettings();
    if (!emailAccessKey) return;

    const when = `${formatDateReadable(notice.date)} às ${notice.time}`;
    const message = [
      'Chegou um pedido novo pelo site.',
      '',
      `Código: ${notice.code}`,
      `Serviço: ${notice.treatmentName}`,
      `Dia: ${when}`,
      '',
      'Abra o painel para ver os dados da cliente e confirmar o horário:',
      panelUrl(),
    ].join('\n');

    await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: emailAccessKey,
        subject: `Novo pedido ${notice.code} · ${when}`,
        from_name: 'Site Julia Beauty',
        message,
      }),
    });
  } catch (error) {
    console.warn('Aviso por e-mail não enviado:', error);
  }
}

/** E-mail de teste disparado pelo botão do painel. Retorna true se o serviço aceitou. */
export async function sendTestNotificationEmail(emailAccessKey: string): Promise<boolean> {
  try {
    const res = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: emailAccessKey.trim(),
        subject: 'Teste de aviso do site Julia Beauty',
        from_name: 'Site Julia Beauty',
        message:
          'Este é um teste. Se este e-mail chegou, os avisos de pedido novo estão funcionando.\n\n' +
          panelUrl(),
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { success?: boolean };
    return res.ok && data.success !== false;
  } catch {
    return false;
  }
}
