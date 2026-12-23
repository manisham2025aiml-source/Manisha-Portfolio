import { useMemo } from 'react';
import { Sparkles } from '@react-three/drei';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import { QUALITY_PRESETS, SUNSET_COLORS } from '../theme';
import {
  getParkGroundTexture,
  getSandalCreamBumpTexture,
  getSandalCreamTileTexture,
} from '../utils/proceduralTextures';

const PLAZA_MARKERS = [
  [-11, -11],
  [11, -11],
  [-11, 11],
  [11, 11],
  [-7.5, -30],
  [7.5, -30],
  [-7.5, 30],
  [7.5, 30],
  [-30, -7.5],
  [-30, 7.5],
  [30, -7.5],
  [30, 7.5],
];

export default function GroundPlane({ quality }) {
  const preset = QUALITY_PRESETS[quality] || QUALITY_PRESETS.medium;

  const textures = useMemo(
    () => ({
      groundMap: getParkGroundTexture(28),
      avenueMap: getSandalCreamTileTexture(4, 28),
      avenueBump: getSandalCreamBumpTexture(4, 28),
      crossMap: getSandalCreamTileTexture(28, 4),
      crossBump: getSandalCreamBumpTexture(28, 4),
      plazaMap: getSandalCreamTileTexture(10, 10),
      plazaBump: getSandalCreamBumpTexture(10, 10),
    }),
    []
  );

  return (
    <group>
      {/* Solid Rapier Ground Floor (140m x 140m park courtyard) */}
      <RigidBody type="fixed" friction={1.0} restitution={0} colliders={false}>
        <CuboidCollider args={[70, 0.6, 70]} position={[0, -0.6, 0]} />
        <mesh position={[0, -0.35, 0]} receiveShadow>
          <boxGeometry args={[140, 0.7, 140]} />
          <meshStandardMaterial
            map={textures.groundMap}
            color="#F5E6F3"
            roughness={0.94}
            metalness={0.02}
          />
        </mesh>
      </RigidBody>

      {/* North-South Sandal-Cream Tiled Main Avenue */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]} receiveShadow>
        <planeGeometry args={[11, 134]} />
        <meshStandardMaterial
          map={textures.avenueMap}
          bumpMap={textures.avenueBump}
          bumpScale={0.04}
          color={SUNSET_COLORS.creamCard}
          roughness={0.68}
          metalness={0.08}
        />
      </mesh>

      {/* East-West Sandal-Cream Tiled Cross Path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]} receiveShadow>
        <planeGeometry args={[134, 11]} />
        <meshStandardMaterial
          map={textures.crossMap}
          bumpMap={textures.crossBump}
          bumpScale={0.04}
          color={SUNSET_COLORS.creamCard}
          roughness={0.68}
          metalness={0.08}
        />
      </mesh>

      {/* Raised Central Sandal-Cream Circular Plaza */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[16, 16.4, 0.08, 48]} />
        <meshStandardMaterial
          map={textures.plazaMap}
          bumpMap={textures.plazaBump}
          bumpScale={0.05}
          color={SUNSET_COLORS.creamCard}
          roughness={0.62}
          metalness={0.1}
        />
      </mesh>

      {/* Purple/Gold Plaza Inlay Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.075, 0]} receiveShadow>
        <ringGeometry args={[14.8, 15.6, 64]} />
        <meshStandardMaterial
          color={SUNSET_COLORS.royalPurple}
          emissive={SUNSET_COLORS.hotPink}
          emissiveIntensity={0.24}
          roughness={0.45}
          metalness={0.3}
        />
      </mesh>

      {/* Plaza Corner Lamp Bollards — Explicit CylinderCollider avoids tiny geometry collider bugs */}
      {PLAZA_MARKERS.map(([x, z], idx) => (
        <RigidBody key={idx} type="fixed" position={[x, 0, z]} colliders={false}>
          <CylinderCollider args={[1.05, 0.34]} position={[0, 1.05, 0]} />
          <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.24, 0.34, 1.8, 12]} />
            <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.65} />
          </mesh>
          <mesh position={[0, 1.86, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.28, 0.16, 12]} />
            <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.4} metalness={0.35} />
          </mesh>
          <mesh position={[0, 2.08, 0]}>
            <sphereGeometry args={[0.22, 16, 16]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? SUNSET_COLORS.sunnyGold : SUNSET_COLORS.hotPink}
              emissive={idx % 2 === 0 ? SUNSET_COLORS.sunnyGold : SUNSET_COLORS.hotPink}
              emissiveIntensity={0.9}
              toneMapped={false}
            />
          </mesh>
        </RigidBody>
      ))}

      {/* Sunset Golden Horizon Sparkles */}
      {preset.sparkleCount > 0 && (
        <Sparkles
          count={preset.sparkleCount}
          scale={[65, 16, 65]}
          position={[0, 7, 0]}
          size={2.2}
          speed={0.28}
          color={SUNSET_COLORS.sunnyGold}
        />
      )}
    </group>
  );
}
