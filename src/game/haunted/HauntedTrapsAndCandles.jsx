import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import {
  HAUNTED_CHECKPOINT_CANDLES,
  HAUNTED_PENDULUMS,
  HAUNTED_TRAPS,
} from './hauntedLayout';
import { ghostRuntime } from './ghostRuntime';
import { playSound } from '../../utils/soundEngine';

function TrapProp({ trap, activeDrop }) {
  const ref = useRef(null);

  useFrame((state) => {
    if (!ref.current) return;
    if (trap.kind === 'floorboard' || trap.kind === 'trapdoor') {
      // Subtle warning vibration clue before drop
      ref.current.position.y =
        trap.pos[1] + (activeDrop ? -0.15 : Math.sin(state.clock.elapsedTime * 22 + trap.pos[0]) * 0.012);
      ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, activeDrop ? 1.15 : 0, 10, 0.05);
    }
  });

  if (trap.kind === 'sticky_web') {
    return (
      <group position={trap.pos} raycast={() => null}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.15, 1.15, 8]} />
          <meshBasicMaterial color="#E0F2FE" transparent opacity={0.55} wireframe />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0.4]}>
          <circleGeometry args={[0.95, 8]} />
          <meshBasicMaterial color="#BAE6FD" transparent opacity={0.22} />
        </mesh>
      </group>
    );
  }

  if (trap.kind === 'tar') {
    return (
      <group position={trap.pos} raycast={() => null}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.15, 18]} />
          <meshStandardMaterial color="#05030A" roughness={0.12} metalness={0.65} />
        </mesh>
        <mesh position={[0.25, 0.06, -0.2]}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshStandardMaterial color="#1E1B4B" roughness={0.1} metalness={0.8} />
        </mesh>
      </group>
    );
  }

  if (trap.kind === 'snare') {
    return (
      <group position={trap.pos} raycast={() => null}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.72, 0.045, 6, 20]} />
          <meshStandardMaterial color="#B45309" emissive="#EC4899" emissiveIntensity={0.35} roughness={0.8} />
        </mesh>
      </group>
    );
  }

  if (trap.kind === 'clamp') {
    return (
      <group position={trap.pos} raycast={() => null}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.58, 0.07, 6, 12]} />
          <meshStandardMaterial color="#64748B" metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.05, 8]} />
          <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.6} />
        </mesh>
      </group>
    );
  }

  // Trapdoor or Collapsing Floorboard
  return (
    <group ref={ref} position={trap.pos}>
      <mesh>
        <boxGeometry args={[2.2, 0.09, 2.2]} />
        <meshStandardMaterial
          color={trap.kind === 'trapdoor' ? '#451A03' : '#572814'}
          emissive="#14B8A6"
          emissiveIntensity={0.18}
          roughness={0.9}
        />
      </mesh>
      {/* Iron Hatch Ring Clue */}
      <mesh position={[0.6, 0.07, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.16, 0.03, 6, 12]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.8} roughness={0.25} />
      </mesh>
    </group>
  );
}

function PendulumBlade({ spec }) {
  const pivotRef = useRef(null);
  const hitCooldownRef = useRef(0);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const angle = Math.sin(t * spec.speed) * spec.amp;
    if (pivotRef.current) {
      if (spec.axis === 'x') pivotRef.current.rotation.x = angle;
      else pivotRef.current.rotation.z = angle;
    }

    const store = useGameStore.getState();
    if (store.zone !== 'haunted' || store.screen !== 'playing' || store.isHiding) return;
    if (store.playerTrapState === 'CAUGHT' || store.playerTrapState === 'RESPAWN') return;

    const now = performance.now();
    if (now < hitCooldownRef.current) return;

    // Blade bottom position in world space
    const bladeX = spec.pivot[0] + (spec.axis === 'z' ? -Math.sin(angle) * spec.length : 0);
    const bladeY = spec.pivot[1] - Math.cos(angle) * spec.length;
    const bladeZ = spec.pivot[2] + (spec.axis === 'x' ? Math.sin(angle) * spec.length : 0);

    const [px, py, pz] = store.playerPos;
    const dist = Math.hypot(px - bladeX, (py + 0.5) - bladeY, pz - bladeZ);
    if (dist < 1.55) {
      hitCooldownRef.current = now + 900;
      playSound('trapSnap', store.soundEnabled, store.reduceScares);
      const pushDir = new THREE.Vector3(px - bladeX, 0.35, pz - bladeZ).normalize();
      ghostRuntime.requestPushback(pushDir.x * 13.5, 4.8, pushDir.z * 13.5);
    }
  });

  return (
    <group ref={pivotRef} position={spec.pivot} raycast={() => null}>
      <mesh position={[0, -spec.length / 2, 0]}>
        <cylinderGeometry args={[0.05, 0.05, spec.length, 6]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[0, -spec.length, 0]} rotation={[0, spec.axis === 'x' ? Math.PI / 2 : 0, 0]}>
        <boxGeometry args={[1.65, 0.55, 0.08]} />
        <meshStandardMaterial
          color="#E2E8F0"
          emissive="#22D3EE"
          emissiveIntensity={0.45}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

function CheckpointCandle({ cp }) {
  const ringRef = useRef(null);
  const visitedRef = useRef(0);

  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.elapsedTime * 0.8;
    }
    const store = useGameStore.getState();
    if (store.zone !== 'haunted' || store.screen !== 'playing') return;
    const [px, py, pz] = store.playerPos;
    const dist = Math.hypot(px - cp.pos[0], py - (cp.pos[1] + 0.8), pz - cp.pos[2]);
    const now = performance.now();
    if (dist < 2.2 && now - visitedRef.current > 4000) {
      if (store.fear > 0 || Math.hypot(store.safeCheckpointPos[0] - cp.respawnPos[0], store.safeCheckpointPos[2] - cp.respawnPos[2]) > 0.5) {
        visitedRef.current = now;
        store.resetFearCheckpoint(cp.room, cp.respawnPos);
      }
    }
  });

  return (
    <group position={cp.pos} raycast={() => null}>
      {/* Golden Protective Floor Ring */}
      <mesh ref={ringRef} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.55, 0.85, 16]} />
        <meshBasicMaterial color="#FBBF24" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
      {/* Stone Candle Stand + Warm Healing Flame */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.14, 0.22, 0.7, 10]} />
        <meshStandardMaterial color="#3B2E54" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 0.26, 8]} />
        <meshStandardMaterial color="#FFFAF5" />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshBasicMaterial color="#FBBF24" />
      </mesh>
      <pointLight position={[0, 1.15, 0]} color="#FBBF24" intensity={1.8} distance={7.5} />
    </group>
  );
}

