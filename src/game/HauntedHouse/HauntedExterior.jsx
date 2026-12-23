import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles, Text } from '@react-three/drei';
import { RigidBody } from '@react-three/rapier';
import { getHauntedPlasterTexture } from '../../utils/proceduralTextures';

/**
 * Crooked Victorian Mansion on a hill at [44, 0, -34]:
 * Deep midnight purple (#2E1065), stormy indigo backdrop with huge pale moon,
 * eerie toxic-green & teal windows (#34D399 / #5EEAD4).
 */
export default function HauntedExterior() {
  const gateLeft = useRef(null);
  const gateRight = useRef(null);
  const plasterTex = getHauntedPlasterTexture(3);

  useFrame((state) => {
    const creak = Math.sin(state.clock.elapsedTime * 0.7) * 0.25 + 0.35;
    if (gateLeft.current) gateLeft.current.rotation.y = -creak;
    if (gateRight.current) gateRight.current.rotation.y = creak;
  });

  return (
    <group
      position={[44, 0, -34]}
      rotation={[0, -Math.PI / 3, 0]}
      userData={{ webInteractive: { kind: 'ride', id: 'haunted', label: 'Enter Haunted House' } }}
    >
      {/* Stormy Indigo Backdrop + Huge Pale Moon Behind the Hill */}
      <mesh position={[0, 18, -14]} userData={{ ignoreWeb: true }}>
        <sphereGeometry args={[5.5, 24, 24]} />
        <meshBasicMaterial color="#FFFAF5" />
      </mesh>
      <mesh position={[0, 18, -15]} userData={{ ignoreWeb: true }}>
        <sphereGeometry args={[7.4, 24, 24]} />
        <meshBasicMaterial color="#5EEAD4" transparent opacity={0.18} />
      </mesh>

      {/* Hill Mound */}
      <mesh position={[0, 0.4, 0]} receiveShadow>
        <cylinderGeometry args={[12, 15, 1.2, 20]} />
        <meshStandardMaterial color="#2E1065" roughness={0.95} />
      </mesh>

      {/* Crooked Mansion Core */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 5.2, 0]} rotation={[0, 0, 0.03]} castShadow receiveShadow>
          <boxGeometry args={[12, 8.5, 10]} />
          <meshStandardMaterial map={plasterTex} color="#2E1065" roughness={0.9} />
        </mesh>
      </RigidBody>

      <mesh position={[0, 11.2, 0]} rotation={[0, Math.PI / 4, -0.04]} castShadow>
        <coneGeometry args={[9, 4.8, 4]} />
        <meshStandardMaterial color="#1E0B4B" />
      </mesh>

      {[-5.5, 5.5].map((x, idx) => (
        <group key={idx} position={[x, 0.8, 3]}>
          <mesh position={[0, 7, 0]} castShadow>
            <cylinderGeometry args={[1.1, 1.4, 14, 8]} />
            <meshStandardMaterial color="#2E1065" />
          </mesh>
          <mesh position={[0, 15.2, 0]}>
            <coneGeometry args={[1.6, 3.8, 8]} />
            <meshStandardMaterial color="#1E0B4B" />
          </mesh>
        </group>
      ))}

      {/* Eerie Toxic-Green & Teal Glowing Windows */}
      {[-3.4, 3.4].map((x, i) => (
        <mesh key={i} position={[x, 6.2, 5.05]}>
          <boxGeometry args={[1.3, 2, 0.2]} />
          <meshStandardMaterial color="#34D399" emissive="#5EEAD4" emissiveIntensity={1.25} />
        </mesh>
      ))}

      {/* Creaking Iron Gate */}
      <group position={[0, 0.8, 8]}>
        <mesh ref={gateLeft} position={[-1.4, 1.6, 0]}>
          <boxGeometry args={[2.2, 3.2, 0.14]} />
          <meshStandardMaterial color="#2E1065" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh ref={gateRight} position={[1.4, 1.6, 0]}>
          <boxGeometry args={[2.2, 3.2, 0.14]} />
          <meshStandardMaterial color="#2E1065" metalness={0.7} roughness={0.4} />
        </mesh>
      </group>

      {/* Rusted Sign: ENTER IF YOU DARE */}
      <group position={[0, 2.4, 9.6]}>
        <mesh>
          <boxGeometry args={[4.4, 1.1, 0.15]} />
          <meshStandardMaterial color="#2E1065" />
        </mesh>
        <Text position={[0, 0, 0.12]} fontSize={0.28} color="#34D399" anchorX="center" anchorY="middle">
          ENTER IF YOU DARE
        </Text>
      </group>

      {[-8.5, 8.5].map((x, i) => (
        <mesh key={i} position={[x, 3.2, 6]} rotation={[0, 0, i === 0 ? 0.18 : -0.18]}>
          <cylinderGeometry args={[0.14, 0.35, 6, 6]} />
          <meshStandardMaterial color="#2E1065" />
        </mesh>
      ))}

      <Sparkles count={28} scale={[16, 8, 16]} position={[0, 3, 2]} size={3} speed={0.35} color="#34D399" />
    </group>
  );
}
