import React, { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Detailed } from '@react-three/drei';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { SUNSET_COLORS } from '../../theme';
import { useGameStore } from '../../store/gameStore';
import {
  getCarnivalStripeTexture,
  getNeonSignTexture,
  getWoodPlankTexture,
} from '../../utils/proceduralTextures';
import AchievementsWall from './AchievementsWall';

const LazyRollerCoaster = React.lazy(() => import('../coaster/RollerCoaster'));
const LazyDropTowerRide = React.lazy(() => import('../rides/DropTowerRide'));
const LazyBumperArenaRide = React.lazy(() => import('../rides/BumperArenaRide'));
const LazyGoKartRide = React.lazy(() => import('../rides/GoKartRide'));

const FERRIS_GONDOLA_CATEGORIES = [
  { id: 'core', label: 'Core & AI/ML' },
  { id: 'web', label: 'Web Stack' },
  { id: 'database', label: 'SQLite3 Database' },
  { id: 'framework', label: 'Flask Framework' },
  { id: 'libraries', label: 'ML Libraries' },
  { id: 'projects', label: 'Used in Projects' },
  { id: 'core', label: 'Core & AI/ML' },
  { id: 'web', label: 'Web Stack' },
  { id: 'libraries', label: 'ML Libraries' },
  { id: 'projects', label: 'Used in Projects' },
];

const FERRIS_GONDOLA_COLORS = [
  SUNSET_COLORS.hotPink,
  SUNSET_COLORS.electricViolet,
  SUNSET_COLORS.aquaTeal,
  SUNSET_COLORS.sunnyGold,
  SUNSET_COLORS.hotPink,
  SUNSET_COLORS.electricViolet,
  SUNSET_COLORS.aquaTeal,
  SUNSET_COLORS.sunnyGold,
  SUNSET_COLORS.coral,
  SUNSET_COLORS.cyan,
];

