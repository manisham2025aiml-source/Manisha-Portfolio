import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody, CuboidCollider, CylinderCollider } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { getHauntedStoneTexture, getRustedSignTexture } from '../../utils/proceduralTextures';
import { playSound } from '../../utils/soundEngine';

function CrookedDeadTree({ position, scale = 1, seed = 0 }) {
  return (
    <group position={position} scale={scale} rotation={[0, seed, 0]}>
      <mesh position={[0, 2.2, 0]} rotation={[0.06, 0, -0.08]} castShadow>
        <cylinderGeometry args={[0.22, 0.45, 4.6, 7]} />
        <meshStandardMaterial color="#1B102E" roughness={0.95} />
      </mesh>
      <mesh position={[0.9, 3.8, 0.2]} rotation={[0.2, 0, -0.75]} castShadow>
        <cylinderGeometry args={[0.07, 0.16, 2.4, 6]} />
        <meshStandardMaterial color="#1B102E" roughness={0.95} />
      </mesh>
      <mesh position={[-0.95, 4.1, -0.25]} rotation={[-0.15, 0, 0.82]} castShadow>
        <cylinderGeometry args={[0.06, 0.15, 2.6, 6]} />
        <meshStandardMaterial color="#1B102E" roughness={0.95} />
      </mesh>
      <mesh position={[0.15, 4.8, -0.8]} rotation={[-0.65, 0, 0.12]} castShadow>
        <cylinderGeometry args={[0.05, 0.12, 2.0, 5]} />
        <meshStandardMaterial color="#1B102E" roughness={0.95} />
      </mesh>
    </group>
  );
}

function CirclingCrow({ center, radius, height, speed, phase }) {
  const crowRef = useRef(null);
  const leftWingRef = useRef(null);
  const rightWingRef = useRef(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const angle = t * speed + phase;
    if (crowRef.current) {
      crowRef.current.position.set(
        center[0] + Math.cos(angle) * radius,
        height + Math.sin(t * 2.1 + phase) * 0.7,
        center[2] + Math.sin(angle) * radius
      );
      crowRef.current.rotation.y = -angle;
    }
    const flap = Math.sin(t * 11 + phase) * 0.65;
    if (leftWingRef.current) leftWingRef.current.rotation.z = flap;
    if (rightWingRef.current) rightWingRef.current.rotation.z = -flap;
  });

  return (
    <group ref={crowRef}>
      {/* Sleek obsidian body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.16, 0.62, 6]} />
        <meshStandardMaterial color="#0F071A" roughness={0.7} />
      </mesh>
      {/* Head + yellow-white beak */}
      <mesh position={[0, 0.08, 0.34]}>
        <sphereGeometry args={[0.11, 8, 8]} />
        <meshStandardMaterial color="#0F071A" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.06, 0.48]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.04, 0.16, 5]} />
        <meshStandardMaterial color="#FBBF24" roughness={0.6} />
      </mesh>
      {/* Animated Flapping Wings */}
      <group ref={leftWingRef} position={[0.1, 0.04, 0]}>
        <mesh position={[0.32, 0, 0]}>
          <boxGeometry args={[0.64, 0.04, 0.26]} />
          <meshStandardMaterial color="#1E1035" roughness={0.75} />
        </mesh>
      </group>
      <group ref={rightWingRef} position={[-0.1, 0.04, 0]}>
        <mesh position={[-0.32, 0, 0]}>
          <boxGeometry args={[0.64, 0.04, 0.26]} />
          <meshStandardMaterial color="#1E1035" roughness={0.75} />
        </mesh>
      </group>
    </group>
  );
}

