import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { COASTER_TRACK_POINTS } from '../../data/parkData';

export default function AchievementRides() {
  const coasterCartRef = useRef(null);
  const dropCarRef = useRef(null);
  const bumper1Ref = useRef(null);
  const bumper2Ref = useRef(null);
  const kartRef = useRef(null);

  const coasterCurve = useMemo(
    () => new THREE.CatmullRomCurve3(COASTER_TRACK_POINTS.map((p) => new THREE.Vector3(...p)), true),
    []
  );
  const coasterTube = useMemo(() => new THREE.TubeGeometry(coasterCurve, 84, 0.25, 8, true), [coasterCurve]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (coasterCartRef.current) {
      const ct = (t * 0.1) % 1;
      const p = coasterCurve.getPointAt(ct);
      const look = coasterCurve.getPointAt((ct + 0.02) % 1);
      coasterCartRef.current.position.copy(p);
      coasterCartRef.current.lookAt(look);
    }
    if (dropCarRef.current) {
      dropCarRef.current.position.y = 3 + ((Math.sin(t * 1.1) + 1) * 0.5) * 14;
    }
    if (bumper1Ref.current) {
      bumper1Ref.current.position.set(15 + Math.cos(t * 1.4) * 3.2, 0.6, -28 + Math.sin(t * 1.8) * 2.8);
    }
    if (bumper2Ref.current) {
      bumper2Ref.current.position.set(15 + Math.sin(t * 1.6) * 3.0, 0.6, -28 + Math.cos(t * 1.3) * 3.1);
    }
    if (kartRef.current) {
      const kt = t * 1.2;
      kartRef.current.position.set(28 + Math.cos(kt) * 5.2, 0.5, -16 + Math.sin(kt) * 3.6);
      kartRef.current.rotation.y = -kt;
    }
  });

  return (
    <group>
      {/* A) ROLLER COASTER (Glossy Electric Violet Track, Hot Pink Supports, Gold Lights) */}
      <group userData={{ webInteractive: { kind: 'ride', id: 'coaster', label: 'Roller Coaster' } }}>
        <mesh geometry={coasterTube} castShadow>
          <meshStandardMaterial color="#9333EA" emissive="#7C3AED" emissiveIntensity={0.65} metalness={0.6} roughness={0.2} />
        </mesh>
        {COASTER_TRACK_POINTS.map((pt, i) => (
          <group key={i}>
            <mesh position={[pt[0], pt[1] / 2, pt[2]]} castShadow>
              <cylinderGeometry args={[0.24, 0.34, pt[1], 8]} />
              <meshStandardMaterial color="#EC4899" />
            </mesh>
            <mesh position={[pt[0], pt[1] + 0.35, pt[2]]}>
              <sphereGeometry args={[0.28, 10, 10]} />
              <meshStandardMaterial color="#FBBF24" emissive="#FBBF24" emissiveIntensity={1.2} />
            </mesh>
          </group>
        ))}
        <group ref={coasterCartRef}>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[1.6, 0.9, 2.6]} />
            <meshStandardMaterial color="#FBBF24" emissive="#FB7185" emissiveIntensity={0.6} />
          </mesh>
        </group>
      </group>

      {/* B) DROP TOWER */}
      <group position={[-14, 0, -28]} userData={{ webInteractive: { kind: 'ride', id: 'droptower', label: 'Drop Tower Quiz' } }}>
        <RigidBody type="fixed" colliders="cuboid">
          <mesh position={[0, 10, 0]} castShadow>
            <boxGeometry args={[1.6, 20, 1.6]} />
            <meshStandardMaterial color="#FFFAF5" />
          </mesh>
        </RigidBody>
        <mesh position={[0, 20.4, 0]}>
          <sphereGeometry args={[1.2, 16, 16]} />
          <meshStandardMaterial color="#EC4899" emissive="#EC4899" emissiveIntensity={1.0} />
        </mesh>
        <mesh ref={dropCarRef} position={[0, 6, 1.2]} castShadow>
          <boxGeometry args={[3.2, 1.1, 1.6]} />
          <meshStandardMaterial color="#7C3AED" emissive="#22D3EE" emissiveIntensity={0.4} />
        </mesh>
      </group>

      {/* C) BUMPER CARS / ROBOT ARENA */}
      <group userData={{ webInteractive: { kind: 'ride', id: 'bumper', label: 'Robot Bumper Arena' } }}>
        <mesh position={[15, 0.15, -28]} receiveShadow>
          <cylinderGeometry args={[5.5, 5.8, 0.3, 24]} />
          <meshStandardMaterial color="#FFFAF5" />
        </mesh>
        <mesh position={[15, 0.6, -28]}>
          <torusGeometry args={[5.5, 0.35, 10, 32]} />
          <meshStandardMaterial color="#22D3EE" emissive="#14B8A6" emissiveIntensity={0.8} />
        </mesh>
        <mesh ref={bumper1Ref} castShadow>
          <boxGeometry args={[1.4, 0.7, 1.8]} />
          <meshStandardMaterial color="#EC4899" emissive="#EC4899" emissiveIntensity={0.4} />
        </mesh>
        <mesh ref={bumper2Ref} castShadow>
          <boxGeometry args={[1.4, 0.7, 1.8]} />
          <meshStandardMaterial color="#FBBF24" emissive="#FBBF24" emissiveIntensity={0.4} />
        </mesh>
      </group>

      {/* D) GO-KART TRACK */}
      <group userData={{ webInteractive: { kind: 'ride', id: 'gokart', label: 'Go-Kart Track' } }}>
        <mesh position={[28, 0.08, -16]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[3.2, 6.2, 32]} />
          <meshStandardMaterial color="#FDBA74" />
        </mesh>
        <mesh ref={kartRef} castShadow>
          <boxGeometry args={[1.2, 0.6, 1.9]} />
          <meshStandardMaterial color="#7C3AED" emissive="#EC4899" emissiveIntensity={0.45} />
        </mesh>
      </group>
    </group>
  );
}
