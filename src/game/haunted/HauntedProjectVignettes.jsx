import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { HAUNTED_CARDS } from './hauntedLayout';
import { getNeonSignTexture } from '../../utils/proceduralTextures';

function FloatingMemoryCard({ card, collected }) {
  const meshRef = useRef(null);
  const ringRef = useRef(null);
  const cardTex = useMemo(
    () => getNeonSignTexture(card.title.toUpperCase(), card.subtitle, card.accent),
    [card]
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime + card.num * 1.1;
    if (meshRef.current) {
      meshRef.current.position.y = card.pos[1] + Math.sin(t * 2.1) * 0.14;
      meshRef.current.rotation.y = t * 0.85;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 1.2;
      const pulse = 1 + Math.sin(t * 3.0) * 0.08;
      ringRef.current.scale.setScalar(pulse);
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    const s = useGameStore.getState();
    const dist = Math.hypot(s.playerPos[0] - card.pos[0], s.playerPos[2] - card.pos[2]);
    if (dist < 7.5 || collected) {
      s.collectProjectCard(card.id);
    }
  };

  return (
    <group>
      {/* Glowing Pedestal Base Ring */}
      <mesh
        ref={ringRef}
        position={[card.pos[0], card.pos[1] - 0.65, card.pos[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={() => null}
      >
        <ringGeometry args={[0.45, 0.68, 24]} />
        <meshBasicMaterial
          color={collected ? '#14B8A6' : card.accent}
          transparent
          opacity={collected ? 0.5 : 0.9}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Hovering Collectible Memory Card */}
      <group
        ref={meshRef}
        position={[card.pos[0], card.pos[1], card.pos[2]]}
        onClick={handleClick}
      >
        <mesh castShadow>
          <boxGeometry args={[1.15, 0.72, 0.08]} />
          <meshStandardMaterial
            color={collected ? '#14B8A6' : '#2E1065'}
            emissive={collected ? '#14B8A6' : card.accent}
            emissiveIntensity={collected ? 0.8 : 1.45}
            roughness={0.3}
          />
        </mesh>
        {cardTex && (
          <>
            <mesh position={[0, 0, 0.045]}>
              <planeGeometry args={[1.05, 0.62]} />
              <meshBasicMaterial map={cardTex} />
            </mesh>
            <mesh position={[0, 0, -0.045]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.05, 0.62]} />
              <meshBasicMaterial map={cardTex} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}

/** Card 1: VARNAM — Antique table with ESP32/RC522 scanner & pulsing auth ring */
function VarnamVignette() {
  const ringRef = useRef(null);
  useFrame((state) => {
    if (ringRef.current) {
      const s = 0.8 + ((state.clock.elapsedTime * 0.9) % 1) * 0.75;
      ringRef.current.scale.setScalar(s);
      ringRef.current.rotation.z = state.clock.elapsedTime;
    }
  });
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[1.0, 0.45, 0.65]} position={[-3.5, 0.45, 3.5]} />
      <group position={[-3.5, 0, 3.5]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.9, 1.3]} />
          <meshStandardMaterial color="#3B2318" roughness={0.85} />
        </mesh>
        {/* ESP32 / RC522 RFID Scanner Enclosure */}
        <mesh position={[-0.35, 0.98, 0.15]} castShadow>
          <boxGeometry args={[0.55, 0.18, 0.42]} />
          <meshStandardMaterial color="#1E293B" roughness={0.45} />
        </mesh>
        {/* OLED SSD1306 Screen */}
        <mesh position={[-0.35, 1.08, 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.32, 0.2]} />
          <meshBasicMaterial color="#22D3EE" />
        </mesh>
        {/* RFID Craft Tag */}
        <mesh position={[0.4, 0.94, -0.1]} rotation={[0, 0.4, 0]}>
          <boxGeometry args={[0.34, 0.04, 0.22]} />
          <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.9} />
        </mesh>
        {/* Pulsing Authentication Ring */}
        <mesh ref={ringRef} position={[0, 0.93, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <ringGeometry args={[0.38, 0.48, 24]} />
          <meshBasicMaterial color="#FBBF24" transparent opacity={0.7} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </RigidBody>
  );
}

/** Card 2: QueueLess — Endless line of faded ghost queue figures & floating token numbers */
function QueueLessVignette() {
  const tokenRefs = useRef([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    tokenRefs.current.forEach((m, i) => {
      if (m) m.position.y = 1.9 + Math.sin(t * 2.4 + i) * 0.12;
    });
  });

  const offsets = [
    [-2.4, -0.9],
    [-1.2, 0.9],
    [1.2, -0.9],
    [2.4, 0.9],
  ];

  return (
    <group position={[13, 0, 4]}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.7, 0.9, 12]} />
        <meshStandardMaterial color="#1F2937" roughness={0.6} />
      </mesh>
      {offsets.map(([ox, oz], idx) => (
        <group key={idx} position={[ox, 0, oz]}>
          {/* Translucent Ghostly Queued Silhouette */}
          <mesh position={[0, 0.85, 0]}>
            <capsuleGeometry args={[0.22, 0.8, 6, 12]} />
            <meshStandardMaterial
              color="#99F6E4"
              emissive="#14B8A6"
              emissiveIntensity={0.65}
              transparent
              opacity={0.34}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <sphereGeometry args={[0.18, 10, 10]} />
            <meshStandardMaterial
              color="#99F6E4"
              emissive="#22D3EE"
              emissiveIntensity={0.7}
              transparent
              opacity={0.38}
              depthWrite={false}
            />
          </mesh>
          {/* Floating Digital Token Tag */}
          <mesh
            ref={(el) => (tokenRefs.current[idx] = el)}
            position={[0, 1.9, 0]}
          >
            <boxGeometry args={[0.38, 0.22, 0.06]} />
            <meshBasicMaterial color={idx % 2 === 0 ? '#22D3EE' : '#FBBF24'} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Card 3: SignBridge — Mirror with ghostly 3D hand fingerspelling & glowing MediaPipe landmarks */
function SignBridgeVignette() {
  const handRef = useRef(null);
  const landmarkPoints = useMemo(() => {
    const pts = [];
    for (let f = 0; f < 5; f++) {
      const fx = (f - 2) * 0.14;
      for (let j = 0; j < 4; j++) {
        pts.push([fx * (1 + j * 0.08), 0.15 + j * 0.14, 0.04]);
      }
    }
    pts.push([0, -0.02, 0.04]);
    return pts;
  }, []);

  useFrame((state) => {
    if (handRef.current) {
      const t = state.clock.elapsedTime;
      handRef.current.rotation.z = Math.sin(t * 2.2) * 0.2;
      handRef.current.rotation.y = Math.cos(t * 1.5) * 0.28;
    }
  });

  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[0.6, 1.4, 1.3]} position={[17.8, 1.4, -6.5]} />
      <group position={[17.8, 0, -6.5]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Ornate Tall Floor Mirror */}
        <mesh position={[0, 1.6, 0]} castShadow>
          <boxGeometry args={[2.3, 3.1, 0.18]} />
          <meshStandardMaterial color="#3B1D5E" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.6, 0.1]}>
          <planeGeometry args={[1.9, 2.7]} />
          <meshStandardMaterial
            color="#BAE6FD"
            metalness={0.9}
            roughness={0.1}
            emissive="#1E293B"
          />
        </mesh>
        {/* Ghostly 3D Articulated Hand & 21 Landmark Dots */}
        <group ref={handRef} position={[-1.4, 1.35, 1.2]}>
          <mesh>
            <boxGeometry args={[0.38, 0.36, 0.12]} />
            <meshStandardMaterial
              color="#F472B6"
              emissive="#EC4899"
              emissiveIntensity={1.1}
              transparent
              opacity={0.48}
            />
          </mesh>
          {landmarkPoints.map((lp, idx) => (
            <mesh key={idx} position={lp}>
              <sphereGeometry args={[0.032, 6, 6]} />
              <meshBasicMaterial color="#22D3EE" />
            </mesh>
          ))}
        </group>
      </group>
    </RigidBody>
  );
}

/** Card 4: PulseWorks AI — Retro haunted monitors displaying glitching task cards */
function PulseWorksVignette() {
  const screenRefs = useRef([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    screenRefs.current.forEach((mat, idx) => {
      if (mat) {
        const glitch = Math.sin(t * 21 + idx * 4.2) > 0.85 ? 1.8 : 0.85;
        mat.emissiveIntensity = glitch;
      }
    });
  });

  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[1.3, 0.45, 0.7]} position={[0, 0.45, -8.5]} />
      <group position={[0, 0, -8.5]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.9, 1.2]} />
          <meshStandardMaterial color="#25133D" roughness={0.85} />
        </mesh>
        {[-0.75, 0, 0.75].map((mx, idx) => (
          <group
            key={idx}
            position={[mx, 1.18, -0.2]}
            rotation={[0, -mx * 0.32, 0]}
          >
            <mesh castShadow>
              <boxGeometry args={[0.62, 0.5, 0.32]} />
              <meshStandardMaterial color="#1F1235" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.17]}>
              <planeGeometry args={[0.5, 0.38]} />
              <meshStandardMaterial
                ref={(el) => (screenRefs.current[idx] = el)}
                color={idx === 1 ? '#7C3AED' : '#22D3EE'}
                emissive={idx === 1 ? '#EC4899' : '#14B8A6'}
                emissiveIntensity={0.95}
              />
            </mesh>
          </group>
        ))}
      </group>
    </RigidBody>
  );
}

