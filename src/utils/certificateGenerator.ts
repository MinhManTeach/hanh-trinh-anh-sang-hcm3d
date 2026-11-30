export interface CertificateData {
  fullName: string;
  dob: string;
  organization?: string;
  issueDate: Date;
  issueNumber: string;
}

/**
 * Formats a date string (YYYY-MM-DD or DD/MM/YYYY) into DD.MM.YYYY
 */
export function formatDobDisplay(dob: string): string {
  const trimmed = dob.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split('-');
    return `${d}.${m}.${y}`;
  }
  return trimmed.replace(/\//g, '.');
}

/**
 * Renders the high-resolution Certificate of Achievement onto a canvas
 * modeled after the luxury golden frame certificate template.
 * Returns a PNG data URL.
 */
export function renderCertificateDataUrl(data: CertificateData): string {
  const canvas = document.createElement('canvas');
  const W = 1600;
  const H = 1130;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // 1. Ivory / warm white parchment background
  const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 950);
  bgGrad.addColorStop(0, '#FFFFFF');
  bgGrad.addColorStop(0.7, '#FDFBF6');
  bgGrad.addColorStop(1, '#F7F0E2');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle central lotus watermark
  ctx.save();
  ctx.translate(W / 2, H / 2 + 20);
  ctx.strokeStyle = 'rgba(204, 159, 68, 0.08)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    ctx.rotate((Math.PI * 2) / 12);
    ctx.beginPath();
    ctx.ellipse(0, -140, 48, 140, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Stepped Golden Outer & Inner Borders
  const goldGrad = ctx.createLinearGradient(0, 0, W, H);
  goldGrad.addColorStop(0, '#B5832A');
  goldGrad.addColorStop(0.25, '#E7C36F');
  goldGrad.addColorStop(0.5, '#C59337');
  goldGrad.addColorStop(0.75, '#F0D082');
  goldGrad.addColorStop(1, '#A67520');

  drawSteppedFrame(ctx, 36, 36, W - 72, H - 72, 48, goldGrad, 6);
  drawSteppedFrame(ctx, 50, 50, W - 100, H - 100, 40, '#D4A84F', 2);

  // 4 Corner filigree ornaments
  drawCornerOrnament(ctx, 96, 96, 0, goldGrad);
  drawCornerOrnament(ctx, W - 96, 96, Math.PI / 2, goldGrad);
  drawCornerOrnament(ctx, W - 96, H - 96, Math.PI, goldGrad);
  drawCornerOrnament(ctx, 96, H - 96, -Math.PI / 2, goldGrad);

  // 3. Header: GIẤY CHỨNG NHẬN
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = goldGrad;
  ctx.font = 'bold 74px "Playfair Display", Georgia, serif';
  ctx.fillText('GIẤY CHỨNG NHẬN', W / 2, 185);

  // Golden Ribbon Plaque: HOÀN THÀNH THAM QUAN
  const plaqueW = 640;
  const plaqueH = 74;
  const plaqueX = (W - plaqueW) / 2;
  const plaqueY = 218;

  // Scroll flourishes on left and right of plaque
  drawSideFlourish(ctx, plaqueX - 24, plaqueY + plaqueH / 2, -1, goldGrad);
  drawSideFlourish(ctx, plaqueX + plaqueW + 24, plaqueY + plaqueH / 2, 1, goldGrad);

  const plaqueGrad = ctx.createLinearGradient(plaqueX, plaqueY, plaqueX + plaqueW, plaqueY);
  plaqueGrad.addColorStop(0, '#B8862D');
  plaqueGrad.addColorStop(0.2, '#E4BE68');
  plaqueGrad.addColorStop(0.5, '#F4D98E');
  plaqueGrad.addColorStop(0.8, '#E4BE68');
  plaqueGrad.addColorStop(1, '#B8862D');

  roundRect(ctx, plaqueX, plaqueY, plaqueW, plaqueH, 14);
  ctx.fillStyle = plaqueGrad;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#9C6D1C';
  ctx.stroke();

  // Inner plaque line & studs
  roundRect(ctx, plaqueX + 8, plaqueY + 8, plaqueW - 16, plaqueH - 16, 10);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(110, 72, 12, 0.45)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.font = 'bold 34px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('HOÀN THÀNH HÀNH TRÌNH', W / 2, plaqueY + 49);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Subtitle: CERTIFICATE OF ACHIEVEMENT
  ctx.fillStyle = '#A8A298';
  ctx.font = '500 21px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.letterSpacing = '6px';
  ctx.fillText('CERTIFICATE OF ACHIEVEMENT', W / 2, 336);
  ctx.restore();

  // 4. Structured Information Rows (Left labels + Right content)
  const labelX = 180;
  const valueX = 530;

  // Row 1: CẤP CHO ÔNG/BÀ
  drawLabelPair(ctx, labelX, 430, 'CẤP CHO ÔNG/BÀ:', 'CERTIFIES FOR MR/MRS');
  ctx.save();
  ctx.fillStyle = goldGrad;
  ctx.font = 'bold italic 60px "Playfair Display", Georgia, serif';
  ctx.fillText(data.fullName.trim() || 'Khách Tham Quan', valueX, 444);
  ctx.restore();

  // Row 2: NGÀY THÁNG NĂM SINH (and optional Đơn vị)
  drawLabelPair(ctx, labelX, 548, 'NGÀY THÁNG NĂM SINH:', 'DATE OF BIRTH');
  ctx.fillStyle = '#262320';
  ctx.font = 'bold 33px "Be Vietnam Pro", "Segoe UI", sans-serif';
  const dobText = formatDobDisplay(data.dob || '01.01.2000');
  const orgSuffix = data.organization?.trim() ? `  ·  ${data.organization.trim()}` : '';
  ctx.fillText(`${dobText}${orgSuffix}`, valueX, 555);

  // Row 3: ĐÃ HOÀN THÀNH KHÓA THAM QUAN
  drawLabelPair(ctx, labelX, 646, 'ĐÃ HOÀN THÀNH:', 'ACCOMPLISHED THE JOURNEY OF');
  ctx.fillStyle = '#262320';
  ctx.font = 'bold 31px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('KHÔNG GIAN VĂN HÓA HỒ CHÍ MINH 3D – HÀNH TRÌNH ÁNH SÁNG', valueX, 645);
  ctx.fillStyle = '#7A541D';
  ctx.font = '600 22px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('Đã khám phá trọn vẹn 16/16 hiện vật & trả lời xuất sắc 10/10 câu hỏi lịch sử', valueX, 680);

  // Row 4: THỜI GIAN HOÀN THÀNH
  const d = data.issueDate;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();

  drawLabelPair(ctx, labelX, 748, 'THỜI GIAN HOÀN THÀNH:', 'COMPLETION DATE');
  ctx.fillStyle = '#262320';
  ctx.font = 'bold 32px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(`${dd}.${mm}.${yyyy}`, valueX, 755);

  // 5. Horizontal Decorative Watermark Ribbon across lower section
  const bandY = 858;
  const bandGrad = ctx.createLinearGradient(60, bandY, W - 60, bandY);
  bandGrad.addColorStop(0, 'rgba(228, 190, 104, 0.05)');
  bandGrad.addColorStop(0.2, 'rgba(214, 158, 72, 0.16)');
  bandGrad.addColorStop(0.8, 'rgba(214, 158, 72, 0.16)');
  bandGrad.addColorStop(1, 'rgba(228, 190, 104, 0.05)');
  ctx.fillStyle = bandGrad;
  ctx.fillRect(54, bandY, W - 108, 44);

  ctx.save();
  ctx.fillStyle = 'rgba(156, 42, 34, 0.55)';
  ctx.font = 'bold 16px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  const bandItems = [
    '✦ HÀNH TRÌNH ÁNH SÁNG 3D',
    'KHÔNG GIAN VĂN HÓA HỒ CHÍ MINH',
    '✦ HÀNH TRÌNH ÁNH SÁNG 3D',
    'KHÔNG GIAN VĂN HÓA HỒ CHÍ MINH',
  ];
  bandItems.forEach((txt, i) => {
    ctx.fillText(txt, 240 + i * 370, bandY + 28);
  });
  ctx.restore();

  // 6. Bottom-Left: Issue Number
  drawLabelPair(ctx, labelX, 985, `CHỨNG NHẬN SỐ ${data.issueNumber}`, 'ISSUE NUMBER');

  // 7. Bottom-Right: Date, Authority, Signature & Official Red Seal
  const rightCenterX = 1235;
  ctx.save();
  ctx.textAlign = 'center';

  ctx.fillStyle = '#3B352E';
  ctx.font = 'italic 21px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(`TP.HCM, Ngày ${dd} Tháng ${mm} Năm ${yyyy}`, rightCenterX, 765);

  ctx.fillStyle = '#241812';
  ctx.font = 'bold 26px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('BẢO TÀNG KHÔNG GIAN VĂN HÓA 3D', rightCenterX, 808);

  ctx.fillStyle = '#9E978E';
  ctx.font = '500 15px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('HO CHI MINH CULTURAL SPACE 3D MUSEUM', rightCenterX, 830);

  ctx.fillStyle = '#241812';
  ctx.font = 'bold 21px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('BAN QUẢN TRỊ DI SẢN SỐ', rightCenterX, 868);

  // Red Circular Museum Stamp Seal
  ctx.save();
  ctx.translate(rightCenterX - 95, 925);
  ctx.rotate(-0.15);
  ctx.strokeStyle = 'rgba(180, 28, 24, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(180, 28, 24, 0.75)';
  ctx.font = 'bold 12px "Be Vietnam Pro", sans-serif';
  ctx.fillText('HÀNH TRÌNH', 0, -8);
  ctx.fillText('ÁNH SÁNG 3D', 0, 8);
  ctx.fillText('★', 0, 24);
  ctx.restore();

  // Blue Fountain-Pen Signature
  ctx.save();
  ctx.translate(rightCenterX - 30, 938);
  ctx.strokeStyle = '#1D70B8';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-65, 18);
  ctx.bezierCurveTo(-35, -35, 10, -45, -10, 12);
  ctx.bezierCurveTo(-20, 32, 30, -22, 55, -8);
  ctx.bezierCurveTo(75, 4, 95, -35, 115, -18);
  ctx.bezierCurveTo(125, -5, 85, 25, 45, 22);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#241812';
  ctx.font = 'bold 27px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('HÀNH TRÌNH ÁNH SÁNG', rightCenterX, 1005);
  ctx.restore();

  return canvas.toDataURL('image/png');
}

