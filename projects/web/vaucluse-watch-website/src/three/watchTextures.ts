import * as THREE from 'three';
import { WatchComplicationType, WatchFinishConfig } from '../data/watches';

export function createDialTexture(
  finish: WatchFinishConfig,
  complication: WatchComplicationType,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  // Deep fumé radial sunburst gradient (luminous center -> rich deep edge)
  const grad = ctx.createRadialGradient(cx, cy * 0.88, 30, cx, cy, size * 0.5);
  grad.addColorStop(0, finish.dialSecondary);
  grad.addColorStop(0.55, finish.dialPrimary);
  grad.addColorStop(1, finish.dialPrimary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle natural vignette depth at outer dial perimeter for dimensional depth
  const rimShadow = ctx.createRadialGradient(cx, cy, size * 0.28, cx, cy, size * 0.5);
  rimShadow.addColorStop(0, 'rgba(0,0,0,0)');
  rimShadow.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = rimShadow;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(cx, cy);

  if (complication === 'moonphase') {
    for (let i = 0; i < 720; i++) {
      const a = (i * 137.508) % 360;
      const r = Math.sqrt((i + 1) / 720) * (size * 0.46);
      const rad = (a * Math.PI) / 180;
      const starSize = i % 13 === 0 ? 4.4 : i % 5 === 0 ? 2.6 : 1.4;
      ctx.fillStyle =
        i % 4 === 0 ? 'rgba(245, 206, 110, 0.94)' : 'rgba(255, 255, 255, 0.84)';
      ctx.beginPath();
      ctx.arc(Math.cos(rad) * r, Math.sin(rad) * r, starSize, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Crisp high-density radial sunburst brushing (metallic shimmer streaks)
    const rays = 420;
    for (let i = 0; i < rays; i++) {
      const angle = (i / rays) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * size * 0.49, Math.sin(angle) * size * 0.49);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.065)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Guilloché engine-turned concentric clous-de-paris texture
    if (complication === 'tourbillon' || complication === 'dress') {
      for (let r = 130; r < 700; r += 10) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.038)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // Complication-specific dial markings
  if (complication === 'tourbillon' || complication === 'skeleton') {
    const tourbY = cy + 330;
    ctx.beginPath();
    ctx.arc(cx, tourbY, 256, 0, Math.PI * 2);
    ctx.strokeStyle = finish.dialTextColor;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else if (complication === 'chronograph') {
    const subRadius = 232;
    const isLight = finish.id === 'steel-panda';
    [cx - 380, cx + 380].forEach((sx, idx) => {
      ctx.beginPath();
      ctx.arc(sx, cy, subRadius, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? '#14171d' : 'rgba(10, 14, 18, 0.62)';
      ctx.fill();

      // Concentric azurage (snailing) inside subdial
      for (let sr = 30; sr < subRadius - 12; sr += 8) {
        ctx.beginPath();
        ctx.arc(sx, cy, sr, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.045)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      ctx.strokeStyle = finish.dialTextColor;
      ctx.lineWidth = 4;
      ctx.stroke();

      for (let t = 0; t < 60; t++) {
        const a = (t / 60) * Math.PI * 2 - Math.PI / 2;
        const isMajor = t % 5 === 0;
        const rIn = isMajor ? subRadius - 34 : subRadius - 18;
        ctx.beginPath();
        ctx.moveTo(sx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
        ctx.lineTo(sx + Math.cos(a) * (subRadius - 8), cy + Math.sin(a) * (subRadius - 8));
        ctx.strokeStyle = isLight ? '#f3f4f6' : finish.dialTextColor;
        ctx.lineWidth = isMajor ? 4 : 1.8;
        ctx.stroke();
      }
      ctx.fillStyle = isLight ? '#f3f4f6' : finish.dialTextColor;
      ctx.font = '600 34px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(idx === 0 ? '60' : '30', sx, cy - 110);
      ctx.fillText(idx === 0 ? '30' : '15', sx, cy + 110);
    });
  } else if (complication === 'dress') {
    const sy = cy + 330;
    ctx.beginPath();
    ctx.arc(cx, sy, 196, 0, Math.PI * 2);
    ctx.strokeStyle = finish.dialTextColor;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 4;
    ctx.stroke();

    for (let sr = 24; sr < 180; sr += 7) {
      ctx.beginPath();
      ctx.arc(cx, sy, sr, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.05)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    for (let t = 0; t < 60; t++) {
      const a = (t / 60) * Math.PI * 2 - Math.PI / 2;
      const isMajor = t % 5 === 0;
      const rIn = isMajor ? 168 : 178;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rIn, sy + Math.sin(a) * rIn);
      ctx.lineTo(cx + Math.cos(a) * 192, sy + Math.sin(a) * 192);
      ctx.strokeStyle = finish.dialTextColor;
      ctx.lineWidth = isMajor ? 4 : 1.5;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (complication === 'gmt') {
    ctx.beginPath();
    ctx.arc(cx, cy, 480, 0, Math.PI * 2);
    ctx.strokeStyle = finish.dialTextColor;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Razor-sharp 2048px brand typography
  ctx.fillStyle = finish.dialTextColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '600 78px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('VAUCLUSE', cx, cy - 335);

  const subLabelMap: Record<WatchComplicationType, string> = {
    tourbillon: 'GENÈVE · TOURBILLON',
    skeleton: 'GENÈVE · SQUELETTE',
    chronograph: 'GENÈVE · CHRONOGRAPHE',
    diver: 'CHRONOMÈTRE · 300M',
    gmt: 'GENÈVE · GMT',
    moonphase: 'PHASE DE LUNE',
    dress: 'PATRIMOINE · 1924',
  };

  ctx.font = '500 32px "Plus Jakarta Sans", sans-serif';
  ctx.globalAlpha = 0.82;
  ctx.fillText(subLabelMap[complication], cx, cy - 252);

  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.globalAlpha = 0.65;
  ctx.fillText('SWISS MADE', cx, size - 156);
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(16, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export function createChapterRingTexture(
  finish: WatchFinishConfig,
  complication: WatchComplicationType,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = finish.dialPrimary;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(cx, cy);

  ctx.beginPath();
  ctx.arc(0, 0, 954, 0, Math.PI * 2);
  ctx.strokeStyle = finish.dialTextColor;
  ctx.globalAlpha = 0.52;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 856, 0, Math.PI * 2);
  ctx.stroke();

  const ticks = complication === 'chronograph' ? 120 : 60;
  for (let i = 0; i < ticks; i++) {
    const angle = (i / ticks) * Math.PI * 2 - Math.PI / 2;
    const isMajor = i % (ticks / 12) === 0;
    const innerR = isMajor ? 860 : 896;
    const outerR = 946;

    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * innerR, Math.sin(angle) * innerR);
    ctx.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR);
    ctx.strokeStyle = finish.dialTextColor;
    ctx.globalAlpha = isMajor ? 0.96 : 0.55;
    ctx.lineWidth = isMajor ? 6 : 2.5;
    ctx.stroke();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(16, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export function createBezelInsertTexture(
  finish: WatchFinishConfig,
  complication: WatchComplicationType,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;

  const baseHex = '#' + finish.bezelColor.toString(16).padStart(6, '0');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle radial ceramic sheen
  const bezelGrad = ctx.createRadialGradient(cx, cy, size * 0.38, cx, cy, size * 0.52);
  bezelGrad.addColorStop(0, 'rgba(255,255,255,0.08)');
  bezelGrad.addColorStop(0.65, 'rgba(0,0,0,0)');
  bezelGrad.addColorStop(1, 'rgba(0,0,0,0.32)');
  ctx.fillStyle = bezelGrad;
  ctx.fillRect(0, 0, size, size);

  // If GMT, add deep midnight upper-night / warm bronze-gold lower-day bezel shading
  if (complication === 'gmt') {
    ctx.fillStyle = '#0c1018';
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.52, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(cx, cy);

  const labelRadius = 935;
  const tickOuter = 985;

  if (complication === 'gmt') {
    // 24-hour GMT bezel numerals
    for (let h = 0; h < 24; h++) {
      const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
      if (h % 2 === 0 && h !== 0) {
        ctx.save();
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = '#F3E5D0';
        ctx.font = '600 54px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(h), 0, -labelRadius);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 918, Math.sin(a) * 918);
        ctx.lineTo(Math.cos(a) * 954, Math.sin(a) * 954);
        ctx.strokeStyle = '#F3E5D0';
        ctx.lineWidth = 5;
        ctx.stroke();
      }
    }
  } else {
    // 60-minute Diver bezel graduations
    for (let m = 0; m < 60; m++) {
      const a = (m / 60) * Math.PI * 2 - Math.PI / 2;
      if (m === 15 || m === 30 || m === 45) {
        ctx.save();
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = '#F3F4F6';
        ctx.font = '600 56px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(m), 0, -labelRadius);
        ctx.restore();
      } else if (m > 0) {
        const isFive = m % 5 === 0;
        const rIn = isFive ? 905 : m <= 15 ? 935 : 955;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
        ctx.lineTo(Math.cos(a) * tickOuter, Math.sin(a) * tickOuter);
        ctx.strokeStyle = '#E5E7EB';
        ctx.globalAlpha = isFive || m <= 15 ? 0.92 : 0.35;
        ctx.lineWidth = isFive ? 6 : 2.5;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(16, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export function createBrushedMetalBumpMap(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Fine directional brushed striations (linear data map)
  for (let y = 0; y < size; y++) {
    const v = 112 + ((y * 73 + (y % 7) * 19) % 34);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = Math.min(16, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export function createLeatherGrainBumpMap(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Dark supple creases between pillowed alligator scales
  ctx.fillStyle = '#383838';
  ctx.fillRect(0, 0, size, size);

  const rows = 9;
  const ch = size / rows;
  for (let r = 0; r < rows; r++) {
    // Organic alligator scale taper: wider rectangular center belly tiles flanked by tighter flank ovals
    const cols = r % 3 === 0 ? 5 : 4;
    const cw = size / cols;
    const rowShift = ((r * 37) % 19) - 9;
    for (let c = 0; c < cols; c++) {
      const x = c * cw + 4;
      const y = r * ch + 4 + ((c * 13 + r * 7) % 6) - 3;
      const w = cw - 8;
      const h = ch - 8;
      const cx = x + w * 0.5 + rowShift * 0.25;
      const cy = y + h * 0.5;
      const rad = Math.max(w, h) * 0.65;
      const domeGrad = ctx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad);
      domeGrad.addColorStop(0, '#ededed');
      domeGrad.addColorStop(0.55, '#bcbcbc');
      domeGrad.addColorStop(0.88, '#6e6e6e');
      domeGrad.addColorStop(1, '#3d3d3d');

      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 9);
      ctx.fill();

      // Subtle micro-pores inside each belly scale
      ctx.fillStyle = 'rgba(40,40,40,0.22)';
      ctx.beginPath();
      ctx.arc(cx - w * 0.18, cy + h * 0.14, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.2, 2.2);
  texture.anisotropy = Math.min(16, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export function createMoonphaseDiscTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0c1933';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 140; i++) {
    const x = ((i * 149) % 960) + 32;
    const y = ((i * 277) % 960) + 32;
    ctx.fillStyle = 'rgba(245, 224, 150, 0.9)';
    ctx.beginPath();
    ctx.arc(x, y, i % 4 === 0 ? 3.5 : 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  [
    [size / 2, size * 0.25],
    [size / 2, size * 0.75],
  ].forEach(([mx, my]) => {
    const mGrad = ctx.createRadialGradient(mx - 24, my - 24, 16, mx, my, 136);
    mGrad.addColorStop(0, '#faebaa');
    mGrad.addColorStop(0.55, '#d4af37');
    mGrad.addColorStop(1, '#7c5d14');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.arc(mx, my, 136, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(16, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export function createGenevaStripesTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#b4bac4';
  ctx.fillRect(0, 0, size, size);

  const stripeWidth = 64;
  for (let x = 0; x < size; x += stripeWidth) {
    const grad = ctx.createLinearGradient(x, 0, x + stripeWidth, 0);
    grad.addColorStop(0, '#8d94a0');
    grad.addColorStop(0.45, '#dce0e7');
    grad.addColorStop(0.55, '#eef1f6');
    grad.addColorStop(1, '#858c98');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, stripeWidth, size);

    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.6;
    for (let y = -64; y < size + 64; y += 10) {
      ctx.beginPath();
      ctx.arc(x + stripeWidth * 0.5, y, stripeWidth * 0.7, 0.25, Math.PI - 0.25);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(16, maxAnisotropy);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function createCasebackRingTexture(
  finish: WatchFinishConfig,
  complication: WatchComplicationType,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const baseHex = '#' + finish.caseColor.toString(16).padStart(6, '0');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Concentric brushed satin rings
  ctx.save();
  ctx.translate(cx, cy);
  for (let r = 360; r < 505; r += 2) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 4 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Crisp engraved outer/inner ring hairlines
  ctx.strokeStyle = 'rgba(15, 20, 29, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 480, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 388, 0, Math.PI * 2);
  ctx.stroke();

  // Curved Swiss horology caseback engravings
  const topArc = `VAUCLUSE GENÈVE · ${complication.toUpperCase()} ·`;
  const bottomArc = 'MANUFACTURE SUISSE · SAPPHIRE CRYSTAL · 5N';
  const radiusText = 434;
  ctx.fillStyle = 'rgba(15, 20, 29, 0.78)';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < topArc.length; i++) {
    const a = -Math.PI * 0.85 + (i / (topArc.length - 1)) * (Math.PI * 0.7);
    ctx.save();
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(topArc[i], 0, -radiusText);
    ctx.restore();
  }
  for (let i = 0; i < bottomArc.length; i++) {
    const a = Math.PI * 0.14 + (i / (bottomArc.length - 1)) * (Math.PI * 0.72);
    ctx.save();
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(bottomArc[i], 0, -radiusText);
    ctx.restore();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(16, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export function createMilaneseBumpMap(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#323232';
  ctx.fillRect(0, 0, size, size);

  // Fine interlocking stainless wire helices (tight double-braid watchmaker mesh)
  const cellW = 16;
  const cellH = 12;
  for (let row = 0; row < size / cellH + 1; row++) {
    const y = row * cellH;
    const shift = (row % 2) * (cellW * 0.5);
    for (let x = -cellW; x < size + cellW; x += cellW) {
      const cx = x + shift;
      const grad = ctx.createLinearGradient(cx, y, cx + cellW * 0.85, y + cellH * 0.85);
      grad.addColorStop(0, '#5a5a5a');
      grad.addColorStop(0.5, '#f2f2f2');
      grad.addColorStop(1, '#4c4c4c');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(cx + 1.5, y + 1.5, cellW - 3, cellH - 3, 4);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 7);
  texture.anisotropy = Math.min(16, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

export function createRubberTreadBumpMap(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#8b8b8b';
  ctx.fillRect(0, 0, size, size);

  // Fine matte FKM micro-grain across entire surface
  for (let y = 0; y < size; y += 3) {
    for (let x = 0; x < size; x += 3) {
      const v = 128 + ((x * 31 + y * 57) % 24);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Twin recessed precision channel grooves & lateral ribs
  [0.24, 0.76].forEach((pos) => {
    const cx = size * pos;
    const g = ctx.createLinearGradient(cx - 26, 0, cx + 26, 0);
    g.addColorStop(0, '#969696');
    g.addColorStop(0.25, '#3a3a3a');
    g.addColorStop(0.75, '#3a3a3a');
    g.addColorStop(1, '#969696');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 26, 0, 52, size);
  });

  // Subtle raised center spine cushion
  const midGrad = ctx.createLinearGradient(size * 0.35, 0, size * 0.65, 0);
  midGrad.addColorStop(0, 'rgba(200,200,200,0)');
  midGrad.addColorStop(0.5, 'rgba(225,225,225,0.55)');
  midGrad.addColorStop(1, 'rgba(200,200,200,0)');
  ctx.fillStyle = midGrad;
  ctx.fillRect(size * 0.35, 0, size * 0.3, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 3);
  texture.anisotropy = Math.min(16, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

