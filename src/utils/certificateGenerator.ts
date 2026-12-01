export interface CertificateData {
  fullName: string;
  dob: string;
  organization?: string;
  issueDate: Date;
  issueNumber: string;
}

/**
 * Formats a date string (YYYY-MM-DD or DD/MM/YYYY) into DD/MM/YYYY
 */
export function formatDobDisplay(dob: string): string {
  const trimmed = dob.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split('-');
    return `${d}/${m}/${y}`;
  }
  return trimmed.replace(/\./g, '/');
}

/**
 * Loads an image from a URL for canvas drawing.
 */
function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Draws the minimalist, centered Certificate of Achievement onto an HTMLCanvasElement.
 */
export async function drawCertificateCanvas(
  data: CertificateData
): Promise<HTMLCanvasElement> {
  const logoImg = await loadImage('/images/cert-logo.jpg');
  const canvas = document.createElement('canvas');
  const W = 1600;
  const H = 1130;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // 1. Warm ivory parchment background
  const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 960);
  bgGrad.addColorStop(0, '#FFFDF7');
  bgGrad.addColorStop(0.75, '#FAF3E3');
  bgGrad.addColorStop(1, '#F3E8D0');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle centered Dong Son bronze drum watermark
  drawDongSonWatermark(ctx, W / 2, H / 2 + 10, 420);

  // 3. Clean double-line rectangular frame (outer crimson, inner gold)
  ctx.strokeStyle = '#8C1D18';
  ctx.lineWidth = 7;
  ctx.strokeRect(32, 32, W - 64, H - 64);

  ctx.strokeStyle = '#C89B3C';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  // 4 minimalist lotus-fan corner ornaments
  drawCornerLotusFan(ctx, 64, 64, 0);
  drawCornerLotusFan(ctx, W - 64, 64, Math.PI / 2);
  drawCornerLotusFan(ctx, W - 64, H - 64, Math.PI);
  drawCornerLotusFan(ctx, 64, H - 64, -Math.PI / 2);

  // 4. Top centered emblem logo (uploaded Quân hiệu / Quốc huy)
  if (logoImg && logoImg.naturalWidth > 0) {
    const cx = W / 2;
    const cy = 126;
    const r = 52;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    // Crop tightly around the circular emblem (source is slightly wider than tall)
    const size = Math.min(logoImg.naturalWidth, logoImg.naturalHeight) * 0.92;
    const sx = (logoImg.naturalWidth - size) / 2;
    const sy = (logoImg.naturalHeight - size) / 2;
    ctx.drawImage(logoImg, sx, sy, size, size, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
  } else {
    drawTopEmblem(ctx, W / 2, 126);
  }

  // 5. Centered Header & Title
  ctx.textAlign = 'center';

  ctx.fillStyle = '#8A6D3B';
  ctx.font = '600 24px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('BAN CHỈ HUY QUÂN SỰ XÃ THẠNH AN', W / 2, 224);

  ctx.fillStyle = '#8C1D18';
  ctx.font = 'bold 82px "Playfair Display", Georgia, serif';
  ctx.fillText('GIẤY CHỨNG NHẬN', W / 2, 314);

  ctx.fillStyle = '#1B365D';
  ctx.font = '700 28px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('HOÀN THÀNH HÀNH TRÌNH ÁNH SÁNG', W / 2, 366);

  ctx.fillStyle = '#5C493B';
  ctx.font = 'italic 24px "Playfair Display", Georgia, serif';
  ctx.fillText('Bảo tàng 3D - Không gian văn hóa Hồ Chí Minh', W / 2, 404);

  // Thin gold horizontal divider with small center lotus
  ctx.strokeStyle = 'rgba(200, 155, 60, 0.75)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(320, 434);
  ctx.lineTo(W / 2 - 26, 434);
  ctx.moveTo(W / 2 + 26, 434);
  ctx.lineTo(W - 320, 434);
  ctx.stroke();
  drawMiniLotus(ctx, W / 2, 434, 0.85, '#C89B3C', '#8C1D18');

  // 6. Recipient Section
  ctx.fillStyle = '#6E5A47';
  ctx.font = '500 25px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('Chứng nhận', W / 2, 492);

  ctx.fillStyle = '#1C4587';
  ctx.font = 'bold italic 68px "Playfair Display", Georgia, serif';
  ctx.fillText(data.fullName.trim() || 'Phạm Minh Mẫn', W / 2, 574);

  const dobText = formatDobDisplay(data.dob || '01/01/2000');
  const orgText = data.organization?.trim();
  const subInfo = orgText ? `Ngày sinh: ${dobText}  ·  ${orgText}` : `Ngày sinh: ${dobText}`;
  ctx.fillStyle = '#3B2F28';
  ctx.font = '600 26px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(subInfo, W / 2, 624);

  // 7. Completion Statement (2 clean centered lines)
  ctx.fillStyle = '#241812';
  ctx.font = '500 24px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(
    'đã tham quan đủ sáu phòng trưng bày và hoàn thành phần đố vui về cuộc đời, sự nghiệp,',
    W / 2,
    688
  );
  ctx.fillText(
    'tấm gương đạo đức của Chủ tịch Hồ Chí Minh.',
    W / 2,
    724
  );

  // 8. 6 Circular Zone Seals in a centered horizontal row
  const zoneLabels = ['SÂN SEN', 'CỘI NGUỒN', 'TÌM ĐƯỜNG', 'ĐỘC LẬP', 'KIẾN QUỐC', 'ÁNH SÁNG'];
  const spacing = 128;
  const startX = W / 2 - ((zoneLabels.length - 1) * spacing) / 2;
  zoneLabels.forEach((label, idx) => {
    drawZoneSeal(ctx, startX + idx * spacing, 822, label);
  });

  // 9. Bottom-right date & bottom centered motto
  const d = data.issueDate;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#4A3A2F';
  ctx.font = 'italic 22px "Playfair Display", Georgia, serif';
  ctx.fillText(`TP. Hồ Chí Minh, ngày ${dd} tháng ${mm} năm ${yyyy}`, W - 110, 962);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#7A6858';
  ctx.font = '600 17px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(`Số: ${data.issueNumber}`, 110, 962);

  // Thin footer divider
  ctx.strokeStyle = 'rgba(200, 155, 60, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(220, 994);
  ctx.lineTo(W - 220, 994);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8C1D18';
  ctx.font = 'italic 20px "Playfair Display", Georgia, serif';
  ctx.fillText(
    'Đẩy mạnh học tập, thực hành tư tưởng, đạo đức, phương pháp, phong cách Hồ Chí Minh trong giai đoạn phát triển mới',
    W / 2,
    1036
  );

  return canvas;
}

