import { Suspense, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';
import { QUALITY_PRESETS, SUNSET_COLORS, theme } from '../theme';
import { useGameStore } from '../store/gameStore';
import SunsetSky from './SunsetSky';
import GroundPlane from './GroundPlane';
import TestObstacles from './TestObstacles';
import Player from './Player';
import WebSystem from './WebSystem';
import CameraRig from './CameraRig';
import Effects from './Effects';

function SceneContent({ emoteTestRef }) {
  const quality = useGameStore((s) => s.quality);
  const preset = QUALITY_PRESETS[quality] || QUALITY_PRESETS.medium;
  const [sunMesh, setSunMesh] = useState(null);

  const handWorldPosRef = useRef(new THREE.Vector3(0, 2, 22));
  const activeWebRef = useRef(null);
  const yawRef = useRef(0);

  return (
    <>
      <color attach="background" args={[SUNSET_COLORS.lilacBg]} />
      <fog attach="fog" args={[theme.fog.color, theme.fog.near, theme.fog.far]} />

      {/* Purple-tinted ambient & hemisphere bounce for cool sunset shadows */}
      <hemisphereLight
        args={[SUNSET_COLORS.hotPink, SUNSET_COLORS.royalPurple, 0.92]}
      />
      <ambientLight color={SUNSET_COLORS.electricViolet} intensity={0.42} />

      {/* Warm golden-hour sunlight casting long purple-tinted soft shadows */}
      <directionalLight
        position={[18, 15, -76]}
        color={SUNSET_COLORS.peach}
        intensity={2.65}
        castShadow={preset.shadows}
        shadow-mapSize={[preset.shadowMapSize, preset.shadowMapSize]}
        shadow-bias={-0.0004}
        shadow-camera-near={5}
        shadow-camera-far={190}
        shadow-camera-left={-55}
        shadow-camera-right={55}
        shadow-camera-top={55}
        shadow-camera-bottom={-55}
      />

      {/* Procedural Sunset Environment Reflections */}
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
          intensity={1.5}
          color={SUNSET_COLORS.hotPink}
          position={[-20, 14, 10]}
          scale={[30, 10, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color={SUNSET_COLORS.royalPurple}
          position={[0, 22, 18]}
          scale={[35, 14, 1]}
        />
      </Environment>

      <SunsetSky quality={quality} onSunReady={setSunMesh} />

      <Physics gravity={[0, -24, 0]}>
        <GroundPlane quality={quality} />
        <TestObstacles />
        <Player
          handWorldPosRef={handWorldPosRef}
          activeWebRef={activeWebRef}
          yawRef={yawRef}
          emoteTestRef={emoteTestRef}
        />
      </Physics>

      <WebSystem
        handWorldPosRef={handWorldPosRef}
        activeWebRef={activeWebRef}
      />
      <CameraRig yawRef={yawRef} />
      <Effects quality={quality} sunMesh={sunMesh} />
    </>
  );
}

export default function Step2World({ emoteTestRef }) {
  const quality = useGameStore((s) => s.quality);
  const preset = QUALITY_PRESETS[quality] || QUALITY_PRESETS.medium;

  return (
    <div className="h-full w-full">
      <Canvas
        dpr={preset.dpr}
        shadows="soft"
        camera={{ position: [0, 5.5, 32], fov: 55, near: 0.25, far: 300 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        }}
      >
        <Suspense fallback={null}>
          <SceneContent emoteTestRef={emoteTestRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}
