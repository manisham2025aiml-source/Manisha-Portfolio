import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Cloud, Clouds, Environment, Float, Lightformer, Sparkles, Stars, useGLTF } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import {
  getCarnivalStripeTexture,
  getCreamPeachTileTexture,
  getWoodPlankTexture,
} from '../../utils/proceduralTextures';

function SunsetSkyAndSun({ quality }) {
  const skyUniforms = useMemo(
    () => ({
      zenithColor: { value: new THREE.Color('#2E1065') },
      violetColor: { value: new THREE.Color('#9333EA') },
      magentaColor: { value: new THREE.Color('#EC4899') },
      coralColor: { value: new THREE.Color('#FB7185') },
      horizonColor: { value: new THREE.Color('#FDBA74') },
      goldColor: { value: new THREE.Color('#FBBF24') },
    }),
    []
  );

  return (
    <group>
      {/* Golden-hour Magical Sunset Sky Dome */}
      <mesh scale={[215, 215, 215]} userData={{ ignoreWeb: true }}>
        <sphereGeometry args={[1, 32, 24]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          uniforms={skyUniforms}
          vertexShader={`
            varying vec3 vWorldPos;
            void main() {
              vec4 wp = modelMatrix * vec4(position, 1.0);
              vWorldPos = wp.xyz;
              gl_Position = projectionMatrix * viewMatrix * wp;
            }
          `}
          fragmentShader={`
            uniform vec3 zenithColor;
            uniform vec3 violetColor;
            uniform vec3 magentaColor;
            uniform vec3 coralColor;
            uniform vec3 horizonColor;
            uniform vec3 goldColor;
            varying vec3 vWorldPos;
            void main() {
              float h = clamp(normalize(vWorldPos).y, -0.1, 1.0);
              vec3 c = mix(goldColor, horizonColor, smoothstep(-0.04, 0.08, h));
              c = mix(c, coralColor, smoothstep(0.08, 0.22, h));
              c = mix(c, magentaColor, smoothstep(0.22, 0.42, h));
              c = mix(c, violetColor, smoothstep(0.42, 0.68, h));
              c = mix(c, zenithColor, smoothstep(0.68, 0.96, h));
              gl_FragColor = vec4(c, 1.0);
            }
          `}
        />
      </mesh>

      {/* Tiny Twinkling Stars at the Top of Sunset Sky */}
      <Stars radius={120} depth={30} count={quality === 'low' ? 300 : 750} factor={2.5} fade speed={0.8} />

      {/* Large Low Glowing Sunset Sun + God-Ray Halo Beams */}
      <group position={[0, 14, -108]} userData={{ ignoreWeb: true }}>
        <mesh>
          <sphereGeometry args={[13, 32, 32]} />
          <meshBasicMaterial color="#FBBF24" />
        </mesh>
        <mesh>
          <sphereGeometry args={[19, 24, 24]} />
          <meshBasicMaterial color="#FDBA74" transparent opacity={0.32} />
        </mesh>
        {/* God-ray angled light shafts */}
        {[-0.35, -0.12, 0.14, 0.36].map((rot, i) => (
          <mesh key={i} position={[0, 10, 2]} rotation={[0, 0, rot]}>
            <planeGeometry args={[5.5, 48]} />
            <meshBasicMaterial color="#FDBA74" transparent opacity={0.09} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function AmbientVisitors() {
  const groupRef = useRef(null);
  const visitors = useMemo(
    () => [
      { base: [-3.5, 0, 26], r: 3.5, speed: 0.45, color: '#7C3AED' },
      { base: [4, 0, 12], r: 4.2, speed: 0.38, color: '#EC4899' },
      { base: [-14, 0, 4], r: 3.2, speed: 0.5, color: '#14B8A6' },
      { base: [12, 0, 16], r: 3.8, speed: 0.42, color: '#9333EA' },
      { base: [3, 0, -4], r: 4.5, speed: 0.36, color: '#FBBF24' },
      { base: [-10, 0, -18], r: 3.0, speed: 0.48, color: '#FB7185' },
    ],
    []
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.children.forEach((child, i) => {
      const v = visitors[i];
      if (!v) return;
      child.position.x = v.base[0] + Math.cos(t * v.speed + i) * v.r;
      child.position.z = v.base[2] + Math.sin(t * v.speed + i) * v.r;
      child.position.y = 0.85 + Math.abs(Math.sin(t * 6 + i)) * 0.08;
    });
  });

  return (
    <group ref={groupRef}>
      {visitors.map((v, i) => (
        <group key={i} position={[v.base[0], 0.85, v.base[2]]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.24, 0.7, 6, 10]} />
            <meshStandardMaterial color={v.color} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.65, 0]} castShadow>
            <sphereGeometry args={[0.2, 10, 10]} />
            <meshStandardMaterial color="#FFFAF5" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CirclingBirds() {
  const { scene } = useGLTF('/models/bird.glb');
  const bird1 = useMemo(() => scene.clone(), [scene]);
  const bird2 = useMemo(() => scene.clone(), [scene]);
  const g1 = useRef(null);
  const g2 = useRef(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.7;
    if (g1.current) {
      g1.current.position.set(44 + Math.cos(t) * 11, 17, -34 + Math.sin(t) * 11);
      g1.current.rotation.y = -t;
    }
    if (g2.current) {
      g2.current.position.set(44 + Math.cos(t + 2.4) * 14, 19, -34 + Math.sin(t + 2.4) * 14);
      g2.current.rotation.y = -(t + 2.4);
    }
  });

  return (
    <>
      <primitive ref={g1} object={bird1} scale={0.03} />
      <primitive ref={g2} object={bird2} scale={0.03} />
    </>
  );
}

export default function ParkProps({ quality }) {
  const tileTex = useMemo(() => getCreamPeachTileTexture(22), []);
  const woodTex = useMemo(() => getWoodPlankTexture(2), []);
  const magentaStripe = useMemo(() => getCarnivalStripeTexture('#EC4899'), []);
  const tealStripe = useMemo(() => getCarnivalStripeTexture('#14B8A6'), []);
  const goldStripe = useMemo(() => getCarnivalStripeTexture('#FBBF24'), []);

  const trees = useMemo(
    () => [
      [-12, 0, 32], [12, 0, 32], [-15, 0, 16], [15, 0, 16],
      [-36, 0, 14], [36, 0, 14], [-36, 0, -10], [36, 0, -20],
      [-14, 0, -38], [14, 0, -38], [32, 0, 30], [-34, 0, 32],
    ],
    []
  );

  const benches = useMemo(
    () => [
      [-4.2, 0, 26, Math.PI / 2],
      [4.2, 0, 26, -Math.PI / 2],
      [-4.2, 0, 8, Math.PI / 2],
      [4.2, 0, 8, -Math.PI / 2],
      [-4.2, 0, -22, Math.PI / 2],
      [4.2, 0, -22, -Math.PI / 2],
    ],
    []
  );

  const stalls = useMemo(
    () => [
      { pos: [-11, 0, 22], tex: magentaStripe },
      { pos: [11, 0, 22], tex: tealStripe },
      { pos: [11, 0, -4], tex: goldStripe },
    ],
    [magentaStripe, tealStripe, goldStripe]
  );

  const lanterns = useMemo(
    () =>
      Array.from({ length: quality === 'low' ? 8 : 18 }, (_, i) => ({
        x: Math.sin(i * 1.65) * 36,
        y: 8.5 + (i % 4) * 2.4,
        z: -42 + i * 5.0,
        color: ['#EC4899', '#FBBF24', '#22D3EE', '#9333EA'][i % 4],
      })),
    [quality]
  );

  return (
    <>
      <color attach="background" args={['#F5E1F7']} />
      <fog attach="fog" args={['#F5E1F7', 46, 150]} />

      <Environment resolution={128}>
        <Lightformer intensity={1.8} position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[20, 20, 1]} color="#FDBA74" />
        <Lightformer intensity={1.3} position={[12, 4, -10]} scale={[12, 6, 1]} color="#EC4899" />
        <Lightformer intensity={1.2} position={[-12, 3, 10]} scale={[12, 6, 1]} color="#22D3EE" />
      </Environment>

      <SunsetSkyAndSun quality={quality} />

      {/* Warm Golden-Hour Directional Sun + Purple-Tinted Ambient/Hemisphere */}
      <ambientLight intensity={0.75} color="#F5F0FF" />
      <directionalLight
        position={[0, 26, -65]}
        intensity={1.5}
        color="#FDBA74"
        castShadow={quality !== 'low'}
        shadow-mapSize={quality === 'high' ? [2048, 2048] : [1024, 1024]}
      />
      <hemisphereLight args={['#EC4899', '#7C3AED', 0.55]} />

      {/* Soft Pink-Orange Sunset Clouds */}
      {quality !== 'low' && (
        <Clouds material={THREE.MeshBasicMaterial}>
          <Cloud position={[-30, 30, -32]} speed={0.16} opacity={0.55} color="#FB7185" />
          <Cloud position={[28, 32, -45]} speed={0.14} opacity={0.5} color="#FDBA74" />
          <Cloud position={[0, 35, 14]} speed={0.15} opacity={0.45} color="#FFFAF5" />
        </Clouds>
      )}

      {/* Cream-Peach Tiled Carnival Grounds */}
      <RigidBody type="fixed" friction={1.1}>
        <CuboidCollider args={[80, 0.5, 80]} position={[0, -0.5, 0]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[160, 160]} />
          <meshStandardMaterial map={tileTex} color="#FFFAF5" roughness={0.85} />
        </mesh>
      </RigidBody>

      {/* Cream Boulevard Paths with Glowing Purple Edge Strips */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -4]} receiveShadow>
        <planeGeometry args={[6.5, 96]} />
        <meshStandardMaterial color="#FFFAF5" roughness={0.7} />
      </mesh>
      {[-3.35, 3.35].map((x) => (
        <mesh key={x} position={[x, 0.04, -4]}>
          <boxGeometry args={[0.14, 0.06, 96]} />
          <meshStandardMaterial color="#9333EA" emissive="#9333EA" emissiveIntensity={1.2} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 2]} receiveShadow>
        <planeGeometry args={[68, 5]} />
        <meshStandardMaterial color="#FDE8D7" roughness={0.75} />
      </mesh>

      {/* Pink & Violet Blossom Trees + Flower Beds */}
      {trees.map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.36, 3.6, 8]} />
            <meshStandardMaterial map={woodTex} color="#FDBA74" roughness={0.75} />
          </mesh>
          <mesh position={[0, 4.2, 0]} castShadow>
            <dodecahedronGeometry args={[1.9, 1]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#EC4899' : '#9333EA'}
              emissive={idx % 2 === 0 ? '#FB7185' : '#7C3AED'}
              emissiveIntensity={0.18}
              roughness={0.65}
            />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[1.5, 1.65, 0.24, 12]} />
            <meshStandardMaterial color={idx % 3 === 0 ? '#FBBF24' : idx % 3 === 1 ? '#EC4899' : '#F5F0FF'} />
          </mesh>
        </group>
      ))}

      {/* Benches & Trash Cans */}
      {benches.map(([x, y, z, ry], idx) => (
        <group key={idx} position={[x, y, z]} rotation={[0, ry, 0]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[2.2, 0.12, 0.65]} />
            <meshStandardMaterial map={woodTex} color="#FDBA74" />
          </mesh>
          <mesh position={[0, 0.85, -0.26]} castShadow>
            <boxGeometry args={[2.2, 0.55, 0.1]} />
            <meshStandardMaterial map={woodTex} color="#FDBA74" />
          </mesh>
          <mesh position={[1.4, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.2, 0.9, 10]} />
            <meshStandardMaterial color="#7C3AED" />
          </mesh>
        </group>
      ))}

      {/* Striped Carnival Food Stalls */}
      {stalls.map((s, idx) => (
        <group key={idx} position={s.pos}>
          <mesh position={[0, 1.1, 0]} castShadow>
            <boxGeometry args={[3.4, 2.2, 2.6]} />
            <meshStandardMaterial color="#FFFAF5" />
          </mesh>
          <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[2.8, 1.3, 4]} />
            <meshStandardMaterial map={s.tex} />
          </mesh>
        </group>
      ))}

      {/* Floating Glowing Carnival Lanterns */}
      {lanterns.map((l, i) => (
        <Float key={i} speed={1.2 + (i % 3) * 0.3} floatIntensity={1.0}>
          <mesh position={[l.x, l.y, l.z]}>
            <cylinderGeometry args={[0.4, 0.3, 0.8, 10]} />
            <meshStandardMaterial color={l.color} emissive={l.color} emissiveIntensity={1.1} />
          </mesh>
        </Float>
      ))}

      <AmbientVisitors />
      {quality !== 'low' && <CirclingBirds />}

      {/* Sunset & Carnival Sparkles (Magenta, Gold, Aqua, White) */}
      <Sparkles count={quality === 'low' ? 20 : 45} scale={[80, 22, 90]} position={[0, 14, -5]} size={2.4} speed={0.3} color="#EC4899" />
      <Sparkles count={quality === 'low' ? 16 : 35} scale={[75, 22, 85]} position={[0, 15, -5]} size={2.2} speed={0.28} color="#FBBF24" />
      <Sparkles count={quality === 'low' ? 14 : 30} scale={[75, 22, 85]} position={[0, 14, -5]} size={2.0} speed={0.25} color="#22D3EE" />
    </>
  );
}
