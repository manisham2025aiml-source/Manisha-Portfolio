import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { QUALITY_PRESETS, SUNSET_COLORS } from '../../theme';
import { useGameStore } from '../../store/gameStore';
import HauntedExterior from '../haunted/HauntedExterior';
import {
  getParkGroundTexture,
  getSandalCreamBumpTexture,
  getSandalCreamTileTexture,
  getWoodPlankTexture,
} from '../../utils/proceduralTextures';

const WINDING_PATH_POINTS = [
  [-12, 0.03, 35],
  [-24, 0.03, 24],
  [-30, 0.03, 6],
  [-30, 0.03, -12],
  [-22, 0.03, -28],
  [-10, 0.03, -38],
  [0, 0.03, -40],
  [12, 0.03, -36],
  [24, 0.03, -22],
  [28, 0.03, -4],
  [24, 0.03, 14],
  [14, 0.03, 30],
  [0, 0.03, 36],
];

const LAMP_COORDS = [
  [-6.8, 34],
  [6.8, 34],
  [-13.5, 21],
  [13.5, 21],
  [-16, 10],
  [16, 10],
  [-22, 16],
  [-28, -4],
  [-24, -22],
  [-12, -32],
  [12, -32],
  [22, -24],
  [26, -8],
  [22, 8],
  [-8, -14],
  [8, -14],
  [-6.8, -50],
  [6.8, -50],
];

const BENCH_PLACEMENTS = [
  [-10.5, 14, Math.PI * 0.5],
  [10.5, 14, -Math.PI * 0.5],
  [0, 24.5, 0],
  [-8, 3.5, Math.PI * 0.25],
  [8, 3.5, -Math.PI * 0.25],
  [-21, 8, Math.PI * 0.4],
  [20, 11, -Math.PI * 0.45],
  [-16, -19, Math.PI * 0.3],
  [16, -19, -Math.PI * 0.3],
  [0, -30, Math.PI],
];

const FLOWER_BED_COORDS = [
  [-8.5, 22],
  [8.5, 22],
  [-14, 15.5],
  [14, 15.5],
  [-8.5, 6],
  [8.5, 6],
  [-22, 2],
  [20, 4],
  [-18, -12],
  [18, -12],
  [-12, -26],
  [12, -26],
  [-9, 36],
  [9, 36],
  [-20, 32],
  [20, 32],
];

const TREE_COORDS = [
  [-19, 38],
  [19, 38],
  [-44, 34],
  [44, 34],
  [-46, 12],
  [46, 12],
  [-48, -6],
  [48, -6],
  [-46, -34],
  [46, -34],
  [-36, -50],
  [36, -50],
  [-18, 44],
  [18, 44],
  [-22, 16],
  [19, 24],
];

const STRING_LIGHT_SPANS = [
  [[-6.8, 5.4, 34], [6.8, 5.4, 34]],
  [[-13.5, 5.4, 21], [-6.8, 5.4, 34]],
  [[13.5, 5.4, 21], [6.8, 5.4, 34]],
  [[-16, 5.4, 10], [-22, 5.4, 16]],
  [[16, 5.4, 10], [22, 5.4, 8]],
  [[-8, 5.4, -14], [8, 5.4, -14]],
  [[-12, 5.4, -32], [12, 5.4, -32]],
];

