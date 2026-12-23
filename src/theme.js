/**
 * Shared "Magical Carnival Sunset" Theme Tokens & Quality Auto-Detection
 * Step 1: Theme, Sky, Loader, Empty World
 */

export const SUNSET_COLORS = {
  royalPurple: '#7C3AED',
  electricViolet: '#9333EA',
  hotPink: '#EC4899',
  coral: '#FB7185',
  peach: '#FDBA74',
  sunnyGold: '#FBBF24',
  aquaTeal: '#14B8A6',
  cyan: '#22D3EE',
  midnightPurple: '#2E1065',
  lilacBg: '#F5F0FF',
  creamCard: '#FFFAF5',
};

export const theme = {
  name: 'Magical Carnival Sunset',
  colors: SUNSET_COLORS,
  fonts: {
    heading: "'Poppins', 'Playfair Display', sans-serif",
    serif: "'Playfair Display', serif",
    body: "'Inter', system-ui, -apple-system, sans-serif",
  },
  fog: {
    color: '#E9D5FF',
    near: 48,
    far: 175,
  },
};

export const QUALITY_PRESETS = {
  low: {
    label: 'Low',
    dpr: [1, 1],
    shadows: false,
    shadowMapSize: 1024,
    cloudClusters: 4,
    starCount: 180,
    sparkleCount: 0,
    bloom: false,
    godRays: false,
    colorGrading: false,
  },
  medium: {
    label: 'Medium',
    dpr: [1, 1.5],
    shadows: true,
    shadowMapSize: 2048,
    cloudClusters: 9,
    starCount: 600,
    sparkleCount: 45,
    bloom: true,
    godRays: false,
    colorGrading: true,
  },
  high: {
    label: 'High',
    dpr: [1, 2],
    shadows: true,
    shadowMapSize: 2048,
    cloudClusters: 14,
    starCount: 950,
    sparkleCount: 90,
    bloom: true,
    godRays: true,
    colorGrading: true,
  },
};

/**
 * Auto-detects recommended graphics quality preset ('low' | 'medium' | 'high')
 * from hardware concurrency, device memory, viewport/mobile heuristics, and WebGL GPU info.
 */
export function detectQualityPreset() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'medium';
  }

  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return 'low';

  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const isSmallOrTouch =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    window.innerWidth < 768;

  let gpuRenderer = '';
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (gl) {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        gpuRenderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      }
    }
  } catch {
    // Ignore restricted WebGL debug extension errors
  }

  const isSoftwareGpu = /swiftshader|llvmpipe|software|microsoft basic render/i.test(gpuRenderer);
  const isDiscreteGpu = /nvidia|geforce|rtx|gtx|radeon rx|apple m[1-9]|arc/i.test(gpuRenderer);

  if (isSoftwareGpu || isSmallOrTouch || cores <= 2 || memory <= 2) {
    return 'low';
  }

  if (isDiscreteGpu && cores >= 6 && memory >= 8 && !isSmallOrTouch) {
    return 'high';
  }

  if (cores >= 8 && memory >= 8 && !isSmallOrTouch) {
    return 'high';
  }

  return 'medium';
}
