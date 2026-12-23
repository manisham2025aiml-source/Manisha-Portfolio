import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  GodRays,
  HueSaturation,
  Noise,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { QUALITY_PRESETS } from '../theme';
import { useGameStore } from '../store/gameStore';
import { ghostRuntime } from './haunted/ghostRuntime';

export default function Effects({ quality, sunMesh }) {
  const preset = QUALITY_PRESETS[quality] || QUALITY_PRESETS.medium;
  const zone = useGameStore((s) => s.zone);
  const fear = useGameStore((s) => s.fear);
  const reduceScares = useGameStore((s) => s.reduceScares);
  const reduceMotion = useGameStore((s) => s.reduceMotion);

  const caEffectRef = useRef(null);
  const caOffset = useMemo(() => new THREE.Vector2(0, 0), []);

  useFrame((state) => {
    const eff = caEffectRef.current;
    if (!eff || !eff.offset) return;
    const store = useGameStore.getState();

    if (store.zone !== 'haunted' || store.reduceScares || store.reduceMotion) {
      eff.offset.set(0, 0);
      return;
    }

    if (store.playerTrapState === 'CAUGHT') {
      eff.offset.set(0.011, 0.007);
      return;
    }

    if (store.playerTrapState === 'STRUGGLE') {
      const p = Math.max(0, 0.003 + Math.sin(state.clock.elapsedTime * 18) * 0.002);
      eff.offset.set(p, p * 0.6);
      return;
    }

    // Subtle chromatic aberration pulse when ghosts are nearby
    const dist = Number.isFinite(ghostRuntime.nearestGhostDist) ? ghostRuntime.nearestGhostDist : 99;
    if (dist < 11) {
      const proximity = Math.max(0, Math.min(1, (11 - dist) / 11));
      const pulse = Math.max(0, (0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 4.2)) * proximity * 0.004);
      eff.offset.set(pulse, pulse * 0.55);
    } else {
      eff.offset.set(0, 0);
    }
  });

  const safeFear = Number.isFinite(fear) ? Math.max(0, Math.min(100, fear)) : 0;
  const vignetteDarkness =
    zone === 'haunted' ? 0.22 + (safeFear / 100) * 0.44 : 0.12;

  if (!preset.bloom && !preset.colorGrading && !preset.godRays && zone !== 'haunted') {
    return null;
  }

  return (
    <EffectComposer multisampling={0}>
      {zone !== 'haunted' && preset.godRays && sunMesh && (
        <GodRays
          sun={sunMesh}
          samples={24}
          density={0.86}
          decay={0.9}
          weight={0.11}
          exposure={0.16}
          clampMax={0.85}
          blur
        />
      )}

      {preset.bloom && (
        <Bloom
          mipmapBlur
          luminanceThreshold={0.96}
          luminanceSmoothing={0.22}
          intensity={0.22}
        />
      )}

      {preset.colorGrading && (
        <HueSaturation hue={0} saturation={0.03} />
      )}

      {/* Film Grain & Chromatic Aberration strictly in Haunted House */}
      {zone === 'haunted' && (
        <Noise
          premultiply
          blendFunction={BlendFunction.SOFT_LIGHT}
          opacity={reduceScares || reduceMotion ? 0.1 : 0.22}
        />
      )}

      {zone === 'haunted' && (
        <ChromaticAberration
          ref={caEffectRef}
          offset={caOffset}
          radialModulation={false}
          modulationOffset={0}
        />
      )}

      <Vignette eskil={false} offset={0.26} darkness={vignetteDarkness} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
