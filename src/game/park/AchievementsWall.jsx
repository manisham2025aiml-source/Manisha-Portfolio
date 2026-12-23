import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { SUNSET_COLORS } from '../../theme';
import { useGameStore } from '../../store/gameStore';
import { achievementsData } from '../../data/achievements';
import { getNeonSignTexture } from '../../utils/proceduralTextures';

function GoldTrophyMesh({ unlocked, color, idx }) {
  const cupRef = useRef(null);

  useFrame((state) => {
    if (cupRef.current) {
      cupRef.current.rotation.y = state.clock.elapsedTime * 1.1 + idx;
      cupRef.current.position.y = 2.05 + Math.sin(state.clock.elapsedTime * 2.4 + idx) * 0.1;
    }
  });

  return (
    <group ref={cupRef} position={[0, 2.05, 0]}>
      {/* Trophy Cup */}
      <mesh castShadow>
        <cylinderGeometry args={[0.36, 0.16, 0.58, 12]} />
        <meshStandardMaterial
          color={unlocked ? SUNSET_COLORS.sunnyGold : '#9333EA'}
          emissive={unlocked ? color : '#7C3AED'}
          emissiveIntensity={unlocked ? 0.85 : 0.15}
          metalness={unlocked ? 0.75 : 0.2}
          roughness={unlocked ? 0.2 : 0.7}
          wireframe={!unlocked}
        />
      </mesh>
      {/* Stem & Base */}
      <mesh position={[0, -0.38, 0]}>
        <cylinderGeometry args={[0.1, 0.26, 0.24, 12]} />
        <meshStandardMaterial
          color={unlocked ? SUNSET_COLORS.sunnyGold : '#7C3AED'}
          wireframe={!unlocked}
        />
      </mesh>
      {unlocked && (
        <mesh position={[0, 0.45, 0]}>
          <octahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial color="#FFFFFF" emissive={SUNSET_COLORS.sunnyGold} emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Achievements Wall Monument sitting proudly beside the Central Plaza Fountain:
 * displays 4 Gold Trophy pedestals updating live as Achievement Rides are unlocked.
 */
export default function AchievementsWall() {
  const unlocked = useGameStore((s) => s.unlockedAchievements);

  const wallSignTex = useMemo(
    () =>
      getNeonSignTexture(
        'ACHIEVEMENTS WALL',
        `GOLD TROPHIES (${unlocked.length} / 4 COLLECTED)`,
        SUNSET_COLORS.sunnyGold
      ),
    [unlocked.length]
  );

  return (
    <group
      position={[10.2, 0, 14]}
      rotation={[0, -Math.PI * 0.5, 0]}
      userData={{ attractionId: 'achievements_wall' }}
    >
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[5.2, 2.2, 0.9]} position={[0, 2.2, 0]} />

        {/* Cream & Purple Monument Wall */}
        <mesh position={[0, 2.0, -0.35]} castShadow receiveShadow>
          <boxGeometry args={[10.4, 4.0, 0.7]} />
          <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.7, 0.25]} castShadow receiveShadow>
          <boxGeometry args={[10.6, 1.4, 1.3]} />
          <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.55} />
        </mesh>
      </RigidBody>

      {/* Top Marquee Signboard */}
      <mesh position={[0, 4.75, 0]}>
        <boxGeometry args={[8.4, 1.5, 0.35]} />
        <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} roughness={0.45} metalness={0.15} />
      </mesh>
      <mesh position={[0, 4.75, 0.2]}>
        <planeGeometry args={[8.0, 1.28]} />
        <meshStandardMaterial map={wallSignTex} emissive="#FFFFFF" emissiveMap={wallSignTex} emissiveIntensity={0.95} />
      </mesh>

      {/* 4 Gold Trophy Pedestals */}
      {achievementsData.medals.map((m, idx) => {
        const isUnlocked = unlocked.includes(m.id);
        const xOff = -3.45 + idx * 2.3;
        return (
          <group key={m.id} position={[xOff, 0, 0.35]}>
            <mesh position={[0, 1.48, 0]} castShadow>
              <cylinderGeometry args={[0.55, 0.65, 0.16, 16]} />
              <meshStandardMaterial
                color={isUnlocked ? SUNSET_COLORS.sunnyGold : SUNSET_COLORS.creamCard}
                emissive={isUnlocked ? m.color : '#000000'}
                emissiveIntensity={isUnlocked ? 0.5 : 0}
              />
            </mesh>
            <GoldTrophyMesh unlocked={isUnlocked} color={m.color} idx={idx} />
          </group>
        );
      })}
    </group>
  );
}