function EntranceArchway() {
  const marqueeMatRef = useRef(null);
  const bulbsRef = useRef(null);
  const archSignTex = useMemo(
    () => getNeonSignTexture("MANISHA M'S AMUSEMENT UNIVERSE", 'MAGICAL CARNIVAL SUNSET', SUNSET_COLORS.sunnyGold),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (marqueeMatRef.current) {
      marqueeMatRef.current.emissiveIntensity = 0.8 + Math.sin(t * 3.5) * 0.25;
    }
    if (bulbsRef.current) {
      bulbsRef.current.children.forEach((b, idx) => {
        const glow = Math.sin(t * 6 - idx * 0.65) > 0 ? 1.45 : 0.35;
        b.scale.setScalar(glow > 1 ? 1.25 : 0.85);
      });
    }
  });

  return (
    <group position={[0, 0, 44]}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[1.1, 5.5, 1.1]} position={[-7.2, 5.5, 0]} />
        <CuboidCollider args={[1.1, 5.5, 1.1]} position={[7.2, 5.5, 0]} />
        <CuboidCollider args={[8.5, 1.25, 1.2]} position={[0, 10.6, 0]} />

        {/* Twin Royal Purple Entrance Towers */}
        {[-7.2, 7.2].map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            <mesh position={[0, 5.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.1, 10.4, 2.1]} />
              <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.55} metalness={0.1} />
            </mesh>
            <mesh position={[0, 11.4, 0]} castShadow>
              <coneGeometry args={[1.6, 2.8, 6]} />
              <meshStandardMaterial
                color={SUNSET_COLORS.sunnyGold}
                emissive={SUNSET_COLORS.peach}
                emissiveIntensity={0.45}
                metalness={0.15}
                roughness={0.45}
              />
            </mesh>
            <mesh position={[0, 13.1, 0]}>
              <sphereGeometry args={[0.45, 12, 12]} />
              <meshStandardMaterial
                color={SUNSET_COLORS.cyan}
                emissive={SUNSET_COLORS.cyan}
                emissiveIntensity={1.4}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {/* Golden Span Bridge */}
        <mesh position={[0, 10.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[16.8, 2.4, 2.2]} />
          <meshStandardMaterial
            color={SUNSET_COLORS.sunnyGold}
            emissive={SUNSET_COLORS.peach}
            emissiveIntensity={0.28}
            metalness={0.15}
            roughness={0.45}
          />
        </mesh>
      </RigidBody>

      {/* Dual-Sided Animated Neon Marquee Signboard */}
      {[1.18, -1.18].map((zOff, idx) => (
        <mesh
          key={idx}
          position={[0, 10.6, zOff]}
          rotation={[0, idx === 0 ? 0 : Math.PI, 0]}
        >
          <planeGeometry args={[14.2, 2.1]} />
          <meshStandardMaterial
            ref={idx === 0 ? marqueeMatRef : undefined}
            map={archSignTex}
            emissive="#FFFFFF"
            emissiveMap={archSignTex}
            emissiveIntensity={0.95}
            roughness={0.25}
          />
        </mesh>
      ))}

      {/* Chasing Marquee Border Bulbs */}
      <group ref={bulbsRef} position={[0, 11.9, 1.15]} userData={{ ignoreWeb: true }}>
        {Array.from({ length: 13 }).map((_, i) => (
          <mesh key={i} position={[-6.6 + i * 1.1, 0, 0]}>
            <sphereGeometry args={[0.16, 8, 8]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? SUNSET_COLORS.hotPink : SUNSET_COLORS.sunnyGold}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function FerrisWheel() {
  const wheelRef = useRef(null);
  const ledRingRef = useRef(null);
  const gondolasRef = useRef([]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (wheelRef.current) {
      wheelRef.current.rotation.z += delta * 0.22;
      // Keep gondolas hanging upright
      gondolasRef.current.forEach((g) => {
        if (g) g.rotation.z = -wheelRef.current.rotation.z;
      });
    }
    if (ledRingRef.current) {
      ledRingRef.current.children.forEach((bulb, idx) => {
        const hue = (t * 0.25 + idx / 20) % 1;
        bulb.material.color.setHSL(hue, 0.9, 0.6);
      });
    }
  });

  return (
    <group position={[-34, 0, 6]}>
      {/* Base Foundation */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[5.5, 0.4, 4.5]} position={[0, 0.4, 0]} />
        <mesh position={[0, 0.4, 0]} receiveShadow castShadow>
          <boxGeometry args={[11, 0.8, 9]} />
          <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.6} />
        </mesh>
      </RigidBody>

      {/* White A-Frame Support Legs */}
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[7.5, 0.35]} position={[-2.4, 7.2, 2.2]} rotation={[0.15, 0, -0.18]} />
        <CylinderCollider args={[7.5, 0.35]} position={[2.4, 7.2, 2.2]} rotation={[0.15, 0, 0.18]} />
        <CylinderCollider args={[7.5, 0.35]} position={[-2.4, 7.2, -2.2]} rotation={[-0.15, 0, -0.18]} />
        <CylinderCollider args={[7.5, 0.35]} position={[2.4, 7.2, -2.2]} rotation={[-0.15, 0, 0.18]} />
        {[
          [-2.4, 7.2, 2.2, 0.15, -0.18],
          [2.4, 7.2, 2.2, 0.15, 0.18],
          [-2.4, 7.2, -2.2, -0.15, -0.18],
          [2.4, 7.2, -2.2, -0.15, 0.18],
        ].map(([x, y, z, rx, rz], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[rx, 0, rz]} castShadow receiveShadow>
            <cylinderGeometry args={[0.28, 0.38, 15.2, 12]} />
            <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.5} metalness={0.1} />
          </mesh>
        ))}
      </RigidBody>

      {/* Slowly Rotating Wheel, Spokes & Colored Gondolas */}
      <group ref={wheelRef} position={[0, 14.5, 0]}>
        {[1.1, -1.1].map((zOff, i) => (
          <mesh key={i} position={[0, 0, zOff]} castShadow>
            <torusGeometry args={[10, 0.28, 14, 48]} />
            <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.48} metalness={0.12} />
          </mesh>
        ))}
        <mesh>
          <torusGeometry args={[6.8, 0.16, 10, 36]} />
          <meshStandardMaterial
            color={SUNSET_COLORS.sunnyGold}
            emissive={SUNSET_COLORS.peach}
            emissiveIntensity={0.45}
          />
        </mesh>
        {/* Central Axle Hub */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.9, 0.9, 3.8, 20]} />
          <meshStandardMaterial color={SUNSET_COLORS.royalPurple} emissive={SUNSET_COLORS.hotPink} emissiveIntensity={0.35} />
        </mesh>

        {/* Animated Color-Wave LED Rim Bulbs */}
        <group ref={ledRingRef} userData={{ ignoreWeb: true }}>
          {Array.from({ length: 20 }).map((_, idx) => {
            const a = (idx / 20) * Math.PI * 2;
            return (
              <mesh key={idx} position={[Math.cos(a) * 10, Math.sin(a) * 10, 1.38]}>
                <sphereGeometry args={[0.2, 8, 8]} />
                <meshBasicMaterial toneMapped={false} />
              </mesh>
            );
          })}
        </group>

        {/* 10 Spokes & Gondolas (each gondola = a Skill category; click/web-swing onto it to open!) */}
        {FERRIS_GONDOLA_COLORS.map((col, idx) => {
          const cat = FERRIS_GONDOLA_CATEGORIES[idx];
          const a = (idx / FERRIS_GONDOLA_COLORS.length) * Math.PI * 2;
          const x = Math.cos(a) * 10;
          const y = Math.sin(a) * 10;
          return (
            <group key={idx}>
              {[0.95, -0.95].map((zSpoke, s) => (
                <mesh
                  key={s}
                  position={[x * 0.5, y * 0.5, zSpoke]}
                  rotation={[0, 0, a + Math.PI / 2]}
                  castShadow
                >
                  <cylinderGeometry args={[0.09, 0.09, 10, 8]} />
                  <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.3} />
                </mesh>
              ))}
              <group
                ref={(el) => {
                  gondolasRef.current[idx] = el;
                }}
                position={[x, y, 0]}
                userData={{
                  attractionId: 'ferris',
                  ferrisCategory: cat.id,
                  categoryLabel: cat.label,
                }}
              >
                <mesh position={[0, -0.55, 0]} castShadow>
                  <boxGeometry args={[1.65, 1.35, 1.5]} />
                  <meshStandardMaterial
                    color={col}
                    emissive={col}
                    emissiveIntensity={0.45}
                    roughness={0.28}
                    metalness={0.2}
                  />
                </mesh>
                <mesh position={[0, 0.35, 0]}>
                  <boxGeometry args={[1.8, 0.16, 1.6]} />
                  <meshStandardMaterial color={SUNSET_COLORS.creamCard} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function SunsetCarousel() {
  const rotatingRef = useRef(null);
  const horsesRef = useRef([]);
  const bulbsRef = useRef(null);
  const canopyStripe = useMemo(() => getCarnivalStripeTexture(SUNSET_COLORS.hotPink, SUNSET_COLORS.creamCard), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (rotatingRef.current) rotatingRef.current.rotation.y += delta * 0.42;
    horsesRef.current.forEach((h, idx) => {
      if (h) h.position.y = 2.0 + Math.sin(t * 2.8 + idx * 0.9) * 0.45;
    });
    if (bulbsRef.current) {
      bulbsRef.current.children.forEach((b, idx) => {
        b.scale.setScalar(Math.sin(t * 5 + idx * 0.8) > 0 ? 1.25 : 0.75);
      });
    }
  });

  return (
    <group position={[26, 0, 18]}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[0.35, 6.8]} position={[0, 0.35, 0]} />
        <CylinderCollider args={[4.5, 1.2]} position={[0, 4.5, 0]} />

        {/* Cream & Gold Base Floor */}
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[6.8, 7.1, 0.7, 32]} />
          <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.74, 0]}>
          <cylinderGeometry args={[6.95, 6.95, 0.12, 32]} />
          <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} metalness={0.15} roughness={0.45} />
        </mesh>
      </RigidBody>

      <group ref={rotatingRef}>
        {/* Central Gold Column */}
        <mesh position={[0, 3.6, 0]} castShadow>
          <cylinderGeometry args={[0.9, 1.2, 6.2, 16]} />
          <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} metalness={0.18} roughness={0.45} />
        </mesh>

        {/* Cream & Pink Striped Canopy Roof + Spire Crown (Web Attachable) */}
        <mesh position={[0, 7.6, 0]} castShadow>
          <coneGeometry args={[7.4, 3.4, 24]} />
          <meshStandardMaterial map={canopyStripe} roughness={0.5} />
        </mesh>
        <mesh position={[0, 9.8, 0]} castShadow>
          <sphereGeometry args={[0.65, 14, 14]} />
          <meshStandardMaterial
            color={SUNSET_COLORS.sunnyGold}
            emissive={SUNSET_COLORS.sunnyGold}
            emissiveIntensity={0.95}
            toneMapped={false}
          />
        </mesh>

        {/* Blinking Canopy Rim Bulbs */}
        <group ref={bulbsRef} position={[0, 5.95, 0]} userData={{ ignoreWeb: true }}>
          {Array.from({ length: 16 }).map((_, idx) => {
            const a = (idx / 16) * Math.PI * 2;
            return (
              <mesh key={idx} position={[Math.cos(a) * 6.9, 0, Math.sin(a) * 6.9]}>
                <sphereGeometry args={[0.18, 8, 8]} />
                <meshBasicMaterial
                  color={idx % 2 === 0 ? SUNSET_COLORS.sunnyGold : SUNSET_COLORS.cyan}
                  toneMapped={false}
                />
              </mesh>
            );
          })}
        </group>

        {/* 8 Pink & Purple Low-Poly Horses on Brass Poles */}
        {Array.from({ length: 8 }).map((_, idx) => {
          const a = (idx / 8) * Math.PI * 2;
          const r = 4.6;
          const x = Math.cos(a) * r;
          const z = Math.sin(a) * r;
          const horseColor = idx % 2 === 0 ? SUNSET_COLORS.hotPink : SUNSET_COLORS.electricViolet;
          return (
            <group key={idx} position={[x, 0, z]} rotation={[0, -a, 0]}>
              <mesh position={[0, 3.4, 0]}>
                <cylinderGeometry args={[0.07, 0.07, 5.4, 8]} />
                <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} metalness={0.4} roughness={0.3} />
              </mesh>
              <group
                ref={(el) => {
                  horsesRef.current[idx] = el;
                }}
                position={[0, 2.0, 0]}
              >
                {/* Stylized low-poly horse torso + head + legs */}
                <mesh castShadow>
                  <boxGeometry args={[0.55, 0.65, 1.35]} />
                  <meshStandardMaterial color={horseColor} roughness={0.35} />
                </mesh>
                <mesh position={[0, 0.52, 0.5]} rotation={[-0.4, 0, 0]} castShadow>
                  <boxGeometry args={[0.36, 0.65, 0.4]} />
                  <meshStandardMaterial color={horseColor} roughness={0.35} />
                </mesh>
                <mesh position={[0, 0.85, 0.72]} rotation={[0.4, 0, 0]} castShadow>
                  <boxGeometry args={[0.32, 0.35, 0.55]} />
                  <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.35} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function PirateShipRide() {
  const pendulumRef = useRef(null);

  useFrame((state) => {
    if (pendulumRef.current) {
      pendulumRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.15) * 0.62;
    }
  });

  return (
    <group position={[24, 0, -16]}>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[5.5, 0.4, 4.2]} position={[0, 0.4, 0]} />
        <CylinderCollider args={[7.8, 0.36]} position={[-3.2, 7.6, 2.5]} rotation={[0.18, 0, -0.22]} />
        <CylinderCollider args={[7.8, 0.36]} position={[3.2, 7.6, 2.5]} rotation={[0.18, 0, 0.22]} />
        <CylinderCollider args={[7.8, 0.36]} position={[-3.2, 7.6, -2.5]} rotation={[-0.18, 0, -0.22]} />
        <CylinderCollider args={[7.8, 0.36]} position={[3.2, 7.6, -2.5]} rotation={[-0.18, 0, 0.22]} />

        <mesh position={[0, 0.4, 0]} receiveShadow castShadow>
          <boxGeometry args={[11, 0.8, 8.4]} />
          <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.6} />
        </mesh>

        {[
          [-3.2, 7.6, 2.5, 0.18, -0.22],
          [3.2, 7.6, 2.5, 0.18, 0.22],
          [-3.2, 7.6, -2.5, -0.18, -0.22],
          [3.2, 7.6, -2.5, -0.18, 0.22],
        ].map(([x, y, z, rx, rz], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[rx, 0, rz]} castShadow>
            <cylinderGeometry args={[0.26, 0.36, 16, 12]} />
            <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} metalness={0.14} roughness={0.5} />
          </mesh>
        ))}

        {/* Top Pivot Crossbeam */}
        <mesh position={[0, 15.2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 6.4, 14]} />
          <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.3} />
        </mesh>
      </RigidBody>

      {/* Swinging Sunset Pirate Galleon */}
      <group ref={pendulumRef} position={[0, 15.2, 0]}>
        {[-2.2, 2.2].map((zOff, i) => (
          <mesh key={i} position={[0, -5.6, zOff]} castShadow>
            <cylinderGeometry args={[0.14, 0.14, 11.2, 8]} />
            <meshStandardMaterial color={SUNSET_COLORS.creamCard} />
          </mesh>
        ))}
        {/* Hull */}
        <mesh position={[0, -11.2, 0]} castShadow>
          <boxGeometry args={[9.5, 1.9, 3.2]} />
          <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.4} />
        </mesh>
        <mesh position={[0, -10.1, 0]} castShadow>
          <boxGeometry args={[10.4, 0.4, 3.5]} />
          <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} />
        </mesh>
        {/* Center Sail & Mast */}
        <mesh position={[0, -8.0, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 6.2, 10]} />
          <meshStandardMaterial color={SUNSET_COLORS.creamCard} />
        </mesh>
        <mesh position={[0, -7.2, 0.22]} castShadow>
          <boxGeometry args={[3.4, 2.8, 0.14]} />
          <meshStandardMaterial color={SUNSET_COLORS.hotPink} emissive={SUNSET_COLORS.hotPink} emissiveIntensity={0.22} />
        </mesh>
      </group>
    </group>
  );
}