function drawLabelPair(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  viText: string,
  enText: string
) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#332E2A';
  ctx.font = 'bold 23px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(viText, x, y);

  ctx.fillStyle = '#A69F95';
  ctx.font = '500 15px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(enText, x, y + 24);
  ctx.restore();
}

function drawSteppedFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c: number,
  strokeStyle: string | CanvasGradient,
  lineWidth: number
) {
  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(x + c, y);
  ctx.lineTo(x + w - c, y);
  ctx.arcTo(x + w - c, y + c, x + w, y + c, c * 0.65);
  ctx.lineTo(x + w, y + c);
  ctx.lineTo(x + w, y + h - c);
  ctx.arcTo(x + w - c, y + h - c, x + w - c, y + h, c * 0.65);
  ctx.lineTo(x + w - c, y + h);
  ctx.lineTo(x + c, y + h);
  ctx.arcTo(x + c, y + h - c, x, y + h - c, c * 0.65);
  ctx.lineTo(x, y + h - c);
  ctx.lineTo(x, y + c);
  ctx.arcTo(x + c, y + c, x + c, y, c * 0.65);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawCornerOrnament(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rot: number,
  style: string | CanvasGradient
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.strokeStyle = style;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-24, -24);
  ctx.quadraticCurveTo(0, -28, 12, -10);
  ctx.quadraticCurveTo(22, 4, 6, 16);
  ctx.quadraticCurveTo(-8, 22, -14, 8);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-18, -18, 4, 0, Math.PI * 2);
  ctx.fillStyle = style;
  ctx.fill();
  ctx.restore();
}

function drawSideFlourish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: number,
  style: string | CanvasGradient
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.strokeStyle = style;
  ctx.lineWidth = 3;

  // Main spiral
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(35, -45, 95, -45, 105, -8);
  ctx.bezierCurveTo(112, 20, 78, 34, 62, 14);
  ctx.bezierCurveTo(50, 0, 68, -18, 82, -6);
  ctx.stroke();

  // Secondary lower wave
  ctx.beginPath();
  ctx.moveTo(4, 12);
  ctx.bezierCurveTo(38, 38, 92, 42, 132, 16);
  ctx.stroke();
  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