/** Card 5: Zero Waste Kitchen — Ghostly table, spoiled food props & glowing expiry tags */
function ZeroWasteKitchenVignette() {
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[1.2, 0.45, 0.7]} position={[-15.2, -3.75, 24.5]} />
      <group position={[-15.2, -4.2, 24.5]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.9, 1.3]} />
          <meshStandardMaterial color="#36241B" roughness={0.9} />
        </mesh>
        {/* Spoiled Produce / Jar Props */}
        <mesh position={[-0.6, 1.04, 0.1]}>
          <sphereGeometry args={[0.16, 10, 10]} />
          <meshStandardMaterial color="#65A30D" emissive="#4D7C0F" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0.1, 1.08, -0.15]}>
          <cylinderGeometry args={[0.13, 0.15, 0.34, 10]} />
          <meshStandardMaterial color="#99F6E4" transparent opacity={0.65} />
        </mesh>
        <mesh position={[0.65, 1.02, 0.2]} rotation={[0.1, 0.4, 0]}>
          <boxGeometry args={[0.32, 0.18, 0.22]} />
          <meshStandardMaterial color="#854D0E" />
        </mesh>
        {/* Glowing Expiry Alert Tags */}
        {[-0.6, 0.1, 0.65].map((tx, idx) => (
          <mesh key={idx} position={[tx, 1.48, 0.05]}>
            <boxGeometry args={[0.26, 0.15, 0.03]} />
            <meshBasicMaterial color={idx === 0 ? '#FB7185' : '#F59E0B'} />
          </mesh>
        ))}
      </group>
    </RigidBody>
  );
}

