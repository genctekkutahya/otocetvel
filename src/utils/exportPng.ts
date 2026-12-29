import type { Car, ViewMode } from '../types/car';
import { formatCm, formatDiffCm, formatDiffLiters } from './calculations';

export interface ExportCardOptions {
  svgElement: SVGSVGElement;
  carA: Car;
  carB: Car;
  view: ViewMode;
}

const VIEW_LABELS: Record<ViewMode, string> = {
  side: 'Yandan Görünüm',
  front: 'Önden Görünüm',
  top: 'Üstten / Garaj Görünümü',
};

function slugifyFilePart(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Generates a crisp 1200x675 (16:9) dark-blueprint PNG Blob using pure native
 * HTML5 Canvas API + XMLSerializer (zero external DOM-screenshot libraries).
 */
export async function generateComparisonPngBlob({
  svgElement,
  carA,
  carB,
  view,
}: ExportCardOptions): Promise<{ blob: Blob; filename: string }> {
  const WIDTH = 1200;
  const HEIGHT = 675;

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D bağlamı oluşturulamadı.');
  }

  // 1. Warm Archival Paper Canvas
  ctx.fillStyle = '#F4F1EA';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Subtle background millimeter paper grid
  ctx.strokeStyle = 'rgba(210, 201, 185, 0.45)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= WIDTH; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y <= HEIGHT; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }

  // 2. Top Header Strip
  ctx.fillStyle = '#FAF8F4';
  ctx.fillRect(0, 0, WIDTH, 92);
  ctx.strokeStyle = '#DCD5C9';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.lineTo(WIDTH, 92);
  ctx.stroke();

  // Vehicle A Title (Deep Architectural Navy Ink)
  ctx.fillStyle = '#1E3A8A';
  ctx.beginPath();
  ctx.arc(44, 46, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#1C1917';
  const titleA = `${carA.brand} ${carA.model}`;
  ctx.fillText(titleA, 64, 54);

  const widthA = ctx.measureText(titleA).width;
  ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#78716C';
  ctx.fillText('—', 64 + widthA + 18, 53);

  // Vehicle B Title (Brick Red Ink)
  const bDotX = 64 + widthA + 62;
  ctx.fillStyle = '#B84326';
  ctx.beginPath();
  ctx.arc(bDotX, 46, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#1C1917';
  ctx.fillText(`${carB.brand} ${carB.model}`, bDotX + 20, 54);

  // Active View Label (top right)
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillStyle = '#57534E';
  ctx.textAlign = 'right';
  ctx.fillText(VIEW_LABELS[view], WIDTH - 36, 52);
  ctx.textAlign = 'left';

  // 3. Serialize active SVG stage cleanly into an Image and draw into center drafting sheet
  const stageX = 36;
  const stageY = 110;
  const stageW = WIDTH - 72;
  const stageH = 446;

  // Drafting Sheet container
  ctx.fillStyle = '#FAF8F4';
  ctx.fillRect(stageX, stageY, stageW, stageH);
  ctx.strokeStyle = '#DCD5C9';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(stageX, stageY, stageW, stageH);

  const clonedSvg = svgElement.cloneNode(true) as SVGSVGElement;
  clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clonedSvg.setAttribute('width', String(stageW));
  clonedSvg.setAttribute('height', String(stageH));
  if (!clonedSvg.getAttribute('preserveAspectRatio')) {
    clonedSvg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  }

  // Inline external <image> hrefs as data: URIs so blob-serialized SVG renders external car assets on Canvas
  const imageNodes = Array.from(clonedSvg.querySelectorAll('image'));
  await Promise.all(
    imageNodes.map(async (imgNode) => {
      const rawHref =
        imgNode.getAttribute('href') ||
        imgNode.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
      if (!rawHref || rawHref.startsWith('data:')) return;
      const response = await fetch(rawHref);
      if (!response.ok) return;
      const assetBlob = await response.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () =>
          typeof reader.result === 'string'
            ? resolve(reader.result)
            : reject(new Error('Görsel okunamadı.'));
        reader.onerror = () => reject(new Error('Görsel okunamadı.'));
        reader.readAsDataURL(assetBlob);
      });
      imgNode.setAttribute('href', dataUrl);
      imgNode.removeAttributeNS('http://www.w3.org/1999/xlink', 'href');
    })
  );

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clonedSvg);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('SVG görseli çizilemedi.'));
      image.src = svgUrl;
    });

    ctx.drawImage(img, stageX + 12, stageY + 12, stageW - 24, stageH - 24);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }

  // 4. Bottom Stats Strip
  const footerY = 574;
  ctx.fillStyle = '#FAF8F4';
  ctx.fillRect(0, footerY, WIDTH, HEIGHT - footerY);
  ctx.strokeStyle = '#DCD5C9';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, footerY);
  ctx.lineTo(WIDTH, footerY);
  ctx.stroke();

  const stats = [
    {
      label: 'Uzunluk',
      values: `${formatCm(carA.dimensions.length_mm)} / ${formatCm(carB.dimensions.length_mm)}`,
      diff: formatDiffCm(carB.dimensions.length_mm - carA.dimensions.length_mm),
    },
    {
      label: 'Genişlik',
      values: `${formatCm(carA.dimensions.width_mm)} / ${formatCm(carB.dimensions.width_mm)}`,
      diff: formatDiffCm(carB.dimensions.width_mm - carA.dimensions.width_mm),
    },
    {
      label: 'Yükseklik',
      values: `${formatCm(carA.dimensions.height_mm)} / ${formatCm(carB.dimensions.height_mm)}`,
      diff: formatDiffCm(carB.dimensions.height_mm - carA.dimensions.height_mm),
    },
    {
      label: 'Bagaj',
      values: `${carA.practical.trunk_liters} L / ${carB.practical.trunk_liters} L`,
      diff: formatDiffLiters(carB.practical.trunk_liters - carA.practical.trunk_liters),
    },
  ];

  const colW = 248;
  stats.forEach((stat, idx) => {
    const x = 36 + idx * colW;
    ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#78716C';
    ctx.fillText(stat.label, x, footerY + 34);

    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillStyle = '#1C1917';
    ctx.fillText(stat.values, x, footerY + 58);

    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillStyle = stat.diff.startsWith('+') ? '#B84326' : '#1E3A8A';
    ctx.fillText(stat.diff, x, footerY + 80);
  });

  // Quiet OtoCetvel Logo Stamp bottom-right
  let drewBrandLogo = false;
  try {
    const logoImg = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('logo load failed'));
      img.src = '/otocetvel-logo.png';
    });
    const logoH = 24;
    const logoW = Math.round((logoImg.naturalWidth / logoImg.naturalHeight) * logoH);
    ctx.drawImage(logoImg, WIDTH - 36 - logoW, footerY + 18, logoW, logoH);
    drewBrandLogo = true;
  } catch {
    drewBrandLogo = false;
  }

  ctx.textAlign = 'right';
  if (!drewBrandLogo) {
    ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#1C1917';
    ctx.fillText('OtoCetvel', WIDTH - 36, footerY + 40);
  }
  ctx.font = 'italic 600 14px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#44403C';
  ctx.fillText('by İsmail AKPINAR', WIDTH - 36, footerY + 59);
  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.fillStyle = '#78716C';
  ctx.fillText('1:1 mm Mimari Teknik Pafta', WIDTH - 36, footerY + 80);
  ctx.textAlign = 'left';

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('PNG çıktısı oluşturulamadı.'));
    }, 'image/png');
  });

  const filename = `otocetvel-${slugifyFilePart(carA.model)}-vs-${slugifyFilePart(carB.model)}.png`;
  return { blob, filename };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function shareComparisonCard(
  blob: Blob,
  filename: string,
  carA: Car,
  carB: Car
): Promise<'shared' | 'copied' | 'downloaded'> {
  const title = `${carA.brand} ${carA.model} vs ${carB.brand} ${carB.model} — OtoCetvel`;
  const text = `${carA.brand} ${carA.model} ve ${carB.brand} ${carB.model} milimetrik boyut karşılaştırması`;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    const file = new File([blob], filename, { type: 'image/png' });
    const canShareFiles =
      typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });

    if (canShareFiles) {
      await navigator.share({ title, text, files: [file] });
      return 'shared';
    }

    await navigator.share({ title, text, url: window.location.href });
    return 'shared';
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(window.location.href);
    return 'copied';
  }

  triggerBlobDownload(blob, filename);
  return 'downloaded';
}
