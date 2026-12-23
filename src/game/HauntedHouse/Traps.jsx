import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../store';
import { playSound } from '../../utils/soundEngine';

export default function Traps() {
  const pendulumRef = useRef(null);
  const [doorLocked, setDoorLocked] = useState(false);
  const cooldownRef = useRef(0);

  const traps = [
    { id: 'cobweb-net', name: 'Sticky Cobweb Net', pos: [-5, 0.08, 6], color: '#5EEAD4' },
    { id: 'rope-snare', name: 'Rope Snare Clamp', pos: [6, 0.08, -2], color: '#FDBA74' },
    { id: 'trapdoor', name: 'Collapsing Floorboard', pos: [0, 0.08, -10], color: '#34D399' },
  ];

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (pendulumRef.current) {
      pendulumRef.current.rotation.z = Math.sin(t * 2.1) * 0.75;
    }

    const store = useGameStore.getState();
    if (store.screen !== 'haunted' || store.trappedState || store.isHiding) return;
    if (t < cooldownRef.current) return;

    const px = store.playerPos[0];
    const pz = store.playerPos[2];
    for (const trap of traps) {
      const d = Math.hypot(trap.pos[0] - px, trap.pos[2] - pz);
      if (d < 1.6) {
        cooldownRef.current = t + 6.5;
        if (trap.id === 'trapdoor') {
          // Drop gently to basement side room
          useGameStore.setState({
            teleportTarget: { pos: [-12, 1.8, -14], ts: Date.now() },
          });
          playSound('horrorStinger', store.soundEnabled, store.reduceScares);
        } else {
          store.setTrapped(trap.name);
          playSound('heartbeat', store.soundEnabled, store.reduceScares);
        }
        break;
      }
    }
  });

  return (
    <group>
      {/* Trap Pads */}
      {traps.map((trap) => (
        <mesh key={trap.id} position={trap.pos} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.4, 1.45, 16]} />
          <meshBasicMaterial color={trap.color} transparent opacity={0.55} />
        </mesh>
      ))}

      {/* Swinging Pendulum Blade (visual danger) */}
      <group ref={pendulumRef} position={[0, 5.2, -5]}>
        <mesh position={[0, -2.5, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 5, 8]} />
          <meshStandardMaterial color="#FDBA74" />
        </mesh>
        <mesh position={[0, -4.6, 0]}>
          <boxGeometry args={[1.6, 0.7, 0.14]} />
          <meshStandardMaterial color="#5EEAD4" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      {/* Slamming Door + Wall Lever */}
      {doorLocked && (
        <mesh position={[0, 2, -13]}>
          <boxGeometry args={[4, 4, 0.35]} />
          <meshStandardMaterial color="#2E1065" />
        </mesh>
      )}
      <mesh
        position={[3.5, 1.6, -12.6]}
        onClick={() => setDoorLocked(false)}
        userData={{ webInteractive: { kind: 'surface', label: 'Door Lever' } }}
      >
        <boxGeometry args={[0.35, 0.8, 0.35]} />
        <meshStandardMaterial color="#FBBF24" emissive="#FBBF24" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
}