/** Card 6: AI Career Mentor — Underground haunted classroom lab monitors */
function AiCareerMentorVignette() {
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider args={[1.2, 0.45, 0.7]} position={[-4.5, -3.75, 24.5]} />
      <group position={[-4.5, -4.2, 24.5]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.4, 0.9, 1.2]} />
          <meshStandardMaterial color="#2D1B46" roughness={0.85} />
        </mesh>
        {[-0.7, 0.7].map((kx, idx) => (
          <group key={idx} position={[kx, 1.15, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.72, 0.52, 0.18]} />
              <meshStandardMaterial color="#18122B" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.1]}>
              <planeGeometry args={[0.6, 0.4]} />
              <meshStandardMaterial
                color="#EC4899"
                emissive="#F472B6"
                emissiveIntensity={1.0}
              />
            </mesh>
          </group>
        ))}
      </group>
    </RigidBody>
  );
}

export default function HauntedProjectVignettes() {
  const collectedCards = useGameStore((s) => s.collectedCards);

  return (
    <group>
      <VarnamVignette />
      <QueueLessVignette />
      <SignBridgeVignette />
      <PulseWorksVignette />
      <ZeroWasteKitchenVignette />
      <AiCareerMentorVignette />

      {HAUNTED_CARDS.map((card) => (
        <FloatingMemoryCard
          key={card.id}
          card={card}
          collected={collectedCards.includes(card.id)}
        />
      ))}
    </group>
  );
}