function ManorWindow({ position, phase = 0, scale = 1 }) {
  const matRef = useRef(null);

  useFrame((state) => {
    if (!matRef.current) return;
    const t = state.clock.elapsedTime;
    const flicker =
      0.42 +
      Math.sin(t * 4.5 + phase) * 0.2 +
      (Math.sin(t * 17.3 + phase * 3.1) > 0.88 ? 0.35 : 0);
    matRef.current.emissiveIntensity = flicker;
    matRef.current.opacity = 0.55 + flicker * 0.35;
  });

  return (
    <group position={position} scale={scale}>
      {/* Frame */}
      <mesh>
        <boxGeometry args={[1.65, 2.5, 0.18]} />
        <meshStandardMaterial color="#1A0E2E" roughness={0.9} />
      </mesh>
      {/* Eerie teal-green flickering glass */}
      <mesh position={[0, 0, 0.1]}>
        <planeGeometry args={[1.28, 2.1]} />
        <meshStandardMaterial
          ref={matRef}
          color="#14B8A6"
          emissive="#34D399"
          emissiveIntensity={0.6}
          transparent
          opacity={0.75}
        />
      </mesh>
      {/* Crooked Broken Shutters */}
      <mesh position={[-1.08, -0.08, 0.14]} rotation={[0, 0.18, 0.14]}>
        <boxGeometry args={[0.48, 2.25, 0.08]} />
        <meshStandardMaterial color="#27173F" roughness={0.92} />
      </mesh>
      <mesh position={[1.08, -0.15, 0.14]} rotation={[0, -0.22, -0.19]}>
        <boxGeometry args={[0.48, 2.25, 0.08]} />
        <meshStandardMaterial color="#27173F" roughness={0.92} />
      </mesh>
    </group>
  );
}

