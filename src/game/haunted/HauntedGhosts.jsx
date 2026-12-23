import { useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Line, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';
import { useGameStore } from '../../store/gameStore';
import { GHOST_WAYPOINTS, HAUNTED_CLOSABLE_DOORS, HAUNTED_TRAPS } from './hauntedLayout';
import { getHauntedNavMesh } from './hauntedNavMesh';
import { createGhostShaderMaterial } from './ghostShaders';
import { ghostRuntime } from './ghostRuntime';
import { playSpatialSound } from '../../utils/soundEngine';

const WHISPER_LINES = {
  pale_lady: ["Don't look at me...", 'I see you in the hall...', 'Stay silent...'],
  crawler: ['Look up...', 'Above your head...', 'Click-clack on the beams...'],
  shadow_man: ['I am already inside...', 'Every flicker brings me closer...', 'Turn around...'],
  hollow_child: ['Play with me...', 'Follow the music box...', 'Step closer to the light...'],
};

const STATE_DEBUG_COLORS = {
  DORMANT: '#94A3B8',
  PATROL: '#22D3EE',
  INVESTIGATE: '#FBBF24',
  CHASE: '#EC4899',
  SEARCH: '#FB923C',
  STUNNED: '#A855F7',
  SCARE: '#EF4444',
};

const GHOST_SPECS = [
  {
    id: 'pale_lady',
    name: 'The Pale Lady',
    spawn: [0, 0.1, 4],
    patrolSpeed: 2.3,
    chaseSpeed: 6.4,
    baseColor: '#BAE6FD',
    glowColor: '#F0FDFA',
    scale: [0.95, 1.18, 0.95],
  },
  {
    id: 'crawler',
    name: 'The Crawler',
    spawn: [0, 3.6, 12],
    patrolSpeed: 2.6,
    chaseSpeed: 5.9,
    baseColor: '#5EEAD4',
    glowColor: '#E0F2FE',
    scale: [0.92, 0.85, 0.92],
  },
  {
    id: 'shadow_man',
    name: 'The Shadow Man',
    spawn: [7.2, 0.1, 4],
    patrolSpeed: 1.9,
    chaseSpeed: 5.6,
    baseColor: '#090414',
    glowColor: '#67E8F9',
    scale: [1.05, 1.25, 1.05],
  },
  {
    id: 'hollow_child',
    name: 'The Hollow Child',
    spawn: [12.5, 0.1, -5.5],
    patrolSpeed: 2.2,
    chaseSpeed: 5.2,
    baseColor: '#99F6E4',
    glowColor: '#FDF4FF',
    scale: [0.76, 0.74, 0.76],
  },
];

function computeNavPath(fromVec, toVec) {
  try {
    const { pathfinding, zoneName } = getHauntedNavMesh();
    const startSample = new THREE.Vector3(
      fromVec.x,
      fromVec.y < -1.8 ? -4.15 : 0.05,
      fromVec.z
    );
    const endSample = new THREE.Vector3(
      toVec.x,
      toVec.y < -1.8 ? -4.15 : 0.05,
      toVec.z
    );

    const groupId = pathfinding.getGroup(zoneName, startSample, false) ?? 0;
    const startNode = pathfinding.getClosestNode(startSample, zoneName, groupId, false);
    const endNode = pathfinding.getClosestNode(endSample, zoneName, groupId, false);
    if (!startNode || !endNode) return [endSample];

    const path = pathfinding.findPath(startNode.centroid, endNode.centroid, zoneName, groupId);
    if (Array.isArray(path) && path.length > 0) {
      return [...path, endSample];
    }
    return [endSample];
  } catch {
    return [toVec.clone()];
  }
}

function RiggedGhostAvatar({ spec, shaderMat, ghostRef }) {
  const { scene } = useGLTF('/models/xbot.glb');
  const cloned = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const bonesRef = useRef({});
  const hairRef = useRef(null);
  const musicBoxRef = useRef(null);

  useMemo(() => {
    cloned.traverse((obj) => {
      obj.userData.ghostId = spec.id;
      obj.userData.ghostName = spec.name;
      obj.userData.ignoreCameraCollision = true;
      if (obj.isMesh) {
        obj.material = shaderMat;
        obj.castShadow = false;
        obj.receiveShadow = false;
      }
      if (obj.isBone) {
        bonesRef.current[obj.name] = obj;
      }
    });
  }, [cloned, shaderMat, spec.id, spec.name]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const aiState = ghostRuntime.ghostStateMap[spec.id] || 'PATROL';
    const bones = bonesRef.current;

    // Orient head bone toward player camera for unsettling tracking
    if (bones['mixamorig:Head'] && ghostRef.current) {
      const camPos = state.camera.position;
      const gPos = ghostRef.current.position;
      const angleToCam = Math.atan2(camPos.x - gPos.x, camPos.z - gPos.z) - ghostRef.current.rotation.y;
      const clampedYaw = Math.max(-0.75, Math.min(0.75, Math.atan2(Math.sin(angleToCam), Math.cos(angleToCam))));
      bones['mixamorig:Head'].rotation.y = THREE.MathUtils.damp(bones['mixamorig:Head'].rotation.y, clampedYaw, 7, 0.05);
    }

    // Distinct silhouette rigging per ghost archetype
    if (spec.id === 'crawler') {
      if (bones['mixamorig:Spine']) bones['mixamorig:Spine'].rotation.x = 1.05 + Math.sin(t * 22) * 0.14;
      if (bones['mixamorig:LeftArm']) bones['mixamorig:LeftArm'].rotation.x = -1.35 + Math.sin(t * 18) * 0.4;
      if (bones['mixamorig:RightArm']) bones['mixamorig:RightArm'].rotation.x = -1.35 - Math.sin(t * 18) * 0.4;
    } else if (spec.id === 'pale_lady') {
      if (bones['mixamorig:Spine']) bones['mixamorig:Spine'].rotation.x = 0.08 + Math.sin(t * 1.9) * 0.05;
      if (bones['mixamorig:LeftArm']) bones['mixamorig:LeftArm'].rotation.x = aiState === 'CHASE' ? -1.1 : -0.35;
      if (bones['mixamorig:RightArm']) bones['mixamorig:RightArm'].rotation.x = aiState === 'CHASE' ? -1.1 : -0.35;
    } else if (spec.id === 'shadow_man') {
      if (bones['mixamorig:LeftArm']) bones['mixamorig:LeftArm'].rotation.z = 0.12;
      if (bones['mixamorig:RightArm']) bones['mixamorig:RightArm'].rotation.z = -0.12;
    } else if (spec.id === 'hollow_child') {
      if (bones['mixamorig:RightArm']) bones['mixamorig:RightArm'].rotation.x = -0.75 + Math.sin(t * 3.5) * 0.15;
    }

    if (hairRef.current) {
      hairRef.current.rotation.x = 0.08 + Math.sin(t * 2.6) * 0.06;
    }
    if (musicBoxRef.current) {
      musicBoxRef.current.rotation.y = t * 2.4;
    }
  });

  return (
    <group scale={spec.scale} userData={{ ghostId: spec.id, ghostName: spec.name, ignoreCameraCollision: true }}>
      <primitive object={cloned} />

      {/* The Pale Lady: Long black flowing hair over face */}
      {spec.id === 'pale_lady' && (
        <group ref={hairRef} position={[0, 1.56, 0.04]} userData={{ ghostId: spec.id }}>
          <mesh position={[0, -0.32, 0.08]}>
            <boxGeometry args={[0.28, 0.72, 0.16]} />
            <meshBasicMaterial color="#05030A" />
          </mesh>
          <mesh position={[0, -0.3, -0.09]}>
            <boxGeometry args={[0.32, 0.85, 0.12]} />
            <meshBasicMaterial color="#05030A" />
          </mesh>
        </group>
      )}

      {/* The Shadow Man: Glowing pure white eyes */}
      {spec.id === 'shadow_man' && (
        <group position={[0, 1.58, 0.12]} userData={{ ghostId: spec.id }}>
          <mesh position={[-0.055, 0, 0]}>
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0.055, 0, 0]}>
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
      )}

      {/* The Hollow Child: Floating glowing antique Music Box */}
      {spec.id === 'hollow_child' && (
        <group ref={musicBoxRef} position={[0.48, 1.05, 0.25]} userData={{ ghostId: spec.id }}>
          <mesh>
            <boxGeometry args={[0.26, 0.2, 0.26]} />
            <meshStandardMaterial color="#FBBF24" emissive="#EC4899" emissiveIntensity={1.1} />
          </mesh>
          <pointLight color="#EC4899" intensity={1.1} distance={5.5} />
        </group>
      )}
    </group>
  );
}

