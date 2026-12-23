import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { QUALITY_PRESETS, SUNSET_COLORS } from '../theme';
import { useGameStore } from '../store/gameStore';

const SUNSET_BASE = {
  zenith: new THREE.Color(SUNSET_COLORS.midnightPurple),
  upperViolet: new THREE.Color(SUNSET_COLORS.royalPurple),
  violet: new THREE.Color(SUNSET_COLORS.electricViolet),
  magenta: new THREE.Color(SUNSET_COLORS.hotPink),
  coral: new THREE.Color(SUNSET_COLORS.coral),
  peach: new THREE.Color(SUNSET_COLORS.peach),
  gold: new THREE.Color(SUNSET_COLORS.sunnyGold),
};

const STORM_PALETTE = {
  zenith: new THREE.Color('#060312'),
  upperViolet: new THREE.Color('#0F0A28'),
  violet: new THREE.Color('#191240'),
  magenta: new THREE.Color('#27164E'),
  coral: new THREE.Color('#2E1065'),
  peach: new THREE.Color('#3B1D6E'),
  gold: new THREE.Color('#1E1B4B'),
};

function TwinklingStars({ count }) {
  const materialRef = useRef(null);

  const { geometry, uniforms } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution on upper sky dome (theta near zenith)
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233 + 1.7) * 24634.6345;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 45.164 + 3.1) * 19534.231;
      const r3 = s3 - Math.floor(s3);

      const phi = r1 * Math.PI * 2;
      const yBias = 0.24 + r2 * 0.75; // Top sky band above sunset glow
      const horizontalRadius = Math.sqrt(Math.max(0.01, 1 - yBias * yBias));
      const radius = 148;

      positions[i * 3] = Math.cos(phi) * horizontalRadius * radius;
      positions[i * 3 + 1] = yBias * radius;
      positions[i * 3 + 2] = Math.sin(phi) * horizontalRadius * radius;

      phases[i] = r3 * Math.PI * 2;
      sizes[i] = 1.6 + (r1 * 2.4);
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    return {
      geometry: geo,
      uniforms: {
        uTime: { value: 0 },
      },
    };
  }, [count]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
          attribute float aPhase;
          attribute float aSize;
          varying float vPhase;
          varying float vHeightFade;
          void main() {
            vPhase = aPhase;
            vHeightFade = smoothstep(32.0, 95.0, position.y);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * (280.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={`
          uniform float uTime;
          varying float vPhase;
          varying float vHeightFade;
          void main() {
            vec2 center = gl_PointCoord - vec2(0.5);
            float dist = length(center);
            if (dist > 0.5) discard;
            float radial = smoothstep(0.5, 0.0, dist);
            float twinkle = 0.45 + 0.55 * sin(uTime * 2.4 + vPhase * 3.0);
            vec3 starCol = mix(vec3(1.0, 0.96, 0.92), vec3(0.13, 0.83, 0.93), fract(vPhase));
            gl_FragColor = vec4(starCol, radial * twinkle * vHeightFade * 0.9);
          }
        `}
      />
    </points>
  );
}

