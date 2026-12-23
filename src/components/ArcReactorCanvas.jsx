import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function ArcReactorCore({ isMobile }) {
  const groupRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const ring3Ref = useRef(null);
  const ring4Ref = useRef(null);

  const nodePositions = useMemo(() => {
    const count = 12;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      return [Math.cos(angle) * 1.9, Math.sin(angle) * 1.9, 0];
    });
  }, []);

  const orbitParticles = useMemo(() => {
    const count = isMobile ? 60 : 130;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 2.25 + (i % 5) * 0.25;
      const theta = (i / count) * Math.PI * 2 * 3;
      const phi = Math.acos(2 * ((i * 0.6180339) % 1) - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    return positions;
  }, [isMobile]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      const targetX = state.pointer.y * 0.28;
      const targetY = state.pointer.x * 0.36;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.06);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, 0.06);
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.55;
      ring1Ref.current.rotation.x = Math.sin(t * 0.5) * 0.22;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.42;
      ring2Ref.current.rotation.y = Math.cos(t * 0.45) * 0.35;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x += delta * 0.38;
      ring3Ref.current.rotation.y += delta * 0.24;
    }
    if (ring4Ref.current) {
      ring4Ref.current.rotation.z += delta * 0.22;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.25} floatIntensity={0.45}>
        <mesh>
          <icosahedronGeometry args={[0.92, 4]} />
          <MeshDistortMaterial
            color="#EC4899"
            emissive="#7C3AED"
            emissiveIntensity={0.35}
            roughness={0.22}
            metalness={0.45}
            distort={0.26}
            speed={2.2}
          />
        </mesh>

        <mesh scale={1.14}>
          <icosahedronGeometry args={[0.95, 1]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive="#F5F0FF"
            emissiveIntensity={0.4}
            wireframe
            transparent
            opacity={0.75}
          />
        </mesh>

        <group ref={ring1Ref}>
          <mesh>
            <torusGeometry args={[1.9, 0.045, 16, 96]} />
            <meshStandardMaterial color="#7C3AED" emissive="#EC4899" emissiveIntensity={0.4} />
          </mesh>
          {nodePositions.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <boxGeometry args={[0.09, 0.16, 0.09]} />
              <meshStandardMaterial
                color={idx % 3 === 0 ? '#FBBF24' : '#FFFFFF'}
                emissive={idx % 3 === 0 ? '#FBBF24' : '#EC4899'}
                emissiveIntensity={0.35}
              />
            </mesh>
          ))}
        </group>

        <group ref={ring2Ref} rotation={[0.55, 0.3, 0]}>
          <mesh>
            <torusGeometry args={[1.55, 0.038, 16, 96]} />
            <meshStandardMaterial color="#EC4899" emissive="#F5F0FF" emissiveIntensity={0.35} />
          </mesh>
        </group>

        <group ref={ring3Ref} rotation={[-0.65, 0.4, 0.2]}>
          <mesh>
            <torusGeometry args={[2.22, 0.024, 16, 96]} />
            <meshStandardMaterial color="#FBBF24" emissive="#9333EA" emissiveIntensity={0.35} />
          </mesh>
        </group>

        <group ref={ring4Ref} rotation={[0.25, -0.45, 0]}>
          <mesh>
            <torusGeometry args={[2.52, 0.018, 12, 84]} />
            <meshBasicMaterial color="#EC4899" transparent opacity={0.65} />
          </mesh>
        </group>

        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={orbitParticles.length / 3}
              array={orbitParticles}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial size={isMobile ? 0.048 : 0.04} color="#7C3AED" transparent opacity={0.75} sizeAttenuation />
        </points>
      </Float>

      <Sparkles count={isMobile ? 22 : 45} scale={5.4} size={2.2} speed={0.4} color="#FBBF24" />
    </group>
  );
}

export default function ArcReactorCanvas({ isMobile }) {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.3] : [1, 1.8]}
      camera={{ position: [0, 0, 6.2], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.95} color="#FFFAF5" />
      <pointLight position={[4, 4, 4]} intensity={1.4} color="#F5F0FF" />
      <pointLight position={[-4, -3, 3]} intensity={1.2} color="#F5F0FF" />
      <ArcReactorCore isMobile={isMobile} />
    </Canvas>
  );
}