function GhostActor({ spec, onDebugUpdate }) {
  const groupRef = useRef(null);
  const shaderMat = useMemo(
    () =>
      createGhostShaderMaterial({
        baseColor: spec.baseColor,
        glowColor: spec.glowColor,
        opacity: spec.id === 'shadow_man' ? 0.92 : 0.76,
        glitchAmount: spec.id === 'crawler' ? 0.34 : 0.18,
      }),
    [spec]
  );

  const aiRef = useRef({
    state: 'PATROL',
    pos: new THREE.Vector3(...spec.spawn),
    waypointIdx: 0,
    path: [],
    pathTimer: 0,
    searchUntil: 0,
    stunUntil: 0,
    scareUntil: 0,
    dormantUntil: 0,
    lastKnownPlayer: new THREE.Vector3(...spec.spawn),
    lookGazeTime: 0,
    flickerTimer: 0,
    crawlerDropMode: false,
    crawlerWallSide: 1,
    nextWhisperAt: 6 + Math.random() * 6,
    nextLaughAt: 5 + Math.random() * 5,
    nextStepAt: 4 + Math.random() * 4,
    alpha: 0.78,
    seenResetTs: 0,
    seenEscapeTs: 0,
  });

  useFrame((state, delta) => {
    const store = useGameStore.getState();
    if (store.zone !== 'haunted' || store.screen !== 'playing') return;

    const ai = aiRef.current;
    const now = performance.now();

    // Reset all ghosts cleanly back to PATROL after Caught -> Respawn -> Enter Quiet Moment (9.5s)
    if (store.ghostResetSignal && store.ghostResetSignal !== ai.seenResetTs) {
      ai.seenResetTs = store.ghostResetSignal;
      ai.pos.set(...spec.spawn);
      ai.state = 'PATROL';
      ai.dormantUntil = 0;
      ai.stunUntil = 0;
      ai.scareUntil = 0;
      ai.path = [];
      ghostRuntime.quietMomentUntil = now + 9500;
    }

    // If player broke free from a trap (ESCAPED), switch chasing ghosts to SEARCH + trigger brief calm!
    if (store.lastEscapeTs && store.lastEscapeTs !== ai.seenEscapeTs) {
      ai.seenEscapeTs = store.lastEscapeTs;
      if (ai.state === 'CHASE' || ai.state === 'INVESTIGATE') {
        ai.state = 'SEARCH';
        ai.searchUntil = now + 8000;
      }
      ghostRuntime.quietMomentUntil = now + 6500;
    }

    const inQuietMoment = now < (ghostRuntime.quietMomentUntil || 0);
    const t = state.clock.elapsedTime;
    const playerVec = new THREE.Vector3(...store.playerPos);
    const diffToPlayer = playerVec.clone().sub(ai.pos);
    const dist = diffToPlayer.length();
    const speedBonus = 1 + store.collectedCards.length * 0.055; // Faster as cards collected, always escapable!

    // Check stun requests from Click-to-Web
    if (ghostRuntime.stunRequests[spec.id] && ghostRuntime.stunRequests[spec.id] > now) {
      ai.stunUntil = ghostRuntime.stunRequests[spec.id];
      ghostRuntime.stunRequests[spec.id] = 0;
      ai.state = 'STUNNED';
    }

    // Flashlight Flash Burst stun/pushback
    if (now < store.flashBurstUntil && dist < 13) {
      const camDir = new THREE.Vector3();
      state.camera.getWorldDirection(camDir);
      const dirToGhost = ai.pos.clone().sub(playerVec).normalize();
      if (camDir.dot(dirToGhost) > 0.55) {
        ai.stunUntil = Math.max(ai.stunUntil, now + 2200);
        ai.state = 'STUNNED';
      }
    }

    // Spatialized 3D Audio Cues (Pacing: silent during Quiet Moment right after Scare)
    const ghostAudioPos = [ai.pos.x, ai.pos.y + 1.3, ai.pos.z];
    if (!inQuietMoment && t > ai.nextWhisperAt && dist < 15 && ai.state !== 'DORMANT') {
      ai.nextWhisperAt = t + 11 + Math.random() * 7;
      const lines = WHISPER_LINES[spec.id] || ['Behind you...'];
      const chosen = lines[Math.floor(Math.random() * lines.length)];
      store.setGhostWhisper({ ghostName: spec.name, text: chosen, ts: Date.now() });
      playSpatialSound('whisper', ghostAudioPos, store.soundEnabled, store.reduceScares);
    }

    if (!inQuietMoment && spec.id === 'hollow_child' && t > ai.nextLaughAt && dist < 17) {
      ai.nextLaughAt = t + 9 + Math.random() * 6;
      playSpatialSound('musicBox', ghostAudioPos, store.soundEnabled, store.reduceScares);
      setTimeout(() => playSpatialSound('ghostLaugh', ghostAudioPos, store.soundEnabled, store.reduceScares), 280);
    }

    if (!inQuietMoment && t > ai.nextStepAt && dist < 19 && ai.state !== 'DORMANT' && ai.state !== 'STUNNED') {
      ai.nextStepAt = t + (ai.state === 'CHASE' ? 1.4 : 4.8);
      playSpatialSound(
        dist > 10 ? 'distantFootsteps' : 'hauntedCreak',
        ghostAudioPos,
        store.soundEnabled,
        store.reduceScares
      );
    }

    // Vision cone & flashlight beam detection (suppressed when hiding OR during Pacing Quiet Moment!)
    const canSeePlayer = (() => {
      if (store.isHiding || inQuietMoment || ai.state === 'DORMANT' || ai.state === 'SCARE') return false;
      if (dist > 15.5) return false;
      if (Math.abs(ai.pos.y - playerVec.y) > 3.8 && spec.id !== 'crawler') return false;

      // Inside ghost forward view cone
      const forward = new THREE.Vector3(
        Math.sin(groupRef.current?.rotation.y || 0),
        0,
        Math.cos(groupRef.current?.rotation.y || 0)
      );
      const flatToPlayer = new THREE.Vector3(diffToPlayer.x, 0, diffToPlayer.z).normalize();
      const inCone = forward.dot(flatToPlayer) > 0.35 && dist < 12;

      // Or lit by player's flashlight beam!
      let inFlashBeam = false;
      if (store.flashlightOn && dist < 14) {
        const camDir = new THREE.Vector3();
        state.camera.getWorldDirection(camDir);
        const playerToGhost = ai.pos.clone().sub(playerVec).normalize();
        if (camDir.dot(playerToGhost) > 0.82) {
          inFlashBeam = true;
        }
      }
      return inCone || inFlashBeam;
    })();

    // Special Archetype Mechanics
    let fadeTarget = store.reduceScares ? 0.55 : 0.85;
    if (spec.id === 'pale_lady') {
      // Pale Lady vanishes after 1s if looked at directly, then reappears closer!
      const camDir = new THREE.Vector3();
      state.camera.getWorldDirection(camDir);
      const lookingAtHer = dist < 18 && camDir.dot(ai.pos.clone().sub(playerVec).normalize()) > 0.9;
      if (lookingAtHer && ai.state !== 'CHASE' && ai.state !== 'STUNNED') {
        ai.lookGazeTime += delta;
        if (ai.lookGazeTime >= 1.0) {
          ai.lookGazeTime = 0;
          ai.state = 'DORMANT';
          ai.dormantUntil = now + 2200;
          // Reappear closer along player's corridor!
          const stepDir = playerVec.clone().sub(ai.pos).normalize();
          ai.pos.addScaledVector(stepDir, Math.min(dist * 0.45, 5.5));
        }
      } else {
        ai.lookGazeTime = Math.max(0, ai.lookGazeTime - delta * 2);
      }
    } else if (spec.id === 'shadow_man') {
      // Shadow Man advances stealthily on light flickers & stands still in doorways
      ai.flickerTimer += delta;
      if (ai.flickerTimer > 3.8 && ai.state !== 'STUNNED' && ai.state !== 'DORMANT') {
        ai.flickerTimer = 0;
        if (dist < 22 && dist > 3.5 && !store.isHiding) {
          const stepDir = new THREE.Vector3(diffToPlayer.x, 0, diffToPlayer.z).normalize();
          ai.pos.addScaledVector(stepDir, 2.2);
          ai.pos.y = playerVec.y < -1.8 ? -4.15 : 0.05;
        }
      }
    }

    // AI State Transitions
    if (ai.state === 'STUNNED') {
      if (now >= ai.stunUntil) {
        ai.state = 'SEARCH';
        ai.searchUntil = now + 5000;
      }
    } else if (ai.state === 'SCARE') {
      if (now >= ai.scareUntil) {
        ai.state = 'DORMANT';
        ai.dormantUntil = now + 4500;
      }
    } else if (ai.state === 'DORMANT') {
      fadeTarget = 0.06;
      if (now >= ai.dormantUntil) {
        ai.state = 'PATROL';
      }
    } else {
      // Check player catch -> SCARE (never kills!)
      if (dist < 1.35 && !store.isHiding && Math.abs(ai.pos.y - playerVec.y) < 2.4) {
        ai.state = 'SCARE';
        ai.scareUntil = now + 1800;
        store.triggerGhostScare(spec.id, spec.name);
      } else if (canSeePlayer) {
        ai.state = 'CHASE';
        ai.lastKnownPlayer.copy(playerVec);
        ai.searchUntil = now + 8000;
      } else if (ai.state === 'CHASE') {
        // Lost player / player hid in wardrobe or under table -> SEARCH last known spot for 8s
        ai.state = 'SEARCH';
        ai.searchUntil = now + 8000;
      } else if (
        store.playerNoiseEvent &&
        now - store.playerNoiseEvent.ts < 600 &&
        new THREE.Vector3(...store.playerNoiseEvent.pos).distanceTo(ai.pos) < 16 * (store.playerNoiseEvent.strength || 1)
      ) {
        ai.state = 'INVESTIGATE';
        ai.lastKnownPlayer.set(...store.playerNoiseEvent.pos);
        ai.searchUntil = now + 6000;
      } else if (ai.state === 'SEARCH' || ai.state === 'INVESTIGATE') {
        if (now >= ai.searchUntil) {
          ai.state = 'PATROL';
        }
      }
    }

    // Target destination calculation + three-pathfinding NavMesh path
    let moveTarget = ai.pos.clone();
    let moveSpeed = spec.patrolSpeed * speedBonus;

    if (ai.state === 'PATROL') {
      const wps = GHOST_WAYPOINTS[spec.id] || GHOST_WAYPOINTS.pale_lady;
      const wp = wps[ai.waypointIdx % wps.length];
      moveTarget.set(...wp);
      if (ai.pos.distanceTo(moveTarget) < 1.35) {
        ai.waypointIdx = (ai.waypointIdx + 1) % wps.length;
      }
      // Hollow Child lures player toward haunted traps when close!
      if (spec.id === 'hollow_child' && dist < 11 && !store.isHiding) {
        let nearestTrap = HAUNTED_TRAPS[0];
        let bestTD = Infinity;
        for (const tr of HAUNTED_TRAPS) {
          const td = Math.hypot(tr.pos[0] - ai.pos.x, tr.pos[2] - ai.pos.z);
          if (td < bestTD) {
            bestTD = td;
            nearestTrap = tr;
          }
        }
        if (bestTD < 14) {
          moveTarget.set(nearestTrap.pos[0], nearestTrap.pos[1], nearestTrap.pos[2]);
        }
      }
    } else if (ai.state === 'INVESTIGATE' || ai.state === 'SEARCH') {
      moveTarget.copy(ai.lastKnownPlayer);
      moveSpeed = spec.patrolSpeed * 1.25 * speedBonus;
    } else if (ai.state === 'CHASE') {
      moveTarget.copy(playerVec);
      moveSpeed = spec.chaseSpeed * speedBonus;
    } else {
      moveSpeed = 0;
    }

    // Slow down ghosts passing through closed interior doors!
    for (const d of HAUNTED_CLOSABLE_DOORS) {
      if (store.closedDoors[d.id]) {
        const dDoor = Math.hypot(ai.pos.x - d.pos[0], ai.pos.z - d.pos[2]);
        if (dDoor < 2.2) {
          moveSpeed *= 0.32;
          break;
        }
      }
    }

    // Recompute NavMesh path every ~0.35s
    ai.pathTimer -= delta;
    if (moveSpeed > 0 && ai.pathTimer <= 0) {
      ai.pathTimer = 0.35;
      ai.path = computeNavPath(ai.pos, moveTarget);
    }

    // Follow active NavMesh path
    if (moveSpeed > 0 && ai.path.length > 0) {
      const nextNode = ai.path[0];
      const stepVec = new THREE.Vector3(nextNode.x - ai.pos.x, nextNode.y - ai.pos.y, nextNode.z - ai.pos.z);
      const stepDist = stepVec.length();
      if (stepDist < 0.7 && ai.path.length > 1) {
        ai.path.shift();
      } else if (stepDist > 0.05) {
        const travel = Math.min(stepDist, moveSpeed * delta);
        ai.pos.addScaledVector(stepVec.divideScalar(stepDist), travel);
        if (groupRef.current) {
          const desiredYaw = Math.atan2(stepVec.x, stepVec.z);
          const diffY = Math.atan2(
            Math.sin(desiredYaw - groupRef.current.rotation.y),
            Math.cos(desiredYaw - groupRef.current.rotation.y)
          );
          groupRef.current.rotation.y += diffY * Math.min(1, delta * 7);
        }
      }
    }

    // Crawler wall/ceiling cling & drop behind player
    let renderY = ai.pos.y;
    let crawlerTilt = 0;
    if (spec.id === 'crawler') {
      if (ai.state === 'PATROL') {
        ai.crawlerDropMode = false;
        renderY = ai.pos.y + 4.25;
        crawlerTilt = Math.PI;
      } else if (ai.state === 'CHASE' && !ai.crawlerDropMode && dist < 8) {
        ai.crawlerDropMode = true;
        renderY = playerVec.y < -1.8 ? -4.1 : 0.1;
      }
    } else if (spec.id === 'pale_lady') {
      renderY = ai.pos.y + 0.28 + Math.sin(t * 2.2) * 0.14;
    }

    // Smooth Shader Uniforms & Edge-of-Flashlight glow
    ai.alpha = THREE.MathUtils.damp(ai.alpha, fadeTarget, 6, delta);
    shaderMat.uniforms.uTime.value = t;
    shaderMat.uniforms.uAlpha.value = ai.alpha;
    shaderMat.uniforms.uStunned.value = ai.state === 'STUNNED' ? 1.0 : 0.0;
    shaderMat.uniforms.uGlitch.value = ai.state === 'CHASE' || ai.state === 'SCARE' ? 0.42 : 0.16;

    if (groupRef.current) {
      groupRef.current.position.set(ai.pos.x, renderY, ai.pos.z);
      groupRef.current.rotation.x = THREE.MathUtils.damp(groupRef.current.rotation.x, crawlerTilt, 6, delta);
    }

    ghostRuntime.ghostWorldPos[spec.id] = [ai.pos.x, renderY, ai.pos.z];
    ghostRuntime.ghostStateMap[spec.id] = ai.state;
    ghostRuntime.ghostPaths[spec.id] = [
      [ai.pos.x, Math.max(-4.0, ai.pos.y) + 0.35, ai.pos.z],
      ...ai.path.map((p) => [p.x, p.y + 0.35, p.z]),
    ];

    onDebugUpdate?.(spec.id, spec.name, ai.state, dist);
  });

  return (
    <group
      ref={groupRef}
      position={spec.spawn}
      userData={{ ghostId: spec.id, ghostName: spec.name, ignoreCameraCollision: true }}
    >
      <RiggedGhostAvatar spec={spec} shaderMat={shaderMat} ghostRef={groupRef} />
    </group>
  );
}

