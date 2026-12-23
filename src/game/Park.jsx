import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Text } from '@react-three/drei';
import { PARK_ATTRACTIONS, SWING_ANCHORS } from '../data/parkData';
import { useGameStore } from './store';
import ParkProps from './zones/ParkProps';
import ParkRides from './rides/ParkRides';
import AchievementRides from './rides/AchievementRides';
import HauntedExterior from './HauntedHouse/HauntedExterior';

function AttractionPad({ attraction, isNearby, isVisited }) {
  const ringRef = useRef(null);
  useFrame((state) => {
    if (ringRef.current) ringRef.current.rotation.z = state.clock.elapsedTime * 0.55;
  });

  return (
    <group position={[attraction.position[0], 0.04, attraction.position[2]]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} userData={{ ignoreWeb: true }}>
        <ringGeometry args={[attraction.radius - 0.35, attraction.radius, 48]} />
        <meshBasicMaterial
          color={isNearby ? '#EC4899' : attraction.color}
          transparent
          opacity={isNearby ? 0.95 : 0.55}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} userData={{ ignoreWeb: true }}>
        <ringGeometry args={[attraction.radius - 1.1, attraction.radius - 0.9, 6]} />
        <meshBasicMaterial color={isVisited ? '#FBBF24' : '#7C3AED'} transparent opacity={0.65} />
      </mesh>

      {/* Signboard: Cream #FFFAF5 with Midnight Purple #2E1065 text & glowing neon frame */}
      <group
        position={[0, 0, attraction.radius - 0.6]}
        userData={{ webInteractive: { kind: 'sign', id: attraction.id, label: attraction.name } }}
      >
        <mesh position={[0, 1.3, 0]} castShadow>
          <boxGeometry args={[0.18, 2.6, 0.18]} />
          <meshStandardMaterial color="#7C3AED" />
        </mesh>
        {/* Glowing Colored Neon Frame */}
        <mesh position={[0, 2.75, -0.02]}>
          <boxGeometry args={[4.2, 1.38, 0.1]} />
          <meshStandardMaterial color={attraction.color} emissive={attraction.color} emissiveIntensity={1.0} />
        </mesh>
        {/* Cream Signboard Face */}
        <mesh position={[0, 2.75, 0.04]} castShadow>
          <boxGeometry args={[3.96, 1.16, 0.1]} />
          <meshStandardMaterial color="#FFFAF5" />
        </mesh>
        <Text position={[0, 2.92, 0.12]} fontSize={0.22} color="#2E1065" anchorX="center" anchorY="middle" maxWidth={3.6}>
          {attraction.name.toUpperCase()}
        </Text>
        <Text position={[0, 2.55, 0.12]} fontSize={0.15} color="#7C3AED" anchorX="center" anchorY="middle" maxWidth={3.6}>
          {attraction.portfolioSection} · Click or [E]
        </Text>
      </group>
    </group>
  );
}

export default function Park() {
  const quality = useGameStore((s) => s.quality);
  const nearbyTarget = useGameStore((s) => s.nearbyTarget);
  const badges = useGameStore((s) => s.badges);

  const recommended = useMemo(
    () => PARK_ATTRACTIONS.find((a) => !badges.includes(a.id)) || PARK_ATTRACTIONS[PARK_ATTRACTIONS.length - 1],
    [badges]
  );

  return (
    <>
      <ParkProps quality={quality} />
      <ParkRides />
      <AchievementRides />
      <HauntedExterior />

      {/* Lamp Posts (Web-Swing Anchors) */}
      {SWING_ANCHORS.map((a, idx) => {
        const bulbCol = idx % 3 === 0 ? '#EC4899' : idx % 3 === 1 ? '#FBBF24' : '#22D3EE';
        return (
          <group key={a.id} position={a.pos}>
            <mesh position={[0, -a.pos[1] / 2, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.18, a.pos[1], 8]} />
              <meshStandardMaterial color="#7C3AED" />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.38, 12, 12]} />
              <meshStandardMaterial color={bulbCol} emissive={bulbCol} emissiveIntensity={1.15} />
            </mesh>
          </group>
        );
      })}

      {/* Next Recommended Floating Ring */}
      {recommended && (
        <Float speed={3} floatIntensity={0.8}>
          <mesh
            position={[recommended.position[0], 6.0, recommended.position[2]]}
            rotation={[Math.PI / 2, 0, 0]}
            userData={{ ignoreWeb: true }}
          >
            <torusGeometry args={[1.6, 0.12, 12, 32]} />
            <meshBasicMaterial color="#FBBF24" />
          </mesh>
        </Float>
      )}

      {PARK_ATTRACTIONS.map((attr) => (
        <AttractionPad
          key={attr.id}
          attraction={attr}
          isNearby={nearbyTarget === attr.id}
          isVisited={badges.includes(attr.id)}
        />
      ))}
    </>
  );
}
