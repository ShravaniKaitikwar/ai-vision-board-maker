import { toJpeg, toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function sanitizeFilename(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'lumina-vision-board'
  );
}

export async function exportBoardAsPng(node: HTMLElement, title: string): Promise<void> {
  const dataUrl = await toPng(node, {
    pixelRatio: 2,
    cacheBust: true,
    skipAutoScale: false,
  });
  triggerDownload(dataUrl, `${sanitizeFilename(title)}.png`);
}

export async function exportBoardAsJpg(
  node: HTMLElement,
  title: string,
  backgroundColor = '#FAF5EE'
): Promise<void> {
  const dataUrl = await toJpeg(node, {
    pixelRatio: 2,
    quality: 0.95,
    backgroundColor,
    cacheBust: true,
  });
  triggerDownload(dataUrl, `${sanitizeFilename(title)}.jpg`);
}

export async function exportBoardAsPdf(
  node: HTMLElement,
  title: string,
  width: number,
  height: number
): Promise<void> {
  const dataUrl = await toPng(node, {
    pixelRatio: 2,
    cacheBust: true,
  });
  const orientation = width >= height ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'px',
    format: [width, height],
  });
  pdf.addImage(dataUrl, 'PNG', 0, 0, width, height);
  pdf.save(`${sanitizeFilename(title)}.pdf`);
}

export async function exportBoardAsWallpaper(
  node: HTMLElement,
  title: string,
  target: 'desktop' | 'phone',
  backgroundColor = '#FAF5EE'
): Promise<void> {
  const boardDataUrl = await toPng(node, {
    pixelRatio: 2,
    cacheBust: true,
  });

  const targetW = target === 'desktop' ? 1920 : 1080;
  const targetH = target === 'desktop' ? 1080 : 1920;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to render wallpaper image'));
    img.src = boardDataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');

  // Soft aesthetic ambient wallpaper backdrop
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, targetW, targetH);

  const grad = ctx.createRadialGradient(
    targetW * 0.25,
    targetH * 0.2,
    40,
    targetW * 0.5,
    targetH * 0.5,
    targetW * 0.85
  );
  grad.addColorStop(0, 'rgba(253, 232, 236, 0.55)');
  grad.addColorStop(0.5, 'rgba(239, 234, 251, 0.35)');
  grad.addColorStop(1, 'rgba(250, 245, 238, 0.1)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, targetW, targetH);

  // Fit vision board cleanly inside wallpaper with gentle padding
  const paddingX = target === 'desktop' ? 96 : 54;
  const paddingY = target === 'desktop' ? 76 : 220;
  const maxW = targetW - paddingX * 2;
  const maxH = targetH - paddingY * 2;

  const scale = Math.min(maxW / img.width, maxH / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const drawX = (targetW - drawW) / 2;
  const drawY = target === 'phone' ? (targetH - drawH) / 2 + 40 : (targetH - drawH) / 2;

  // Soft drop shadow around framed board
  ctx.save();
  ctx.shadowColor = 'rgba(61, 49, 44, 0.14)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = backgroundColor;
  ctx.beginPath();
  ctx.roundRect(drawX, drawY, drawW, drawH, 24);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(drawX, drawY, drawW, drawH, 24);
  ctx.clip();
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();

  if (target === 'phone') {
    ctx.fillStyle = 'rgba(61, 49, 44, 0.48)';
    ctx.font = 'italic 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, targetW / 2, drawY - 46);
  }

  const outUrl = canvas.toDataURL('image/png');
  triggerDownload(outUrl, `${sanitizeFilename(title)}-${target}-wallpaper.png`);
}
