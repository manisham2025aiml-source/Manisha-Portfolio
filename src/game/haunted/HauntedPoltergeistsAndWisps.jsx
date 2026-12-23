import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { playSound } from '../../utils/soundEngine';

const POLTERGEIST_ITEMS = [
  // Entrance Hall chairs & books
  { id: 'chair_hall_l', kind: 'chair', room: 'Entrance Hall', pos: [-4.4, 0.55, 17.5], color: '#4C1D95' },
  { id: 'book_hall_1', kind: 'book', room: 'Entrance Hall', pos: [4.2, 0.25, 18.0], color: '#7C3AED' },
  // Library floating books & chair
  { id: 'chair_lib', kind: 'chair', room: 'Library', pos: [3.2, 0.55, 6.5], color: '#581C87' },
  { id: 'book_lib_1', kind: 'book', room: 'Library', pos: [-1.2, 0.35, 2.2], color: '#B45309' },
  { id: 'book_lib_2', kind: 'book', room: 'Library', pos: [1.4, 0.35, 3.0], color: '#BE185D' },
  // Study & Kitchen plates / chairs
  { id: 'chair_study', kind: 'chair', room: 'Study', pos: [2.6, 0.55, -10.5], color: '#3B1D5E' },
  { id: 'plate_kitchen_1', kind: 'plate', room: 'Kitchen', pos: [-15.2, 0.3, -10.2], color: '#E2E8F0' },
  { id: 'plate_kitchen_2', kind: 'plate', room: 'Kitchen', pos: [-10.8, 0.3, -10.6], color: '#99F6E4' },
  // Basement clutter
  { id: 'book_base_1', kind: 'book', room: 'Basement', pos: [-12.0, -3.9, 25.5], color: '#7C3AED' },
  { id: 'plate_base_1', kind: 'plate', room: 'Basement', pos: [-7.5, -3.9, 25.0], color: '#E2E8F0' },
];

export function HauntedPoltergeists() {
  const rbRefs = useRef({});
  const roomTriggeredRef = useRef({});

  useFrame((state) => {
    const store = useGameStore.getState();
    if (store.zone !== 'haunted' || store.screen !== 'playing' || store.reduceScares) return;

    const currentRoom = store.hauntedRoomName;
    const now = state.clock.elapsedTime;
    const lastFired = roomTriggeredRef.current[currentRoom] || -10;

    if (now - lastFired > 9.5) {
      let triggeredAny = false;
      POLTERGEIST_ITEMS.forEach((item, idx) => {
        if (item.room !== currentRoom) return;
        const rb = rbRefs.current[item.id];
        if (!rb) return;
        triggeredAny = true;
        const dir = idx % 2 === 0 ? 1 : -1;
        rb.applyImpulse(
          {
            x: dir * (1.2 + (idx % 3) * 0.4),
            y: 3.6 + (idx % 2) * 1.1,
            z: (idx % 2 === 0 ? -1 : 1) * 1.1,
          },
          true
        );
        rb.applyTorqueImpulse({ x: 0.7 * dir, y: 1.1, z: -0.6 * dir }, true);
      });

      if (triggeredAny) {
        roomTriggeredRef.current[currentRoom] = now;
        playSound('poltergeist', store.soundEnabled);
      }
    }
  });

  return (
    <group>
      {POLTERGEIST_ITEMS.map((item) => {
        const size =
          item.kind === 'chair'
            ? [0.68, 0.9, 0.68]
            : item.kind === 'book'
              ? [0.42, 0.14, 0.56]
              : [0.48, 0.08, 0.48];
        return (
          <RigidBody
            key={item.id}
            ref={(el) => (rbRefs.current[item.id] = el)}
            type="dynamic"
            position={item.pos}
            mass={item.kind === 'chair' ? 1.4 : 0.45}
            linearDamping={0.45}
            angularDamping={0.5}
            colliders={false}
          >
            <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} />
            {item.kind === 'chair' ? (
              <group>
                <mesh position={[0, -0.05, 0]} castShadow>
                  <boxGeometry args={[0.64, 0.12, 0.64]} />
                  <meshStandardMaterial color={item.color} roughness={0.75} />
                </mesh>
                <mesh position={[0, 0.25, -0.26]} castShadow>
                  <boxGeometry args={[0.62, 0.52, 0.1]} />
                  <meshStandardMaterial color={item.color} roughness={0.75} />
                </mesh>
                <mesh position={[0, -0.28, 0]}>
                  <boxGeometry args={[0.56, 0.36, 0.56]} />
                  <meshStandardMaterial color="#27173E" roughness={0.85} />
                </mesh>
              </group>
            ) : item.kind === 'plate' ? (
              <mesh castShadow>
                <cylinderGeometry args={[0.24, 0.18, 0.06, 12]} />
                <meshStandardMaterial color={item.color} roughness={0.3} />
              </mesh>
            ) : (
              <mesh castShadow>
                <boxGeometry args={size} />
                <meshStandardMaterial color={item.color} roughness={0.75} />
              </mesh>
            )}
          </RigidBody>
        );
      })}
    </group>
  );
}

const WISP_COUNT = 32;

export function HauntedWisps() {
  const meshRef = useRef(null);

  const wisps = useMemo(() => {
    const arr = [];
    for (let i = 0; i < WISP_COUNT; i++) {
      const s1 = Math.sin(i * 19.31) * 0.5 + 0.5;
      const s2 = Math.cos(i * 7.13) * 0.5 + 0.5;
      const isBasement = i % 5 === 0;
      arr.push({
        baseX: -16 + s1 * 32,
        baseY: isBasement ? -2.8 + (i % 3) * 0.5 : 1.1 + (i % 4) * 0.75,
        baseZ: isBasement ? 19 + s2 * 10 : -11 + s2 * 30,
        speed: 0.45 + (i % 5) * 0.16,
        radius: 2.2 + (i % 4) * 1.4,
        phase: i * 0.85,
      });
    }
    return arr;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < WISP_COUNT; i++) {
      const w = wisps[i];
      dummy.position.set(
        w.baseX + Math.sin(t * w.speed + w.phase) * w.radius,
        w.baseY + Math.sin(t * 1.9 + w.phase) * 0.35,
        w.baseZ + Math.cos(t * w.speed * 0.85 + w.phase) * w.radius
      );
      const scale = 0.75 + Math.sin(t * 3.1 + w.phase) * 0.25;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, WISP_COUNT]} frustumCulled={false} raycast={() => null}>
      <sphereGeometry args={[0.16, 8, 8]} />
      <meshBasicMaterial color="#99F6E4" transparent opacity={0.42} depthWrite={false} />
    </instancedMesh>
  );
}