function PlazaFountain() {
  const starRef = useRef(null);
  const jetsRef = useRef(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (starRef.current) {
      starRef.current.rotation.y = t * 0.7;
      starRef.current.position.y = 3.6 + Math.sin(t * 2) * 0.22;
    }
    if (jetsRef.current) {
      jetsRef.current.children.forEach((child, idx) => {
        const s = 0.8 + Math.sin(t * 5 + idx * 1.1) * 0.25;
        child.scale.set(1, s, 1);
      });
    }
  });

  return (
    <group position={[0, 0, 14]}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[0.45, 5.0]} position={[0, 0.45, 0]} />
        <CylinderCollider args={[1.6, 1.3]} position={[0, 1.6, 0]} />

        {/* Stepped Cream Basin */}
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[4.8, 5.2, 0.9, 32]} />
          <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[5.15, 5.15, 0.16, 32]} />
          <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.35} metalness={0.3} />
        </mesh>

        {/* Central Tier Pedestal */}
        <mesh position={[0, 1.6, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.9, 1.4, 2.2, 20]} />
          <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.5} />
        </mesh>
      </RigidBody>

      {/* Glowing Aqua Fountain Water */}
      <mesh position={[0, 0.94, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.6, 32]} />
        <meshStandardMaterial
          color={SUNSET_COLORS.cyan}
          emissive={SUNSET_COLORS.aquaTeal}
          emissiveIntensity={1.2}
          roughness={0.12}
          metalness={0.25}
          toneMapped={false}
        />
      </mesh>

      {/* Animated Aqua Water Jets */}
      <group ref={jetsRef}>
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 2.1, 1.75, Math.sin(a) * 2.1]}>
              <cylinderGeometry args={[0.08, 0.24, 1.7, 10]} />
              <meshBasicMaterial
                color={SUNSET_COLORS.cyan}
                transparent
                opacity={0.55}
                toneMapped={false}
              />
            </mesh>
          );
        })}
      </group>

      {/* Crown Geometric Star Sculpture (Web Anchor) */}
      <group ref={starRef} position={[0, 3.6, 0]}>
        <mesh castShadow>
          <octahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial
            color={SUNSET_COLORS.sunnyGold}
            emissive={SUNSET_COLORS.hotPink}
            emissiveIntensity={0.65}
            metalness={0.18}
            roughness={0.25}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.45, 0.07, 10, 28]} />
          <meshStandardMaterial
            color={SUNSET_COLORS.cyan}
            emissive={SUNSET_COLORS.cyan}
            emissiveIntensity={1.1}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

function WindingPaths() {
  const pathTileTex = useMemo(() => getSandalCreamTileTexture(2, 2), []);

  const segments = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      WINDING_PATH_POINTS.map((p) => new THREE.Vector3(...p)),
      true
    );
    const out = [];
    const total = 84;
    for (let i = 0; i < total; i++) {
      const t = i / total;
      const pt = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const yaw = Math.atan2(tan.x, tan.z);
      const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      out.push({ pos: [pt.x, 0.032, pt.z], yaw, side });
    }
    return out;
  }, []);

  const slabMeshRef = useRef(null);
  const edgeLeftRef = useRef(null);
  const edgeRightRef = useRef(null);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    segments.forEach((seg, idx) => {
      dummy.position.set(seg.pos[0], seg.pos[1], seg.pos[2]);
      dummy.rotation.set(0, seg.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      slabMeshRef.current?.setMatrixAt(idx, dummy.matrix);

      // Left & Right Soft Purple Path Edge Strips
      dummy.position.set(
        seg.pos[0] + seg.side.x * 2.45,
        0.055,
        seg.pos[2] + seg.side.z * 2.45
      );
      dummy.updateMatrix();
      edgeLeftRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(
        seg.pos[0] - seg.side.x * 2.45,
        0.055,
        seg.pos[2] - seg.side.z * 2.45
      );
      dummy.updateMatrix();
      edgeRightRef.current?.setMatrixAt(idx, dummy.matrix);
    });
    if (slabMeshRef.current) slabMeshRef.current.instanceMatrix.needsUpdate = true;
    if (edgeLeftRef.current) edgeLeftRef.current.instanceMatrix.needsUpdate = true;
    if (edgeRightRef.current) edgeRightRef.current.instanceMatrix.needsUpdate = true;
  }, [segments]);

  return (
    <group>
      <instancedMesh ref={slabMeshRef} args={[null, null, segments.length]} receiveShadow>
        <boxGeometry args={[4.6, 0.05, 3.3]} />
        <meshStandardMaterial
          map={pathTileTex}
          color="#F7E4D4"
          roughness={0.76}
          metalness={0.02}
        />
      </instancedMesh>
      <instancedMesh ref={edgeLeftRef} args={[null, null, segments.length]}>
        <boxGeometry args={[0.18, 0.07, 3.2]} />
        <meshStandardMaterial
          color={SUNSET_COLORS.electricViolet}
          emissive={SUNSET_COLORS.electricViolet}
          emissiveIntensity={0.65}
        />
      </instancedMesh>
      <instancedMesh ref={edgeRightRef} args={[null, null, segments.length]}>
        <boxGeometry args={[0.18, 0.07, 3.2]} />
        <meshStandardMaterial
          color={SUNSET_COLORS.royalPurple}
          emissive={SUNSET_COLORS.electricViolet}
          emissiveIntensity={0.55}
        />
      </instancedMesh>
    </group>
  );
}

