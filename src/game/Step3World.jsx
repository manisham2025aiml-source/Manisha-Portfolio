import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';
import { QUALITY_PRESETS, SUNSET_COLORS, theme } from '../theme';
import { useGameStore } from '../store/gameStore';
import { playSound, syncAmbience } from '../utils/soundEngine';
import { disposeSceneResources, initCompressedAssetLoaders } from '../utils/gltfLoaders';
import { disposeCachedTextures } from '../utils/proceduralTextures';
import SunsetSky from './SunsetSky';
import ParkWorldLayout from './park/ParkWorldLayout';
import ParkRidesAndStructures from './park/ParkRidesAndStructures';
import ParkStationsAndSigns from './park/ParkStationsAndSigns';
import Player from './Player';
import WebSystem from './WebSystem';
import CameraRig from './CameraRig';
import Effects from './Effects';

const LazyHauntedInterior = React.lazy(() => import('./haunted/HauntedInterior'));

const PARK_BG = new THREE.Color(SUNSET_COLORS.lilacBg);
const STORM_BG = new THREE.Color('#0E0720');
const HAUNTED_INDOOR_BG = new THREE.Color('#090414');
const PARK_FOG = new THREE.Color(theme.fog.color);
const STORM_FOG = new THREE.Color('#1B1035');
const HAUNTED_FOG = new THREE.Color('#130728');

const ROOM_FOG_DENSITY = {
  'Entrance Hall': [5, 30],
  Library: [4, 24],
  'Portrait Corridor': [3, 19],
  'Mirror Room': [3, 18],
  Study: [3.5, 22],
  Kitchen: [3, 18],
  Classroom: [4, 22],
  Basement: [2.2, 14.5],
};

