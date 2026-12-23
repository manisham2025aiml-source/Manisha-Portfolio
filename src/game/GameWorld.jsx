import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from './store';
import Park from './Park';
import HauntedInterior from './HauntedHouse/HauntedInterior';
import Player from './Player';
import WebSystem from './WebSystem';
import CameraRig from './CameraRig';
import Effects from './Effects';
import { syncAmbience } from '../utils/soundEngine';

class WebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#F5F0FF] p-6 text-center">
          <h2 className="font-serifDisplay text-2xl font-bold text-[#2E1065]">
            3D WebGL Renderer Unavailable
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#2E1065]">
            Switching to Classic Portfolio Mode keeps every project, achievement, and resume link accessible.
          </p>
          <button
            type="button"
            onClick={this.props.onClassic}
            className="btn-primary mt-5 rounded-xl px-6 py-3 font-heading text-sm font-bold uppercase"
          >
            Open Classic Portfolio Mode
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function GameWorld() {
  const screen = useGameStore((s) => s.screen);
  const zone = useGameStore((s) => s.zone);
  const quality = useGameStore((s) => s.quality);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const reduceScares = useGameStore((s) => s.reduceScares);
  const switchToClassic = useGameStore((s) => s.switchToClassic);

  const handWorldPosRef = useRef(new THREE.Vector3(0, 2, 32));
  const activeWebRef = useRef(null);
  const yawRef = useRef(Math.PI);

  useEffect(() => {
    syncAmbience(soundEnabled, zone, reduceScares);
  }, [soundEnabled, zone, reduceScares]);

  const physicsPaused = ['panel', 'map', 'paused', 'horror_warning', 'victory'].includes(screen);
  const dpr = quality === 'low' ? [1, 1.1] : quality === 'medium' ? [1, 1.4] : [1, 1.8];

  return (
    <WebGLErrorBoundary onClassic={switchToClassic}>
      <Canvas
        shadows={quality !== 'low'}
        dpr={dpr}
        camera={{ position: [0, 10, 50], fov: 55 }}
        gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
        className="h-full w-full touch-none select-none"
      >
        <Suspense fallback={null}>
          <Physics gravity={[0, -22, 0]} paused={physicsPaused}>
            {zone === 'haunted' ? <HauntedInterior /> : <Park />}
            <Player
              handWorldPosRef={handWorldPosRef}
              activeWebRef={activeWebRef}
              yawRef={yawRef}
            />
          </Physics>
          <WebSystem handWorldPosRef={handWorldPosRef} activeWebRef={activeWebRef} />
          <CameraRig yawRef={yawRef} />
          <Effects />
        </Suspense>
      </Canvas>
    </WebGLErrorBoundary>
  );
}
