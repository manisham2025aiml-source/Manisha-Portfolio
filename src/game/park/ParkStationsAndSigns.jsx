import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { SUNSET_COLORS } from '../../theme';
import { useGameStore } from '../../store/gameStore';
import { BADGE_ATTRACTIONS, STEP4_ATTRACTIONS } from '../step4Attractions';
import { getCarnivalStripeTexture, getCreamSignboardTexture } from '../../utils/proceduralTextures';

function ExpressTrainStation() {
  const trainTex = useMemo(
    () => getCarnivalStripeTexture(SUNSET_COLORS.sunnyGold, SUNSET_COLORS.royalPurple),
    []
  );
  const trainLoopRef = useRef(null);
  const smoothAngleRef = useRef(0);

  useFrame((state, delta) => {
    if (!trainLoopRef.current) return;
    const store = useGameStore.getState();
    if (store.screen === 'train_ride') {
      const targetAngle = [0.0, 2.09, 4.19][store.trainStop] ?? 0;
      smoothAngleRef.current = THREE.MathUtils.lerp(
        smoothAngleRef.current,
        targetAngle,
        Math.min(1, delta * 3.5)
      );
    } else {
      smoothAngleRef.current += delta * 0.42;
    }

    const a = smoothAngleRef.current;
    const rx = 6.8;
    const rz = 5.4;
    const x = Math.cos(a) * rx;
    const z = Math.sin(a) * rz;
    trainLoopRef.current.position.set(x, 0.72, z);
    trainLoopRef.current.rotation.y = -a;
  });

  return (
    <group position={[-16, 0, 16]} userData={{ attractionId: 'train' }}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[3.4, 0.3, 2.0]} position={[0, 0.3, 0]} />
        <CuboidCollider args={[2.5, 1.4, 1.1]} position={[0, 1.5, 0]} />

        {/* Platform */}
        <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
          <boxGeometry args={[6.8, 0.5, 4.0]} />
          <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.6} />
        </mesh>

        {/* Canopy Roof */}
        <mesh position={[0, 3.8, 0]} castShadow>
          <boxGeometry args={[6.6, 0.45, 3.6]} />
          <meshStandardMaterial map={trainTex} roughness={0.5} />
        </mesh>
        {[-2.8, 2.8].map((px, idx) => (
          <mesh key={idx} position={[px, 2.0, 1.4]} castShadow>
            <cylinderGeometry args={[0.12, 0.14, 3.4, 8]} />
            <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} metalness={0.2} roughness={0.45} />
          </mesh>
        ))}

        {/* Station Display Locomotive */}
        <mesh position={[0.4, 1.25, -0.3]} castShadow>
          <boxGeometry args={[3.4, 1.4, 1.5]} />
          <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.35} />
        </mesh>
        <mesh position={[1.8, 1.35, -0.3]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.62, 0.62, 1.5, 14]} />
          <meshStandardMaterial color={SUNSET_COLORS.hotPink} roughness={0.3} />
        </mesh>
        <mesh position={[2.2, 2.15, -0.3]} castShadow>
          <cylinderGeometry args={[0.18, 0.25, 0.7, 10]} />
          <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} />
        </mesh>
      </RigidBody>

      {/* Glowing Gold Track Rail Loop & 3 Mission Stop Beacons */}
      <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.25, 1.0, 1]}>
        <torusGeometry args={[5.4, 0.12, 8, 48]} />
        <meshStandardMaterial
          color={SUNSET_COLORS.sunnyGold}
          emissive={SUNSET_COLORS.peach}
          emissiveIntensity={0.65}
        />
      </mesh>
      {[0.0, 2.09, 4.19].map((angle, i) => (
        <mesh
          key={i}
          position={[Math.cos(angle) * 6.8, 1.5, Math.sin(angle) * 5.4]}
          castShadow
        >
          <cylinderGeometry args={[0.15, 0.2, 3.0, 8]} />
          <meshStandardMaterial
            color={[SUNSET_COLORS.royalPurple, SUNSET_COLORS.hotPink, SUNSET_COLORS.sunnyGold][i]}
            emissive={[SUNSET_COLORS.royalPurple, SUNSET_COLORS.hotPink, SUNSET_COLORS.sunnyGold][i]}
            emissiveIntensity={0.75}
          />
        </mesh>
      ))}

      {/* On-Rails Animated Express Train Car */}
      <group ref={trainLoopRef}>
        <mesh castShadow>
          <boxGeometry args={[1.3, 1.1, 2.4]} />
          <meshStandardMaterial color={SUNSET_COLORS.hotPink} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.7, 0]}>
          <boxGeometry args={[1.45, 0.25, 2.55]} />
          <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} />
        </mesh>
      </group>
    </group>
  );
}

function ExitPortalStructure() {
  const outerRingRef = useRef(null);
  const innerRingRef = useRef(null);

  useFrame((_, delta) => {
    if (outerRingRef.current) outerRingRef.current.rotation.z += delta * 0.7;
    if (innerRingRef.current) innerRingRef.current.rotation.z -= delta * 1.15;
  });

  return (
    <group position={[-11, 0, 35]}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[0.28, 3.0]} position={[0, 0.28, 0]} />
        <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[2.8, 3.1, 0.5, 24]} />
          <meshStandardMaterial color={SUNSET_COLORS.creamCard} />
        </mesh>
      </RigidBody>

      <group position={[0, 3.4, 0]}>
        <mesh ref={outerRingRef} castShadow>
          <torusGeometry args={[2.5, 0.24, 14, 40]} />
          <meshStandardMaterial
            color={SUNSET_COLORS.aquaTeal}
            emissive={SUNSET_COLORS.cyan}
            emissiveIntensity={1.1}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.85, 0.14, 12, 32]} />
          <meshStandardMaterial
            color={SUNSET_COLORS.hotPink}
            emissive={SUNSET_COLORS.sunnyGold}
            emissiveIntensity={1.0}
            toneMapped={false}
          />
        </mesh>
        <mesh userData={{ ignoreWeb: true }}>
          <circleGeometry args={[1.7, 24]} />
          <meshBasicMaterial
            color={SUNSET_COLORS.cyan}
            transparent
            opacity={0.22}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </group>
  );
}