function SoftPinkCloud({ seed, basePos, scale, speed }) {
  const groupRef = useRef(null);

  const puffs = useMemo(
    () => [
      { pos: [0, 0, 0], r: 2.3 },
      { pos: [2.0, -0.25, 0.4], r: 1.85 },
      { pos: [-2.1, -0.35, -0.3], r: 1.75 },
      { pos: [0.95, 0.75, -0.4], r: 1.55 },
      { pos: [-0.9, 0.65, 0.5], r: 1.5 },
      { pos: [3.3, -0.5, -0.1], r: 1.25 },
      { pos: [-3.2, -0.55, 0.2], r: 1.2 },
    ],
    []
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const drift = ((basePos[0] + t * speed + 140) % 280) - 140;
    groupRef.current.position.x = drift;
    groupRef.current.position.y = basePos[1] + Math.sin(t * 0.35 + seed) * 0.55;
  });

  return (
    <group ref={groupRef} position={basePos} scale={scale}>
      {puffs.map((p, idx) => (
        <mesh key={idx} position={p.pos}>
          <sphereGeometry args={[p.r, 16, 12]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#F9A8D4' : '#FB7185'}
            emissive="#FDBA74"
            emissiveIntensity={0.28}
            roughness={0.92}
            metalness={0.0}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function SunsetSky({ quality, onSunReady }) {
  const preset = QUALITY_PRESETS[quality] || QUALITY_PRESETS.medium;
  const shaftsRef = useRef(null);
  const sunGroupRef = useRef(null);
  const moonGroupRef = useRef(null);
  const moonMatRef = useRef(null);
  const stormBlendRef = useRef(0);

  const skyUniforms = useMemo(
    () => ({
      uZenith: { value: SUNSET_BASE.zenith.clone() },
      uUpperViolet: { value: SUNSET_BASE.upperViolet.clone() },
      uViolet: { value: SUNSET_BASE.violet.clone() },
      uMagenta: { value: SUNSET_BASE.magenta.clone() },
      uCoral: { value: SUNSET_BASE.coral.clone() },
      uPeach: { value: SUNSET_BASE.peach.clone() },
      uGold: { value: SUNSET_BASE.gold.clone() },
      uSunDir: { value: new THREE.Vector3(0.08, 0.13, -0.98).normalize() },
    }),
    []
  );

  const cloudData = useMemo(() => {
    const items = [];
    for (let i = 0; i < preset.cloudClusters; i++) {
      const angle = (i / Math.max(1, preset.cloudClusters)) * Math.PI * 2;
      const dist = 62 + (i % 3) * 24;
      items.push({
        seed: i * 1.73,
        basePos: [Math.cos(angle) * dist, 24 + (i % 4) * 5.5, Math.sin(angle) * dist - 18],
        scale: [1.35 + (i % 3) * 0.45, 0.72 + (i % 2) * 0.2, 1.15 + (i % 3) * 0.3],
        speed: 0.45 + (i % 4) * 0.14,
      });
    }
    return items;
  }, [preset.cloudClusters]);

  useFrame((state, delta) => {
    const store = useGameStore.getState();
    const targetStorm =
      store.zone === 'haunted'
        ? 1
        : THREE.MathUtils.clamp((-46 - store.playerPos[2]) / 20, 0, 1);

    stormBlendRef.current = THREE.MathUtils.damp(stormBlendRef.current, targetStorm, 2.8, delta);
    const b = stormBlendRef.current;

    skyUniforms.uZenith.value.lerpColors(SUNSET_BASE.zenith, STORM_PALETTE.zenith, b);
    skyUniforms.uUpperViolet.value.lerpColors(SUNSET_BASE.upperViolet, STORM_PALETTE.upperViolet, b);
    skyUniforms.uViolet.value.lerpColors(SUNSET_BASE.violet, STORM_PALETTE.violet, b);
    skyUniforms.uMagenta.value.lerpColors(SUNSET_BASE.magenta, STORM_PALETTE.magenta, b);
    skyUniforms.uCoral.value.lerpColors(SUNSET_BASE.coral, STORM_PALETTE.coral, b);
    skyUniforms.uPeach.value.lerpColors(SUNSET_BASE.peach, STORM_PALETTE.peach, b);
    skyUniforms.uGold.value.lerpColors(SUNSET_BASE.gold, STORM_PALETTE.gold, b);

    if (shaftsRef.current) {
      shaftsRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.18) * 0.04;
      shaftsRef.current.visible = b < 0.85;
    }
    if (sunGroupRef.current) {
      const s = Math.max(0.05, 1 - b * 0.9);
      sunGroupRef.current.scale.setScalar(s);
    }
    if (moonGroupRef.current && moonMatRef.current) {
      moonGroupRef.current.visible = b > 0.05;
      moonMatRef.current.opacity = Math.min(0.95, b * 1.15);
    }
  });

  return (
    <group userData={{ ignoreWeb: true, ignoreCameraCollision: true }}>
      {/* Golden-hour Magical Sunset Sky Dome */}
      <mesh scale={[210, 210, 210]} raycast={() => null}>
        <sphereGeometry args={[1, 48, 32]} />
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
            uniform vec3 uZenith;
            uniform vec3 uUpperViolet;
            uniform vec3 uViolet;
            uniform vec3 uMagenta;
            uniform vec3 uCoral;
            uniform vec3 uPeach;
            uniform vec3 uGold;
            uniform vec3 uSunDir;
            varying vec3 vWorldPos;

            void main() {
              vec3 dir = normalize(vWorldPos);
              float h = clamp(dir.y, -0.08, 1.0);

              vec3 col = mix(uGold, uPeach, smoothstep(-0.04, 0.08, h));
              col = mix(col, uCoral, smoothstep(0.08, 0.21, h));
              col = mix(col, uMagenta, smoothstep(0.21, 0.38, h));
              col = mix(col, uViolet, smoothstep(0.38, 0.58, h));
              col = mix(col, uUpperViolet, smoothstep(0.58, 0.78, h));
              col = mix(col, uZenith, smoothstep(0.78, 0.97, h));

              // Warm horizon glow concentrated toward the low sun
              float sunAmt = max(dot(dir, uSunDir), 0.0);
              col += uPeach * pow(sunAmt, 6.0) * 0.38;
              col += uGold * pow(sunAmt, 24.0) * 0.45;

              gl_FragColor = vec4(col, 1.0);
            }
          `}
        />
      </mesh>

      {/* Twinkling Stars in the Upper Violet Zenith */}
      <TwinklingStars count={preset.starCount} />

      {/* Glowing Low Sun + Volumetric God-Ray Shafts */}
      <group ref={sunGroupRef} position={[10, 15.5, -112]}>
        {/* Target mesh for postprocessing GodRays */}
        <mesh ref={onSunReady}>
          <sphereGeometry args={[8.5, 32, 32]} />
          <meshBasicMaterial color={[1.55, 1.18, 0.52]} toneMapped={false} />
        </mesh>

        {/* Soft peach outer corona */}
        <mesh>
          <sphereGeometry args={[17, 28, 28]} />
          <meshBasicMaterial
            color={SUNSET_COLORS.peach}
            transparent
            opacity={0.26}
            depthWrite={false}
          />
        </mesh>

        {/* Angled additive sunbeam god rays fanning across sunset horizon */}
        <group ref={shaftsRef} position={[0, 4, 2]}>
          {[-0.46, -0.24, -0.06, 0.14, 0.34, 0.52].map((angle, idx) => (
            <mesh key={idx} rotation={[0, 0, angle]} position={[Math.sin(angle) * 10, 10, 0]}>
              <coneGeometry args={[7.5, 68, 12, 1, true]} />
              <meshBasicMaterial
                color={idx % 2 === 0 ? SUNSET_COLORS.peach : SUNSET_COLORS.sunnyGold}
                transparent
                opacity={0.075}
                blending={THREE.AdditiveBlending}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Huge Pale Moon Revealed During Haunted Hill Approach */}
      <group ref={moonGroupRef} position={[-14, 34, -126]} visible={false}>
        <mesh>
          <sphereGeometry args={[12.5, 32, 32]} />
          <meshBasicMaterial
            ref={moonMatRef}
            color="#E9D5FF"
            transparent
            opacity={0}
            fog={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[18, 24, 24]} />
          <meshBasicMaterial
            color="#818CF8"
            transparent
            opacity={0.18}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      </group>

      {/* Real 3D Soft Pink Sunset Clouds */}
      {cloudData.map((cloud, idx) => (
        <SoftPinkCloud
          key={idx}
          seed={cloud.seed}
          basePos={cloud.basePos}
          scale={cloud.scale}
          speed={cloud.speed}
        />
      ))}
    </group>
  );
}
