import * as THREE from 'three';

const textureCache = new Map();

export function disposeCachedTextures() {
  textureCache.forEach((tex) => {
    try {
      tex?.dispose();
    } catch {
      // ignore
    }
  });
  textureCache.clear();
}

function createCachedTexture(key, size, drawFn, repeatX = 1, repeatY = 1, isColor = true) {
  if (textureCache.has(key)) return textureCache.get(key);
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;

  textureCache.set(key, tex);
  return tex;
}

/**
 * Sandal-cream tiled walkway texture with warm stone pavers & subtle lavender grout.
 */
export function getSandalCreamTileTexture(repeatX = 12, repeatY = 12) {
  return createCachedTexture(
    `sandal-cream-tiles-${repeatX}-${repeatY}`,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#FDBA74';
      ctx.fillRect(0, 0, w, h);

      const tile = 128;
      for (let row = 0; row < h / tile; row++) {
        for (let col = 0; col < w / tile; col++) {
          const x = col * tile;
          const y = row * tile;
          const checker = (row + col) % 2 === 0;

          // Sandal-cream base pavers
          ctx.fillStyle = checker ? '#FFFAF5' : '#FCECD8';
          ctx.fillRect(x + 4, y + 4, tile - 8, tile - 8);

          // Soft warm sunset highlight corner
          ctx.fillStyle = checker ? 'rgba(253, 186, 116, 0.14)' : 'rgba(251, 113, 133, 0.08)';
          ctx.fillRect(x + 10, y + 10, tile - 20, tile - 20);

          // Subtle bevel & lavender-tinted grout lines
          ctx.strokeStyle = 'rgba(124, 58, 237, 0.16)';
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 2, y + 2, tile - 4, tile - 4);
        }
      }
    },
    repeatX,
    repeatY,
    true
  );
}

/**
 * Matching grayscale bump map so sandal-cream stone tiles catch sunset rim light in 3D.
 */
export function getSandalCreamBumpTexture(repeatX = 12, repeatY = 12) {
  return createCachedTexture(
    `sandal-cream-bump-${repeatX}-${repeatY}`,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#555555';
      ctx.fillRect(0, 0, w, h);

      const tile = 128;
      for (let row = 0; row < h / tile; row++) {
        for (let col = 0; col < w / tile; col++) {
          const x = col * tile;
          const y = row * tile;
          ctx.fillStyle = '#EAEAEA';
          ctx.fillRect(x + 5, y + 5, tile - 10, tile - 10);
          ctx.fillStyle = '#D4D4D4';
          ctx.fillRect(x + 12, y + 12, tile - 24, tile - 24);
        }
      }
    },
    repeatX,
    repeatY,
    false
  );
}

/**
 * Warm cream-peach tiled park ground with subtle lavender grout lines & soft pastel variation.
 */
export function getParkGroundTexture(repeat = 36) {
  return createCachedTexture(
    `sunset-ground-${repeat}`,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#FFFAF5';
      ctx.fillRect(0, 0, w, h);

      const tile = 64;
      for (let r = 0; r < h / tile; r++) {
        for (let c = 0; c < w / tile; c++) {
          const x = c * tile;
          const y = r * tile;
          ctx.fillStyle = (r + c) % 2 === 0 ? '#FFFAF5' : '#FDE8D4';
          ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
          ctx.strokeStyle = 'rgba(196, 181, 253, 0.45)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 1, y + 1, tile - 2, tile - 2);
        }
      }

      // Subtle warm lilac / gold mineral flecks
      for (let i = 0; i < 60; i++) {
        const x = (i * 73) % w;
        const y = (i * 139) % h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(233, 213, 255, 0.32)' : 'rgba(253, 186, 116, 0.25)';
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    repeat,
    repeat,
    true
  );
}

/**
 * Glossy white suit texture with hot-pink (#EC4899) superhero web-grid lines.
 */
export function getSuitWebTexture() {
  return makeCanvasTextureLike('suit-web-pink-white', 256, (ctx, w, h) => {
    ctx.fillStyle = '#FFFAF5';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#EC4899';
    ctx.lineWidth = 3;
    for (let x = 0; x <= w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(w * 0.5, y + 7, w, y);
      ctx.stroke();
    }
  });
}

/**
 * Radial web splat texture for where the Click-to-Web rope sticks to geometry.
 */
export function getWebSplatTexture() {
  return makeCanvasTextureLike('web-splat-radial', 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;

    // Soft pink-aqua glow core
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 116);
    grad.addColorStop(0, 'rgba(236, 72, 153, 0.95)');
    grad.addColorStop(0.28, 'rgba(34, 211, 238, 0.65)');
    grad.addColorStop(0.75, 'rgba(255, 250, 245, 0.35)');
    grad.addColorStop(1, 'rgba(255, 250, 245, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 116, 0, Math.PI * 2);
    ctx.fill();

    // Radial web spokes + concentric silk rings
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 112, cy + Math.sin(a) * 112);
      ctx.stroke();
    }
    [28, 56, 86].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
  });
}

function makeCanvasTextureLike(key, size, drawFn) {
  return createCachedTexture(key, size, drawFn, 1, 1, true);
}

/**
 * Striped red-magenta / violet-cream carnival booth awning texture.
 */
export function getCarnivalStripeTexture(accentHex = '#EC4899', creamHex = '#FFFAF5') {
  return createCachedTexture(
    `carnival-stripe-${accentHex}-${creamHex}`,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = creamHex;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = accentHex;
      for (let x = 0; x < w; x += 64) {
        ctx.fillRect(x, 0, 32, h);
      }
    },
    2,
    1,
    true
  );
}