function CarnivalBuildings() {
  const arcadeSignTex = useMemo(() => getNeonSignTexture('ARCADE HALL', 'RETRO & VR ZONE', SUNSET_COLORS.cyan), []);
  const fortuneSignTex = useMemo(() => getNeonSignTexture('FORTUNE TELLER', 'MYSTIC TENT', SUNSET_COLORS.sunnyGold), []);
  const stallTex = useMemo(() => getCarnivalStripeTexture(SUNSET_COLORS.hotPink, SUNSET_COLORS.creamCard), []);
  const boothTex = useMemo(() => getCarnivalStripeTexture(SUNSET_COLORS.electricViolet, SUNSET_COLORS.creamCard), []);
  const tentTex = useMemo(() => getCarnivalStripeTexture(SUNSET_COLORS.royalPurple, SUNSET_COLORS.sunnyGold), []);
  const woodTex = useMemo(() => getWoodPlankTexture(2), []);

  const crystalRef = useRef(null);
  const arcadeDetailsRef = useRef(null);
  const fortuneDetailsRef = useRef(null);
  const cullTimerRef = useRef(0);

  useFrame((state, delta) => {
    if (crystalRef.current) {
      crystalRef.current.rotation.y = state.clock.elapsedTime * 1.2;
      crystalRef.current.position.y = 2.0 + Math.sin(state.clock.elapsedTime * 2.5) * 0.18;
    }
    cullTimerRef.current += delta;
    if (cullTimerRef.current > 0.28) {
      cullTimerRef.current = 0;
      const p = useGameStore.getState().playerPos;
      if (arcadeDetailsRef.current) arcadeDetailsRef.current.visible = Math.hypot(p[0] + 26, p[2] - 28) < 95;
      if (fortuneDetailsRef.current) fortuneDetailsRef.current.visible = Math.hypot(p[0] - 28, p[2] - 2) < 95;
    }
  });

  return (
    <group>
      {/* Arcade Hall (Southwest Plaza) */}
      <group position={[-26, 0, 28]} rotation={[0, 0.45, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[5.5, 4.2, 4.5]} position={[0, 4.2, 0]} />
          <mesh position={[0, 4.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[11, 8.4, 9]} />
            <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.55} metalness={0.1} />
          </mesh>
          <mesh position={[0, 8.75, 0]} castShadow>
            <boxGeometry args={[11.6, 0.7, 9.6]} />
            <meshStandardMaterial color={SUNSET_COLORS.hotPink} emissive={SUNSET_COLORS.hotPink} emissiveIntensity={0.4} />
          </mesh>
        </RigidBody>
        <mesh position={[0, 6.4, 4.56]}>
          <planeGeometry args={[9.4, 2.2]} />
          <meshStandardMaterial map={arcadeSignTex} emissive="#FFFFFF" emissiveMap={arcadeSignTex} emissiveIntensity={0.95} />
        </mesh>
        {/* Exterior Glowing Arcade Cabinets (clickable -> opens Arcade Coding Profiles) */}
        <group ref={arcadeDetailsRef} userData={{ attractionId: 'arcade' }}>
          {[-2.8, 0, 2.8].map((ax, idx) => (
            <mesh key={idx} position={[ax, 1.3, 5.1]} castShadow>
              <boxGeometry args={[1.1, 2.5, 0.9]} />
              <meshStandardMaterial color={SUNSET_COLORS.cyan} emissive={SUNSET_COLORS.cyan} emissiveIntensity={0.55} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Fortune-Teller Tent (East Plaza) */}
      <group position={[28, 0, 2]}>
        <RigidBody type="fixed" colliders={false}>
          <CylinderCollider args={[2.5, 4.6]} position={[0, 2.5, 0]} />
          <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[4.5, 4.8, 5.0, 12]} />
            <meshStandardMaterial map={tentTex} roughness={0.65} />
          </mesh>
          <mesh position={[0, 7.2, 0]} castShadow>
            <coneGeometry args={[5.0, 4.6, 12]} />
            <meshStandardMaterial map={tentTex} roughness={0.6} />
          </mesh>
        </RigidBody>
        <mesh position={[0, 10.0, 0]}>
          <sphereGeometry args={[0.5, 14, 14]} />
          <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} emissive={SUNSET_COLORS.sunnyGold} emissiveIntensity={1.1} toneMapped={false} />
        </mesh>
        <mesh position={[0, 4.1, 4.6]} rotation={[-0.1, 0, 0]}>
          <planeGeometry args={[5.6, 1.35]} />
          <meshStandardMaterial map={fortuneSignTex} emissive="#FFFFFF" emissiveMap={fortuneSignTex} emissiveIntensity={0.9} />
        </mesh>
        {/* Floating Crystal Ball Table at Entrance (clicking opens Certifications floating cards) */}
        <group
          ref={fortuneDetailsRef}
          position={[0, 0, 5.8]}
          userData={{ attractionId: 'fortune', isCrystalBall: true }}
        >
          <mesh position={[0, 0.85, 0]} castShadow>
            <cylinderGeometry args={[0.7, 0.9, 1.7, 10]} />
            <meshStandardMaterial color={SUNSET_COLORS.royalPurple} />
          </mesh>
          <mesh ref={crystalRef} position={[0, 2.0, 0]}>
            <sphereGeometry args={[0.48, 16, 16]} />
            <meshStandardMaterial color={SUNSET_COLORS.cyan} emissive={SUNSET_COLORS.cyan} emissiveIntensity={1.25} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* Striped Food Stalls (Flanking South Promenade) */}
      {[
        { pos: [-14, 0, 28], rotY: 0.25, title: 'CANDY POP STALL' },
        { pos: [14, 0, 28], rotY: -0.25, title: 'SUNSET SNACKS' },
      ].map((stall, idx) => {
        const sign = getNeonSignTexture(stall.title, 'TREATS & DRINKS', SUNSET_COLORS.sunnyGold);
        return (
          <group key={idx} position={stall.pos} rotation={[0, stall.rotY, 0]}>
            <RigidBody type="fixed" colliders={false}>
              <CuboidCollider args={[3.2, 2.4, 2.4]} position={[0, 2.4, 0]} />
              <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
                <boxGeometry args={[6.2, 2.4, 4.4]} />
                <meshStandardMaterial map={woodTex} color={SUNSET_COLORS.creamCard} roughness={0.65} />
              </mesh>
              {/* Striped Canopy Tent Roof */}
              <mesh position={[0, 4.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
                <coneGeometry args={[4.8, 2.5, 4]} />
                <meshStandardMaterial map={stallTex} roughness={0.55} />
              </mesh>
              {/* Corner Awning Poles */}
              {[
                [-2.8, 2.1],
                [2.8, 2.1],
              ].map(([px, pz], k) => (
                <mesh key={k} position={[px, 2.6, pz]} castShadow>
                  <cylinderGeometry args={[0.1, 0.1, 3.2, 8]} />
                  <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} metalness={0.15} roughness={0.5} />
                </mesh>
              ))}
            </RigidBody>
            <mesh position={[0, 3.25, 2.35]}>
              <planeGeometry args={[4.6, 1.1]} />
              <meshStandardMaterial map={sign} emissive="#FFFFFF" emissiveMap={sign} emissiveIntensity={0.85} />
            </mesh>
          </group>
        );
      })}

      {/* Carnival Game Booths (Mid-Park North Flanks) */}
      {[
        { pos: [-16, 0, -6], rotY: 0.35, title: 'RING TOSS' },
        { pos: [16, 0, -6], rotY: -0.35, title: 'PRIZE BOOTH' },
      ].map((booth, idx) => {
        const sign = getNeonSignTexture(booth.title, 'CARNIVAL GAMES', SUNSET_COLORS.hotPink);
        return (
          <group key={idx} position={booth.pos} rotation={[0, booth.rotY, 0]}>
            <RigidBody type="fixed" colliders={false}>
              <CuboidCollider args={[3.0, 2.3, 2.2]} position={[0, 2.3, 0]} />
              <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
                <boxGeometry args={[5.8, 2.3, 4.0]} />
                <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.55} />
              </mesh>
              <mesh position={[0, 3.9, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
                <coneGeometry args={[4.5, 2.2, 4]} />
                <meshStandardMaterial map={boothTex} roughness={0.55} />
              </mesh>
            </RigidBody>
            <mesh position={[0, 3.05, 2.1]}>
              <planeGeometry args={[4.4, 1.0]} />
              <meshStandardMaterial map={sign} emissive="#FFFFFF" emissiveMap={sign} emissiveIntensity={0.85} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export default function ParkRidesAndStructures() {
  return (
    <group>
      <EntranceArchway />
      <AchievementsWall />
      <FerrisWheel />
      <SunsetCarousel />
      <PirateShipRide />
      <Suspense fallback={null}>
        <LazyDropTowerRide />
        <LazyRollerCoaster />
        <LazyBumperArenaRide />
        <LazyGoKartRide />
      </Suspense>
      <Detailed distances={[0, 72]}>
        <CarnivalBuildings />
        <group>
          {/* Lightweight LOD far-distance proxy silhouettes */}
          <mesh position={[-22, 2.2, 32]}>
            <boxGeometry args={[12, 4.4, 8]} />
            <meshBasicMaterial color={SUNSET_COLORS.royalPurple} />
          </mesh>
          <mesh position={[20, 2.2, 28]}>
            <cylinderGeometry args={[4.5, 5, 4.4, 8]} />
            <meshBasicMaterial color={SUNSET_COLORS.electricViolet} />
          </mesh>
        </group>
      </Detailed>
    </group>
  );
}
