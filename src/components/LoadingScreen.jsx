import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion } from 'framer-motion';
import { SUNSET_COLORS } from '../theme';

const GONDOLA_COLORS = [
  SUNSET_COLORS.hotPink,
  SUNSET_COLORS.electricViolet,
  SUNSET_COLORS.aquaTeal,
  SUNSET_COLORS.sunnyGold,
  SUNSET_COLORS.coral,
  SUNSET_COLORS.cyan,
  SUNSET_COLORS.royalPurple,
  SUNSET_COLORS.sunnyGold,
];

function FerrisWheel3D() {
  const wheelRef = useRef(null);

  useFrame((state, delta) => {
    if (wheelRef.current) {
      wheelRef.current.rotation.z += delta * 0.72;
      wheelRef.current.parent.rotation.y = Math.sin(state.clock.elapsedTime * 0.65) * 0.28;
    }
  });

  return (
    <group position={[0, 0.15, 0]}>
      {/* Stationary 3D A-frame Stand */}
      <mesh position={[-0.78, -1.05, 0.18]} rotation={[0.08, 0, -0.34]}>
        <cylinderGeometry args={[0.06, 0.09, 2.35, 12]} />
        <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0.78, -1.05, 0.18]} rotation={[0.08, 0, 0.34]}>
        <cylinderGeometry args={[0.06, 0.09, 2.35, 12]} />
        <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[-0.78, -1.05, -0.18]} rotation={[-0.08, 0, -0.34]}>
        <cylinderGeometry args={[0.06, 0.09, 2.35, 12]} />
        <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0.78, -1.05, -0.18]} rotation={[-0.08, 0, 0.34]}>
        <cylinderGeometry args={[0.06, 0.09, 2.35, 12]} />
        <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0, -2.12, 0]}>
        <boxGeometry args={[2.75, 0.14, 0.9]} />
        <meshStandardMaterial
          color={SUNSET_COLORS.sunnyGold}
          emissive={SUNSET_COLORS.sunnyGold}
          emissiveIntensity={0.45}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>

      {/* Spinning 3D Wheel + Spokes + Glowing Gondolas */}
      <group ref={wheelRef}>
        {/* Front & Back Outer Rims */}
        {[0.24, -0.24].map((zOff, i) => (
          <mesh key={i} position={[0, 0, zOff]}>
            <torusGeometry args={[1.65, 0.055, 16, 48]} />
            <meshStandardMaterial
              color={SUNSET_COLORS.creamCard}
              emissive={SUNSET_COLORS.hotPink}
              emissiveIntensity={0.45}
              metalness={0.5}
              roughness={0.25}
            />
          </mesh>
        ))}

        {/* Inner Neon Gold Rim */}
        <mesh>
          <torusGeometry args={[1.05, 0.038, 12, 40]} />
          <meshStandardMaterial
            color={SUNSET_COLORS.sunnyGold}
            emissive={SUNSET_COLORS.sunnyGold}
            emissiveIntensity={0.75}
          />
        </mesh>

        {/* Central Glowing Hub */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.65, 24]} />
          <meshStandardMaterial
            color={SUNSET_COLORS.royalPurple}
            emissive={SUNSET_COLORS.cyan}
            emissiveIntensity={0.65}
            metalness={0.6}
            roughness={0.2}
          />
        </mesh>

        {/* 8 Spokes & Glowing Gondolas */}
        {GONDOLA_COLORS.map((color, idx) => {
          const angle = (idx / GONDOLA_COLORS.length) * Math.PI * 2;
          const x = Math.cos(angle) * 1.65;
          const y = Math.sin(angle) * 1.65;
          return (
            <group key={idx}>
              <mesh
                position={[x * 0.5, y * 0.5, 0]}
                rotation={[0, 0, angle + Math.PI / 2]}
              >
                <cylinderGeometry args={[0.022, 0.022, 1.65, 8]} />
                <meshStandardMaterial
                  color={SUNSET_COLORS.creamCard}
                  emissive={SUNSET_COLORS.peach}
                  emissiveIntensity={0.25}
                />
              </mesh>
              <mesh position={[x, y, 0]}>
                <sphereGeometry args={[0.22, 18, 16]} />
                <meshStandardMaterial
                  color={color}
                  emissive={color}
                  emissiveIntensity={0.85}
                  roughness={0.25}
                  metalness={0.2}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

export default function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const duration = prefersReduced ? 450 : 2200;
    const start = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        onComplete();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.45, ease: 'easeInOut' }}
      style={{
        background: `linear-gradient(155deg, ${SUNSET_COLORS.midnightPurple} 0%, ${SUNSET_COLORS.royalPurple} 26%, ${SUNSET_COLORS.hotPink} 58%, ${SUNSET_COLORS.coral} 80%, ${SUNSET_COLORS.peach} 100%)`,
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
      role="status"
      aria-label="Loading 3D Sunset World"
    >
      {/* Real 3D WebGL Animated Ferris Wheel */}
      <div className="h-56 w-56 sm:h-64 sm:w-64">
        <Canvas camera={{ position: [0, 0.1, 5.2], fov: 42 }} dpr={[1, 2]}>
          <ambientLight intensity={0.9} color={SUNSET_COLORS.peach} />
          <pointLight position={[3, 4, 4]} intensity={2.2} color={SUNSET_COLORS.sunnyGold} />
          <pointLight position={[-3, -2, 3]} intensity={1.4} color={SUNSET_COLORS.hotPink} />
          <FerrisWheel3D />
        </Canvas>
      </div>

      {/* Cream Light-Glass Banner */}
      <div className="glass-card mt-2 w-full max-w-md rounded-2xl px-6 py-4">
        <p className="font-heading text-xs font-bold uppercase tracking-[0.22em] text-[#2E1065] sm:text-sm">
          MANISHA M&apos;S AMUSEMENT UNIVERSE
        </p>
        <p className="mt-1.5 text-sm font-medium text-[#7C3AED]">
          Tip: Click anywhere to shoot a web
        </p>

        {/* Gradient Progress Bar */}
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full border border-[#7C3AED]/30 bg-[#F5F0FF]">
          <div
            style={{
              width: `${progress}%`,
              background: `linear-gradient(90deg, ${SUNSET_COLORS.royalPurple} 0%, ${SUNSET_COLORS.hotPink} 55%, ${SUNSET_COLORS.sunnyGold} 100%)`,
            }}
            className="h-full rounded-full transition-[width] duration-75"
          />
        </div>
        <p className="mt-2 font-mono text-xs font-semibold text-[#2E1065]/80">
          {Math.round(progress)}%
        </p>
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="btn-secondary mt-5 rounded-full px-5 py-2 font-heading text-xs font-bold uppercase tracking-widest"
      >
        Skip Intro
      </button>
    </motion.div>
  );
}
