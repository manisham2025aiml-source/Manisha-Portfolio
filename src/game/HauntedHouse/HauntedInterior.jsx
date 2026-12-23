import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Text } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { useGameStore } from '../store';
import { getHauntedPlasterTexture, getWoodPlankTexture } from '../../utils/proceduralTextures';
import Ghosts from './Ghosts';
import Traps from './Traps';

const MEMORY_CARDS = [
  { id: 'varnam', title: 'VARNAM (RFID Vault)', pos: [-14, 1.4, 12], room: 'Room 1: Antique Study' },
  { id: 'queueless', title: 'QueueLess (Phantom Line)', pos: [14, 1.4, 12], room: 'Room 2: Long Corridor' },
  { id: 'signbridge', title: 'SignBridge (Mirror Room)', pos: [-14, 1.4, -2], room: 'Room 3: Mirror Chamber' },
  { id: 'pulseworks', title: 'PulseWorks AI (Old Study)', pos: [14, 1.4, -2], room: 'Room 4: Study' },
  { id: 'zero-waste-kitchen', title: 'Zero Waste Kitchen', pos: [-14, 1.4, -14], room: 'Basement A: Kitchen' },
  { id: 'ai-career-mentor', title: 'AI Career Mentor', pos: [14, 1.4, -14], room: 'Basement B: Classroom' },
];

