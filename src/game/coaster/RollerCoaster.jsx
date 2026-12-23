import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Line, Trail } from '@react-three/drei';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { SUNSET_COLORS } from '../../theme';
import { useGameStore } from '../../store/gameStore';
import { buildCoasterTrackData } from './coasterTrack';
import { coasterRuntime } from './coasterRuntime';
import { getCreamSignboardTexture, getNeonSignTexture } from '../../utils/proceduralTextures';
import { playSound, setWindRush } from '../../utils/soundEngine';

const CAR_OFFSETS = [0, -0.014, -0.028];
const NO_RAYCAST = () => null;

function CoasterCar({ index, isLead, lapBarOpenRef, sittingVisible }) {
  const barRef = useRef(null);

  useFrame((_, delta) => {
    if (barRef.current) {
      const targetAngle = lapBarOpenRef.current ? 0.85 : 0.05;
      barRef.current.rotation.x = THREE.MathUtils.damp(barRef.current.rotation.x, targetAngle, 8, delta);
    }
  });

  const bodyColor = index === 0 ? SUNSET_COLORS.electricViolet : index === 1 ? SUNSET_COLORS.hotPink : SUNSET_COLORS.royalPurple;

  return (
    <group>
      {/* Glossy Violet & Pink Car Shell */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[1.45, 0.72, 2.3]} />
        <meshStandardMaterial
          color={bodyColor}
          emissive={bodyColor}
          emissiveIntensity={0.2}
          roughness={0.42}
          metalness={0.14}
        />
      </mesh>
      {/* Front Nose Fairing */}
      {isLead && (
        <mesh position={[0, 0.42, 1.32]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <coneGeometry args={[0.72, 0.85, 8]} />
          <meshStandardMaterial color={SUNSET_COLORS.hotPink} roughness={0.42} metalness={0.12} />
        </mesh>
      )}
      {/* Cushion Seat */}
      <mesh position={[0, 0.56, -0.15]}>
        <boxGeometry args={[1.05, 0.25, 1.35]} />
        <meshStandardMaterial color={SUNSET_COLORS.midnightPurple} roughness={0.7} />
      </mesh>
      {/* Animated White Lap Bar */}
      <group position={[0, 0.82, 0.48]} ref={barRef}>
        <mesh position={[0, 0.14, -0.25]}>
          <boxGeometry args={[1.18, 0.1, 0.1]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
        </mesh>
        {[-0.54, 0.54].map((xSide, k) => (
          <mesh key={k} position={[xSide, 0.06, -0.12]}>
            <boxGeometry args={[0.09, 0.24, 0.35]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
          </mesh>
        ))}
      </group>

      {/* Seated 3D Web-Slinger Passenger (shown only while player boards lead cart) */}
      {isLead && sittingVisible && (
        <group position={[0, 0.92, -0.15]}>
          {/* Suit Torso */}
          <mesh position={[0, 0.32, 0]} castShadow>
            <capsuleGeometry args={[0.24, 0.36, 6, 10]} />
            <meshPhysicalMaterial color="#FFFAF5" emissive={SUNSET_COLORS.hotPink} emissiveIntensity={0.14} clearcoat={0.7} />
          </mesh>
          {/* Royal Purple Suit Shoulders & Head */}
          <mesh position={[0, 0.72, 0.04]} castShadow>
            <sphereGeometry args={[0.21, 14, 14]} />
            <meshPhysicalMaterial color={SUNSET_COLORS.royalPurple} clearcoat={0.85} roughness={0.2} />
          </mesh>
          {/* Glowing Aqua Eyes */}
          {[-0.08, 0.08].map((ex, i) => (
            <mesh key={i} position={[ex, 0.75, 0.22]}>
              <boxGeometry args={[0.065, 0.028, 0.04]} />
              <meshBasicMaterial color={SUNSET_COLORS.cyan} toneMapped={false} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

export default function RollerCoaster() {
  const { camera, gl } = useThree();
  const track = useMemo(() => buildCoasterTrackData(), []);

  const tiesRef = useRef(null);
  const railLightsRef = useRef(null);
  const gateRef = useRef(null);
  const carRefs = [useRef(null), useRef(null), useRef(null)];
  const ringRefs = useRef([]);

  const lapBarOpenRef = useRef(true);
  const progressRef = useRef(0);
  const clackTimerRef = useRef(0);
  const telemetryTimerRef = useRef(0);
  const crowdCueRef = useRef({ drop: false, loop: false });
  const pointerDownRef = useRef({ x: 0, y: 0 });
  const webRaycaster = useMemo(() => new THREE.Raycaster(), []);

  const [collectedRingIds, setCollectedRingIds] = useState([]);
  const [rideWebRope, setRideWebRope] = useState(null);

  const screen = useGameStore((s) => s.screen);
  const coasterPhase = useGameStore((s) => s.coasterPhase);
  const coasterRunId = useGameStore((s) => s.coasterRunId);

  // Geometries for dual glossy violet rails and central spine
  const railGeos = useMemo(() => {
    return {
      left: new THREE.TubeGeometry(track.leftRailCurve, 320, 0.11, 10, true),
      right: new THREE.TubeGeometry(track.rightRailCurve, 320, 0.11, 10, true),
      spine: new THREE.TubeGeometry(track.spineCurve, 260, 0.18, 8, true),
    };
  }, [track]);

  const stationSignTex = useMemo(
    () =>
      getCreamSignboardTexture(
        'ROLLER COASTER · ACHIEVEMENT 01',
        'PRESS E OR CLICK STATION TO BOARD',
        SUNSET_COLORS.hotPink
      ),
    []
  );
  const archBannerTex = useMemo(
    () =>
      getNeonSignTexture(
        'ROLLER COASTER · ACHIEVEMENT 01',
        '3-CAR TWILIGHT THRILL RIDE',
        SUNSET_COLORS.sunnyGold
      ),
    []
  );

  // Populate instanced cross-ties every 0.6 units and gold rail lights
  useEffect(() => {
    if (tiesRef.current) {
      track.tieMatrices.forEach((mat, idx) => {
        tiesRef.current.setMatrixAt(idx, mat);
      });
      tiesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (railLightsRef.current) {
      const dummy = new THREE.Object3D();
      track.railLights.forEach((pos, idx) => {
        dummy.position.set(pos[0], pos[1], pos[2]);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        railLightsRef.current.setMatrixAt(idx, dummy.matrix);
      });
      railLightsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [track]);

  // Reset per-ride rings and progress whenever a new ride starts
  useEffect(() => {
    setCollectedRingIds([]);
    progressRef.current = 0;
    crowdCueRef.current = { drop: false, loop: false };
    setRideWebRope(null);
  }, [coasterRunId]);

  // Countdown sequence: lap bars close -> 3 -> 2 -> 1 -> Riding!
  useEffect(() => {
    if (screen !== 'coaster_ride' || coasterPhase !== 'countdown') return;

    const store = useGameStore.getState();
    store.setCoasterCountdown(3);
    playSound('checkpoint', store.soundEnabled);

    const t2 = setTimeout(() => {
      useGameStore.getState().setCoasterCountdown(2);
      playSound('checkpoint', useGameStore.getState().soundEnabled);
    }, 850);
    const t1 = setTimeout(() => {
      useGameStore.getState().setCoasterCountdown(1);
      playSound('checkpoint', useGameStore.getState().soundEnabled);
    }, 1700);
    const tGo = setTimeout(() => {
      const st = useGameStore.getState();
      if (st.screen === 'coaster_ride') {
        st.setCoasterCountdown(0);
        st.setCoasterPhase('riding');
        playSound('crowdCheer', st.soundEnabled);
      }
    }, 2500);

    return () => {
      clearTimeout(t2);
      clearTimeout(t1);
      clearTimeout(tGo);
    };
  }, [screen, coasterPhase, coasterRunId]);

  // Click-to-Shoot-Web at Floating Gold Rings while Riding
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e) => {
      pointerDownRef.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e) => {
      if (e.button !== 0) return;
      if (Math.hypot(e.clientX - pointerDownRef.current.x, e.clientY - pointerDownRef.current.y) > 10) return;

      const store = useGameStore.getState();
      if (store.screen !== 'coaster_ride' || store.coasterPhase !== 'riding') return;

      const rect = dom.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      // Forgiving cursor screen-space assist + distance check onto uncollected rings
      let bestRing = null;
      let bestPxDist = 115; // generous aim radius for high-speed shooting!

      for (const ring of track.rings) {
        if (collectedRingIds.includes(ring.id)) continue;
        const rVec = new THREE.Vector3(...ring.pos);
        const worldDist = rVec.distanceTo(coasterRuntime.leadPos);
        if (worldDist > 44) continue;

        const proj = rVec.clone().project(camera);
        if (proj.z < -1 || proj.z > 1) continue;
        const sx = (proj.x * 0.5 + 0.5) * rect.width;
        const sy = (-proj.y * 0.5 + 0.5) * rect.height;
        const pxDist = Math.hypot(sx - clickX, sy - clickY);

        if (pxDist < bestPxDist) {
          bestPxDist = pxDist;
          bestRing = ring;
        }
      }

      if (bestRing) {
        setCollectedRingIds((prev) => (prev.includes(bestRing.id) ? prev : [...prev, bestRing.id]));
        store.incrementCoasterRing();
        playSound('webShoot', store.soundEnabled);
        setRideWebRope({
          start: coasterRuntime.handPos.toArray(),
          end: bestRing.pos,
          until: performance.now() + 260,
        });
      } else {
        // Shoot forward decorative web burst along aim ray
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        webRaycaster.setFromCamera(ndc, camera);
        const endPt = webRaycaster.ray.origin
          .clone()
          .addScaledVector(webRaycaster.ray.direction, 20)
          .toArray();
        playSound('webShoot', store.soundEnabled);
        setRideWebRope({
          start: coasterRuntime.handPos.toArray(),
          end: endPt,
          until: performance.now() + 180,
        });
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointerup', onPointerUp);
    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointerup', onPointerUp);
    };
  }, [gl, camera, track.rings, collectedRingIds, webRaycaster]);

  // Main Coaster Simulation, Physics Speed, Clacks, Wind & Ring Pass Collection
  useFrame((state, delta) => {
    const store = useGameStore.getState();
    const tNow = state.clock.elapsedTime;
    const isBoardingOrRiding =
      store.screen === 'coaster_ride' &&
      (store.coasterPhase === 'countdown' || store.coasterPhase === 'riding');

    // Animate station gate & lap bars
    lapBarOpenRef.current = !isBoardingOrRiding;
    if (gateRef.current) {
      const targetGateY = isBoardingOrRiding ? 0 : -Math.PI * 0.45;
      gateRef.current.rotation.y = THREE.MathUtils.damp(gateRef.current.rotation.y, targetGateY, 6, delta);
    }

    // Pulse gold rail lights warmly
    if (railLightsRef.current) {
      const dummy = new THREE.Object3D();
      track.railLights.forEach((pos, idx) => {
        const s = 0.8 + Math.sin(tNow * 4 + idx * 0.7) * 0.32;
        dummy.position.set(pos[0], pos[1], pos[2]);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        railLightsRef.current.setMatrixAt(idx, dummy.matrix);
      });
      railLightsRef.current.instanceMatrix.needsUpdate = true;
    }

    // Spin uncollected floating gold rings
    ringRefs.current.forEach((mesh, idx) => {
      if (mesh) mesh.rotation.z += delta * 2.2 + idx * 0.002;
    });

    if (rideWebRope && performance.now() > rideWebRope.until) {
      setRideWebRope(null);
    }

    // Determine t along spline & physical speed
    let curT = progressRef.current;
    let physSpeed = 0;

    if (store.screen === 'coaster_ride' && store.coasterPhase === 'riding') {
      const fr = track.sampleFrame(curT);
      const startHeight = 35.4;

      if (curT < 0.055) {
        // Gentle station departure
        physSpeed = 6.5;
        curT += delta * 0.014;
      } else if (curT < 0.235) {
        // Steady Chain Lift Hill (~14s climb with clack-clack sound!)
        physSpeed = 5.2;
        curT += delta * 0.0128;
        clackTimerRef.current += delta;
        if (clackTimerRef.current >= 0.34) {
          clackTimerRef.current = 0;
          playSound('chainClack', store.soundEnabled);
        }
      } else if (curT < 0.88) {
        // Conservation of Energy Physics: v = sqrt(2 * g * (h0 - h))
        const dropHeight = Math.max(0.45, startHeight - fr.pos.y + 1.1);
        physSpeed = THREE.MathUtils.clamp(Math.sqrt(2 * 9.8 * dropHeight), 6.0, 27.5);
        // Scale pace so ~0.645 track fraction spans ~38 thrilling seconds (total ride ~64s)
        curT += (physSpeed * 0.275 * delta) / track.totalLength;

        if (curT > 0.28 && !crowdCueRef.current.drop) {
          crowdCueRef.current.drop = true;
          playSound('crowdCheer', store.soundEnabled);
        }
        if (curT > 0.50 && !crowdCueRef.current.loop) {
          crowdCueRef.current.loop = true;
          playSound('crowdCheer', store.soundEnabled);
        }
      } else {
        // Smooth Brake Run decelerating cleanly into the station
        const brakeFrac = (curT - 0.88) / 0.12;
        physSpeed = THREE.MathUtils.lerp(13.0, 3.8, Math.min(1, brakeFrac));
        curT += delta * THREE.MathUtils.lerp(0.018, 0.008, Math.min(1, brakeFrac));
      }

      const speedNorm = THREE.MathUtils.clamp((physSpeed - 5.0) / 22.0, 0, 1);
      coasterRuntime.speedNormalized = speedNorm;
      setWindRush(true, speedNorm, store.soundEnabled);

      if (curT >= 0.996) {
        progressRef.current = 0;
        store.completeCoasterRide();
      } else {
        progressRef.current = curT;
        telemetryTimerRef.current += delta;
        if (telemetryTimerRef.current > 0.06) {
          telemetryTimerRef.current = 0;
          store.setCoasterTelemetry(curT, physSpeed);
        }
      }
    } else if (store.screen !== 'coaster_ride') {
      // Idle parked cleanly inside Station (ready to board)
      curT = 0.01;
      coasterRuntime.speedNormalized = 0;
    }

    // Position and bank all 3 cars along track frames
    CAR_OFFSETS.forEach((offset, idx) => {
      const fr = track.sampleFrame(curT + offset);
      const carObj = carRefs[idx].current;
      if (carObj) {
        carObj.position.copy(fr.pos);
        carObj.quaternion.copy(fr.quaternion);
      }

      if (idx === 0) {
        coasterRuntime.leadPos.copy(fr.pos);
        coasterRuntime.leadTangent.copy(fr.tangent);
        coasterRuntime.leadUp.copy(fr.up);
        coasterRuntime.handPos
          .copy(fr.pos)
          .addScaledVector(fr.up, 1.32)
          .addScaledVector(fr.right, 0.35);

        // Auto-collect any gold ring the lead car passes right through
        if (store.screen === 'coaster_ride' && store.coasterPhase === 'riding') {
          for (const ring of track.rings) {
            if (collectedRingIds.includes(ring.id)) continue;
            if (fr.pos.distanceTo(new THREE.Vector3(...ring.pos)) < 3.9) {
              setCollectedRingIds((prev) => (prev.includes(ring.id) ? prev : [...prev, ring.id]));
              store.incrementCoasterRing();
            }
          }
        }
      }
    });
  });

  const isRiding = screen === 'coaster_ride';

  return (
    <group>
      {/* Dual Chrome Electric-Violet Steel Rails & Central Spine */}
      <mesh geometry={railGeos.left} castShadow>
        <meshStandardMaterial color={SUNSET_COLORS.electricViolet} metalness={0.45} roughness={0.35} />
      </mesh>
      <mesh geometry={railGeos.right} castShadow>
        <meshStandardMaterial color={SUNSET_COLORS.electricViolet} metalness={0.45} roughness={0.35} />
      </mesh>
      <mesh geometry={railGeos.spine} castShadow>
        <meshStandardMaterial color={SUNSET_COLORS.royalPurple} metalness={0.2} roughness={0.48} />
      </mesh>

      {/* Instanced Cross-Ties Every 0.6 Units */}
      <instancedMesh ref={tiesRef} args={[null, null, track.tieMatrices.length]} castShadow>
        <boxGeometry args={[1.55, 0.14, 0.22]} />
        <meshStandardMaterial color={SUNSET_COLORS.creamCard} metalness={0.1} roughness={0.55} />
      </instancedMesh>

      {/* Hot-Pink Support Pillars Reaching Ground */}
      {track.pillars.map((pil, idx) => (
        <RigidBody key={idx} type="fixed" position={pil.pos} colliders={false}>
          <CylinderCollider args={[pil.height / 2, 0.34]} />
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.26, 0.36, pil.height, 10]} />
            <meshStandardMaterial color={SUNSET_COLORS.hotPink} roughness={0.5} metalness={0.1} />
          </mesh>
        </RigidBody>
      ))}

      {/* Gold Glowing Rail Lights */}
      <instancedMesh ref={railLightsRef} args={[null, null, track.railLights.length]} raycast={NO_RAYCAST}>
        <sphereGeometry args={[0.17, 8, 8]} />
        <meshBasicMaterial color={SUNSET_COLORS.sunnyGold} toneMapped={false} />
      </instancedMesh>

      {/* Station Building (Cream & Purple, Queue Fence, Platform, Animated Gate, Signboard) */}
      <group position={[0, 0, -38]} userData={{ attractionId: 'coaster' }}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[11, 0.75, 3.2]} position={[0, 0.75, 0]} />
          <CuboidCollider args={[0.5, 2.5, 0.5]} position={[-9.5, 2.5, 2.6]} />
          <CuboidCollider args={[0.5, 2.5, 0.5]} position={[9.5, 2.5, 2.6]} />

          {/* Raised Cream Loading Platform */}
          <mesh position={[0, 0.75, 0]} receiveShadow castShadow>
            <boxGeometry args={[22, 1.5, 6.4]} />
            <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.55} />
          </mesh>
          {/* South Queue Steps Ramp */}
          <mesh position={[0, 0.38, 4.1]} receiveShadow castShadow>
            <boxGeometry args={[6.4, 0.76, 2.0]} />
            <meshStandardMaterial color={SUNSET_COLORS.creamCard} roughness={0.6} />
          </mesh>
          {/* Canopy Columns */}
          {[
            [-9.5, 2.6],
            [9.5, 2.6],
            [-9.5, -2.6],
            [9.5, -2.6],
          ].map(([cx, cz], i) => (
            <mesh key={i} position={[cx, 3.9, cz]} castShadow>
              <cylinderGeometry args={[0.24, 0.3, 4.8, 12]} />
              <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.35} />
            </mesh>
          ))}
          {/* Purple Station Roof */}
          <mesh position={[0, 6.4, 0]} castShadow>
            <boxGeometry args={[22.5, 0.65, 7.2]} />
            <meshStandardMaterial color={SUNSET_COLORS.royalPurple} roughness={0.38} />
          </mesh>
          {/* Gold Trim Fascia */}
          <mesh position={[0, 6.05, 3.65]}>
            <boxGeometry args={[22.7, 0.25, 0.18]} />
            <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} emissive={SUNSET_COLORS.sunnyGold} emissiveIntensity={0.45} />
          </mesh>
        </RigidBody>

        {/* Queue Fence Posts Along Loading Edge */}
        {[-8, -5.5, -3, 3, 5.5, 8].map((fx, i) => (
          <mesh key={i} position={[fx, 2.05, 2.9]} castShadow>
            <cylinderGeometry args={[0.07, 0.08, 1.1, 8]} />
            <meshStandardMaterial color={SUNSET_COLORS.sunnyGold} metalness={0.5} />
          </mesh>
        ))}
        <mesh position={[-5.5, 2.45, 2.9]}>
          <boxGeometry args={[5.4, 0.08, 0.08]} />
          <meshStandardMaterial color={SUNSET_COLORS.hotPink} />
        </mesh>
        <mesh position={[5.5, 2.45, 2.9]}>
          <boxGeometry args={[5.4, 0.08, 0.08]} />
          <meshStandardMaterial color={SUNSET_COLORS.hotPink} />
        </mesh>

        {/* Animated Boarding Gate */}
        <group ref={gateRef} position={[-2.2, 1.5, 2.9]}>
          <mesh position={[2.2, 0.52, 0]}>
            <boxGeometry args={[4.2, 0.14, 0.1]} />
            <meshStandardMaterial color={SUNSET_COLORS.cyan} emissive={SUNSET_COLORS.cyan} emissiveIntensity={0.85} toneMapped={false} />
          </mesh>
        </group>

        {/* Roof Marquee Sign: "ROLLER COASTER · ACHIEVEMENT 01" */}
        <mesh position={[0, 7.45, 3.4]}>
          <planeGeometry args={[12.5, 2.1]} />
          <meshStandardMaterial map={archBannerTex} emissive="#FFFFFF" emissiveMap={archBannerTex} emissiveIntensity={0.9} />
        </mesh>

        {/* Station Entrance Plaque */}
        <mesh position={[0, 3.9, 3.25]}>
          <planeGeometry args={[6.2, 2.1]} />
          <meshStandardMaterial map={stationSignTex} emissive="#FFFFFF" emissiveMap={stationSignTex} emissiveIntensity={0.4} />
        </mesh>
      </group>

      {/* 3-Car Coaster Train with Non-Raycasted Bloom Light Trails */}
      {CAR_OFFSETS.map((_, idx) => (
        <group key={idx}>
          <group ref={carRefs[idx]}>
            <CoasterCar
              index={idx}
              isLead={idx === 0}
              lapBarOpenRef={lapBarOpenRef}
              sittingVisible={isRiding}
            />
          </group>
          {(idx === 0 || idx === 2) && (
            <Trail
              ref={(el) => {
                if (el) {
                  el.raycast = NO_RAYCAST;
                  el.userData = { ignoreWeb: true, ignoreCameraCollision: true };
                }
              }}
              target={carRefs[idx]}
              width={isRiding ? 1.5 : 0.75}
              length={isRiding ? 8 : 4}
              color={idx === 0 ? SUNSET_COLORS.cyan : SUNSET_COLORS.hotPink}
              attenuation={(t) => t * t}
            />
          )}
        </group>
      ))}

      {/* Glowing Floating Gold Rings Along Track */}
      {track.rings.map((ring, idx) => {
        const collected = collectedRingIds.includes(ring.id);
        if (collected) return null;
        return (
          <mesh
            key={ring.id}
            ref={(el) => {
              ringRefs.current[idx] = el;
            }}
            position={ring.pos}
            quaternion={ring.quaternion}
            raycast={NO_RAYCAST}
          >
            <torusGeometry args={[1.65, 0.16, 10, 28]} />
            <meshStandardMaterial
              color={SUNSET_COLORS.sunnyGold}
              emissive={SUNSET_COLORS.sunnyGold}
              emissiveIntensity={1.35}
              toneMapped={false}
            />
          </mesh>
        );
      })}

      {/* In-Ride Click-to-Shoot-Web Rope Visualization */}
      {rideWebRope && (
        <group>
          <Line points={[rideWebRope.start, rideWebRope.end]} color="#FFFFFF" lineWidth={3} raycast={NO_RAYCAST} />
          <Line
            points={[rideWebRope.start, rideWebRope.end]}
            color={SUNSET_COLORS.cyan}
            lineWidth={6}
            transparent
            opacity={0.6}
            raycast={NO_RAYCAST}
          />
          <mesh position={rideWebRope.end} raycast={NO_RAYCAST}>
            <sphereGeometry args={[0.45, 10, 10]} />
            <meshBasicMaterial color={SUNSET_COLORS.hotPink} toneMapped={false} />
          </mesh>
        </group>
      )}
    </group>
  );
}