function SignboardCard({ attr, visited, isNearby }) {
  const signTex = useMemo(
    () =>
      getCreamSignboardTexture(
        attr.id === 'coaster' ? 'ROLLER COASTER · ACHIEVEMENT 01' : attr.name.toUpperCase(),
        attr.id === 'coaster'
          ? 'PRESS E OR TAP TO BOARD'
          : visited
            ? 'BADGE COLLECTED • PRESS E'
            : 'PRESS E OR TAP TO ENTER',
        attr.color
      ),
    [attr.id, attr.name, attr.color, visited]
  );

  // Face signboard generally inward toward park center [0, 0, 10]
  const yaw = useMemo(() => {
    const dx = 0 - attr.signPos[0];
    const dz = 10 - attr.signPos[2];
    return Math.atan2(dx, dz);
  }, [attr.signPos]);

  return (
    <group
      position={attr.signPos}
      rotation={[0, yaw, 0]}
      userData={{ attractionId: attr.id }}
    >
      {/* Glowing Trigger Zone Ring on the Ground */}
      <mesh
        position={[0, 0.09, 2.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        userData={{ ignoreWeb: true }}
        raycast={() => null}
      >
        <ringGeometry args={[1.95, 2.35, 32]} />
        <meshBasicMaterial
          color={visited ? SUNSET_COLORS.sunnyGold : attr.color}
          transparent
          opacity={isNearby ? 0.95 : 0.55}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Signboard Stand */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[1.9, 1.8, 0.35]} position={[0, 1.8, 0]} />
        {[-1.4, 1.4].map((px, i) => (
          <mesh key={i} position={[px, 1.35, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.12, 2.7, 10]} />
            <meshStandardMaterial color={SUNSET_COLORS.royalPurple} metalness={0.12} roughness={0.55} />
          </mesh>
        ))}

        {/* Neon Border Frame */}
        <mesh position={[0, 2.55, 0]} castShadow>
          <boxGeometry args={[3.9, 1.65, 0.22]} />
          <meshStandardMaterial
            color={attr.color}
            emissive={attr.color}
            emissiveIntensity={isNearby ? 1.25 : 0.75}
            toneMapped={false}
          />
        </mesh>
      </RigidBody>

      {/* Cream Face Board with Midnight Purple Text (Dual-sided) */}
      {[0.125, -0.125].map((zOff, idx) => (
        <mesh
          key={idx}
          position={[0, 2.55, zOff]}
          rotation={[0, idx === 0 ? 0 : Math.PI, 0]}
        >
          <planeGeometry args={[3.65, 1.42]} />
          <meshStandardMaterial
            map={signTex}
            emissive="#FFFFFF"
            emissiveMap={signTex}
            emissiveIntensity={0.42}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

function FloatingGuidanceRings({ nextAttraction }) {
  const ringsRef = useRef(null);
  const playerPos = useGameStore((s) => s.playerPos);

  useFrame((state, delta) => {
    if (!ringsRef.current || !nextAttraction) return;
    const t = state.clock.elapsedTime;
    const start = new THREE.Vector3(playerPos[0], 1.5, playerPos[2]);
    const end = new THREE.Vector3(
      nextAttraction.spawnPos[0],
      2.2,
      nextAttraction.spawnPos[2]
    );
    const totalDist = start.distanceTo(end);

    ringsRef.current.children.forEach((ring, idx) => {
      if (totalDist < 7) {
        ring.visible = false;
        return;
      }
      ring.visible = true;
      const frac = (idx + 1) / 5;
      const pos = start.clone().lerp(end, frac);
      ring.position.set(pos.x, 2.1 + Math.sin(t * 2.8 + idx * 0.9) * 0.35, pos.z);
      ring.rotation.y += delta * 1.4;
      ring.lookAt(end.x, ring.position.y, end.z);
    });
  });

  if (!nextAttraction) return null;

  return (
    <group ref={ringsRef} userData={{ ignoreWeb: true, ignoreCameraCollision: true }}>
      {[0, 1, 2, 3].map((idx) => (
        <mesh key={idx} raycast={() => null}>
          <torusGeometry args={[1.05, 0.09, 10, 28]} />
          <meshBasicMaterial
            color={idx % 2 === 0 ? SUNSET_COLORS.sunnyGold : SUNSET_COLORS.hotPink}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function ParkStationsAndSigns() {
  const badges = useGameStore((s) => s.badges);
  const nearbyAttraction = useGameStore((s) => s.nearbyAttraction);

  const nextAttraction = useMemo(
    () =>
      BADGE_ATTRACTIONS.find((a) => !badges.includes(a.id)) ||
      STEP4_ATTRACTIONS.find((a) => a.id === 'exit'),
    [badges]
  );

  return (
    <group>
      <ExpressTrainStation />
      <ExitPortalStructure />

      {STEP4_ATTRACTIONS.map((attr) => (
        <SignboardCard
          key={attr.id}
          attr={attr}
          visited={badges.includes(attr.id)}
          isNearby={nearbyAttraction?.id === attr.id}
        />
      ))}

      <FloatingGuidanceRings nextAttraction={nextAttraction} />
    </group>
  );
}
