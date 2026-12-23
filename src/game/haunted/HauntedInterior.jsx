import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import {
  getHauntedStoneTexture,
  getHauntedWallpaperTexture,
  getNeonSignTexture,
  getWoodPlankTexture,
} from '../../utils/proceduralTextures';
import { playSound } from '../../utils/soundEngine';
import {
  HAUNTED_BEAMS,
  HAUNTED_CARDS,
  HAUNTED_CLOSABLE_DOORS,
  HAUNTED_EXIT_POS,
  HAUNTED_HIDING_SPOTS,
  HAUNTED_LEVER_POS,
  HAUNTED_TRAPS,
  detectHauntedRoom,
} from './hauntedLayout';
import { getHauntedNavMesh } from './hauntedNavMesh';
import HauntedProjectVignettes from './HauntedProjectVignettes';
import HauntedGhosts from './HauntedGhosts';
import { HauntedPoltergeists, HauntedWisps } from './HauntedPoltergeistsAndWisps';
import HauntedTrapsAndCandles from './HauntedTrapsAndCandles';

/**
 * Wall segment with optional doorway opening (`doorWidth` x `3.2m`).
 * Builds explicit non-zero Rapier CuboidColliders around any doorway gap.
 */
function WallWithOptionalDoor({
  start,
  end,
  yBase = 0,
  height = 4.6,
  thickness = 0.45,
  doorCenterFrac = null,
  doorWidth = 3.6,
  texture,
  color = '#2E1065',
}) {
  const dx = end[0] - start[0];
  const dz = end[1] - start[1];
  const len = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const midX = (start[0] + end[0]) / 2;
  const midZ = (start[1] + end[1]) / 2;

  if (doorCenterFrac === null) {
    return (
      <group position={[midX, yBase + height / 2, midZ]} rotation={[0, angle, 0]}>
        <CuboidCollider args={[thickness / 2, height / 2, len / 2]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[thickness, height, len]} />
          <meshStandardMaterial map={texture} color={color} roughness={0.88} />
        </mesh>
      </group>
    );
  }

  const doorZ = (doorCenterFrac - 0.5) * len;
  const sideA = len / 2 + doorZ - doorWidth / 2;
  const sideB = len / 2 - doorZ - doorWidth / 2;
  const doorH = 3.2;
  const lintelH = Math.max(0.4, height - doorH);

  return (
    <group position={[midX, yBase, midZ]} rotation={[0, angle, 0]}>
      {sideA > 0.15 && (
        <group position={[0, height / 2, -len / 2 + sideA / 2]}>
          <CuboidCollider args={[thickness / 2, height / 2, sideA / 2]} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[thickness, height, sideA]} />
            <meshStandardMaterial map={texture} color={color} roughness={0.88} />
          </mesh>
        </group>
      )}
      {sideB > 0.15 && (
        <group position={[0, height / 2, len / 2 - sideB / 2]}>
          <CuboidCollider args={[thickness / 2, height / 2, sideB / 2]} />
          <mesh castShadow receiveShadow>
            <boxGeometry args={[thickness, height, sideB]} />
            <meshStandardMaterial map={texture} color={color} roughness={0.88} />
          </mesh>
        </group>
      )}
      {/* Doorway Lintel Overhead */}
      <group position={[0, doorH + lintelH / 2, doorZ]}>
        <CuboidCollider args={[thickness / 2, lintelH / 2, doorWidth / 2]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[thickness, lintelH, doorWidth]} />
          <meshStandardMaterial map={texture} color={color} roughness={0.88} />
        </mesh>
      </group>
    </group>
  );
}