export async function renderCertificateDataUrl(data: CertificateData): Promise<string> {
  const canvas = await drawCertificateCanvas(data);
  return canvas.toDataURL('image/png');
}

export async function renderCertificateBlob(data: CertificateData): Promise<Blob | null> {
  const canvas = await drawCertificateCanvas(data);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

function drawDongSonWatermark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(168, 138, 86, 0.13)';
  ctx.fillStyle = 'rgba(168, 138, 86, 0.11)';

  [0.24, 0.38, 0.54, 0.72, 0.88, 1.0].forEach((ratio, idx) => {
    ctx.lineWidth = idx % 2 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius * ratio, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 12-point central sun star
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    const r = i % 2 === 0 ? radius * 0.22 : radius * 0.08;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Radial tick marks
  ctx.lineWidth = 2;
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI * 2) / 48;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.74, Math.sin(a) * radius * 0.74);
    ctx.lineTo(Math.cos(a) * radius * 0.86, Math.sin(a) * radius * 0.86);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCornerLotusFan(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#D9AA5B';
  ctx.strokeStyle = '#8C1D18';
  ctx.lineWidth = 1.6;

  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate(0.18 * i);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(22, 6, 36, 22);
    ctx.quadraticCurveTo(14, 24, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawTopEmblem(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer gold ring + inner crimson circle
  ctx.fillStyle = '#FFFDF7';
  ctx.strokeStyle = '#C89B3C';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#8C1D18';
  ctx.beginPath();
  ctx.arc(0, 0, 35, 0, Math.PI * 2);
  ctx.fill();

  // Golden star inside
  ctx.fillStyle = '#FFD97D';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? 18 : 7.5;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawMiniLotus(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  fill: string,
  stroke: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;

  [-0.45, 0, 0.45].forEach((ang) => {
    ctx.save();
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(-8, -4, 0, -16);
    ctx.quadraticCurveTo(8, -4, 0, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
}

function drawZoneSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, label: string) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = '#FFFDF8';
  ctx.strokeStyle = '#9E2A22';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 35, 0, Math.PI * 2);
  ctx.stroke();

  drawMiniLotus(ctx, 0, -4, 0.72, '#F4C97A', '#9E2A22');

  ctx.fillStyle = '#8C1D18';
  ctx.font = 'bold 10.5px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, 22);

  ctx.restore();
}