export default function HauntedTrapsAndCandles() {
  const playerTrapState = useGameStore((s) => s.playerTrapState);
  const trappedAnchorPos = useGameStore((s) => s.trappedAnchorPos);
  const trapCooldownsRef = useRef({});
  const anchorRingRef = useRef(null);
  const [droppedIds, setDroppedIds] = useState({});

  useFrame((state) => {
    if (anchorRingRef.current) {
      anchorRingRef.current.rotation.y = state.clock.elapsedTime * 3.0;
    }

    const store = useGameStore.getState();
    if (store.zone !== 'haunted' || store.screen !== 'playing' || store.isHiding) return;
    if (store.playerTrapState !== 'FREE') return;

    const now = performance.now();
    const [px, py, pz] = store.playerPos;

    for (const trap of HAUNTED_TRAPS) {
      const distXZ = Math.hypot(px - trap.pos[0], pz - trap.pos[2]);
      const distY = Math.abs(py - (trap.pos[1] + 0.8));
      const cooldownUntil = trapCooldownsRef.current[trap.id] || 0;

      if (distXZ < 1.15 && distY < 1.6 && now >= cooldownUntil) {
        trapCooldownsRef.current[trap.id] = now + 5500;
        if (trap.kind === 'trapdoor' || trap.kind === 'floorboard') {
          playSound('doorSlam', store.soundEnabled);
          setDroppedIds((prev) => ({ ...prev, [trap.id]: true }));
          // Drop player safely down to Basement route!
          useGameStore.setState({
            playerPos: trap.dropDest,
            teleportTarget: { pos: trap.dropDest, ts: Date.now() },
            fear: Math.min(100, store.fear + 18),
          });
          setTimeout(() => {
            setDroppedIds((prev) => ({ ...prev, [trap.id]: false }));
          }, 2800);
          break;
        } else {
          store.enterTrapHold(trap.kind, trap.anchorPos, trap.pos);
          break;
        }
      }
    }
  });

  return (
    <group>
      {HAUNTED_TRAPS.map((trap) => (
        <TrapProp key={trap.id} trap={trap} activeDrop={Boolean(droppedIds[trap.id])} />
      ))}

      {HAUNTED_PENDULUMS.map((p) => (
        <PendulumBlade key={p.id} spec={p} />
      ))}

      {HAUNTED_CHECKPOINT_CANDLES.map((cp) => (
        <CheckpointCandle key={cp.id} cp={cp} />
      ))}

      {/* Glowing Struggle Web Anchor (Clickable to Rip Free Quickly!) */}
      {playerTrapState === 'STRUGGLE' && trappedAnchorPos && (
        <group
          ref={anchorRingRef}
          position={trappedAnchorPos}
          userData={{ isStruggleAnchor: true }}
          onClick={(e) => {
            e.stopPropagation();
            useGameStore.getState().mashStruggle(55, true);
          }}
        >
          <mesh userData={{ isStruggleAnchor: true }}>
            <torusGeometry args={[0.55, 0.08, 8, 20]} />
            <meshBasicMaterial color="#22D3EE" />
          </mesh>
          <mesh userData={{ isStruggleAnchor: true }}>
            <sphereGeometry args={[0.25, 12, 12]} />
            <meshBasicMaterial color="#EC4899" />
          </mesh>
        </group>
      )}
    </group>
  );
}