function FlickerCandle({ position, seed = 0, reduceScares = false }) {
  const lightRef = useRef(null);
  const flameRef = useRef(null);
  const spark1Ref = useRef(null);
  const spark2Ref = useRef(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime + seed * 1.9;
    const reduceMotion = useGameStore.getState().reduceMotion;
    const calm = reduceScares || reduceMotion;

    // Asymmetric horror flicker curve: steady burn + periodic sputter dip + flare spike
    const cycle = (t * 0.55) % 1;
    const sputter = cycle > 0.78 && cycle < 0.86 ? 0.35 : cycle >= 0.86 && cycle < 0.92 ? 1.45 : 1.0;
    const wave = 1.0 + Math.sin(t * 9.5) * 0.16 + Math.sin(t * 23.1) * 0.08;
    const flick = calm ? 1.05 : wave * sputter;

    if (lightRef.current) lightRef.current.intensity = 1.65 * flick;
    if (flameRef.current) flameRef.current.scale.setScalar(0.85 + flick * 0.18);

    // Floating candle ember sparks
    if (!calm) {
      if (spark1Ref.current) {
        const p1 = (t * 0.65) % 1;
        spark1Ref.current.position.set(Math.sin(t * 3.2) * 0.07, 0.38 + p1 * 0.55, Math.cos(t * 2.5) * 0.07);
        spark1Ref.current.scale.setScalar(1 - p1 * 0.7);
      }
      if (spark2Ref.current) {
        const p2 = ((t + 0.5) * 0.55) % 1;
        spark2Ref.current.position.set(Math.cos(t * 2.8) * 0.08, 0.38 + p2 * 0.62, Math.sin(t * 3.1) * 0.06);
        spark2Ref.current.scale.setScalar(1 - p2 * 0.7);
      }
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.045, 0.055, 0.28, 8]} />
        <meshStandardMaterial color="#FFFAF5" roughness={0.6} />
      </mesh>
      <mesh ref={flameRef} position={[0, 0.34, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshBasicMaterial color="#FB923C" />
      </mesh>
      <mesh ref={spark1Ref} position={[0, 0.45, 0]}>
        <sphereGeometry args={[0.018, 5, 5]} />
        <meshBasicMaterial color="#FBBF24" />
      </mesh>
      <mesh ref={spark2Ref} position={[0, 0.55, 0]}>
        <sphereGeometry args={[0.015, 5, 5]} />
        <meshBasicMaterial color="#FDBA74" />
      </mesh>
      <pointLight
        ref={lightRef}
        position={[0, 0.48, 0]}
        color="#FB923C"
        intensity={1.6}
        distance={11}
        decay={2}
      />
    </group>
  );
}

function SwingingChandelier({ position, seed = 0, reduceScares = false }) {
  const pivotRef = useRef(null);

  useFrame((state) => {
    if (!pivotRef.current) return;
    const reduceMotion = useGameStore.getState().reduceMotion;
    if (reduceScares || reduceMotion) {
      pivotRef.current.rotation.set(0, 0, 0);
      return;
    }
    const t = state.clock.elapsedTime + seed;
    const fear = useGameStore.getState().fear;
    const swayBoost = 1 + (fear / 100) * 1.4;
    pivotRef.current.rotation.z = Math.sin(t * 1.25) * 0.055 * swayBoost;
    pivotRef.current.rotation.x = Math.cos(t * 0.95) * 0.03 * swayBoost;
  });

  return (
    <group ref={pivotRef} position={[position[0], 4.6, position[2]]}>
      {/* Ceiling Chain */}
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.5, 6]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.4} />
      </mesh>
      <group position={[0, -0.5, 0]}>
        <mesh>
          <torusGeometry args={[1.4, 0.08, 8, 24]} />
          <meshStandardMaterial color="#FBBF24" metalness={0.7} roughness={0.3} />
        </mesh>
        <FlickerCandle position={[1.4, 0.08, 0]} seed={seed + 1} reduceScares={reduceScares} />
        <FlickerCandle position={[-1.4, 0.08, 0]} seed={seed + 2} reduceScares={reduceScares} />
        <FlickerCandle position={[0, 0.08, 1.4]} seed={seed + 3} reduceScares={reduceScares} />
      </group>
    </group>
  );
}

function EyeTrackingPortrait({ position, rotationZ = 0, accent = '#14B8A6' }) {
  const leftPupilRef = useRef(null);
  const rightPupilRef = useRef(null);
  const worldPos = useMemo(() => new THREE.Vector3(...position), [position]);

  useFrame((state) => {
    const cam = state.camera.position;
    const dx = THREE.MathUtils.clamp((cam.x - worldPos.x) * 0.015, -0.055, 0.055);
    const dy = THREE.MathUtils.clamp((cam.y - worldPos.y) * 0.015, -0.04, 0.04);
    if (leftPupilRef.current) leftPupilRef.current.position.set(0.18 - dx, 0.28 + dy, -0.09);
    if (rightPupilRef.current) rightPupilRef.current.position.set(-0.18 - dx, 0.28 + dy, -0.09);
  });

  return (
    <group position={position} rotation={[0, 0, rotationZ]}>
      <mesh>
        <boxGeometry args={[1.6, 2.1, 0.12]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, -0.07]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.3, 1.8]} />
        <meshStandardMaterial color="#200D3A" emissive={accent} emissiveIntensity={0.22} />
      </mesh>
      {/* Painted Ghostly Figure Head */}
      <mesh position={[0, 0.25, -0.08]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.38, 14]} />
        <meshStandardMaterial color="#4C1D95" />
      </mesh>
      {/* Sclera + Moving Pupils That Follow the Player */}
      <mesh position={[0.18, 0.28, -0.084]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.08, 10]} />
        <meshBasicMaterial color="#ECFEFF" />
      </mesh>
      <mesh position={[-0.18, 0.28, -0.084]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.08, 10]} />
        <meshBasicMaterial color="#ECFEFF" />
      </mesh>
      <mesh ref={leftPupilRef} position={[0.18, 0.28, -0.09]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.036, 8]} />
        <meshBasicMaterial color="#090414" />
      </mesh>
      <mesh ref={rightPupilRef} position={[-0.18, 0.28, -0.09]} rotation={[0, Math.PI, 0]}>
        <circleGeometry args={[0.036, 8]} />
        <meshBasicMaterial color="#090414" />
      </mesh>
    </group>
  );
}

