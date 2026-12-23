import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';

let sharedDraco = null;
let sharedKtx2 = null;

/**
 * Configures Three.js DRACOLoader + KTX2Loader compression decoders for any
 * Draco/KTX2 `.glb` assets and returns a cleanup function for WebGLRenderer unmount.
 */
export function initCompressedAssetLoaders(gl) {
  if (typeof window === 'undefined' || !gl) return () => {};

  if (!sharedDraco) {
    sharedDraco = new DRACOLoader();
    sharedDraco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  }

  if (!sharedKtx2) {
    sharedKtx2 = new KTX2Loader();
    sharedKtx2.setTranscoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/basis/');
    try {
      sharedKtx2.detectSupport(gl);
    } catch {
      // Safe fallback when KTX2 transcoder isn't active on headless renderers
    }
  }

  return () => {
    try {
      sharedDraco?.dispose();
      sharedKtx2?.dispose();
    } catch {
      // ignore disposal errors on context loss
    }
    sharedDraco = null;
    sharedKtx2 = null;
  };
}

export function attachLoadersToGLTF(gltfLoader) {
  if (!gltfLoader) return;
  if (sharedDraco) gltfLoader.setDRACOLoader(sharedDraco);
  if (sharedKtx2) gltfLoader.setKTX2Loader(sharedKtx2);
}

/**
 * Recursively disposes geometries, materials, and texture maps on scene unmount.
 */
export function disposeSceneResources(root) {
  if (!root || typeof root.traverse !== 'function') return;
  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === 'function') {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        for (const val of Object.values(m)) {
          if (val && typeof val === 'object' && typeof val.dispose === 'function') {
            val.dispose();
          }
        }
        if (typeof m.dispose === 'function') m.dispose();
      }
    }
  });
}
