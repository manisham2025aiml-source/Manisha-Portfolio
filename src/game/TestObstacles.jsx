import { useMemo } from 'react';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import { SUNSET_COLORS } from '../theme';
import { getSandalCreamTileTexture } from '../utils/proceduralTextures';

export const TEST_POLES = [
  { id: 'pole-nw', pos: [-16, 0, -14], height: 17, color: SUNSET_COLORS.hotPink },
  { id: 'pole-ne', pos: [16, 0, -14], height: 17, color: SUNSET_COLORS.sunnyGold },
  { id: 'pole-far-w', pos: [-22, 0, -34], height: 21, color: SUNSET_COLORS.cyan },
  { id: 'pole-far-e', pos: [22, 0, -34], height: 21, color: SUNSET_COLORS.hotPink },
  { id: 'pole-south-w', pos: [-16, 0, 14], height: 15, color: SUNSET_COLORS.sunnyGold },
  { id: 'pole-south-e', pos: [16, 0, 14], height: 15, color: SUNSET_COLORS.aquaTeal },
];

export const TEST_PLATFORMS = [
  { id: 'plat-low', pos: [-24, 4.5, 0], size: [9, 0.9, 9], accent: SUNSET_COLORS.hotPink },
  { id: 'plat-mid', pos: [24, 8.2, -2], size: [10, 0.9, 10], accent: SUNSET_COLORS.cyan },
  { id: 'plat-high', pos: [0, 12.5, -28], size: [12, 1.0, 10], accent: SUNSET_COLORS.sunnyGold },
];

export const TEST_WALLS = [
  { id: 'wall-west', pos: [-34, 5.5, -18], size: [1.4, 11, 16], rotY: 0.25, accent: SUNSET_COLORS.royalPurple },
  { id: 'wall-east', pos: [34, 5.5, -18], size: [1.4, 11, 16], rotY: -0.25, accent: SUNSET_COLORS.hotPink },
  { id: 'wall-north', pos: [0, 5.5, -48], size: [20, 11, 1.5], rotY: 0, accent: SUNSET_COLORS.electricViolet },
];

export const SWING_ASSIST_ANCHORS = [
  ...TEST_POLES.map((p) => ({
    id: p.id,
    label: 'Swing Pole Top',
    pos: [p.pos[0], p.height - 0.8, p.pos[2]],
    assistPx: 68,
  })),
  ...TEST_PLATFORMS.map((pl) => ({
    id: pl.id,
    label: 'Elevated Platform',
    pos: [pl.pos[0], pl.pos[1] + pl.size[1] * 0.5, pl.pos[2]],
    assistPx: 54,
  })),
];

export default function TestObstacles() {
  const tileTex = useMemo(() => getSandalCreamTileTexture(2, 2), []);

  return (
    <group>
      {/* Temporary Tall Swing Poles */}
      {TEST_POLES.map((pole) => (
        <RigidBody key={pole.id} type="fixed" position={pole.pos} colliders={false}>
          <CylinderCollider args={[0.5, 1.1]} position={[0, 0.5, 0]} />
          <CylinderCollider args={[pole.height / 2, 0.34]} position={[0, pole.height / 2, 0]} />

          <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.9, 1.15, 1.0, 16]} />
            <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.35} metalness={0.4} />
          </mesh>

          <mesh position={[0, pole.height / 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.26, 0.34, pole.height, 16]} />
            <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.3} metalness={0.45} />
          </mesh>

          <mesh position={[0, pole.height - 1.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.05, 0.08, 12, 28]} />
            <meshStandardMaterial
              color={pole.color}
              emissive={pole.color}
              emissiveIntensity={1.15}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, pole.height + 0.35, 0]}>
            <sphereGeometry args={[0.55, 18, 18]} />
            <meshStandardMaterial
              color={SUNSET_COLORS.sunnyGold}
              emissive={SUNSET_COLORS.sunnyGold}
              emissiveIntensity={1.2}
              toneMapped={false}
            />
          </mesh>
        </RigidBody>
      ))}

      {/* Temporary Elevated Parkour Platforms */}
      {TEST_PLATFORMS.map((plat) => (
        <RigidBody key={plat.id} type="fixed" position={plat.pos} colliders={false}>
          <CuboidCollider args={[plat.size[0] / 2, plat.size[1] / 2, plat.size[2] / 2]} />
          <CylinderCollider args={[plat.pos[1] / 2, 0.85]} position={[0, -plat.pos[1] / 2, 0]} />

          <mesh castShadow receiveShadow>
            <boxGeometry args={plat.size} />
            <meshStandardMaterial
              map={tileTex}
              color={SUNSET_COLORS.creamCard}
              roughness={0.55}
              metalness={0.15}
            />
          </mesh>
          <mesh position={[0, -plat.size[1] * 0.45, 0]}>
            <boxGeometry args={[plat.size[0] + 0.16, 0.16, plat.size[2] + 0.16]} />
            <meshStandardMaterial
              color={plat.accent}
              emissive={plat.accent}
              emissiveIntensity={0.8}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, -plat.pos[1] / 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.65, 0.9, plat.pos[1], 14]} />
            <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.45} metalness={0.35} />
          </mesh>
        </RigidBody>
      ))}

      {/* Temporary Tall Walls (for Wall Web-Zip & Camera Wall-Collision Testing) */}
      {TEST_WALLS.map((wall) => (
        <RigidBody
          key={wall.id}
          type="fixed"
          position={wall.pos}
          rotation={[0, wall.rotY, 0]}
          colliders={false}
        >
          <CuboidCollider args={[wall.size[0] / 2, wall.size[1] / 2, wall.size[2] / 2]} />

          <mesh castShadow receiveShadow>
            <boxGeometry args={wall.size} />
            <meshStandardMaterial
              map={tileTex}
              color={SUNSET_COLORS.creamCard}
              roughness={0.62}
              metalness={0.08}
            />
          </mesh>
          <mesh position={[0, wall.size[1] / 2 + 0.2, 0]} castShadow>
            <boxGeometry args={[wall.size[0] + 0.25, 0.4, wall.size[2] + 0.25]} />
            <meshStandardMaterial
              color={wall.accent}
              emissive={wall.accent}
              emissiveIntensity={0.55}
              roughness={0.3}
            />
          </mesh>
        </RigidBody>
      ))}
    </group>
  );
}