function HauntedBookshelf({ position, rotationY = 0 }) {
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[1.4, 1.5, 0.35]} position={position} rotation={[0, rotationY, 0]} />
      <group position={position} rotation={[0, rotationY, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.8, 3.0, 0.65]} />
          <meshStandardMaterial color="#2D163D" roughness={0.9} />
        </mesh>
        {[-0.85, -0.1, 0.65].map((sy, idx) => (
          <mesh key={idx} position={[0, sy, 0.12]}>
            <boxGeometry args={[2.45, 0.42, 0.42]} />
            <meshStandardMaterial
              color={idx === 1 ? '#581C87' : idx === 0 ? '#7F1D1D' : '#134E4A'}
              roughness={0.8}
            />
          </mesh>
        ))}
      </group>
    </RigidBody>
  );
}

function EerieWindow({ position, rotationY = 0 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh>
        <boxGeometry args={[2.1, 2.5, 0.16]} />
        <meshStandardMaterial color="#180D2B" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <planeGeometry args={[1.7, 2.1]} />
        <meshStandardMaterial
          color="#14B8A6"
          emissive="#34D399"
          emissiveIntensity={0.85}
        />
      </mesh>
      <pointLight
        position={[0, 0, 0.8]}
        color="#2DD4BF"
        intensity={1.3}
        distance={9}
        decay={2}
      />
    </group>
  );
}

function CobwebCorner({ position, rotation = [0, 0, 0], scale = 1 }) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} raycast={() => null}>
      <circleGeometry args={[1.1, 6, 0, Math.PI / 2]} />
      <meshBasicMaterial
        color="#E9D5FF"
        transparent
        opacity={0.22}
        side={THREE.DoubleSide}
        wireframe
      />
    </mesh>
  );
}