export default function HauntedExterior() {
  const stoneTex = useMemo(() => getHauntedStoneTexture(4), []);
  const signTex = useMemo(
    () => getRustedSignTexture('ENTER IF YOU DARE', 'HAUNTED MANOR • 6 PROJECT CARDS'),
    []
  );

  const leftGateRef = useRef(null);
  const rightGateRef = useRef(null);
  const gateCreakedRef = useRef(false);
  const doorTriggeredRef = useRef(false);
  const fogRing1Ref = useRef(null);
  const fogRing2Ref = useRef(null);

  useFrame((state, delta) => {
    const store = useGameStore.getState();
    if (store.zone !== 'park' || store.screen !== 'playing') return;

    const p = store.playerPos;
    // Distance to the Iron Gate at local [0, 6.2, 16] => world [0, 6.2, -66]
    const distGate = Math.hypot(p[0] - 0, p[2] - -66);
    const open = distGate < 10.5;

    if (open && !gateCreakedRef.current) {
      gateCreakedRef.current = true;
      playSound('doorCreak', store.soundEnabled);
    } else if (!open && distGate > 14) {
      gateCreakedRef.current = false;
    }

    const targetAngle = open ? 1.28 : 0;
    if (leftGateRef.current) {
      leftGateRef.current.rotation.y = THREE.MathUtils.damp(
        leftGateRef.current.rotation.y,
        -targetAngle,
        4.5,
        delta
      );
    }
    if (rightGateRef.current) {
      rightGateRef.current.rotation.y = THREE.MathUtils.damp(
        rightGateRef.current.rotation.y,
        targetAngle,
        4.5,
        delta
      );
    }

    // Subtle ground fog drift on the hill
    const t = state.clock.elapsedTime;
    if (fogRing1Ref.current) {
      fogRing1Ref.current.rotation.z = t * 0.08;
      fogRing1Ref.current.position.x = Math.sin(t * 0.25) * 1.4;
    }
    if (fogRing2Ref.current) {
      fogRing2Ref.current.rotation.z = -t * 0.06;
      fogRing2Ref.current.position.x = -Math.sin(t * 0.22) * 1.2;
    }

    // Front Manor Double Door trigger when walking right up to the porch ([0, y, -76])
    const distDoor = Math.hypot(p[0] - 0, p[2] - -76);
    if (distDoor < 3.4 && p[1] > 4.2 && !doorTriggeredRef.current) {
      doorTriggeredRef.current = true;
      store.enterHauntedWarning();
    } else if (distDoor > 5.5) {
      doorTriggeredRef.current = false;
    }
  });

  return (
    <group position={[0, 0, -82]}>
      {/* Hill Mound Collider */}
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[5.5, 28]} position={[0, 4.9, 0]} />
        <mesh position={[0, 4.5, 0]} scale={[2.2, 0.75, 1.5]} receiveShadow castShadow>
          <dodecahedronGeometry args={[16, 1]} />
          <meshStandardMaterial color="#34135E" roughness={0.95} />
        </mesh>

        {/* Walkable Stone Approach Ramp ascending Park -> Hilltop Gate */}
        <CuboidCollider
          args={[3.2, 0.4, 9.5]}
          position={[0, 4.8, 19.5]}
          rotation={[0.42, 0, 0]}
        />
        <mesh position={[0, 4.8, 19.5]} rotation={[0.42, 0, 0]} receiveShadow>
          <boxGeometry args={[6.4, 0.8, 19]} />
          <meshStandardMaterial map={stoneTex} color="#3A2954" roughness={0.92} />
        </mesh>

        {/* Manor Courtyard Stone Deck */}
        <CuboidCollider args={[11, 0.4, 9]} position={[0, 9.8, 4]} />
        <mesh position={[0, 9.8, 4]} receiveShadow>
          <boxGeometry args={[22, 0.8, 18]} />
          <meshStandardMaterial map={stoneTex} color="#2B1F42" roughness={0.95} />
        </mesh>
      </RigidBody>

      {/* Creaking Iron Gate at Hill Crest (world z = -66) */}
      <group position={[0, 9.1, 16]}>
        {[-3.2, 3.2].map((gx, i) => (
          <group key={i} position={[gx, 0, 0]}>
            <mesh position={[0, 2.1, 0]} castShadow>
              <boxGeometry args={[0.9, 4.2, 0.9]} />
              <meshStandardMaterial map={stoneTex} color="#4A3A63" roughness={0.9} />
            </mesh>
            <mesh position={[0, 4.5, 0]}>
              <octahedronGeometry args={[0.38, 0]} />
              <meshStandardMaterial
                color="#34D399"
                emissive="#14B8A6"
                emissiveIntensity={1.6}
              />
            </mesh>
          </group>
        ))}

        {/* Left Hinged Gate Wing */}
        <group ref={leftGateRef} position={[-2.75, 0, 0]}>
          <mesh position={[1.3, 1.85, 0]} castShadow>
            <boxGeometry args={[2.6, 3.1, 0.14]} />
            <meshStandardMaterial color="#3B2854" metalness={0.28} roughness={0.55} />
          </mesh>
          {[0.3, 0.8, 1.3, 1.8, 2.3].map((bx, j) => (
            <mesh key={j} position={[bx, 2.0, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 3.5, 6]} />
              <meshStandardMaterial color="#4C356E" metalness={0.35} roughness={0.42} />
            </mesh>
          ))}
        </group>

        {/* Right Hinged Gate Wing */}
        <group ref={rightGateRef} position={[2.75, 0, 0]}>
          <mesh position={[-1.3, 1.85, 0]} castShadow>
            <boxGeometry args={[2.6, 3.1, 0.14]} />
            <meshStandardMaterial color="#3B2854" metalness={0.28} roughness={0.55} />
          </mesh>
          {[-0.3, -0.8, -1.3, -1.8, -2.3].map((bx, j) => (
            <mesh key={j} position={[bx, 2.0, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 3.5, 6]} />
              <meshStandardMaterial color="#4C356E" metalness={0.35} roughness={0.42} />
            </mesh>
          ))}
        </group>

        {/* Rusted Sign: "ENTER IF YOU DARE" */}
        <group position={[-4.9, 0.4, 1.4]} rotation={[0, 0.35, -0.06]}>
          <mesh position={[0, 1.5, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.13, 3.2, 8]} />
            <meshStandardMaterial color="#451A03" metalness={0.4} roughness={0.85} />
          </mesh>
          <mesh position={[0, 2.7, 0.1]} castShadow>
            <boxGeometry args={[3.4, 1.35, 0.16]} />
            <meshStandardMaterial color="#3B1D1A" roughness={0.85} />
          </mesh>
          {signTex && (
            <mesh position={[0, 2.7, 0.19]}>
              <planeGeometry args={[3.2, 1.18]} />
              <meshBasicMaterial map={signTex} />
            </mesh>
          )}
        </group>
      </group>

      {/* Huge Crooked Victorian Mansion */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[7.8, 5.2, 5.5]} position={[0, 15.2, -3]} />
        <group position={[0, 14.5, -3]} rotation={[0, 0.05, -0.03]}>
          {/* Main Stone Manor Hall */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[15.2, 9.6, 10.4]} />
            <meshStandardMaterial map={stoneTex} color="#4B3C63" roughness={0.88} />
          </mesh>
          {/* Side Victorian Wing */}
          <mesh position={[8.2, -0.6, -0.8]} rotation={[0, 0, 0.04]} castShadow>
            <boxGeometry args={[5.5, 8.2, 8.6]} />
            <meshStandardMaterial map={stoneTex} color="#3D3152" roughness={0.9} />
          </mesh>
          {/* Main Pitched Gable Roof */}
          <mesh position={[0, 7.2, 0]} rotation={[0, Math.PI / 4, 0.04]} castShadow>
            <coneGeometry args={[10.8, 5.8, 4]} />
            <meshStandardMaterial color="#1E0943" roughness={0.92} />
          </mesh>
          {/* Tall Asymmetric Crooked Witch Spire */}
          <mesh position={[-6.4, 7.6, 2.8]} rotation={[0.04, 0, -0.08]} castShadow>
            <cylinderGeometry args={[2.2, 2.7, 10.5, 6]} />
            <meshStandardMaterial map={stoneTex} color="#423359" roughness={0.9} />
          </mesh>
          <mesh position={[-6.7, 14.8, 2.8]} rotation={[0.04, 0, -0.14]} castShadow>
            <coneGeometry args={[3.1, 5.8, 6]} />
            <meshStandardMaterial color="#170733" roughness={0.95} />
          </mesh>
          {/* Tilted Brick Chimney */}
          <mesh position={[5.4, 9.2, -2.0]} rotation={[0, 0, 0.15]} castShadow>
            <boxGeometry args={[1.6, 5.2, 1.6]} />
            <meshStandardMaterial color="#27173E" roughness={0.94} />
          </mesh>

          {/* Grand Arched Manor Entry Door */}
          <group position={[0, -2.6, 5.25]}>
            <mesh>
              <boxGeometry args={[3.4, 4.4, 0.4]} />
              <meshStandardMaterial color="#1E1035" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0, 0.16]}>
              <boxGeometry args={[2.6, 3.8, 0.2]} />
              <meshStandardMaterial
                color="#3B1A5A"
                emissive="#14B8A6"
                emissiveIntensity={0.28}
                roughness={0.7}
              />
            </mesh>
            {/* Glowing Manor Lanterns flanking door */}
            {[-2.2, 2.2].map((lx, k) => (
              <mesh key={k} position={[lx, 1.2, 0.45]}>
                <sphereGeometry args={[0.25, 10, 10]} />
                <meshStandardMaterial
                  color="#F59E0B"
                  emissive="#F97316"
                  emissiveIntensity={2.1}
                />
              </mesh>
            ))}
          </group>

          {/* Flickering Manor Windows with Broken Shutters */}
          <ManorWindow position={[-3.4, 1.9, 5.25]} phase={0.4} />
          <ManorWindow position={[3.4, 1.9, 5.25]} phase={2.1} />
          <ManorWindow position={[8.2, 1.2, 3.55]} phase={4.0} scale={0.85} />
          <ManorWindow position={[-6.4, 7.6, 5.15]} phase={1.3} scale={0.78} />
        </group>
      </RigidBody>

      {/* Dead Gnarled Trees Flanking the Hilltop */}
      <CrookedDeadTree position={[-11.5, 9.4, 6.5]} scale={1.15} seed={0.4} />
      <CrookedDeadTree position={[11.2, 9.4, 5.8]} scale={1.2} seed={2.1} />
      <CrookedDeadTree position={[-9.5, 8.6, 15.2]} scale={0.9} seed={1.2} />
      <CrookedDeadTree position={[9.8, 8.6, 14.8]} scale={0.95} seed={3.7} />

      {/* Circling Flapping 3D Crows Above the Crooked Spire */}
      <CirclingCrow center={[-4, 24, -2]} radius={7.5} height={26} speed={0.55} phase={0} />
      <CirclingCrow center={[2, 25, -4]} radius={9.2} height={27.5} speed={0.46} phase={2.1} />
      <CirclingCrow center={[-1, 22, 3]} radius={6.4} height={24} speed={0.62} phase={4.3} />
      <CirclingCrow center={[4, 23, 0]} radius={8.0} height={25.5} speed={0.5} phase={5.4} />

      {/* Ground Fog Wisps Drifting Across Courtyard */}
      <mesh ref={fogRing1Ref} position={[0, 10.35, 6]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[2.5, 11.5, 24]} />
        <meshBasicMaterial
          color="#34D399"
          transparent
          opacity={0.14}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={fogRing2Ref} position={[0, 10.42, 2]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <ringGeometry args={[1.5, 8.5, 24]} />
        <meshBasicMaterial
          color="#7C3AED"
          transparent
          opacity={0.16}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
