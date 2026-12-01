import * as THREE from 'three';
import type { ExhibitItem } from '../data/museumData';

/**
 * Generates a high-resolution polished marble/travertine stone tile texture for museum floors.
 */
export function createTravertineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const baseGrad = ctx.createLinearGradient(0, 0, 1024, 1024);
  baseGrad.addColorStop(0, '#EFE6D5');
  baseGrad.addColorStop(0.5, '#E6DBC6');
  baseGrad.addColorStop(1, '#EFE5D4');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle marble veins
  ctx.strokeStyle = 'rgba(175, 152, 120, 0.16)';
  ctx.lineWidth = 2;
  for (let v = 0; v < 45; v++) {
    let x = Math.random() * 1024;
    let y = Math.random() * 1024;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < 8; s++) {
      x += (Math.random() - 0.3) * 65;
      y += (Math.random() - 0.5) * 45;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Fine mineral grain
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const w = 6 + Math.random() * 24;
    const h = 1 + Math.random() * 3;
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(168,148,118,0.12)' : 'rgba(255,252,245,0.24)';
    ctx.fillRect(x, y, w, h);
  }

  // Polished tile grout + subtle brass accent lines
  const step = 256;
  for (let p = 0; p <= 1024; p += step) {
    ctx.strokeStyle = 'rgba(140, 118, 86, 0.38)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(1024, p);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(200, 155, 60, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(p + 3, 0);
    ctx.lineTo(p + 3, 1024);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a rich dark teak/walnut wood texture.
 */
export function createWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3E271B';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const shade = Math.sin(y * 0.08) * 12 + (Math.random() - 0.5) * 10;
    ctx.fillStyle = `rgb(${66 + shade}, ${42 + shade * 0.7}, ${29 + shade * 0.5})`;
    ctx.fillRect(0, y, 512, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a Dong Son bronze drum circular motif texture.
 */
export function createBronzeDrumTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const cx = 256;
  const cy = 256;

  ctx.fillStyle = '#4A3418';
  ctx.fillRect(0, 0, 512, 512);

  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 244);
  grad.addColorStop(0, '#F5CF76');
  grad.addColorStop(0.5, '#C8963E');
  grad.addColorStop(1, '#5D431A');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 248, 0, Math.PI * 2);
  ctx.fill();

  // Concentric rings
  ctx.strokeStyle = '#3D2A0F';
  [45, 78, 115, 152, 192, 232].forEach((r, idx) => {
    ctx.lineWidth = idx % 2 === 0 ? 3 : 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 14-pointed central sun star
  ctx.fillStyle = '#FFF0B8';
  ctx.beginPath();
  const points = 14;
  for (let i = 0; i < points * 2; i++) {
    const angle = (i * Math.PI) / points;
    const r = i % 2 === 0 ? 44 : 17;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Lac bird & geometric tick ring
  ctx.strokeStyle = '#FFE596';
  ctx.lineWidth = 2;
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI * 2) / 48;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 158, cy + Math.sin(a) * 158);
    ctx.lineTo(cx + Math.cos(a) * 184, cy + Math.sin(a) * 184);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates the cover texture for "Sổ tay xây dựng Không gian văn hóa Hồ Chí Minh".
 */
export function createHandbookCoverTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 720);

  ctx.strokeStyle = '#C89B3C';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 696);

  // Crimson lotus medallion silhouette at top
  ctx.fillStyle = '#B82025';
  ctx.beginPath();
  ctx.arc(256, 130, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF7E8';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', 256, 145);

  ctx.fillStyle = '#B82025';
  ctx.font = 'bold 28px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('SỔ TAY', 256, 240);
  ctx.font = 'bold 34px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('XÂY DỰNG', 256, 286);
  ctx.fillText('KHÔNG GIAN VĂN HÓA', 256, 332);
  ctx.fillText('HỒ CHÍ MINH', 256, 378);

  // Golden lotus motif at bottom
  ctx.fillStyle = '#E8CA82';
  ctx.beginPath();
  ctx.ellipse(256, 540, 120, 48, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(210, 510, 42, 75, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(302, 510, 42, 75, 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#B82025';
  ctx.font = 'bold 18px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('NHÀ XUẤT BẢN TRẺ', 256, 650);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a dark brass & gold nameplate texture for courtyard reading tables.
 */
export function createTablePlacardTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#24160E';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#D9AD4B';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = '#FFE394';
  ctx.font = 'bold 26px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 74);

  ctx.fillStyle = '#E8D8BE';
  ctx.font = '18px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(subtitle, 256, 118);

  ctx.fillStyle = '#9ED8A8';
  ctx.font = 'bold 16px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('▸ Nhấn vào bàn để đọc tài liệu (Không bắt buộc)', 256, 156);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a 360-degree painted sky dome texture with golden clouds & misty mountains.
 */
export function createSkyDomeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const skyGrad = ctx.createLinearGradient(0, 0, 0, 620);
  skyGrad.addColorStop(0, '#355C7D');
  skyGrad.addColorStop(0.38, '#6C8EA4');
  skyGrad.addColorStop(0.72, '#E8C59B');
  skyGrad.addColorStop(1, '#F7DEC0');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 2048, 1024);

  // Soft golden clouds
  for (let i = 0; i < 55; i++) {
    const cx = Math.random() * 2048;
    const cy = 180 + Math.random() * 280;
    const rx = 90 + Math.random() * 220;
    const ry = 22 + Math.random() * 48;
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
    g.addColorStop(0, 'rgba(255, 246, 228, 0.35)');
    g.addColorStop(1, 'rgba(255, 236, 210, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant Vietnamese karst mountain ranges along horizon (y ~ 520..650)
  const layers = [
    { baseY: 540, amp: 55, freq: 0.008, color: 'rgba(82, 105, 112, 0.55)' },
    { baseY: 565, amp: 42, freq: 0.013, color: 'rgba(62, 86, 84, 0.72)' },
    { baseY: 590, amp: 28, freq: 0.02, color: 'rgba(46, 68, 58, 0.9)' },
  ];

  layers.forEach((layer, lIdx) => {
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(0, 1024);
    for (let x = 0; x <= 2048; x += 8) {
      const h =
        Math.sin(x * layer.freq + lIdx * 1.7) * layer.amp +
        Math.cos(x * layer.freq * 2.3) * (layer.amp * 0.45);
      ctx.lineTo(x, layer.baseY - Math.abs(h));
    }
    ctx.lineTo(2048, 1024);
    ctx.closePath();
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates the cover texture for "Sổ tay xây dựng Không gian văn hóa Hồ Chí Minh".
 */
export function createHandbookCoverTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 720);

  ctx.strokeStyle = '#C89B3C';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 696);

  // Crimson lotus medallion silhouette at top
  ctx.fillStyle = '#B82025';
  ctx.beginPath();
  ctx.arc(256, 130, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF7E8';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', 256, 145);

  ctx.fillStyle = '#B82025';
  ctx.font = 'bold 28px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('SỔ TAY', 256, 240);
  ctx.font = 'bold 34px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('XÂY DỰNG', 256, 286);
  ctx.fillText('KHÔNG GIAN VĂN HÓA', 256, 332);
  ctx.fillText('HỒ CHÍ MINH', 256, 378);

  // Golden lotus motif at bottom
  ctx.fillStyle = '#E8CA82';
  ctx.beginPath();
  ctx.ellipse(256, 540, 120, 48, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(210, 510, 42, 75, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(302, 510, 42, 75, 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#B82025';
  ctx.font = 'bold 18px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('NHÀ XUẤT BẢN TRẺ', 256, 650);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a dark brass & gold nameplate texture for courtyard reading tables.
 */
export function createTablePlacardTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#24160E';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#D9AD4B';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = '#FFE394';
  ctx.font = 'bold 26px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 74);

  ctx.fillStyle = '#E8D8BE';
  ctx.font = '18px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(subtitle, 256, 118);

  ctx.fillStyle = '#9ED8A8';
  ctx.font = 'bold 16px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('▸ Nhấn vào bàn để đọc tài liệu (Không bắt buộc)', 256, 156);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a ceremonial vertical crimson-and-gold hanging banner texture.
 */
export function createBannerTexture(header: string, motto: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 768);
  grad.addColorStop(0, '#7A1612');
  grad.addColorStop(0.5, '#961E19');
  grad.addColorStop(1, '#68110E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 768);

  // Double gold border
  ctx.strokeStyle = '#E5BA5B';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 232, 744);
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 212, 724);

  // Lotus star emblem at top
  ctx.fillStyle = '#F7D47C';
  ctx.font = 'bold 28px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦', 128, 72);

  ctx.font = 'bold 18px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(header, 128, 112);

  // Divider
  ctx.strokeStyle = 'rgba(247, 212, 124, 0.6)';
  ctx.beginPath();
  ctx.moveTo(56, 134);
  ctx.lineTo(200, 134);
  ctx.stroke();

  // Motto words stacked vertically
  ctx.fillStyle = '#FFF5DC';
  ctx.font = 'bold 26px "Be Vietnam Pro", "Segoe UI", sans-serif';
  const words = motto.split(' ');
  const lines: string[] = [];
  for (let i = 0; i < words.length; i += 2) {
    lines.push(words.slice(i, i + 2).join(' '));
  }
  const startY = 215;
  lines.forEach((line, idx) => {
    ctx.fillText(line, 128, startY + idx * 54);
  });

  // Bottom emblem
  ctx.fillStyle = '#E5BA5B';
  ctx.font = '24px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('❖', 128, 710);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates the cover texture for "Sổ tay xây dựng Không gian văn hóa Hồ Chí Minh".
 */
export function createHandbookCoverTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 720);

  ctx.strokeStyle = '#C89B3C';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 696);

  // Crimson lotus medallion silhouette at top
  ctx.fillStyle = '#B82025';
  ctx.beginPath();
  ctx.arc(256, 130, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF7E8';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', 256, 145);

  ctx.fillStyle = '#B82025';
  ctx.font = 'bold 28px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('SỔ TAY', 256, 240);
  ctx.font = 'bold 34px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('XÂY DỰNG', 256, 286);
  ctx.fillText('KHÔNG GIAN VĂN HÓA', 256, 332);
  ctx.fillText('HỒ CHÍ MINH', 256, 378);

  // Golden lotus motif at bottom
  ctx.fillStyle = '#E8CA82';
  ctx.beginPath();
  ctx.ellipse(256, 540, 120, 48, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(210, 510, 42, 75, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(302, 510, 42, 75, 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#B82025';
  ctx.font = 'bold 18px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('NHÀ XUẤT BẢN TRẺ', 256, 650);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a dark brass & gold nameplate texture for courtyard reading tables.
 */
export function createTablePlacardTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#24160E';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#D9AD4B';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = '#FFE394';
  ctx.font = 'bold 26px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 74);

  ctx.fillStyle = '#E8D8BE';
  ctx.font = '18px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText(subtitle, 256, 118);

  ctx.fillStyle = '#9ED8A8';
  ctx.font = 'bold 16px "Be Vietnam Pro", "Segoe UI", sans-serif';
  ctx.fillText('▸ Nhấn vào bàn để đọc tài liệu (Không bắt buộc)', 256, 156);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a curated museum graphic panel texture for wall exhibits,
 * dynamically embedding the real archival photograph on the left and museum text on the right.
 */
export function createExhibitPanelTexture(exhibit: ExhibitItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const renderPanel = (img: HTMLImageElement | null) => {
    // Warm museum parchment background
    const bgGrad = ctx.createLinearGradient(0, 0, 1024, 640);
    bgGrad.addColorStop(0, '#FDF9F1');
    bgGrad.addColorStop(1, '#F3E9D7');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1024, 640);

    // Outer bronze & crimson border
    ctx.fillStyle = exhibit.accentColor;
    ctx.fillRect(0, 0, 1024, 20);
    ctx.strokeStyle = '#C89B3C';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 32, 992, 590);

    // Left Photo Frame Box (x: 40..470, y: 58..530)
    const fx = 42;
    const fy = 60;
    const fw = 426;
    const fh = 456;

    ctx.fillStyle = '#231710';
    ctx.fillRect(fx - 6, fy - 6, fw + 12, fh + 12);
    ctx.strokeStyle = '#D9AD4B';
    ctx.lineWidth = 3;
    ctx.strokeRect(fx - 6, fy - 6, fw + 12, fh + 12);

    if (img && img.complete && img.naturalWidth > 0) {
      drawCoverImage(ctx, img, fx, fy, fw, fh);
    } else {
      // Placeholder shimmer before load completes
      const pGrad = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
      pGrad.addColorStop(0, '#3C271B');
      pGrad.addColorStop(1, '#613E2B');
      ctx.fillStyle = pGrad;
      ctx.fillRect(fx, fy, fw, fh);
    }

    // Photo caption bar under photo
    ctx.fillStyle = '#5A4332';
    ctx.font = 'italic 16px "Be Vietnam Pro", "Segoe UI", sans-serif';
    drawWrappedText(ctx, exhibit.imageCaption, fx, 548, fw, 22, 2);

    // Right Editorial Column (x: 502..978)
    const rx = 502;
    const rw = 476;

    // Year pill
    ctx.fillStyle = exhibit.accentColor;
    ctx.fillRect(rx, 58, 195, 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 21px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText(exhibit.year, rx + 18, 85);

    // Title
    ctx.fillStyle = '#241812';
    ctx.font = 'bold 32px "Be Vietnam Pro", "Segoe UI", sans-serif';
    drawWrappedText(ctx, exhibit.title, rx, 142, rw, 42, 2);

    // Subtitle
    ctx.fillStyle = '#8C1D18';
    ctx.font = 'italic 20px "Be Vietnam Pro", "Segoe UI", sans-serif';
    drawWrappedText(ctx, exhibit.subtitle, rx, 232, rw, 28, 2);

    // Gold Divider
    ctx.strokeStyle = '#C89B3C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx, 294);
    ctx.lineTo(rx + rw, 294);
    ctx.stroke();

    // Summary body
    ctx.fillStyle = '#362921';
    ctx.font = '20px "Be Vietnam Pro", "Segoe UI", sans-serif';
    drawWrappedText(ctx, exhibit.summary, rx, 330, rw, 30, 5);

    // Interactive prompt footer
    ctx.fillStyle = '#8C1D18';
    ctx.font = 'bold 18px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText('▸ Nhấn vào tranh để xem ảnh gốc & tư liệu chi tiết', rx, 584);

    tex.needsUpdate = true;
  };

  renderPanel(null);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => renderPanel(img);
  img.src = exhibit.imageUrl;

  return tex;
}

/**
 * Generates an illuminated photo placard texture for 3D artifact pedestals.
 */
export function createPedestalPlacardTexture(exhibit: ExhibitItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const render = (img: HTMLImageElement | null) => {
    ctx.fillStyle = '#1E140E';
    ctx.fillRect(0, 0, 640, 360);

    ctx.strokeStyle = '#D9AD4B';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 620, 340);

    // Photo thumbnail on left
    if (img && img.complete && img.naturalWidth > 0) {
      drawCoverImage(ctx, img, 24, 24, 250, 312);
    } else {
      ctx.fillStyle = '#3B281E';
      ctx.fillRect(24, 24, 250, 312);
    }
    ctx.strokeStyle = '#C89B3C';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 250, 312);

    // Text on right
    const rx = 294;
    const rw = 320;
    ctx.fillStyle = exhibit.accentColor;
    ctx.fillRect(rx, 26, 150, 32);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 17px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText(exhibit.year, rx + 12, 48);

    ctx.fillStyle = '#FAF5EB';
    ctx.font = 'bold 23px "Be Vietnam Pro", "Segoe UI", sans-serif';
    drawWrappedText(ctx, exhibit.title, rx, 92, rw, 30, 2);

    ctx.fillStyle = '#E5BA5B';
    ctx.font = 'italic 16px "Be Vietnam Pro", "Segoe UI", sans-serif';
    drawWrappedText(ctx, exhibit.subtitle, rx, 160, rw, 22, 2);

    ctx.fillStyle = '#D9CBB8';
    ctx.font = '15px "Be Vietnam Pro", "Segoe UI", sans-serif';
    drawWrappedText(ctx, exhibit.summary, rx, 218, rw, 22, 4);

    ctx.fillStyle = '#FFD166';
    ctx.font = 'bold 14px "Be Vietnam Pro", "Segoe UI", sans-serif';
    ctx.fillText('▸ Nhấn để xem ảnh & tư liệu', rx, 324);

    tex.needsUpdate = true;
  };

  render(null);
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => render(img);
  img.src = exhibit.imageUrl;

  return tex;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const words = text.split(' ');
  let line = '';
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, y + lineCount * lineHeight);
      line = words[i] + ' ';
      lineCount++;
      if (lineCount >= maxLines) return;
    } else {
      line = testLine;
    }
  }
  if (lineCount < maxLines) {
    ctx.fillText(line.trim(), x, y + lineCount * lineHeight);
  }
}