function InstancedParkProps() {
  const woodTex = useMemo(() => getWoodPlankTexture(2), []);

  // Lamps
  const lampPostRef = useRef(null);
  const lampHeadRef = useRef(null);

  // Flower Beds + Pink/Lavender/Gold Blooms
  const bedRimRef = useRef(null);
  const bloomPinkRef = useRef(null);
  const bloomLavenderRef = useRef(null);
  const bloomGoldRef = useRef(null);

  // Blossom Trees
  const trunkRef = useRef(null);
  const canopyMainRef = useRef(null);
  const canopyTopRef = useRef(null);

  // String Light Bulbs & Paper Lanterns
  const bulbMeshRef = useRef(null);
  const lanternRef = useRef(null);

  const bulbData = useMemo(() => {
    const items = [];
    STRING_LIGHT_SPANS.forEach(([a, b], spanIdx) => {
      const va = new THREE.Vector3(...a);
      const vb = new THREE.Vector3(...b);
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        const p = va.clone().lerp(vb, t);
        p.y -= Math.sin(t * Math.PI) * 1.15;
        items.push({ pos: p, phase: spanIdx * 0.9 + i * 0.55, colorIdx: (spanIdx + i) % 4 });
      }
    });
    return items;
  }, []);

  const lanternSeeds = useMemo(
    () =>
      Array.from({ length: 24 }).map((_, i) => ({
        x: Math.sin(i * 2.3) * 44,
        z: Math.cos(i * 1.7) * 44 - 4,
        baseY: 7 + (i % 5) * 2.8,
        speed: 0.4 + (i % 4) * 0.15,
        phase: i * 1.3,
      })),
    []
  );

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const c = new THREE.Color();

    // Lamps
    LAMP_COORDS.forEach(([x, z], idx) => {
      dummy.position.set(x, 2.5, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      lampPostRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, 5.25, z);
      dummy.updateMatrix();
      lampHeadRef.current?.setMatrixAt(idx, dummy.matrix);
    });
    if (lampPostRef.current) lampPostRef.current.instanceMatrix.needsUpdate = true;
    if (lampHeadRef.current) lampHeadRef.current.instanceMatrix.needsUpdate = true;

    // Flower beds (4 blooms per color per bed)
    let pIdx = 0;
    let lIdx = 0;
    let gIdx = 0;
    FLOWER_BED_COORDS.forEach(([x, z], idx) => {
      dummy.position.set(x, 0.25, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bedRimRef.current?.setMatrixAt(idx, dummy.matrix);

      for (let k = 0; k < 4; k++) {
        const angle = (k / 4) * Math.PI * 2 + idx * 0.3;
        dummy.position.set(x + Math.cos(angle) * 0.9, 0.55, z + Math.sin(angle) * 0.9);
        dummy.scale.setScalar(0.9 + (k % 2) * 0.25);
        dummy.updateMatrix();
        bloomPinkRef.current?.setMatrixAt(pIdx++, dummy.matrix);

        dummy.position.set(x + Math.cos(angle + 0.5) * 0.5, 0.62, z + Math.sin(angle + 0.5) * 0.5);
        dummy.updateMatrix();
        bloomLavenderRef.current?.setMatrixAt(lIdx++, dummy.matrix);

        dummy.position.set(x + Math.cos(angle + 1.0) * 1.15, 0.52, z + Math.sin(angle + 1.0) * 1.15);
        dummy.updateMatrix();
        bloomGoldRef.current?.setMatrixAt(gIdx++, dummy.matrix);
      }
    });
    [bedRimRef, bloomPinkRef, bloomLavenderRef, bloomGoldRef].forEach((r) => {
      if (r.current) r.current.instanceMatrix.needsUpdate = true;
    });

    // Blossom Trees
    TREE_COORDS.forEach(([x, z], idx) => {
      dummy.position.set(x, 2.1, z);
      dummy.rotation.set(0, idx * 0.8, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x, 5.1, z);
      dummy.scale.set(1.15, 0.85, 1.15);
      dummy.updateMatrix();
      canopyMainRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(x + 0.5, 6.2, z - 0.3);
      dummy.scale.set(0.8, 0.7, 0.8);
      dummy.updateMatrix();
      canopyTopRef.current?.setMatrixAt(idx, dummy.matrix);
    });
    [trunkRef, canopyMainRef, canopyTopRef].forEach((r) => {
      if (r.current) r.current.instanceMatrix.needsUpdate = true;
    });

    // Static initial colors on bulbs
    const bulbPalette = [
      SUNSET_COLORS.hotPink,
      SUNSET_COLORS.sunnyGold,
      SUNSET_COLORS.cyan,
      SUNSET_COLORS.electricViolet,
    ];
    bulbData.forEach((b, idx) => {
      c.set(bulbPalette[b.colorIdx]);
      bulbMeshRef.current?.setColorAt(idx, c);
    });
    if (bulbMeshRef.current?.instanceColor) bulbMeshRef.current.instanceColor.needsUpdate = true;
  }, [bulbData]);

  // Animate twinkling string-light bulbs and floating sunset paper lanterns
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const dummy = new THREE.Object3D();

    if (bulbMeshRef.current) {
      bulbData.forEach((b, idx) => {
        const pulse = 0.72 + Math.sin(t * 4.2 + b.phase) * 0.42;
        dummy.position.copy(b.pos);
        dummy.scale.setScalar(pulse);
        dummy.updateMatrix();
        bulbMeshRef.current.setMatrixAt(idx, dummy.matrix);
      });
      bulbMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (lanternRef.current) {
      lanternSeeds.forEach((l, idx) => {
        const y = l.baseY + Math.sin(t * l.speed + l.phase) * 1.4;
        const x = l.x + Math.cos(t * 0.35 + l.phase) * 0.85;
        dummy.position.set(x, y, l.z);
        dummy.rotation.set(0, t * 0.25 + l.phase, Math.sin(t + l.phase) * 0.08);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        lanternRef.current.setMatrixAt(idx, dummy.matrix);
      });
      lanternRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Ornate Purple & Gold Lamp Posts (Physical Rapier base colliders on each) */}
      {LAMP_COORDS.map(([x, z], idx) => (
        <RigidBody key={`lamp-col-${idx}`} type="fixed" position={[x, 0, z]} colliders={false}>
          <CylinderCollider args={[2.6, 0.22]} position={[0, 2.6, 0]} />
        </RigidBody>
      ))}
      <instancedMesh ref={lampPostRef} args={[null, null, LAMP_COORDS.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.24, 5.0, 10]} />
        <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.55} metalness={0.12} />
      </instancedMesh>
      <instancedMesh ref={lampHeadRef} args={[null, null, LAMP_COORDS.length]}>
        <sphereGeometry args={[0.38, 12, 12]} />
        <meshStandardMaterial
          color={SUNSET_COLORS.sunnyGold}
          emissive={SUNSET_COLORS.peach}
          emissiveIntensity={1.35}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Park Benches */}
      {BENCH_PLACEMENTS.map(([x, z, rotY], idx) => (
        <group key={`bench-${idx}`} position={[x, 0, z]} rotation={[0, rotY, 0]}>
          <RigidBody type="fixed" colliders={false}>
            <CuboidCollider args={[1.15, 0.45, 0.42]} position={[0, 0.45, 0]} />
            <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.2, 0.14, 0.72]} />
              <meshStandardMaterial map={woodTex} color={SUNSET_COLORS.peach} roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.85, -0.3]} rotation={[-0.15, 0, 0]} castShadow>
              <boxGeometry args={[2.2, 0.58, 0.1]} />
              <meshStandardMaterial map={woodTex} color={SUNSET_COLORS.peach} roughness={0.65} />
            </mesh>
            {[-0.88, 0.88].map((lx, k) => (
              <mesh key={k} position={[lx, 0.24, 0]} castShadow>
                <boxGeometry args={[0.14, 0.48, 0.65]} />
                <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.58} metalness={0.12} />
              </mesh>
            ))}
          </RigidBody>
        </group>
      ))}

      {/* Instanced Flower Beds in Pink, Lavender & Gold */}
      <instancedMesh ref={bedRimRef} args={[null, null, FLOWER_BED_COORDS.length]} castShadow receiveShadow>
        <cylinderGeometry args={[1.6, 1.75, 0.5, 16]} />
        <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={bloomPinkRef} args={[null, null, FLOWER_BED_COORDS.length * 4]} castShadow>
        <dodecahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color={SUNSET_COLORS.hotPink} emissive={SUNSET_COLORS.hotPink} emissiveIntensity={0.25} />
      </instancedMesh>
      <instancedMesh ref={bloomLavenderRef} args={[null, null, FLOWER_BED_COORDS.length * 4]} castShadow>
        <dodecahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color={SUNSET_COLORS.electricViolet} emissive={SUNSET_COLORS.electricViolet} emissiveIntensity={0.22} />
      </instancedMesh>
      <instancedMesh ref={bloomGoldRef} args={[null, null, FLOWER_BED_COORDS.length * 4]} castShadow>
        <dodecahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} emissive={SUNSET_COLORS.sunnyGold} emissiveIntensity={0.35} />
      </instancedMesh>

      {/* Instanced Blossom Trees + Trunk Colliders */}
      {TREE_COORDS.map(([x, z], idx) => (
        <RigidBody key={`tree-col-${idx}`} type="fixed" position={[x, 0, z]} colliders={false}>
          <CylinderCollider args={[2.1, 0.45]} position={[0, 2.1, 0]} />
        </RigidBody>
      ))}
      <instancedMesh ref={trunkRef} args={[null, null, TREE_COORDS.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.32, 0.55, 4.2, 10]} />
        <meshStandardMaterial color="#7C3AED" roughness={0.78} metalness={0.05} />
      </instancedMesh>
      <instancedMesh ref={canopyMainRef} args={[null, null, TREE_COORDS.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[2.45, 1]} />
        <meshStandardMaterial color="#F9A8D4" emissive={SUNSET_COLORS.hotPink} emissiveIntensity={0.14} roughness={0.75} metalness={0.0} />
      </instancedMesh>
      <instancedMesh ref={canopyTopRef} args={[null, null, TREE_COORDS.length]} castShadow>
        <dodecahedronGeometry args={[1.9, 1]} />
        <meshStandardMaterial color={SUNSET_COLORS.peach} emissive={SUNSET_COLORS.coral} emissiveIntensity={0.15} roughness={0.75} metalness={0.0} />
      </instancedMesh>

      {/* Overhead Festoon String-Light Bulbs */}
      <instancedMesh
        ref={bulbMeshRef}
        args={[null, null, bulbData.length]}
        userData={{ ignoreWeb: true, ignoreCameraCollision: true }}
        raycast={() => null}
      >
        <sphereGeometry args={[0.16, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Floating Paper Lanterns */}
      <instancedMesh
        ref={lanternRef}
        args={[null, null, lanternSeeds.length]}
        userData={{ ignoreWeb: true, ignoreCameraCollision: true }}
        raycast={() => null}
      >
        <cylinderGeometry args={[0.42, 0.34, 0.72, 10]} />
        <meshStandardMaterial
          color={SUNSET_COLORS.peach}
          emissive={SUNSET_COLORS.sunnyGold}
          emissiveIntensity={1.15}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
}

function AmbientVisitors() {
  const groupRef = useRef(null);
  const visitors = useMemo(
    () => [
      { cx: -6, cz: 22, r: 4.5, speed: 0.42, color: SUNSET_COLORS.hotPink },
      { cx: 7, cz: 20, r: 4.0, speed: -0.36, color: SUNSET_COLORS.cyan },
      { cx: -18, cz: 10, r: 5.0, speed: 0.34, color: SUNSET_COLORS.sunnyGold },
      { cx: 18, cz: 10, r: 4.6, speed: -0.4, color: SUNSET_COLORS.electricViolet },
      { cx: -10, cz: -8, r: 5.5, speed: 0.32, color: SUNSET_COLORS.aquaTeal },
      { cx: 12, cz: -10, r: 5.2, speed: -0.35, color: SUNSET_COLORS.coral },
      { cx: 0, cz: 32, r: 4.2, speed: 0.46, color: SUNSET_COLORS.royalPurple },
      { cx: 0, cz: -28, r: 5.5, speed: -0.3, color: SUNSET_COLORS.hotPink },
    ],
    []
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, i) => {
      const v = visitors[i];
      if (!v) return;
      const a = t * v.speed + i * 1.1;
      child.position.set(
        v.cx + Math.cos(a) * v.r,
        0.75 + Math.abs(Math.sin(t * 5.5 + i)) * 0.08,
        v.cz + Math.sin(a) * v.r
      );
      child.rotation.y = -a + (v.speed > 0 ? Math.PI : 0);
    });
  });

  return (
    <group ref={groupRef}>
      {visitors.map((v, i) => (
        <group key={i} userData={{ ignoreCameraCollision: true }}>
          <mesh position={[0, 0, 0]} castShadow>
            <capsuleGeometry args={[0.24, 0.68, 6, 10]} />
            <meshStandardMaterial color={v.color} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.72, 0]} castShadow>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function ParkWorldLayout({ quality }) {
  const preset = QUALITY_PRESETS[quality] || QUALITY_PRESETS.medium;
  const zoneVisitorsRef = useRef(null);
  const cullCheckTimer = useRef(0);

  const textures = useMemo(
    () => ({
      groundMap: getParkGroundTexture(36),
      avenueMap: getSandalCreamTileTexture(4, 34),
      avenueBump: getSandalCreamBumpTexture(4, 34),
      crossMap: getSandalCreamTileTexture(34, 4),
      crossBump: getSandalCreamBumpTexture(34, 4),
      plazaMap: getSandalCreamTileTexture(10, 10),
      plazaBump: getSandalCreamBumpTexture(10, 10),
    }),
    []
  );

  // Distance cull secondary animated visitors/micro-details when camera/player is far away
  useFrame((_, delta) => {
    cullCheckTimer.current += delta;
    if (cullCheckTimer.current < 0.25) return;
    cullCheckTimer.current = 0;
    const p = useGameStore.getState().playerPos;
    if (zoneVisitorsRef.current) {
      const distSq = p[0] * p[0] + (p[2] - 10) * (p[2] - 10);
      zoneVisitorsRef.current.visible = distSq < 95 * 95;
    }
  });

  return (
    <group>
      {/* Expanded 220m x 220m Solid Park Terrain (Cream-Peach Tiles, Zero Ground CastShadow) */}
      <RigidBody type="fixed" friction={1.0} restitution={0} colliders={false}>
        <CuboidCollider args={[110, 0.6, 110]} position={[0, -0.6, 0]} />
        <mesh position={[0, -0.35, 0]} receiveShadow>
          <boxGeometry args={[220, 0.7, 220]} />
          <meshStandardMaterial
            map={textures.groundMap}
            color="#F5DFCD"
            roughness={0.86}
            metalness={0.0}
          />
        </mesh>
      </RigidBody>

      {/* Main North-South & East-West Cream-Peach Tiled Avenues */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, -4]} receiveShadow>
        <planeGeometry args={[12, 116]} />
        <meshStandardMaterial
          map={textures.avenueMap}
          bumpMap={textures.avenueBump}
          bumpScale={0.04}
          color="#F7E4D4"
          roughness={0.78}
          metalness={0.0}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 10]} receiveShadow>
        <planeGeometry args={[104, 11]} />
        <meshStandardMaterial
          map={textures.crossMap}
          bumpMap={textures.crossBump}
          bumpScale={0.04}
          color="#F7E4D4"
          roughness={0.78}
          metalness={0.0}
        />
      </mesh>

      {/* Central Sandal-Cream Plaza Platform */}
      <mesh position={[0, 0.03, 14]} receiveShadow>
        <cylinderGeometry args={[17.5, 18.0, 0.08, 48]} />
        <meshStandardMaterial
          map={textures.plazaMap}
          bumpMap={textures.plazaBump}
          bumpScale={0.05}
          color="#F7E4D4"
          roughness={0.74}
          metalness={0.0}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.076, 14]} receiveShadow>
        <ringGeometry args={[16.2, 17.0, 64]} />
        <meshStandardMaterial
          color={SUNSET_COLORS.royalPurple}
          emissive={SUNSET_COLORS.electricViolet}
          emissiveIntensity={0.45}
        />
      </mesh>

      <WindingPaths />
      <PlazaFountain />
      <InstancedParkProps />

      <group ref={zoneVisitorsRef}>
        <AmbientVisitors />
      </group>

      <HauntedExterior />

      {preset.sparkleCount > 0 && (
        <Sparkles
          count={preset.sparkleCount}
          scale={[85, 18, 95]}
          position={[0, 8, 4]}
          size={2.3}
          speed={0.28}
          color={SUNSET_COLORS.sunnyGold}
        />
      )}
    </group>
  );
}
