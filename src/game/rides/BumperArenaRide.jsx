import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { SUNSET_COLORS } from '../../theme';
import { useGameStore } from '../../store/gameStore';
import { rideRuntime } from './rideRuntime';
import { getNeonSignTexture } from '../../utils/proceduralTextures';
import { playSound } from '../../utils/soundEngine';

const ARENA_CENTER = [-36, 0, -18];
const HALF_W = 8.6;
const HALF_D = 6.8;

const CHIP_POSITIONS = [
  [-6.2, -4.5],
  [0, -4.8],
  [6.2, -4.5],
  [-6.5, 0.5],
  [6.5, 0.5],
  [-5.5, 4.6],
  [0, 4.8],
  [5.5, 4.6],
];

export default function BumperArenaRide() {
  const bumperTex = useMemo(
    () => getNeonSignTexture('BUMPER ARENA · ACHIEVEMENT 03', 'COLLECT 8 CHIPS IN 60S', SUNSET_COLORS.cyan),
    []
  );

  const screen = useGameStore((s) => s.screen);
  const bumperPhase = useGameStore((s) => s.bumperPhase);
  const bumperRunId = useGameStore((s) => s.bumperRunId);

  const playerCarRef = useRef(null);
  const aiCarRefs = [useRef(null), useRef(null), useRef(null)];
  const chipRefs = useRef([]);
  const keysRef = useRef({});
  const bumpCooldownRef = useRef(0);
  const timerAccRef = useRef(0);

  const playerPhysRef = useRef({ x: 0, z: 4.0, vx: 0, vz: 0, yaw: Math.PI });
  const aiPhysRef = useRef([
    { x: -5, z: -3, vx: 4.2, vz: 3.1, yaw: 0.6 },
    { x: 5, z: -2.5, vx: -3.8, vz: 3.6, yaw: -0.9 },
    { x: 0, z: 0, vx: 3.5, vz: -4.2, yaw: 2.1 },
  ]);

  const [collectedIds, setCollectedIds] = useState([]);

  useEffect(() => {
    const down = (e) => {
      keysRef.current[e.code] = true;
    };
    const up = (e) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    setCollectedIds([]);
    timerAccRef.current = 0;
    playerPhysRef.current = { x: 0, z: 4.0, vx: 0, vz: 0, yaw: Math.PI };
    aiPhysRef.current = [
      { x: -5, z: -3, vx: 4.2, vz: 3.1, yaw: 0.6 },
      { x: 5, z: -2.5, vx: -3.8, vz: 3.6, yaw: -0.9 },
      { x: 0, z: 0, vx: 3.5, vz: -4.2, yaw: 2.1 },
    ];
    rideRuntime.bumperPos.set(ARENA_CENTER[0], 0.9, ARENA_CENTER[2] + 4.0);
    rideRuntime.bumperYaw = Math.PI;
  }, [bumperRunId]);

  useFrame((state, delta) => {
    const store = useGameStore.getState();
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Spin energy chips smoothly
    chipRefs.current.forEach((chip, i) => {
      if (chip) {
        chip.rotation.y += dt * 2.6;
        chip.position.y = 1.25 + Math.sin(t * 3.5 + i) * 0.16;
      }
    });

    const isActive = store.screen === 'bumper_ride' && store.bumperPhase === 'playing';

    if (isActive) {
      // 60-second countdown timer
      timerAccRef.current += dt;
      if (timerAccRef.current >= 1.0) {
        timerAccRef.current -= 1.0;
        const nextSec = Math.max(0, store.bumperTimeLeft - 1);
        store.setBumperTimeLeft(nextSec);
        if (nextSec <= 0) {
          store.finishBumperArena();
          return;
        }
      }

      // Player bumper car WASD driving physics
      const keys = keysRef.current;
      const throttle =
        (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
        (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
      const steer =
        (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) -
        (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);

      const pCar = playerPhysRef.current;
      pCar.yaw += steer * dt * 2.8;
      const accel = 18.0;
      pCar.vx += Math.sin(pCar.yaw) * throttle * accel * dt;
      pCar.vz += Math.cos(pCar.yaw) * throttle * accel * dt;
      pCar.vx *= Math.exp(-dt * 2.2);
      pCar.vz *= Math.exp(-dt * 2.2);
      pCar.x += pCar.vx * dt;
      pCar.z += pCar.vz * dt;

      // Elastic Arena Boundary Wall Bounces
      if (pCar.x > HALF_W) {
        pCar.x = HALF_W;
        pCar.vx = -Math.abs(pCar.vx) * 0.85 - 1.5;
      } else if (pCar.x < -HALF_W) {
        pCar.x = -HALF_W;
        pCar.vx = Math.abs(pCar.vx) * 0.85 + 1.5;
      }
      if (pCar.z > HALF_D) {
        pCar.z = HALF_D;
        pCar.vz = -Math.abs(pCar.vz) * 0.85 - 1.5;
      } else if (pCar.z < -HALF_D) {
        pCar.z = -HALF_D;
        pCar.vz = Math.abs(pCar.vz) * 0.85 + 1.5;
      }

      // AI bumper cars + Elastic Physics Collisions with Player Car & Arena Walls
      const cars = [pCar, ...aiPhysRef.current];
      aiPhysRef.current.forEach((ai, idx) => {
        ai.vx += Math.sin(t * 0.9 + idx * 2) * 3.2 * dt;
        ai.vz += Math.cos(t * 1.1 + idx * 1.7) * 3.2 * dt;
        const sp = Math.hypot(ai.vx, ai.vz);
        if (sp > 7.5) {
          ai.vx = (ai.vx / sp) * 7.5;
          ai.vz = (ai.vz / sp) * 7.5;
        }
        ai.x += ai.vx * dt;
        ai.z += ai.vz * dt;

        if (ai.x > HALF_W) {
          ai.x = HALF_W;
          ai.vx = -Math.abs(ai.vx);
        } else if (ai.x < -HALF_W) {
          ai.x = -HALF_W;
          ai.vx = Math.abs(ai.vx);
        }
        if (ai.z > HALF_D) {
          ai.z = HALF_D;
          ai.vz = -Math.abs(ai.vz);
        } else if (ai.z < -HALF_D) {
          ai.z = -HALF_D;
          ai.vz = Math.abs(ai.vz);
        }
        ai.yaw = Math.atan2(ai.vx, ai.vz);
      });

      // Circle-circle bumper bounce collisions
      const minSep = 2.05;
      for (let i = 0; i < cars.length; i++) {
        for (let j = i + 1; j < cars.length; j++) {
          const a = cars[i];
          const b = cars[j];
          const dx = b.x - a.x;
          const dz = b.z - a.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.001 && dist < minSep) {
            const nx = dx / dist;
            const nz = dz / dist;
            const overlap = (minSep - dist) * 0.52;
            a.x -= nx * overlap;
            a.z -= nz * overlap;
            b.x += nx * overlap;
            b.z += nz * overlap;

            const bounce = 5.5;
            a.vx -= nx * bounce;
            a.vz -= nz * bounce;
            b.vx += nx * bounce;
            b.vz += nz * bounce;

            if (i === 0 && t > bumpCooldownRef.current) {
              bumpCooldownRef.current = t + 0.25;
              playSound('chainClack', store.soundEnabled);
            }
          }
        }
      }

      // Check Chip Collection
      CHIP_POSITIONS.forEach(([cx, cz], idx) => {
        if (collectedIds.includes(idx)) return;
        if (Math.hypot(pCar.x - cx, pCar.z - cz) < 2.15) {
          setCollectedIds((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
          store.collectBumperChip();
        }
      });

      if (playerCarRef.current) {
        playerCarRef.current.position.set(pCar.x, 0.9, pCar.z);
        playerCarRef.current.rotation.y = pCar.yaw;
      }
      rideRuntime.bumperPos.set(ARENA_CENTER[0] + pCar.x, 0.9, ARENA_CENTER[2] + pCar.z);
      rideRuntime.bumperYaw = pCar.yaw;
    } else {
      // Passive ambient bumper car motion when exploring park
      aiPhysRef.current.forEach((ai, i) => {
        const a = t * (0.85 + i * 0.25) + i * 1.5;
        ai.x = Math.cos(a) * 5.2;
        ai.z = Math.sin(a * 1.3) * 4.2;
        ai.yaw = -a;
      });
    }

    aiPhysRef.current.forEach((ai, i) => {
      const m = aiCarRefs[i].current;
      if (m) {
        m.position.set(ai.x, 0.9, ai.z);
        m.rotation.y = ai.yaw;
      }
    });
  });

  const isPlayerInCar = screen === 'bumper_ride' && bumperPhase !== 'idle';

  return (
    <group position={ARENA_CENTER} userData={{ attractionId: 'bumper' }}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[10.5, 0.35, 8.5]} position={[0, 0.35, 0]} />
        <CuboidCollider args={[10.8, 0.45, 8.8]} position={[0, 7.6, 0]} />
        {[
          [-9.6, -7.6],
          [9.6, -7.6],
          [-9.6, 7.6],
          [9.6, 7.6],
        ].map(([px, pz], idx) => (
          <CylinderCollider key={idx} args={[3.6, 0.32]} position={[px, 3.6, pz]} />
        ))}

        {/* Expanded Neon Bumper Floor */}
        <mesh position={[0, 0.35, 0]} receiveShadow>
          <boxGeometry args={[21, 0.7, 17]} />
          <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.55} metalness={0.1} />
        </mesh>
        {/* Glowing Curb Bumper Rails */}
        <mesh position={[0, 0.88, -8.2]}>
          <boxGeometry args={[20.8, 0.45, 0.5]} />
          <meshStandardMaterial color={SUNSET_COLORS.cyan} emissive={SUNSET_COLORS.cyan} emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[0, 0.88, 8.2]}>
          <boxGeometry args={[20.8, 0.45, 0.5]} />
          <meshStandardMaterial color={SUNSET_COLORS.hotPink} emissive={SUNSET_COLORS.hotPink} emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[-10.2, 0.88, 0]}>
          <boxGeometry args={[0.5, 0.45, 16.8]} />
          <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} emissive={SUNSET_COLORS.sunnyGold} emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[10.2, 0.88, 0]}>
          <boxGeometry args={[0.5, 0.45, 16.8]} />
          <meshStandardMaterial color={SUNSET_COLORS.electricViolet} emissive={SUNSET_COLORS.electricViolet} emissiveIntensity={0.65} />
        </mesh>

        {/* Pavilion Pillars & Illuminated Roof */}
        {[
          [-9.6, -7.6],
          [9.6, -7.6],
          [-9.6, 7.6],
          [9.6, 7.6],
        ].map(([px, pz], idx) => (
          <mesh key={idx} position={[px, 3.8, pz]} castShadow>
            <cylinderGeometry args={[0.3, 0.35, 7.4, 10]} />
            <meshStandardMaterial color={SUNSET_COLORS.creamCard} />
          </mesh>
        ))}
        <mesh position={[0, 7.6, 0]} castShadow>
          <boxGeometry args={[21.6, 0.9, 17.6]} />
          <meshStandardMaterial color={SUNSET_COLORS.royalPurple} emissive={SUNSET_COLORS.hotPink} emissiveIntensity={0.28} />
        </mesh>
      </RigidBody>

      <mesh position={[0, 7.65, 8.85]}>
        <planeGeometry args={[12.4, 1.5]} />
        <meshStandardMaterial map={bumperTex} emissive="#FFFFFF" emissiveMap={bumperTex} emissiveIntensity={0.9} />
      </mesh>

      {/* Player Bumper Car */}
      {isPlayerInCar && (
        <group ref={playerCarRef} position={[0, 0.9, 4]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.98, 1.15, 0.56, 16]} />
            <meshStandardMaterial color={SUNSET_COLORS.royalPurple} emissive={SUNSET_COLORS.cyan} emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[0, 0.48, -0.1]}>
            <sphereGeometry args={[0.25, 12, 12]} />
            <meshStandardMaterial color="#FFFAF5" />
          </mesh>
        </group>
      )}

      {/* 3 AI Bumper Cars */}
      {[SUNSET_COLORS.hotPink, SUNSET_COLORS.sunnyGold, SUNSET_COLORS.aquaTeal].map((col, idx) => (
        <group key={idx} ref={aiCarRefs[idx]} position={[0, 0.9, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.95, 1.1, 0.55, 14]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.45} />
          </mesh>
        </group>
      ))}

      {/* 8 Glowing Collectible Energy Chips (visible during active Bumper game) */}
      {isPlayerInCar &&
        CHIP_POSITIONS.map(([cx, cz], idx) => {
          if (collectedIds.includes(idx)) return null;
          return (
            <mesh
              key={idx}
              ref={(el) => {
                chipRefs.current[idx] = el;
              }}
              position={[cx, 1.25, cz]}
            >
              <octahedronGeometry args={[0.48, 0]} />
              <meshStandardMaterial
                color={SUNSET_COLORS.cyan}
                emissive={SUNSET_COLORS.sunnyGold}
                emissiveIntensity={1.35}
                toneMapped={false}
              />
            </mesh>
          );
        })}
    </group>
  );
}