export default function HauntedInterior() {
  const reduceScares = useGameStore((s) => s.reduceScares);
  const collectedCards = useGameStore((s) => s.collectedCards);
  const hauntedLeverPulled = useGameStore((s) => s.hauntedLeverPulled);
  const closedDoors = useGameStore((s) => s.closedDoors);

  const stoneTex = useMemo(() => getHauntedStoneTexture(4), []);
  const wallTex = useMemo(() => getHauntedWallpaperTexture(4), []);
  const woodTex = useMemo(() => getWoodPlankTexture(6), []);

  // Pre-bake three-pathfinding NavMesh zone cleanly so AI ghosts navigate all rooms
  useMemo(() => {
    getHauntedNavMesh();
  }, []);

  const exitUnlocked = collectedCards.length >= HAUNTED_CARDS.length;

  const lockedExitSign = useMemo(
    () => getNeonSignTexture('LOCKED EXIT', `FIND ALL 6 PROJECT CARDS (${collectedCards.length}/6)`, '#FB7185'),
    [collectedCards.length]
  );
  const unlockedExitSign = useMemo(
    () => getNeonSignTexture('GOLDEN EXIT OPEN', 'PRESS E OR STEP TO EXIT DOOR', '#FBBF24'),
    []
  );

  const lockedStudyDoorRef = useRef(null);
  const exitArrowRef = useRef(null);
  const leverHandleRef = useRef(null);
  const doorWingRefs = useRef({});
  const trapCooldownRef = useRef({});
  const prevRoomRef = useRef('Entrance Hall');
  const prevNearKeyRef = useRef('');

  useFrame((state, delta) => {
    const store = useGameStore.getState();
    if (store.zone !== 'haunted' || store.screen !== 'playing') return;

    const [px, py, pz] = store.playerPos;

    // 1. Update Current Room Name in Store
    const room = detectHauntedRoom(px, py, pz);
    if (room !== prevRoomRef.current) {
      prevRoomRef.current = room;
      store.setHauntedRoomName(room);
      // Entering Mirror Room dramatically slams & locks the Study Door until Lever pulled!
      if (room === 'Mirror Room' && !store.hauntedDoorSlammed) {
        store.triggerHauntedDoorSlam();
      }
    }

    // 2. Closable Interior Escape Doors (open 85deg by default, slam closed to slow ghosts!)
    HAUNTED_CLOSABLE_DOORS.forEach((door) => {
      const wing = doorWingRefs.current[door.id];
      if (!wing) return;
      const isClosed = Boolean(store.closedDoors[door.id]);
      const targetRot = isClosed ? 0 : 1.38;
      wing.rotation.y = THREE.MathUtils.damp(wing.rotation.y, targetRot, 8, delta);
    });

    // 3. Slammed Study Door (at [7, 0, -6]) — stays slammed shut until Brass Lever is pulled!
    if (lockedStudyDoorRef.current) {
      const targetRot = store.hauntedLeverPulled ? 1.4 : 0;
      lockedStudyDoorRef.current.rotation.y = THREE.MathUtils.damp(
        lockedStudyDoorRef.current.rotation.y,
        targetRot,
        7,
        delta
      );
    }

    // 4. Lever handle animation
    if (leverHandleRef.current) {
      const targetZ = store.hauntedLeverPulled ? -0.55 : 0.55;
      leverHandleRef.current.rotation.z = THREE.MathUtils.damp(
        leverHandleRef.current.rotation.z,
        targetZ,
        8,
        delta
      );
    }

    // 5. Guiding Gold Arrow toward Exit once all 6 cards are found
    if (exitArrowRef.current && store.collectedCards.length >= HAUNTED_CARDS.length) {
      exitArrowRef.current.visible = true;
      exitArrowRef.current.position.set(px, py + 2.2 + Math.sin(state.clock.elapsedTime * 3) * 0.1, pz);
      const dx = HAUNTED_EXIT_POS[0] - px;
      const dz = HAUNTED_EXIT_POS[2] - pz;
      exitArrowRef.current.rotation.y = Math.atan2(dx, dz);
    } else if (exitArrowRef.current) {
      exitArrowRef.current.visible = false;
    }

    // 6. Nearby Interactable Detection (Hiding / Cards / Brass Lever / Closable Doors / Exit Door)
    let matched = null;
    if (store.isHiding) {
      matched = {
        type: 'unhide',
        label: 'Press E / Move WASD to Step Out of Hiding',
      };
    }

    if (!matched) {
      for (const c of HAUNTED_CARDS) {
        const d = Math.hypot(px - c.pos[0], py - (c.pos[1] - 0.8), pz - c.pos[2]);
        if (d < 3.4) {
          matched = {
            type: 'card',
            id: c.id,
            label: store.collectedCards.includes(c.id)
              ? `Press E / Tap to Inspect ${c.title}`
              : `Press E / Tap to Collect Card: ${c.title}`,
          };
          break;
        }
      }
    }

    if (!matched && !store.hauntedLeverPulled) {
      const dLever = Math.hypot(px - HAUNTED_LEVER_POS[0], pz - HAUNTED_LEVER_POS[2]);
      if (dLever < 3.6 && py > -1.5) {
        matched = {
          type: 'lever',
          id: 'study_lever',
          label: 'Press E / Tap to Pull Brass Torch Lever (Unlock Study Door)',
        };
      }
    }

    if (!matched) {
      for (const spot of HAUNTED_HIDING_SPOTS) {
        const dSpot = Math.hypot(px - spot.triggerPos[0], pz - spot.triggerPos[2]);
        const dySpot = Math.abs(py - (spot.triggerPos[1] + 1.2));
        if (dSpot < 2.6 && dySpot < 2.2) {
          matched = {
            type: 'hide',
            id: spot.id,
            spot,
            label: `Press E / Tap to ${spot.label}`,
          };
          break;
        }
      }
    }

    if (!matched) {
      for (const door of HAUNTED_CLOSABLE_DOORS) {
        const dDoor = Math.hypot(px - door.pos[0], pz - door.pos[2]);
        if (dDoor < 2.9 && py > -1.5) {
          const isClosed = Boolean(store.closedDoors[door.id]);
          matched = {
            type: 'door',
            id: door.id,
            pos: door.pos,
            label: isClosed
              ? `Press E / Tap to Open ${door.label}`
              : `Press E / Tap to Slam Close ${door.label}`,
          };
          break;
        }
      }
    }

    if (!matched && !store.hauntedLeverPulled) {
      const dLockedDoor = Math.hypot(px - 7, pz - -6);
      if (dLockedDoor < 3.2 && py > -1.5) {
        matched = {
          type: 'locked_door',
          id: 'study_door',
          label: 'Locked! Pull Brass Torch Lever in the Mirror Room to open Study Door',
        };
      }
    }

    if (!matched) {
      const dExit = Math.hypot(px - HAUNTED_EXIT_POS[0], pz - HAUNTED_EXIT_POS[2]);
      if (dExit < 3.8 && py > -1.5) {
        const unlocked = store.collectedCards.length >= HAUNTED_CARDS.length;
        matched = {
          type: 'exit',
          unlocked,
          label: unlocked
            ? 'Press E / Tap to Exit Haunted Manor (Complete!)'
            : `Locked Gold Exit: Collect all 6 Project Cards (${store.collectedCards.length}/6)`,
        };
      }
    }

    const nextKey = matched ? `${matched.type}:${matched.id || ''}:${matched.unlocked ?? ''}:${Boolean(store.closedDoors[matched?.id])}` : '';
    if (nextKey !== prevNearKeyRef.current) {
      prevNearKeyRef.current = nextKey;
      store.setHauntedNearbyAction(matched);
    }
  });

  const wallProps = { height: 4.6, texture: wallTex, color: '#452473' };

  return (
    <group>
      {/* Reduce-Scares Soft Fill vs Deep Moody Midnight Shadow */}
      <ambientLight color="#6D28D9" intensity={reduceScares ? 0.62 : 0.24} />

      {/* FLOORS & BASEMENT STAIRWELL */}
      <RigidBody type="fixed" friction={1.0} restitution={0} colliders={false}>
        {/* Ground Floor East & Center Slab (x: -6..19, z: -14..22) */}
        <CuboidCollider args={[12.5, 0.35, 18]} position={[6.5, -0.35, 4]} />
        <mesh position={[6.5, -0.35, 4]} receiveShadow>
          <boxGeometry args={[25, 0.7, 36]} />
          <meshStandardMaterial map={woodTex} color="#3B234A" roughness={0.85} />
        </mesh>

        {/* Ground Floor West Wing Slab (x: -19..-6, z: -14..10) */}
        <CuboidCollider args={[6.5, 0.35, 12]} position={[-12.5, -0.35, -2]} />
        <mesh position={[-12.5, -0.35, -2]} receiveShadow>
          <boxGeometry args={[13, 0.7, 24]} />
          <meshStandardMaterial map={woodTex} color="#351E44" roughness={0.88} />
        </mesh>

        {/* Basement Stairwell Sloped Ramp (x: -15..-11, z: 10..18, y: 0 -> -4.2) */}
        <CuboidCollider
          args={[2.1, 0.3, 4.6]}
          position={[-13, -2.1, 14]}
          rotation={[0.4835, 0, 0]}
        />
        <mesh position={[-13, -2.1, 14]} rotation={[0.4835, 0, 0]} receiveShadow>
          <boxGeometry args={[4.2, 0.6, 9.2]} />
          <meshStandardMaterial map={stoneTex} color="#3E3254" roughness={0.92} />
        </mesh>
        {/* Stair Side Walls */}
        <CuboidCollider args={[0.25, 2.8, 4.5]} position={[-15.2, -1.6, 14]} />
        <CuboidCollider args={[0.25, 2.8, 4.5]} position={[-10.8, -1.6, 14]} />

        {/* Basement Floor Vault (x: -20..0, z: 18..30, y = -4.2) */}
        <CuboidCollider args={[10, 0.35, 6]} position={[-10, -4.55, 24]} />
        <mesh position={[-10, -4.55, 24]} receiveShadow>
          <boxGeometry args={[20, 0.7, 12]} />
          <meshStandardMaterial map={stoneTex} color="#28203B" roughness={0.95} />
        </mesh>

        {/* CEILINGS & DARK BEAMS */}
        <mesh position={[6.5, 4.75, 4]}>
          <boxGeometry args={[25, 0.3, 36]} />
          <meshStandardMaterial color="#180B2E" roughness={0.95} />
        </mesh>
        <mesh position={[-12.5, 4.75, -2]}>
          <boxGeometry args={[13, 0.3, 24]} />
          <meshStandardMaterial color="#180B2E" roughness={0.95} />
        </mesh>
        <mesh position={[-10, 0.15, 24]}>
          <boxGeometry args={[20, 0.3, 12]} />
          <meshStandardMaterial map={stoneTex} color="#1E1433" roughness={0.95} />
        </mesh>

        {/* PERIMETER & INTERIOR WALLS WITH OPENINGS */}
        {/* Entrance Hall Walls */}
        <WallWithOptionalDoor start={[-6, 22]} end={[6, 22]} {...wallProps} />
        <WallWithOptionalDoor start={[-6, 10]} end={[-6, 22]} {...wallProps} />
        <WallWithOptionalDoor start={[6, 10]} end={[6, 22]} {...wallProps} />
        <WallWithOptionalDoor start={[-6, 10]} end={[6, 10]} doorCenterFrac={0.5} {...wallProps} />

        {/* Library Walls */}
        <WallWithOptionalDoor start={[-7, -2]} end={[7, -2]} {...wallProps} />
        <WallWithOptionalDoor start={[7, -2]} end={[7, 10]} doorCenterFrac={0.5} {...wallProps} />
        <WallWithOptionalDoor start={[-7, -2]} end={[-7, 10]} doorCenterFrac={0.5} {...wallProps} />

        {/* Portrait Corridor Walls */}
        <WallWithOptionalDoor start={[7, 7]} end={[19, 7]} {...wallProps} />
        <WallWithOptionalDoor start={[19, 1]} end={[19, 7]} {...wallProps} />
        <WallWithOptionalDoor start={[7, 1]} end={[19, 1]} doorCenterFrac={0.5} {...wallProps} />

        {/* Mirror Room Walls */}
        <WallWithOptionalDoor start={[19, -13]} end={[19, 1]} {...wallProps} />
        <WallWithOptionalDoor start={[7, -13]} end={[19, -13]} {...wallProps} />
        <WallWithOptionalDoor start={[7, -13]} end={[7, 1]} doorCenterFrac={0.5} {...wallProps} />

        {/* Study Walls (East doorway already provided by Mirror Room's x=7 wall) */}
        <WallWithOptionalDoor start={[-7, -14]} end={[7, -14]} {...wallProps} />
        <WallWithOptionalDoor start={[7, -14]} end={[7, -13]} {...wallProps} />
        <WallWithOptionalDoor start={[-7, -14]} end={[-7, -2]} doorCenterFrac={0.5} {...wallProps} />

        {/* Kitchen Walls */}
        <WallWithOptionalDoor start={[-19, -14]} end={[-7, -14]} {...wallProps} />
        <WallWithOptionalDoor start={[-19, -14]} end={[-19, -2]} {...wallProps} />
        <WallWithOptionalDoor start={[-19, -2]} end={[-7, -2]} doorCenterFrac={0.5} {...wallProps} />

        {/* Classroom Walls & South Stairwell Opening */}
        <WallWithOptionalDoor start={[-19, -2]} end={[-19, 10]} {...wallProps} />
        <WallWithOptionalDoor start={[-19, 10]} end={[-7, 10]} doorCenterFrac={0.5} {...wallProps} />

        {/* Basement Vault Stone Walls */}
        <WallWithOptionalDoor start={[-20, 30]} end={[0, 30]} yBase={-4.2} height={4.5} texture={stoneTex} color="#3B2E54" />
        <WallWithOptionalDoor start={[-20, 18]} end={[-20, 30]} yBase={-4.2} height={4.5} texture={stoneTex} color="#3B2E54" />
        <WallWithOptionalDoor start={[0, 18]} end={[0, 30]} yBase={-4.2} height={4.5} texture={stoneTex} color="#3B2E54" />
        <WallWithOptionalDoor start={[-20, 18]} end={[-15, 18]} yBase={-4.2} height={4.5} texture={stoneTex} color="#3B2E54" />
        <WallWithOptionalDoor start={[-11, 18]} end={[0, 18]} yBase={-4.2} height={4.5} texture={stoneTex} color="#3B2E54" />
      </RigidBody>

      {/* Ceiling Structural Beams (Web-zippable upward escape anchors!) */}
      <RigidBody type="fixed" colliders={false}>
        {HAUNTED_BEAMS.map(([bx, by, bz], idx) => (
          <group key={idx} position={[bx, by, bz]} userData={{ isCeilingBeam: true }}>
            <CuboidCollider args={[4.5, 0.2, 0.25]} />
            <mesh userData={{ isCeilingBeam: true }}>
              <boxGeometry args={[9, 0.36, 0.45]} />
              <meshStandardMaterial color="#271442" emissive="#7C3AED" emissiveIntensity={0.22} roughness={0.85} />
            </mesh>
          </group>
        ))}
      </RigidBody>

      {/* Closable Interior Escape Doors (Press E / Click to Slam Behind You to Slow Ghosts) */}
      {HAUNTED_CLOSABLE_DOORS.map((door) => {
        const isClosed = Boolean(closedDoors[door.id]);
        return (
          <group key={door.id} position={door.pos} rotation={[0, door.rotY, 0]}>
            <group
              ref={(el) => (doorWingRefs.current[door.id] = el)}
              position={door.hingeOffset}
              onClick={(e) => {
                e.stopPropagation();
                useGameStore.getState().toggleInteriorDoor(door.id, door.pos);
              }}
            >
              <mesh position={[1.75, 1.6, 0]} castShadow>
                <boxGeometry args={[3.45, 3.1, 0.16]} />
                <meshStandardMaterial
                  color={isClosed ? '#4C1D95' : '#3B1E17'}
                  emissive={isClosed ? '#14B8A6' : '#000000'}
                  emissiveIntensity={isClosed ? 0.25 : 0}
                  roughness={0.82}
                />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* Hiding Wardrobes & Tall Tables */}
      {HAUNTED_HIDING_SPOTS.map((spot) => (
        <group
          key={spot.id}
          position={spot.triggerPos}
          rotation={[0, spot.rotY, 0]}
          onClick={(e) => {
            e.stopPropagation();
            const s = useGameStore.getState();
            if (Math.hypot(s.playerPos[0] - spot.triggerPos[0], s.playerPos[2] - spot.triggerPos[2]) < 5.5) {
              s.enterHidingSpot(spot);
            }
          }}
        >
          {spot.type === 'wardrobe' ? (
            <group>
              <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.55, 2.7, 1.05]} />
                <meshStandardMaterial color="#2C162F" roughness={0.88} />
              </mesh>
              <mesh position={[0, 1.35, 0.54]}>
                <boxGeometry args={[1.3, 2.3, 0.05]} />
                <meshStandardMaterial color="#3F1D45" emissive="#14B8A6" emissiveIntensity={0.2} />
              </mesh>
            </group>
          ) : (
            <group>
              <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
                <boxGeometry args={[2.1, 0.14, 1.3]} />
                <meshStandardMaterial color="#3B2318" roughness={0.85} />
              </mesh>
              {[-0.85, 0.85].map((lx, i) => (
                <mesh key={i} position={[lx, 0.56, 0]}>
                  <boxGeometry args={[0.14, 1.12, 1.1]} />
                  <meshStandardMaterial color="#27173E" roughness={0.9} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      ))}

      {/* Step 10 Traps, Struggle Anchor, Swinging Pendulum Blades & Checkpoint Candles */}
      <HauntedTrapsAndCandles />

      {/* SLAMMED LOCKED STUDY DOOR (Mirror Room -> Study at [7, 0, -6]) */}
      <RigidBody
        type="fixed"
        colliders={false}
        position={[7, 0, -6]}
      >
        {/* Solid blocker ONLY while !hauntedLeverPulled */}
        {!hauntedLeverPulled && <CuboidCollider args={[0.25, 1.6, 1.8]} position={[0, 1.6, 0]} />}
        <group ref={lockedStudyDoorRef} position={[0, 0, -1.8]}>
          <mesh position={[0, 1.6, 1.8]} castShadow>
            <boxGeometry args={[0.22, 3.15, 3.5]} />
            <meshStandardMaterial
              color={hauntedLeverPulled ? '#3B2318' : '#4C1D95'}
              emissive={hauntedLeverPulled ? '#000000' : '#FB7185'}
              emissiveIntensity={hauntedLeverPulled ? 0 : 0.45}
              roughness={0.8}
            />
          </mesh>
        </group>
      </RigidBody>

      {/* BRASS TORCH LEVER IN MIRROR ROOM */}
      <group
        position={HAUNTED_LEVER_POS}
        onClick={(e) => {
          e.stopPropagation();
          useGameStore.getState().pullHauntedLever();
        }}
      >
        <mesh>
          <boxGeometry args={[0.45, 0.75, 0.2]} />
          <meshStandardMaterial color="#27173E" roughness={0.6} />
        </mesh>
        <group ref={leverHandleRef} position={[0, 0, 0.14]}>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.75, 8]} />
            <meshStandardMaterial
              color="#FBBF24"
              emissive={hauntedLeverPulled ? '#14B8A6' : '#F59E0B'}
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
        <pointLight
          position={[0, 0.4, 0.6]}
          color={hauntedLeverPulled ? '#14B8A6' : '#FBBF24'}
          intensity={1.5}
          distance={7}
        />
      </group>

      {/* CHANDELIERS, CANDLES, PROPS & WINDOWS */}
      {/* Entrance Hall Swinging Chandelier & Carpet */}
      <SwingingChandelier position={[0, 4.1, 16]} seed={1} reduceScares={reduceScares} />
      <SwingingChandelier position={[0, 4.1, 4]} seed={5} reduceScares={reduceScares} />
      <mesh position={[0, 0.02, 16]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.2, 10.5]} />
        <meshStandardMaterial color="#581C87" roughness={0.92} />
      </mesh>

      {/* Library Bookshelves */}
      <HauntedBookshelf position={[-2.5, 1.5, -1.5]} />
      <HauntedBookshelf position={[2.5, 1.5, -1.5]} />
      <HauntedBookshelf position={[6.4, 1.5, 0.5]} rotationY={Math.PI / 2} />
      <FlickerCandle position={[0, 0.9, 4]} seed={4} reduceScares={reduceScares} />

      {/* Portrait Corridor Eye-Tracking Paintings */}
      {[-3, 0, 3].map((px, idx) => (
        <EyeTrackingPortrait
          key={idx}
          position={[13 + px, 2.2, 6.72]}
          rotationZ={(idx - 1) * 0.08}
          accent={idx === 1 ? '#14B8A6' : '#EC4899'}
        />
      ))}
      <FlickerCandle position={[10, 1.8, 1.4]} seed={5} reduceScares={reduceScares} />

      {/* Eerie Teal-Green Windows in Study, Kitchen, Mirror & Hall */}
      <EerieWindow position={[0, 2.3, -13.75]} />
      <EerieWindow position={[-13, 2.3, -13.75]} />
      <EerieWindow position={[18.75, 2.3, -6]} rotationY={-Math.PI / 2} />
      <EerieWindow position={[-5.75, 2.3, 16]} rotationY={Math.PI / 2} />

      {/* Kitchen Bubbling Cauldron & Classroom Antique Desks */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.7, 0.6, 0.7]} position={[-13, 0.6, -8]} />
        <group position={[-13, 0, -8]}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <cylinderGeometry args={[0.7, 0.5, 1.0, 14]} />
            <meshStandardMaterial color="#18122B" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.62, 14]} />
            <meshBasicMaterial color="#34D399" />
          </mesh>
          <pointLight position={[0, 1.6, 0]} color="#34D399" intensity={1.8} distance={8} />
        </group>
      </RigidBody>
      {[-15.5, -10.5].map((dx, i) => (
        <mesh key={i} position={[dx, 0.45, 4]} castShadow>
          <boxGeometry args={[1.6, 0.9, 1.0]} />
          <meshStandardMaterial color="#3B2318" roughness={0.85} />
        </mesh>
      ))}
      <FlickerCandle position={[-13, 0.8, 4]} seed={6} reduceScares={reduceScares} />
      <FlickerCandle position={[-10, -2.5, 24.5]} seed={7} reduceScares={reduceScares} />

      {/* Cobwebs in Upper Room Corners */}
      <CobwebCorner position={[-5.4, 4.1, 21.4]} rotation={[0.4, 0.6, 0]} />
      <CobwebCorner position={[5.4, 4.1, 10.6]} rotation={[0.4, -0.6, 0]} />
      <CobwebCorner position={[18.2, 4.1, -12.2]} rotation={[0.4, -2.2, 0]} />
      <CobwebCorner position={[-19.2, -0.4, 29.2]} rotation={[0.4, 0.6, 0]} />

      {/* GOLDEN EXIT DOOR (Entrance Hall South Wall) */}
      <group
        position={[HAUNTED_EXIT_POS[0], 0, 21.75]}
        onClick={(e) => {
          e.stopPropagation();
          if (useGameStore.getState().collectedCards.length >= HAUNTED_CARDS.length) {
            useGameStore.getState().leaveHauntedHouse(true);
          }
        }}
      >
        <mesh position={[0, 1.9, 0]} castShadow>
          <boxGeometry args={[3.4, 3.8, 0.26]} />
          <meshStandardMaterial
            color={exitUnlocked ? '#FBBF24' : '#3B1D5E'}
            emissive={exitUnlocked ? '#F59E0B' : '#FB7185'}
            emissiveIntensity={exitUnlocked ? 1.4 : 0.4}
            metalness={0.55}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0, 3.9, -0.22]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[3.6, 0.95]} />
          <meshBasicMaterial map={exitUnlocked ? unlockedExitSign : lockedExitSign} />
        </mesh>
        <pointLight
          position={[0, 2.6, -0.9]}
          color={exitUnlocked ? '#FBBF24' : '#FB7185'}
          intensity={2.2}
          distance={10}
        />
      </group>

      {/* Subtle Gold Guiding Exit Arrow Floating Over Player After 6/6 Cards Collected */}
      <group ref={exitArrowRef} visible={false}>
        <mesh rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
          <coneGeometry args={[0.24, 0.68, 6]} />
          <meshBasicMaterial color="#FBBF24" transparent opacity={0.8} />
        </mesh>
      </group>

      {/* 6 Collectible Project Memory Cards + Ghostly Vignettes */}
      <HauntedProjectVignettes />

      {/* Step 9 Real 3D Ghosts, Dynamic Poltergeists & Instanced Wisps */}
      <HauntedGhosts />
      <HauntedPoltergeists />
      <HauntedWisps />

      {/* Floating Dust Motes Throughout Haunted Manor */}
      <Sparkles
        count={reduceScares ? 50 : 110}
        scale={[36, 9, 44]}
        position={[-2, 1.5, 6]}
        size={1.9}
        speed={0.18}
        color="#34D399"
      />
    </group>
  );
}
