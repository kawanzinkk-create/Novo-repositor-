import { PUBLIC_SITE } from '../config/publicSite';

/**
 * Cartão de indicação em imagem (PNG 1080x1920, bom para WhatsApp e Stories).
 * Desenhado no próprio celular da cliente, sem servidor e sem pacote extra.
 */

const W = 1080;
const H = 1920;
const INK = '#0C0B0E';
const GOLD = '#C9A46A';
const GOLD_SOFT = 'rgba(201, 164, 106, 0.35)';
const TEXT = '#F3EFE7';
const MUTED = '#A8A39A';
const INSTAGRAM = PUBLIC_SITE.instagramHandle.toLowerCase();

// Mesmos traços da borboleta do site (src/components/ButterflyMark.tsx), viewBox 32x32.
const BUTTERFLY_PATHS = [
  'M15.6 15.2C14.2 10.6 9.8 6.4 5.2 6.8C3.1 7 2.4 9.5 3.6 12.1C4.8 14.7 8.8 16.5 15.2 16.2',
  'M16.4 15.2C17.8 10.6 22.2 6.4 26.8 6.8C28.9 7 29.6 9.5 28.4 12.1C27.2 14.7 23.2 16.5 16.8 16.2',
  'M15.4 16.8C11.2 17.1 7.6 19.6 7.4 22.4C7.2 24.4 9.2 25.5 11.4 24.3C13.6 23.1 15.1 20.1 15.6 17.4',
  'M16.6 16.8C20.8 17.1 24.4 19.6 24.6 22.4C24.8 24.4 22.8 25.5 20.6 24.3C18.4 23.1 16.9 20.1 16.4 17.4',
  'M16 11.5V22.5',
  'M15.8 11.5C15.1 9.4 14 8.2 12.8 7.6M16.2 11.5C16.9 9.4 18 8.2 19.2 7.6',
];

function drawButterfly(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 32, size / 32);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.25;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const d of BUTTERFLY_PATHS) ctx.stroke(new Path2D(d));
  ctx.restore();
}

/** Diminui a letra até o texto caber na largura. */
function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  style: string,
  family: string,
  start: number,
  maxWidth: number
) {
  let size = start;
  do {
    ctx.font = `${style} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 4;
  } while (size > 28);
  return size;
}

async function ensureFonts() {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load('500 120px "Playfair Display"'),
      document.fonts.load('italic 500 120px "Playfair Display"'),
      document.fonts.load('600 40px "Plus Jakarta Sans"'),
      document.fonts.load('400 40px "Plus Jakarta Sans"'),
    ]);
  } catch {
    /* segue com a fonte reserva */
  }
}

export async function drawReferralCard(firstName: string): Promise<Blob> {
  await ensureFonts();
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');

  const serif = '"Playfair Display", Georgia, serif';
  const sans = '"Plus Jakarta Sans", Arial, sans-serif';
  const pad = 120;
  const max = W - pad * 2;

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, W, H);

  // Moldura dupla dourada, como o aviso do site
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.strokeStyle = GOLD_SOFT;
  ctx.lineWidth = 2;
  ctx.strokeRect(66, 66, W - 132, H - 132);
  ctx.fillStyle = GOLD;
  for (const [cx, cy] of [[48, 48], [W - 48, 48], [48, H - 48], [W - 48, H - 48]]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-9, -9, 18, 18);
    ctx.restore();
  }

  // Borboleta grande de fundo
  drawButterfly(ctx, W - 620, H - 900, 720, 'rgba(201, 164, 106, 0.08)');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Marca
  drawButterfly(ctx, W / 2 - 60, 230, 120, GOLD);
  ctx.fillStyle = TEXT;
  ctx.font = `500 54px ${serif}`;
  ctx.letterSpacing = '14px';
  ctx.fillText('JULIA BEAUTY', W / 2 + 7, 450);
  ctx.letterSpacing = '0px';

  // Linha dourada com losango
  ctx.strokeStyle = GOLD_SOFT;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad + 60, 540);
  ctx.lineTo(W / 2 - 30, 540);
  ctx.moveTo(W / 2 + 30, 540);
  ctx.lineTo(W - pad - 60, 540);
  ctx.stroke();
  ctx.save();
  ctx.translate(W / 2, 540);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = GOLD;
  ctx.fillRect(-10, -10, 20, 20);
  ctx.restore();

  // Convite
  ctx.fillStyle = GOLD;
  ctx.font = `600 38px ${sans}`;
  ctx.letterSpacing = '8px';
  ctx.fillText('CARTÃO DE INDICAÇÃO', W / 2 + 4, 720);
  ctx.letterSpacing = '0px';

  ctx.fillStyle = TEXT;
  ctx.font = `500 104px ${serif}`;
  ctx.fillText('Indicação', W / 2, 880);
  const who = firstName ? `de ${firstName}` : 'de uma amiga';
  ctx.fillStyle = GOLD;
  fitFont(ctx, who, 'italic 500', serif, 120, max);
  ctx.fillText(who, W / 2, 1010);
  ctx.fillStyle = TEXT;
  ctx.font = `500 104px ${serif}`;
  ctx.fillText('para você', W / 2, 1140);

  ctx.fillStyle = MUTED;
  ctx.font = `400 44px ${sans}`;
  ctx.fillText('Limpeza de pele profunda,', W / 2, 1300);
  ctx.fillText('feita na sua casa, em São Paulo.', W / 2, 1362);

  // Assinatura discreta. O link com o nome vai no texto da mensagem, não na imagem.
  ctx.fillStyle = GOLD;
  ctx.font = `500 42px ${sans}`;
  ctx.letterSpacing = '4px';
  ctx.fillText(INSTAGRAM, W / 2 + 2, 1600);
  ctx.letterSpacing = '0px';

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png')
  );
}