/**
 * Warm painted wood planks for benches, boardwalks, and booth trim.
 */
export function getWoodPlankTexture(repeat = 3) {
  return createCachedTexture(
    `wood-plank-${repeat}`,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#FDBA74';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) {
        ctx.fillStyle = y % 64 === 0 ? '#FED7AA' : '#F6B17A';
        ctx.fillRect(0, y + 1, w, 30);
        ctx.fillStyle = '#92400E';
        ctx.fillRect(0, y, w, 2);
      }
    },
    repeat,
    repeat,
    true
  );
}

/**
 * High-contrast neon marquee signboard CanvasTexture (zero network font fetch).
 */
export function getNeonSignTexture(title, subtitle = '', accentHex = '#FBBF24') {
  if (typeof document === 'undefined') return null;
  const key = `sign-${title}-${subtitle}-${accentHex}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Deep midnight-purple glass marquee backing
  const grad = ctx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, '#2E1065');
  grad.addColorStop(0.5, '#4C1D95');
  grad.addColorStop(1, '#2E1065');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  // Double neon border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 1000, 232);
  ctx.strokeStyle = '#EC4899';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 976, 208);

  // Title text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = accentHex;
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#FFFAF5';
  ctx.font = subtitle
    ? 'bold 54px Poppins, Inter, sans-serif'
    : 'bold 46px Poppins, Inter, sans-serif';
  ctx.fillText(title, 512, subtitle ? 105 : 128);

  if (subtitle) {
    ctx.shadowBlur = 10;
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 30px Inter, sans-serif';
    ctx.fillText(subtitle, 512, 178);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Cream signboard (#FFFAF5 board, #2E1065 midnight-purple text, glowing neon border).
 */
export function getCreamSignboardTexture(title, subtitle = 'PRESS E OR TAP TO ENTER', neonHex = '#EC4899') {
  if (typeof document === 'undefined') return null;
  const key = `cream-sign-${title}-${subtitle}-${neonHex}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  // Cream white board
  ctx.fillStyle = '#FFFAF5';
  ctx.fillRect(0, 0, 1024, 384);

  // Subtle pastel corner wash
  const wash = ctx.createLinearGradient(0, 0, 1024, 384);
  wash.addColorStop(0, 'rgba(245, 240, 255, 0.7)');
  wash.addColorStop(1, 'rgba(255, 250, 245, 0.2)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 1024, 384);

  // Vivid Neon Frame + Purple Inner Trim
  ctx.strokeStyle = neonHex;
  ctx.lineWidth = 18;
  ctx.strokeRect(14, 14, 996, 356);

  ctx.strokeStyle = '#7C3AED';
  ctx.lineWidth = 5;
  ctx.strokeRect(34, 34, 956, 316);

  // Midnight Purple Heading & Accent Subtitle
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2E1065';
  ctx.font = 'bold 72px Poppins, Inter, sans-serif';
  ctx.fillText(title, 512, 155);

  ctx.fillStyle = '#7C3AED';
  ctx.font = 'bold 34px Inter, sans-serif';
  ctx.fillText(subtitle, 512, 265);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Weathered rusted iron sign texture ("ENTER IF YOU DARE").
 */
export function getRustedSignTexture(title = 'ENTER IF YOU DARE', subtitle = 'HAUNTED MANOR • PROJECTS') {
  if (typeof document === 'undefined') return null;
  const key = `rusted-sign-${title}-${subtitle}`;
  if (textureCache.has(key)) return textureCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2B1623';
  ctx.fillRect(0, 0, 1024, 384);

  // Rusted streaks & patina blobs
  for (let i = 0; i < 90; i++) {
    const x = (Math.sin(i * 41.2) * 0.5 + 0.5) * 1024;
    const y = (Math.cos(i * 19.7) * 0.5 + 0.5) * 384;
    const r = 18 + (i % 5) * 14;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(146, 64, 14, 0.25)' : 'rgba(91, 33, 182, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, 1000, 360);
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, 968, 328);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#34D399';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#E9D5FF';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText(title, 512, 160);

  if (subtitle) {
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 30px Inter, sans-serif';
    ctx.fillText(subtitle, 512, 265);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Aged purple-grey stone blocks for the Haunted Mansion facade and walls.
 */
export function getHauntedStoneTexture(repeat = 4) {
  return createCachedTexture(
    `haunted-stone-${repeat}`,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#2B223C';
      ctx.fillRect(0, 0, w, h);
      const rows = 4;
      const cols = 4;
      const bh = h / rows;
      const bw = w / cols;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (bw / 2);
        for (let c = -1; c <= cols; c++) {
          const x = c * bw + offset;
          const y = r * bh;
          ctx.fillStyle = (r + c) % 2 === 0 ? '#3E3356' : '#322947';
          ctx.fillRect(x + 3, y + 3, bw - 6, bh - 6);
          ctx.fillStyle = 'rgba(20, 184, 166, 0.08)';
          ctx.fillRect(x + 4, y + 4, bw - 8, 6);
        }
      }
    },
    repeat,
    repeat,
    true
  );
}

/**
 * Deep plum Victorian striped wallpaper for the haunted mansion interior.
 */
export function getHauntedWallpaperTexture(repeat = 4) {
  return createCachedTexture(
    `haunted-wallpaper-${repeat}`,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#200D3A';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 32) {
        ctx.fillStyle = x % 64 === 0 ? '#2E1065' : '#250F4A';
        ctx.fillRect(x, 0, 16, h);
      }
      ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.fillRect(0, h - 22, w, 6);
    },
    repeat,
    1,
    true
  );
}