export default function HauntedGhosts() {
  const ghostDebug = useGameStore((s) => s.ghostDebug);
  const telemetryRef = useRef({});
  const lastSyncRef = useRef(0);
  const [debugLines, setDebugLines] = useState([]);

  const handleDebugUpdate = (id, name, aiState, dist) => {
    telemetryRef.current[id] = { id, name, state: aiState, dist: Math.round(dist * 10) / 10 };
  };

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (t - lastSyncRef.current < 0.25) return;
    lastSyncRef.current = t;

    const store = useGameStore.getState();
    if (store.ghostDebug) {
      store.setGhostStatesSummary(Object.values(telemetryRef.current));
      setDebugLines(
        GHOST_SPECS.map((g) => ({
          id: g.id,
          color: STATE_DEBUG_COLORS[ghostRuntime.ghostStateMap[g.id] || 'PATROL'] || '#22D3EE',
          pts: ghostRuntime.ghostPaths[g.id] || [],
          pos: ghostRuntime.ghostWorldPos[g.id] || g.spawn,
        }))
      );
    } else if (debugLines.length > 0) {
      setDebugLines([]);
    }
  });

  return (
    <group>
      {GHOST_SPECS.map((spec) => (
        <GhostActor key={spec.id} spec={spec} onDebugUpdate={handleDebugUpdate} />
      ))}

      {/* Key G Debug Overlay: 3D NavMesh Paths & State Beacons */}
      {ghostDebug &&
        debugLines.map((dbg) => (
          <group key={dbg.id} userData={{ ignoreWeb: true, ignoreCameraCollision: true }}>
            <mesh position={[dbg.pos[0], dbg.pos[1] + 2.3, dbg.pos[2]]} raycast={() => null}>
              <sphereGeometry args={[0.26, 10, 10]} />
              <meshBasicMaterial color={dbg.color} />
            </mesh>
            {dbg.pts.length >= 2 && (
              <Line points={dbg.pts} color={dbg.color} lineWidth={2.5} raycast={() => null} />
            )}
          </group>
        ))}
    </group>
  );
}