function SceneContent({ emoteTestRef }) {
  const quality = useGameStore((s) => s.quality);
  const zone = useGameStore((s) => s.zone);
  const { scene } = useThree();
  const preset = QUALITY_PRESETS[quality] || QUALITY_PRESETS.medium;
  const [sunMesh, setSunMesh] = useState(null);

  useEffect(() => {
    return () => {
      disposeSceneResources(scene);
      disposeCachedTextures();
    };
  }, [scene]);

  const handWorldPosRef = useRef(new THREE.Vector3(0, 2, 54));
  const activeWebRef = useRef(null);
  const yawRef = useRef(0);
  const dirTarget = useMemo(() => new THREE.Object3D(), []);

  const bgColorRef = useRef(null);
  const fogRef = useRef(null);
  const hemiRef = useRef(null);
  const ambRef = useRef(null);
  const dirRef = useRef(null);
  const lightningRef = useRef(null);
  const nextLightningRef = useRef(6);
  const lightningFlashRef = useRef(0);
  const stormAudioActiveRef = useRef(false);

  useFrame((state, delta) => {
    const store = useGameStore.getState();
    const isHaunted = store.zone === 'haunted';
    const hillStorm = isHaunted
      ? 1
      : THREE.MathUtils.clamp((-46 - store.playerPos[2]) / 20, 0, 1);

    // Park music fades out cleanly as player climbs Haunted Hill
    if (store.zone === 'park') {
      const wantStormAudio = hillStorm > 0.45;
      if (wantStormAudio !== stormAudioActiveRef.current) {
        stormAudioActiveRef.current = wantStormAudio;
        syncAmbience(store.soundEnabled, wantStormAudio ? 'haunted' : 'park', store.reduceScares);
      }
    } else {
      stormAudioActiveRef.current = true;
    }

    // Periodic Thunder & Lightning outside / windows during storm (respects Reduce Scares)
    let flash = 0;
    if ((hillStorm > 0.35 || isHaunted) && !store.reduceScares) {
      const t = state.clock.elapsedTime;
      if (t >= nextLightningRef.current) {
        lightningFlashRef.current = 0.28;
        nextLightningRef.current = t + 7.5 + ((Math.sin(t * 7.3) * 0.5 + 0.5) * 4.5);
        playSound('thunder', store.soundEnabled, store.reduceScares);
      }
      if (lightningFlashRef.current > 0) {
        lightningFlashRef.current = Math.max(0, lightningFlashRef.current - delta);
        flash = lightningFlashRef.current * 4.2;
      }
    } else {
      lightningFlashRef.current = 0;
    }

    if (lightningRef.current) {
      lightningRef.current.intensity = flash * 3.5;
    }

    if (bgColorRef.current) {
      if (isHaunted) {
        bgColorRef.current.lerp(HAUNTED_INDOOR_BG, 0.2);
      } else {
        bgColorRef.current.lerpColors(PARK_BG, STORM_BG, hillStorm);
      }
      if (flash > 0.1) bgColorRef.current.offsetL(0.08 * flash);
    }

    if (fogRef.current) {
      if (isHaunted) {
        fogRef.current.color.lerp(HAUNTED_FOG, 0.2);
        const [roomNear, roomFar] = ROOM_FOG_DENSITY[store.hauntedRoomName] || [4, 24];
        const targetNear = store.reduceScares ? roomNear + 4 : roomNear;
        const targetFar = store.reduceScares ? roomFar + 14 : roomFar;
        fogRef.current.near = THREE.MathUtils.damp(fogRef.current.near, targetNear, 3.5, delta);
        fogRef.current.far = THREE.MathUtils.damp(fogRef.current.far, targetFar, 3.5, delta);
      } else {
        fogRef.current.color.lerpColors(PARK_FOG, STORM_FOG, hillStorm);
        fogRef.current.near = THREE.MathUtils.lerp(55, 16, hillStorm);
        fogRef.current.far = THREE.MathUtils.lerp(200, 92, hillStorm);
      }
    }

    if (hemiRef.current) {
      hemiRef.current.intensity = isHaunted ? 0.25 : THREE.MathUtils.lerp(0.58, 0.32, hillStorm);
    }
    if (ambRef.current) {
      ambRef.current.intensity = isHaunted ? 0.2 : THREE.MathUtils.lerp(0.28, 0.2, hillStorm);
    }
    if (dirRef.current) {
      dirRef.current.intensity = isHaunted ? 0.18 : THREE.MathUtils.lerp(1.45, 0.5, hillStorm);
      const [px, py, pz] = store.playerPos;
      dirRef.current.position.set(px + 22, py + 26, pz - 24);
      dirTarget.position.set(px, py, pz);
      dirTarget.updateMatrixWorld();
    }
  });

  return (
    <>
      <color ref={bgColorRef} attach="background" args={[SUNSET_COLORS.lilacBg]} />
      <fog ref={fogRef} attach="fog" args={[theme.fog.color, 55, 200]} />

      {/* Warm peach-to-lavender hemisphere bounce so shadows stay light lilac, never pure black */}
      <hemisphereLight
        ref={hemiRef}
        args={['#FDBA74', '#C4B5FD', 0.58]}
      />
      <ambientLight ref={ambRef} color="#FFFAF5" intensity={0.28} />
      <directionalLight ref={lightningRef} position={[12, 30, -60]} color="#E0F2FE" intensity={0} />

      {/* Tight Player-Following Sun Directional Light with Anti-Acne Bias */}
      <primitive object={dirTarget} />
      <directionalLight
        ref={dirRef}
        target={dirTarget}
        position={[22, 28, 30]}
        color="#FFE4C4"
        intensity={1.45}
        castShadow={preset.shadows}
        shadow-mapSize={[preset.shadowMapSize, preset.shadowMapSize]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.05}
        shadow-camera-near={2}
        shadow-camera-far={95}
        shadow-camera-left={-36}
        shadow-camera-right={36}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
      />

      {/* Full 360° Procedural Sunset Environment Map (Zero black cubemap voids, zero external HDR fetch) */}
      <Environment resolution={256} frames={1} environmentIntensity={0.62}>
        <mesh scale={100}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial color="#FDE8D4" side={THREE.BackSide} />
        </mesh>
        <Lightformer
          form="ring"
          intensity={2.4}
          color={SUNSET_COLORS.sunnyGold}
          position={[0, 14, -30]}
          scale={28}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#FDBA74"
          position={[-24, 12, 14]}
          scale={[45, 16, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#DDD6FE"
          position={[0, 26, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[60, 60, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#E9D5FF"
          position={[0, -14, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[60, 60, 1]}
        />
      </Environment>

      {zone !== 'haunted' && <SunsetSky quality={quality} onSunReady={setSunMesh} />}

      <Physics key={zone} gravity={[0, -24, 0]}>
        {zone === 'haunted' ? (
          <Suspense fallback={null}>
            <LazyHauntedInterior />
          </Suspense>
        ) : (
          <>
            <ParkWorldLayout quality={quality} />
            <ParkRidesAndStructures />
            <ParkStationsAndSigns />
          </>
        )}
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

export default function Step3World({ emoteTestRef }) {
  const quality = useGameStore((s) => s.quality);
  const preset = QUALITY_PRESETS[quality] || QUALITY_PRESETS.medium;

  return (
    <div className="h-full w-full">
      <Canvas
        dpr={preset.dpr}
        shadows="soft"
        camera={{ position: [0, 7.5, 66], fov: 55, near: 0.25, far: 340 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          const cleanupLoaders = initCompressedAssetLoaders(gl);
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            cleanupLoaders();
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
