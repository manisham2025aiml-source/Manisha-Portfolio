import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Text } from '@react-three/drei';
import { RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { MONORAIL_POINTS } from '../../data/parkData';
import { getCarnivalStripeTexture } from '../../utils/proceduralTextures';

const FERRIS_GONDOLA_COLORS = ['#EC4899', '#9333EA', '#14B8A6', '#FBBF24', '#EC4899', '#22D3EE'];

export default function ParkRides() {
  const ferrisWheelRef = useRef(null);
  const ferrisRimMatRef = useRef(null);
  const carouselRef = useRef(null);
  const pirateShipRef = useRef(null);
  const portalOuterRef = useRef(null);
  const portalInnerRef = useRef(null);
  const monorailTrainRef = useRef(null);

  const tentStripe = useMemo(() => getCarnivalStripeTexture('#9333EA'), []);
  const monorailCurve = useMemo(
    () => new THREE.CatmullRomCurve3(MONORAIL_POINTS.map((p) => new THREE.Vector3(...p)), true),
    []
  );
  const monorailTube = useMemo(() => new THREE.TubeGeometry(monorailCurve, 72, 0.22, 8, true), [monorailCurve]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (ferrisWheelRef.current) ferrisWheelRef.current.rotation.z += delta * 0.22;
    if (ferrisRimMatRef.current) {
      // Animated color-wave LED rim
      const hue = (t * 0.12) % 1;
      ferrisRimMatRef.current.emissive.setHSL(0.75 + Math.sin(hue * Math.PI * 2) * 0.18, 0.85, 0.55);
    }
    if (carouselRef.current) carouselRef.current.rotation.y += delta * 0.45;
    if (pirateShipRef.current) pirateShipRef.current.rotation.z = Math.sin(t * 1.4) * 0.55;
    if (portalOuterRef.current) portalOuterRef.current.rotation.z += delta * 0.55;
    if (portalInnerRef.current) portalInnerRef.current.rotation.z -= delta * 0.85;

    if (monorailTrainRef.current) {
      const mT = (t * 0.06) % 1;
      const p = monorailCurve.getPointAt(mT);
      const look = monorailCurve.getPointAt((mT + 0.02) % 1);
      monorailTrainRef.current.position.copy(p);
      monorailTrainRef.current.lookAt(look);
    }
  });

  return (
    <group>
      {/* 1. ENTRANCE ARCHWAY (Purple & Sunny Gold with Neon Text) */}
      <group position={[0, 0, 38]} userData={{ webInteractive: { kind: 'ride', id: 'gate', label: 'Park Gate' } }}>
        <RigidBody type="fixed" colliders="cuboid">
          <mesh position={[-5.8, 5, 0]} castShadow>
            <boxGeometry args={[1.4, 10, 1.4]} />
            <meshStandardMaterial color="#7C3AED" emissive="#9333EA" emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[5.8, 5, 0]} castShadow>
            <boxGeometry args={[1.4, 10, 1.4]} />
            <meshStandardMaterial color="#7C3AED" emissive="#EC4899" emissiveIntensity={0.35} />
          </mesh>
        </RigidBody>
        <mesh position={[0, 10.2, 0]} castShadow>
          <boxGeometry args={[14, 1.6, 1.6]} />
          <meshStandardMaterial color="#FBBF24" emissive="#FDBA74" emissiveIntensity={0.45} />
        </mesh>
        <Text position={[0, 10.2, 0.92]} fontSize={0.52} color="#2E1065" anchorX="center" anchorY="middle">
          MANISHA M&apos;S AMUSEMENT UNIVERSE
        </Text>
      </group>

      {/* 2. WELCOME PLAZA FOUNTAIN (Glowing Aqua Water + Vertical Light Beams) */}
      <group position={[0, 0, 18]} userData={{ webInteractive: { kind: 'ride', id: 'plaza', label: 'Welcome Plaza' } }}>
        <RigidBody type="fixed" colliders="hull">
          <mesh position={[0, 0.45, 0]} receiveShadow>
            <cylinderGeometry args={[4.2, 4.8, 0.9, 28]} />
            <meshStandardMaterial color="#FFFAF5" />
          </mesh>
        </RigidBody>
        <mesh position={[0, 0.92, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[3.7, 28]} />
          <meshStandardMaterial color="#22D3EE" emissive="#14B8A6" emissiveIntensity={1.15} />
        </mesh>
        {/* Aqua Light Beams */}
        <mesh position={[0, 3.8, 0]} userData={{ ignoreWeb: true }}>
          <cylinderGeometry args={[0.25, 1.3, 6.2, 16]} />
          <meshBasicMaterial color="#22D3EE" transparent opacity={0.18} />
        </mesh>
        <Float speed={2} floatIntensity={0.45}>
          <mesh position={[0, 3.6, 0]}>
            <octahedronGeometry args={[1.1, 0]} />
            <meshStandardMaterial color="#EC4899" emissive="#EC4899" emissiveIntensity={0.8} wireframe />
          </mesh>
        </Float>
      </group>

      {/* 3. FERRIS WHEEL (White Frame + Magenta/Violet/Aqua/Gold Gondolas + LED Color Wave Rim) */}
      <group position={[-30, 0, 6]} userData={{ webInteractive: { kind: 'ride', id: 'ferris', label: 'Tech Ferris Wheel' } }}>
        {[
          [-1.8, 2.6, 0.18, -0.22],
          [1.8, 2.6, 0.18, 0.22],
          [-1.8, -2.6, -0.18, -0.22],
          [1.8, -2.6, -0.18, 0.22],
        ].map(([x, z, rx, rz], i) => (
          <mesh key={i} position={[x, 6.5, z]} rotation={[rx, 0, rz]} castShadow>
            <cylinderGeometry args={[0.24, 0.34, 14, 12]} />
            <meshStandardMaterial color="#FFFAF5" />
          </mesh>
        ))}
        <group ref={ferrisWheelRef} position={[0, 12.5, 0]}>
          <mesh>
            <torusGeometry args={[8.5, 0.25, 12, 48]} />
            <meshStandardMaterial ref={ferrisRimMatRef} color="#FFFAF5" emissive="#EC4899" emissiveIntensity={1.2} />
          </mesh>
          <mesh>
            <torusGeometry args={[6.2, 0.14, 10, 36]} />
            <meshStandardMaterial color="#FBBF24" emissive="#FBBF24" emissiveIntensity={0.8} />
          </mesh>
          {FERRIS_GONDOLA_COLORS.map((col, i) => {
            const a = (i / 6) * Math.PI * 2;
            const x = Math.cos(a) * 8.5;
            const y = Math.sin(a) * 8.5;
            return (
              <group key={i}>
                <mesh position={[x * 0.5, y * 0.5, 0]} rotation={[0, 0, a + Math.PI / 2]}>
                  <cylinderGeometry args={[0.07, 0.07, 8.5, 8]} />
                  <meshStandardMaterial color="#FFFAF5" />
                </mesh>
                <mesh position={[x, y, 0]} castShadow>
                  <boxGeometry args={[1.65, 1.45, 1.65]} />
                  <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.55} />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>

      {/* 4. EXPRESS MONORAIL */}
      <group userData={{ webInteractive: { kind: 'ride', id: 'monorail', label: 'Express Monorail' } }}>
        <mesh geometry={monorailTube}>
          <meshStandardMaterial color="#FBBF24" emissive="#FDBA74" emissiveIntensity={0.4} metalness={0.5} />
        </mesh>
        {MONORAIL_POINTS.map((pt, i) => (
          <mesh key={i} position={[pt[0], pt[1] / 2, pt[2]]} castShadow>
            <cylinderGeometry args={[0.25, 0.35, pt[1], 8]} />
            <meshStandardMaterial color="#FFFAF5" />
          </mesh>
        ))}
        <group ref={monorailTrainRef}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[1.7, 1.1, 4.2]} />
            <meshStandardMaterial color="#9333EA" emissive="#EC4899" emissiveIntensity={0.6} />
          </mesh>
        </group>
        <group position={[-26, 0, -14]}>
          <mesh position={[0, 0.4, 0]} receiveShadow>
            <boxGeometry args={[6, 0.8, 5]} />
            <meshStandardMaterial color="#FFFAF5" />
          </mesh>
        </group>
      </group>

      {/* 5. CAROUSEL (Cream & Gold with Pink & Purple Horses + Warm Bulbs) */}
      <group position={[26, 0, 20]} userData={{ webInteractive: { kind: 'ride', id: 'carousel', label: 'Academic Carousel' } }}>
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <cylinderGeometry args={[4.6, 5, 0.5, 24]} />
          <meshStandardMaterial color="#FFFAF5" />
        </mesh>
        <group ref={carouselRef}>
          <mesh position={[0, 3.2, 0]} castShadow>
            <cylinderGeometry args={[0.35, 0.35, 6.2, 16]} />
            <meshStandardMaterial color="#FBBF24" emissive="#FBBF24" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 6.6, 0]} castShadow>
            <coneGeometry args={[5.2, 2.4, 16]} />
            <meshStandardMaterial color="#FFFAF5" emissive="#FBBF24" emissiveIntensity={0.25} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            const x = Math.cos(a) * 3.4;
            const z = Math.sin(a) * 3.4;
            return (
              <group key={i} position={[x, 0, z]}>
                <mesh position={[0, 3.1, 0]}>
                  <cylinderGeometry args={[0.07, 0.07, 5.6, 8]} />
                  <meshStandardMaterial color="#FBBF24" />
                </mesh>
                <mesh position={[0, 2.0 + (i % 2) * 0.6, 0]} castShadow>
                  <boxGeometry args={[0.85, 0.75, 1.4]} />
                  <meshStandardMaterial
                    color={i % 2 === 0 ? '#EC4899' : '#7C3AED'}
                    emissive={i % 2 === 0 ? '#EC4899' : '#9333EA'}
                    emissiveIntensity={0.45}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>

      {/* 6. FORTUNE TELLER TENT (Striped White + Violet + Teal Crystal Ball) */}
      <group position={[28, 0, 2]} userData={{ webInteractive: { kind: 'ride', id: 'fortune', label: 'Fortune Teller Tent' } }}>
        <mesh position={[0, 1.6, 0]} castShadow>
          <cylinderGeometry args={[3.4, 3.8, 3.2, 8]} />
          <meshStandardMaterial map={tentStripe} />
        </mesh>
        <mesh position={[0, 4.4, 0]} castShadow>
          <coneGeometry args={[4.2, 2.6, 8]} />
          <meshStandardMaterial color="#7C3AED" emissive="#EC4899" emissiveIntensity={0.3} />
        </mesh>
        <Float speed={2.5} floatIntensity={0.35}>
          <mesh position={[0, 1.8, 4.2]}>
            <sphereGeometry args={[0.68, 20, 20]} />
            <meshStandardMaterial color="#22D3EE" emissive="#14B8A6" emissiveIntensity={1.0} />
          </mesh>
        </Float>
      </group>

      {/* PIRATE SHIP */}
      <group position={[-36, 0, -28]}>
        <mesh position={[-2.2, 4.5, 0]} rotation={[0, 0, -0.22]}>
          <cylinderGeometry args={[0.2, 0.25, 9.5, 8]} />
          <meshStandardMaterial color="#FFFAF5" />
        </mesh>
        <mesh position={[2.2, 4.5, 0]} rotation={[0, 0, 0.22]}>
          <cylinderGeometry args={[0.2, 0.25, 9.5, 8]} />
          <meshStandardMaterial color="#FFFAF5" />
        </mesh>
        <group ref={pirateShipRef} position={[0, 8.6, 0]}>
          <mesh position={[0, -5.5, 0]} castShadow>
            <boxGeometry args={[6.4, 1.4, 2.2]} />
            <meshStandardMaterial color="#FB7185" emissive="#EC4899" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={[0, -2.8, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 5.5, 8]} />
            <meshStandardMaterial color="#FBBF24" />
          </mesh>
        </group>
      </group>

      {/* 11. ARCADE HALL */}
      <group position={[-26, 0, 24]} userData={{ webInteractive: { kind: 'ride', id: 'arcade', label: 'Arcade Hall' } }}>
        <RigidBody type="fixed" colliders="cuboid">
          <mesh position={[0, 2.4, 0]} castShadow>
            <boxGeometry args={[7.5, 4.8, 6]} />
            <meshStandardMaterial color="#FFFAF5" />
          </mesh>
        </RigidBody>
        <mesh position={[0, 5.1, 0]}>
          <boxGeometry args={[8, 0.7, 6.4]} />
          <meshStandardMaterial color="#14B8A6" emissive="#22D3EE" emissiveIntensity={0.55} />
        </mesh>
        {[-2, 0, 2].map((x) => (
          <mesh key={x} position={[x, 1.4, 3.15]}>
            <boxGeometry args={[1.1, 2.1, 0.4]} />
            <meshStandardMaterial color="#EC4899" emissive="#EC4899" emissiveIntensity={0.85} />
          </mesh>
        ))}
      </group>

      {/* 12. EXIT PORTAL (Purple, Gold & Magenta) */}
      <group position={[0, 5.2, -48]} userData={{ webInteractive: { kind: 'ride', id: 'portal', label: 'Contact Portal' } }}>
        <mesh ref={portalOuterRef}>
          <torusGeometry args={[4.4, 0.24, 16, 64]} />
          <meshStandardMaterial color="#FBBF24" emissive="#FBBF24" emissiveIntensity={1.1} />
        </mesh>
        <mesh ref={portalInnerRef}>
          <torusGeometry args={[3.4, 0.16, 14, 56]} />
          <meshStandardMaterial color="#EC4899" emissive="#9333EA" emissiveIntensity={1.0} />
        </mesh>
        <mesh>
          <circleGeometry args={[3.2, 48]} />
          <meshBasicMaterial color="#F5F0FF" transparent opacity={0.65} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}
