import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { SUNSET_COLORS } from '../../theme';
import { useGameStore } from '../../store/gameStore';
import { rideRuntime } from './rideRuntime';
import { getNeonSignTexture } from '../../utils/proceduralTextures';
import { playSound } from '../../utils/soundEngine';

const TRACK_CENTER = [36, 0, -24];
const RX = 11.5;
const RZ = 13.5;

const CHECKPOINT_ANGLES = [Math.PI * 0.5, Math.PI, Math.PI * 1.5, Math.PI * 2];

export default function GoKartRide() {
  const gokartTex = useMemo(
    () => getNeonSignTexture('GO-KART SPEEDWAY · ACHIEVEMENT 04', '1-LAP TWILIGHT RACE', SUNSET_COLORS.sunnyGold),
    []
  );

  const screen = useGameStore((s) => s.screen);
  const gokartPhase = useGameStore((s) => s.gokartPhase);
  const gokartRunId = useGameStore((s) => s.gokartRunId);

  const playerKartRef = useRef(null);
  const aiKartRefs = [useRef(null), useRef(null), useRef(null)];
  const keysRef = useRef({});

  // Player angle around track [0..2PI] and radial offset
  const playerRaceRef = useRef({
    x: TRACK_CENTER[0],
    z: TRACK_CENTER[2] + RZ,
    yaw: Math.PI / 2,
    speed: 0,
    nextCheckpointIdx: 0,
    prevTheta: 0,
    progressTheta: 0,
  });

  const aiProgressRef = useRef([0.08, 0.04, 0.0]);
  const telemetryRef = useRef(0);

  useEffect(() => {
    const down = (e) => {
      keysRef.current[e.code] = true;
    };
    const up = (e) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  // Reset & 3-2-1 countdown when boarding Go-Kart race
  useEffect(() => {
    playerRaceRef.current = {
      x: TRACK_CENTER[0],
      z: TRACK_CENTER[2] + RZ,
      yaw: Math.PI / 2,
      speed: 0,
      nextCheckpointIdx: 0,
      prevTheta: 0,
      progressTheta: 0,
    };
    aiProgressRef.current = [0.06, 0.03, 0.01];
    rideRuntime.kartPos.set(TRACK_CENTER[0], 0.45, TRACK_CENTER[2] + RZ);
    rideRuntime.kartYaw = Math.PI / 2;

    if (screen !== 'gokart_ride' || gokartPhase !== 'countdown') return;

    useGameStore.getState().setGoKartCountdown(3);
    const t2 = setTimeout(() => useGameStore.getState().setGoKartCountdown(2), 750);
    const t1 = setTimeout(() => useGameStore.getState().setGoKartCountdown(1), 1500);
    const tGo = setTimeout(() => {
      const st = useGameStore.getState();
      if (st.screen === 'gokart_ride') {
        st.setGoKartCountdown(0);
        st.setGoKartPhase('racing');
        playSound('crowdCheer', st.soundEnabled);
      }
    }, 2200);

    return () => {
      clearTimeout(t2);
      clearTimeout(t1);
      clearTimeout(tGo);
    };
  }, [screen, gokartPhase, gokartRunId]);

  useFrame((state, delta) => {
    const store = useGameStore.getState();
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const isRacing = store.screen === 'gokart_ride' && store.gokartPhase === 'racing';

    if (isRacing) {
      const keys = keysRef.current;
      const throttle =
        (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
        (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
      const steer =
        (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) -
        (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);

      const pr = playerRaceRef.current;
      if (throttle !== 0) {
        pr.speed = THREE.MathUtils.clamp(pr.speed + throttle * 16.5 * dt, -6, 17.5);
      } else {
        pr.speed *= Math.exp(-dt * 2.4);
      }

      const steerFactor = Math.abs(pr.speed) > 0.6 ? Math.sign(pr.speed) : 1;
      pr.yaw += steer * steerFactor * dt * 2.35;

      pr.x += Math.sin(pr.yaw) * pr.speed * dt;
      pr.z += Math.cos(pr.yaw) * pr.speed * dt;

      // Soft guardrail clamping so kart stays on oval track cleanly
      const relX = (pr.x - TRACK_CENTER[0]) / RX;
      const relZ = (pr.z - TRACK_CENTER[2]) / RZ;
      const rNorm = Math.hypot(relX, relZ);
      if (rNorm > 1.24 || rNorm < 0.76) {
        const clamped = THREE.MathUtils.clamp(rNorm, 0.77, 1.23);
        const angle = Math.atan2(relX, relZ);
        pr.x = TRACK_CENTER[0] + Math.sin(angle) * RX * clamped;
        pr.z = TRACK_CENTER[2] + Math.cos(angle) * RZ * clamped;
        pr.speed *= 0.86;
      }

      // Track angular progress [0..2PI] starting from south gantry theta = 0 (CCW around +X)
      const dx = (pr.x - TRACK_CENTER[0]) / RX;
      const dz = (pr.z - TRACK_CENTER[2]) / RZ;
      let theta = Math.atan2(dx, dz); // 0 at south +Z, PI/2 at east +X
      if (theta < 0) theta += Math.PI * 2;

      // Update continuous unwrapped theta so checkpoint order cannot skip backwards
      let diff = theta - pr.prevTheta;
      if (diff < -Math.PI) diff += Math.PI * 2;
      if (diff > Math.PI) diff -= Math.PI * 2;
      pr.progressTheta = Math.max(0, pr.progressTheta + diff);
      pr.prevTheta = theta;

      const playerProgress = pr.progressTheta / (Math.PI * 2);

      // Sequential Checkpoints (4 around oval)
      const targetCP = (pr.nextCheckpointIdx + 1) * 0.25;
      if (playerProgress >= targetCP - 0.04) {
        pr.nextCheckpointIdx += 1;
        playSound('checkpoint', store.soundEnabled);
        if (pr.nextCheckpointIdx >= 4) {
          store.finishGoKartRace();
          return;
        }
      }

      // Rubber-Band AI Karts: adjust AI speeds relative to playerProgress so race stays competitive & always finishable
      aiProgressRef.current.forEach((aiP, idx) => {
        const baseSpeed = 0.088 + idx * 0.008;
        const lead = aiP - playerProgress;
        const rubberBand = THREE.MathUtils.clamp(-lead * 0.11, -0.04, 0.045);
        aiProgressRef.current[idx] = Math.min(1.15, aiP + Math.max(0.035, baseSpeed + rubberBand) * dt);
      });

      // Update HUD checkpoint & live rank throttled
      telemetryRef.current += dt;
      if (telemetryRef.current > 0.08) {
        telemetryRef.current = 0;
        const aheadCount = aiProgressRef.current.filter((p) => p > playerProgress).length;
        store.setGoKartTelemetry(pr.nextCheckpointIdx, aheadCount + 1);
      }

      if (playerKartRef.current) {
        playerKartRef.current.position.set(pr.x, 0.45, pr.z);
        playerKartRef.current.rotation.y = pr.yaw;
      }
      rideRuntime.kartPos.set(pr.x, 0.45, pr.z);
      rideRuntime.kartYaw = pr.yaw;

      aiProgressRef.current.forEach((pFrac, idx) => {
        const laneScale = 0.9 + idx * 0.09;
        const ang = pFrac * Math.PI * 2;
        const x = TRACK_CENTER[0] + Math.sin(ang) * RX * laneScale;
        const z = TRACK_CENTER[2] + Math.cos(ang) * RZ * laneScale;
        const nextAng = ang + 0.05;
        const nx = TRACK_CENTER[0] + Math.sin(nextAng) * RX * laneScale;
        const nz = TRACK_CENTER[2] + Math.cos(nextAng) * RZ * laneScale;
        const kRef = aiKartRefs[idx].current;
        if (kRef) {
          kRef.position.set(x, 0.45, z);
          kRef.lookAt(nx, 0.45, nz);
        }
      });
    } else {
      // Passive ambient showcase karts looping outside race
      aiKartRefs.forEach((refObj, idx) => {
        const ang = t * (0.45 + idx * 0.06) + idx * 2.1;
        const lane = 0.9 + idx * 0.09;
        const x = TRACK_CENTER[0] + Math.sin(ang) * RX * lane;
        const z = TRACK_CENTER[2] + Math.cos(ang) * RZ * lane;
        const nx = TRACK_CENTER[0] + Math.sin(ang + 0.05) * RX * lane;
        const nz = TRACK_CENTER[2] + Math.cos(ang + 0.05) * RZ * lane;
        if (refObj.current) {
          refObj.current.position.set(x, 0.45, z);
          refObj.current.lookAt(nx, 0.45, nz);
        }
      });
    }
  });

  const isPlayerInRace = screen === 'gokart_ride';
  const currentCheckpoint = useGameStore((s) => s.gokartCheckpoint);

  return (
    <group userData={{ attractionId: 'gokart' }}>
      {/* Start / Finish Gantry Arch at South Straight [36, 0, -24 + RZ] */}
      <RigidBody type="fixed" colliders={false} position={[TRACK_CENTER[0], 0, TRACK_CENTER[2] + RZ]}>
        <CuboidCollider args={[0.45, 3.5, 0.45]} position={[-4.5, 3.5, 0]} />
        <CuboidCollider args={[0.45, 3.5, 0.45]} position={[4.5, 3.5, 0]} />
        <CuboidCollider args={[5.2, 0.65, 0.8]} position={[0, 7.2, 0]} />

        <mesh position={[-4.5, 3.5, 0]} castShadow>
          <boxGeometry args={[0.7, 7, 0.7]} />
          <meshStandardMaterial color={SUNSET_COLORS.creamCard} />
        </mesh>
        <mesh position={[4.5, 3.5, 0]} castShadow>
          <boxGeometry args={[0.7, 7, 0.7]} />
          <meshStandardMaterial color={SUNSET_COLORS.creamCard} />
        </mesh>
        <mesh position={[0, 7.2, 0]} castShadow>
          <boxGeometry args={[10.4, 1.4, 1.4]} />
          <meshStandardMaterial color={SUNSET_COLORS.electricViolet} />
        </mesh>
        <mesh position={[0, 7.2, 0.75]}>
          <planeGeometry args={[8.8, 1.15]} />
          <meshStandardMaterial map={gokartTex} emissive="#FFFFFF" emissiveMap={gokartTex} emissiveIntensity={0.9} />
        </mesh>
      </RigidBody>

      {/* Oval Asphalt Loop & Neon Sunset Curbs */}
      <group position={TRACK_CENTER} scale={[RX / 10, 1, RZ / 10]}>
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[7.4, 12.6, 56]} />
          <meshStandardMaterial color="#3B1D68" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[12.5, 13.0, 56]} />
          <meshStandardMaterial color={SUNSET_COLORS.coral} emissive={SUNSET_COLORS.hotPink} emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[7.0, 7.45, 56]} />
          <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} emissive={SUNSET_COLORS.sunnyGold} emissiveIntensity={0.65} />
        </mesh>
      </group>

      {/* 4 Glowing Checkpoint Gates Around Circuit during Race */}
      {isPlayerInRace &&
        CHECKPOINT_ANGLES.map((ang, idx) => {
          const cx = TRACK_CENTER[0] + Math.sin(ang) * RX;
          const cz = TRACK_CENTER[2] + Math.cos(ang) * RZ;
          const activeNext = idx === currentCheckpoint;
          const cleared = idx < currentCheckpoint;
          return (
            <group key={idx} position={[cx, 2.2, cz]} rotation={[0, ang + Math.PI / 2, 0]}>
              <mesh>
                <torusGeometry args={[2.8, 0.14, 10, 28, Math.PI]} />
                <meshStandardMaterial
                  color={cleared ? SUNSET_COLORS.aquaTeal : activeNext ? SUNSET_COLORS.sunnyGold : SUNSET_COLORS.hotPink}
                  emissive={cleared ? SUNSET_COLORS.aquaTeal : activeNext ? SUNSET_COLORS.sunnyGold : SUNSET_COLORS.hotPink}
                  emissiveIntensity={activeNext ? 1.4 : 0.45}
                  toneMapped={false}
                />
              </mesh>
            </group>
          );
        })}

      {/* Player Kart */}
      {isPlayerInRace && (
        <group ref={playerKartRef} position={[TRACK_CENTER[0], 0.45, TRACK_CENTER[2] + RZ]}>
          <mesh castShadow>
            <boxGeometry args={[1.35, 0.55, 2.2]} />
            <meshStandardMaterial color={SUNSET_COLORS.royalPurple} emissive={SUNSET_COLORS.cyan} emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0, 0.52, -0.2]}>
            <sphereGeometry args={[0.25, 12, 12]} />
            <meshStandardMaterial color="#FFFAF5" />
          </mesh>
        </group>
      )}

      {/* 3 AI Karts */}
      {[SUNSET_COLORS.hotPink, SUNSET_COLORS.cyan, SUNSET_COLORS.sunnyGold].map((col, idx) => (
        <group key={idx} ref={aiKartRefs[idx]}>
          <mesh castShadow>
            <boxGeometry args={[1.2, 0.5, 2.0]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.45} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
