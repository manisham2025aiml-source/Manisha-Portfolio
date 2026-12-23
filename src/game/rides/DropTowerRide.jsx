import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { SUNSET_COLORS } from '../../theme';
import { useGameStore } from '../../store/gameStore';
import { rideRuntime } from './rideRuntime';
import { setWindRush } from '../../utils/soundEngine';

export default function DropTowerRide() {
  const carRef = useRef(null);
  const beaconRef = useRef(null);
  const dropYRef = useRef(22.0);
  const dropVelRef = useRef(0);
  const towerCooldownRef = useRef(0);

  const screen = useGameStore((s) => s.screen);
  const dropPhase = useGameStore((s) => s.dropPhase);
  const dropRunId = useGameStore((s) => s.dropRunId);

  useEffect(() => {
    dropYRef.current = 22.0;
    dropVelRef.current = 0;
    rideRuntime.dropY = 22.0;
    rideRuntime.dropSpeed = 0;
  }, [dropRunId]);

  useFrame((state, delta) => {
    const store = useGameStore.getState();
    const t = state.clock.elapsedTime;

    if (beaconRef.current) {
      beaconRef.current.scale.setScalar(1 + Math.sin(t * 6) * 0.18);
    }

    // Detect if free-roaming player web-swings / zips onto the top Quiz Platform (y >= 19.6)
    if (store.screen === 'playing' && t > towerCooldownRef.current) {
      const p = store.playerPos;
      const distHoriz = Math.hypot(p[0] + 20, p[2] + 30);
      if (distHoriz < 5.5 && p[1] >= 19.8) {
        towerCooldownRef.current = t + 6.0;
        store.startDropTower();
      }
    }

    let y = dropYRef.current;

    if (store.screen === 'droptower_ride') {
      if (store.dropPhase === 'quiz') {
        y = THREE.MathUtils.damp(y, 22.0, 6, delta);
        dropVelRef.current = 0;
        rideRuntime.dropSpeed = 0;
      } else if (store.dropPhase === 'dropping') {
        // Real gravity free-fall -> magnetic cushion braking near bottom!
        if (y > 6.5) {
          dropVelRef.current = Math.min(28, dropVelRef.current + 26 * delta);
        } else {
          dropVelRef.current = Math.max(3.5, dropVelRef.current * Math.exp(-delta * 6.5));
        }
        y -= dropVelRef.current * delta;
        rideRuntime.dropSpeed = dropVelRef.current;
        setWindRush(true, Math.min(1, dropVelRef.current / 24), store.soundEnabled);

        if (y <= 2.6) {
          y = 2.6;
          dropVelRef.current = 0;
          rideRuntime.dropSpeed = 0;
          store.finishDropTower();
        }
      }
    } else {
      // Gentle scenic showcase ride when exploring outside
      const cycle = t % 9;
      if (cycle < 5) y = 2.6 + (cycle / 5) * 19.4;
      else if (cycle < 6.5) y = 22.0;
      else if (cycle < 7.3) {
        const k = (cycle - 6.5) / 0.8;
        y = 22.0 - k * k * 19.4;
      } else {
        y = 2.6;
      }
    }

    dropYRef.current = y;
    rideRuntime.dropY = y;
    if (carRef.current) carRef.current.position.y = y;
  });

  const isSeated = screen === 'droptower_ride' && dropPhase !== 'idle';

  return (
    <group position={[-20, 0, -30]} userData={{ attractionId: 'droptower' }}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[0.5, 4.2]} position={[0, 0.5, 0]} />
        <CuboidCollider args={[1.25, 13.5, 1.25]} position={[0, 13.5, 0]} />
        {/* Intermediate Web-Zip Ledges */}
        <CuboidCollider args={[2.2, 0.3, 2.2]} position={[0, 8.5, 2.8]} />
        <CuboidCollider args={[2.2, 0.3, 2.2]} position={[0, 14.5, 2.8]} />
        {/* Top Quiz Booth Deck Platform (y = 20.5) */}
        <CuboidCollider args={[3.4, 0.35, 3.4]} position={[0, 20.5, 0]} />

        <mesh position={[0, 0.5, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[4.2, 4.6, 1.0, 24]} />
          <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.5} />
        </mesh>
        <mesh position={[0, 13.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 27, 2.2]} />
          <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.52} metalness={0.12} />
        </mesh>

        {/* Zip-Step Platforms up the Tower */}
        {[8.5, 14.5].map((ly, i) => (
          <mesh key={i} position={[0, ly, 2.8]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 0.55, 4.4]} />
            <meshStandardMaterial
              color={SUNSET_COLORS.creamCard}
              emissive={SUNSET_COLORS.cyan}
              emissiveIntensity={0.18}
            />
          </mesh>
        ))}

        {/* Top Sky Quiz Deck & Glowing Quiz Booth */}
        <mesh position={[0, 20.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 0.65, 6.8]} />
          <meshStandardMaterial
            color={SUNSET_COLORS.creamCard}
            emissive={SUNSET_COLORS.electricViolet}
            emissiveIntensity={0.22}
          />
        </mesh>
        <mesh position={[0, 27.6, 0]} castShadow>
          <coneGeometry args={[2.0, 2.4, 8]} />
          <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} roughness={0.45} metalness={0.15} />
        </mesh>
      </RigidBody>

      {/* Glowing Top Quiz Booth Halo */}
      <mesh position={[0, 21.8, 2.6]}>
        <boxGeometry args={[3.2, 2.0, 1.4]} />
        <meshStandardMaterial
          color={SUNSET_COLORS.cyan}
          emissive={SUNSET_COLORS.cyan}
          emissiveIntensity={0.85}
          transparent
          opacity={0.75}
        />
      </mesh>

      <mesh ref={beaconRef} position={[0, 29.2, 0]}>
        <sphereGeometry args={[0.65, 16, 16]} />
        <meshStandardMaterial
          color={SUNSET_COLORS.cyan}
          emissive={SUNSET_COLORS.cyan}
          emissiveIntensity={1.45}
          toneMapped={false}
        />
      </mesh>

      {/* Drop Gondola Ring + Seated Character When Active */}
      <group ref={carRef} position={[0, 22.0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[2.5, 0.48, 12, 24]} />
          <meshStandardMaterial
            color={SUNSET_COLORS.hotPink}
            emissive={SUNSET_COLORS.hotPink}
            emissiveIntensity={0.55}
          />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[2.7, 2.7, 0.45, 24]} />
          <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} roughness={0.3} />
        </mesh>

        {isSeated && (
          <group position={[0, 0.85, 2.15]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.24, 0.4, 6, 10]} />
              <meshStandardMaterial color="#FFFAF5" />
            </mesh>
            <mesh position={[0, 0.45, 0]} castShadow>
              <sphereGeometry args={[0.22, 12, 12]} />
              <meshStandardMaterial color={SUNSET_COLORS.royalPurple} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}