export default function HauntedInterior() {
  const plasterTex = useMemo(() => getHauntedPlasterTexture(4), []);
  const woodTex = useMemo(() => getWoodPlankTexture(8), []);
  const chandelierRef = useRef(null);
  const [flickerOn, setFlickerOn] = useState(true);

  const collectedProjectCards = useGameStore((s) => s.collectedProjectCards);
  const reduceScares = useGameStore((s) => s.reduceScares);
  const playerPos = useGameStore((s) => s.playerPos);
  const exitUnlocked = collectedProjectCards.length >= 6;

  useEffect(() => {
    if (reduceScares) {
      setFlickerOn(true);
      return;
    }
    const id = setInterval(() => {
      setFlickerOn((prev) => (Math.random() > 0.25 ? true : !prev));
    }, 550);
    return () => clearInterval(id);
  }, [reduceScares]);

  useFrame((state) => {
    if (chandelierRef.current) {
      chandelierRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.1) * 0.08;
    }
  });

  const dx = 0 - playerPos[0];
  const dz = -18.5 - playerPos[2];
  const exitYaw = Math.atan2(dx, dz);

  return (
    <>
      <color attach="background" args={['#2E1065']} />
      <fog attach="fog" args={['#F5F0FF', 14, 42]} />

      {/* Warm Orange Candle Flicker + Toxic Green/Teal Ghostly Accents */}
      <ambientLight intensity={reduceScares ? 0.55 : flickerOn ? 0.3 : 0.14} color="#5EEAD4" />
      <pointLight position={[0, 5.5, 10]} intensity={flickerOn ? 2.4 : 0.5} color="#FDBA74" distance={22} />
      <pointLight position={[-12, 4, -8]} intensity={1.8} color="#34D399" distance={18} />
      <pointLight position={[12, 4, -8]} intensity={1.8} color="#FDBA74" distance={18} />

      <RigidBody type="fixed">
        <CuboidCollider args={[21, 0.5, 21]} position={[0, -0.5, 0]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[42, 42]} />
          <meshStandardMaterial map={woodTex} color="#3B1D6A" roughness={0.85} />
        </mesh>

        <CuboidCollider args={[21, 4, 0.5]} position={[0, 4, 20]} />
        <CuboidCollider args={[21, 4, 0.5]} position={[0, 4, -20]} />
        <CuboidCollider args={[0.5, 4, 21]} position={[-20, 4, 0]} />
        <CuboidCollider args={[0.5, 4, 21]} position={[20, 4, 0]} />
      </RigidBody>

      {/* Ceiling & Web-Zip Escape Beams */}
      <mesh position={[0, 7.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[42, 42]} />
        <meshStandardMaterial map={plasterTex} color="#2E1065" />
      </mesh>
      {[-10, 0, 10].map((z) => (
        <mesh key={z} position={[0, 6.3, z]}>
          <boxGeometry args={[36, 0.45, 0.55]} />
          <meshStandardMaterial color="#FDBA74" />
        </mesh>
      ))}

      <group ref={chandelierRef} position={[0, 6.2, 6]}>
        <mesh position={[0, -1, 0]}>
          <torusGeometry args={[1.4, 0.1, 8, 24]} />
          <meshStandardMaterial color="#FBBF24" emissive="#FDBA74" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {[
        [-8, 2.5, 6], [8, 2.5, 6],
        [-8, 2.5, -8], [8, 2.5, -8],
      ].map(([x, y, z], i) => (
        <RigidBody key={i} type="fixed" colliders="cuboid">
          <mesh position={[x, y, z]}>
            <boxGeometry args={[9, 5, 0.5]} />
            <meshStandardMaterial map={plasterTex} color="#2E1065" />
          </mesh>
        </RigidBody>
      ))}

      {/* Hideable Wardrobes */}
      {[
        [-18, 1.5, 4],
        [18, 1.5, -8],
      ].map((pos, idx) => (
        <mesh
          key={idx}
          position={pos}
          userData={{ webInteractive: { kind: 'wardrobe', label: 'Hide in Wardrobe [Click]' } }}
        >
          <boxGeometry args={[1.6, 3.0, 1.2]} />
          <meshStandardMaterial color="#FDBA74" />
        </mesh>
      ))}

      {/* 6 Project Memory Cards: Bright Cream Glass Treasures */}
      {MEMORY_CARDS.map((card) => {
        const collected = collectedProjectCards.includes(card.id);
        return (
          <group
            key={card.id}
            position={card.pos}
            userData={{ webInteractive: { kind: 'card', id: card.id, label: `Collect ${card.title}` } }}
          >
            <mesh position={[0, -0.9, 0]}>
              <boxGeometry args={[2.2, 0.9, 1.4]} />
              <meshStandardMaterial color="#2E1065" />
            </mesh>
            {!collected && (
              <Float speed={2.5} floatIntensity={0.45}>
                <mesh>
                  <boxGeometry args={[0.95, 1.3, 0.1]} />
                  <meshStandardMaterial color="#FFFAF5" emissive="#FBBF24" emissiveIntensity={0.9} />
                </mesh>
              </Float>
            )}
            <Text position={[0, 1.2, 0]} fontSize={0.22} color="#FFFAF5" anchorX="center">
              {collected ? `✓ ${card.id.toUpperCase()}` : card.room}
            </Text>
          </group>
        );
      })}

      {/* Warm Sunny Gold Escape Arrow */}
      <group position={[playerPos[0], 2.7, playerPos[2]]} rotation={[0, exitYaw, 0]}>
        <mesh position={[0, 0, 1.5]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.18, 0.48, 8]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>
      </group>

      {/* Warm Sunny Gold Exit Door */}
      <group
        position={[0, 2, -19.2]}
        userData={{ webInteractive: { kind: 'haunted_exit', label: exitUnlocked ? 'Exit to Park' : 'Collect All 6 Cards' } }}
      >
        <mesh>
          <boxGeometry args={[3.4, 4.2, 0.4]} />
          <meshStandardMaterial
            color="#FBBF24"
            emissive="#FBBF24"
            emissiveIntensity={exitUnlocked ? 1.2 : 0.45}
          />
        </mesh>
        <Text position={[0, 2.5, 0.3]} fontSize={0.28} color="#FFFAF5" anchorX="center">
          {exitUnlocked ? 'EXIT UNLOCKED — CLICK TO LEAVE' : `CARDS: ${collectedProjectCards.length} / 6`}
        </Text>
      </group>

      <Ghosts />
      <Traps />
    </>
  );
}
