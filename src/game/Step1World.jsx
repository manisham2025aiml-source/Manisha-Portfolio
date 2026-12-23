import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { QUALITY_PRESETS, SUNSET_COLORS, theme } from '../theme';
import { useGameStore } from '../store/gameStore';
import SunsetSky from './SunsetSky';
import GroundPlane from './GroundPlane';
import Effects from './Effects';

function SceneContent() {
  const quality = useGameStore((s) => s.quality);
  const screen = useGameStore((s) => s.screen);
  const preset = QUALITY_PRESETS[quality] || QUALITY_PRESETS.medium;
  const [sunMesh, setSunMesh] = useState(null);

  return (
    <>
      <color attach="background" args={[SUNSET_COLORS.lilacBg]} />
      <fog attach="fog" args={[theme.fog.color, theme.fog.near, theme.fog.far]} />

      {/* Purple-tinted ambient/sky bounce so shadows tint purple against warm sunset highlights */}
      <hemisphereLight
        args={[SUNSET_COLORS.hotPink, SUNSET_COLORS.royalPurple, 0.9]}
      />
      <ambientLight color={SUNSET_COLORS.electricViolet} intensity={0.42} />

      {/* Low golden-hour sun casting long purple-tinted soft shadows */}
      <directionalLight
        position={[16, 13.5, -76]}
        color={SUNSET_COLORS.peach}
        intensity={2.65}
        castShadow={preset.shadows}
        shadow-mapSize={[preset.shadowMapSize, preset.shadowMapSize]}
        shadow-bias={-0.0004}
        shadow-camera-near={5}
        shadow-camera-far={185}
        shadow-camera-left={-48}
        shadow-camera-right={48}
        shadow-camera-top={48}
        shadow-camera-bottom={-48}
      />

      {/* Procedural Sunset Environment Reflections (zero external HDR fetch) */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="ring"
          intensity={2.2}
          color={SUNSET_COLORS.sunnyGold}
          position={[0, 12, -30]}
          scale={22}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color={SUNSET_COLORS.hotPink}
          position={[-20, 14, 10]}
          scale={[30, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color={SUNSET_COLORS.royalPurple}
          position={[0, 22, 18]}
          scale={[35, 14, 1]}
        />
      </Environment>

      <SunsetSky quality={quality} onSunReady={setSunMesh} />
      <GroundPlane quality={quality} />

      {/* Temporary Orbit Camera for Step 1 (Character & Third-Person Follow arrive in Step 2) */}
      <OrbitControls
        makeDefault
        target={[0, 2.2, -10]}
        enableDamping
        dampingFactor={0.06}
        enablePan
        autoRotate={screen === 'start'}
        autoRotateSpeed={0.35}
        minPolarAngle={0.18}
        maxPolarAngle={Math.PI * 0.482}
        minDistance={7}
        maxDistance={72}
      />

      <Effects quality={quality} sunMesh={sunMesh} />
    </>
  );
}

export default function Step1World() {
  const quality = useGameStore((s) => s.quality);
  const preset = QUALITY_PRESETS[quality] || QUALITY_PRESETS.medium;

  return (
    <div className="h-full w-full">
      <Canvas
        key={`canvas-${quality}`}
        dpr={preset.dpr}
        shadows={preset.shadows ? 'soft' : false}
        camera={{ position: [0, 7.5, 26], fov: 55, near: 0.25, far: 300 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  );
}
