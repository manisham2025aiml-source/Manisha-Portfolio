import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import { CapsuleCollider, RigidBody, useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';
import { SUNSET_COLORS } from '../theme';
import { useGameStore } from '../store/gameStore';
import { STEP4_ATTRACTIONS } from './step4Attractions';
import { getSuitWebTexture } from '../utils/proceduralTextures';
import { playSound, updateAudioListener } from '../utils/soundEngine';
import { ghostRuntime } from './haunted/ghostRuntime';
import { mobileInput } from './mobileInput';

const GROUND_CHECK_OFFSET = 0.89; // just below capsule bottom (0.55 halfHeight + 0.32 radius = 0.87)

function RiggedHumanoid({ animStateRef, handBoneRef }) {
  const group = useRef(null);
  const { scene, animations } = useGLTF('/models/xbot.glb');
  const clonedScene = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { actions } = useAnimations(animations, group);
  const currentClipRef = useRef('idle');

  const bonesRef = useRef({});
  const blendWeightsRef = useRef({
    rightArmX: 0,
    rightArmZ: 0,
    rightForeX: 0,
    leftArmX: 0,
    leftArmZ: 0,
    leftForeX: 0,
    spineX: 0,
    rightUpLegX: 0,
    rightLegX: 0,
    leftUpLegX: 0,
    leftLegX: 0,
  });

  // Customize suit materials + attach glowing aqua eyes & wrist shooters to bones
  useEffect(() => {
    const webTex = getSuitWebTexture();
    const addedAttachments = [];

    clonedScene.traverse((child) => {
      if (child.isBone) {
        bonesRef.current[child.name] = child;
        if (child.name === 'mixamorig:RightHand') {
          handBoneRef.current = child;
        }
      }

      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.geometry && !child.geometry.attributes?.normal) {
          child.geometry.computeVertexNormals();
        }
        child.userData = {
          ...(child.userData || {}),
          ignoreWeb: true,
          ignoreCameraCollision: true,
        };

        const isJoints = child.name.toLowerCase().includes('joint');
        if (isJoints) {
          // Royal Purple trim & suit armor (safe non-black metalness)
          child.material = new THREE.MeshStandardMaterial({
            color: SUNSET_COLORS.royalPurple,
            emissive: SUNSET_COLORS.electricViolet,
            emissiveIntensity: 0.16,
            roughness: 0.42,
            metalness: 0.14,
            side: THREE.DoubleSide,
          });
        } else {
          // Crisp White suit base with Hot-Pink Web Pattern
          child.material = new THREE.MeshStandardMaterial({
            color: '#FFFFFF',
            map: webTex,
            emissive: SUNSET_COLORS.hotPink,
            emissiveIntensity: 0.08,
            roughness: 0.48,
            metalness: 0.08,
            side: THREE.DoubleSide,
          });
        }
      }
    });

    // Soft Aqua Glowing Eyes on Head Bone
    const headBone = bonesRef.current['mixamorig:Head'];
    if (headBone) {
      const eyeMat = new THREE.MeshStandardMaterial({
        color: SUNSET_COLORS.cyan,
        emissive: SUNSET_COLORS.cyan,
        emissiveIntensity: 1.5,
        toneMapped: false,
      });
      const eyeGeo = new THREE.BoxGeometry(4.2, 1.4, 2.2);

      const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
      leftEye.position.set(3.2, 9.5, 9.8);
      leftEye.rotation.z = -0.22;
      leftEye.userData = { ignoreWeb: true, ignoreCameraCollision: true };

      const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
      rightEye.position.set(-3.2, 9.5, 9.8);
      rightEye.rotation.z = 0.22;
      rightEye.userData = { ignoreWeb: true, ignoreCameraCollision: true };

      headBone.add(leftEye, rightEye);
      addedAttachments.push([headBone, leftEye], [headBone, rightEye]);
    }

    // Soft Aqua Glowing Wrist Shooters on Forearm Bones
    ['mixamorig:RightForeArm', 'mixamorig:LeftForeArm'].forEach((boneName) => {
      const bone = bonesRef.current[boneName];
      if (!bone) return;
      const cuffMat = new THREE.MeshStandardMaterial({
        color: SUNSET_COLORS.royalPurple,
        emissive: SUNSET_COLORS.cyan,
        emissiveIntensity: 1.25,
        metalness: 0.5,
        roughness: 0.2,
        toneMapped: false,
      });
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(4.3, 1.05, 10, 20), cuffMat);
      cuff.position.set(0, 21, 0);
      cuff.rotation.x = Math.PI / 2;
      cuff.userData = { ignoreWeb: true, ignoreCameraCollision: true };
      bone.add(cuff);
      addedAttachments.push([bone, cuff]);
    });

    return () => {
      addedAttachments.forEach(([parent, obj]) => parent.remove(obj));
    };
  }, [clonedScene, handBoneRef]);

  useEffect(() => {
    if (actions?.idle) {
      actions.idle.reset().fadeIn(0.2).play();
    }
    return () => {
      Object.values(actions || {}).forEach((a) => a?.stop());
    };
  }, [actions]);

  useFrame((state, delta) => {
    const animName = animStateRef.current;
    const t = state.clock.elapsedTime;

    // Select underlying Mixamo base clip
    let targetClip = 'idle';
    let speed = 1;
    if (animName === 'run') {
      targetClip = 'run';
      speed = 1.05;
    } else if (animName === 'sprint') {
      targetClip = 'run';
      speed = 1.48;
    } else if (animName === 'zip') {
      targetClip = 'run';
      speed = 1.65;
    } else if (animName === 'scared') {
      targetClip = 'sad_pose';
      speed = 1.0;
    } else if (animName === 'struggle') {
      targetClip = 'headShake';
      speed = 1.85;
    }

    if (actions && targetClip !== currentClipRef.current) {
      const prev = actions[currentClipRef.current];
      const next = actions[targetClip] || actions.idle;
      if (next && next !== prev) {
        prev?.fadeOut(0.14);
        next.reset().setEffectiveTimeScale(speed).fadeIn(0.14).play();
        currentClipRef.current = targetClip;
      }
    } else if (actions && actions[currentClipRef.current]) {
      actions[currentClipRef.current].setEffectiveTimeScale(speed);
    }

    // Expressive procedural bone layering for all 11 states
    const targetPose = {
      rightArmX: 0,
      rightArmZ: 0,
      rightForeX: 0,
      leftArmX: 0,
      leftArmZ: 0,
      leftForeX: 0,
      spineX: 0,
      rightUpLegX: 0,
      rightLegX: 0,
      leftUpLegX: 0,
      leftLegX: 0,
    };

    if (animName === 'sprint') {
      targetPose.spineX = 0.24;
    } else if (animName === 'jump') {
      targetPose.rightArmX = -1.1;
      targetPose.rightArmZ = -0.35;
      targetPose.leftArmX = -0.95;
      targetPose.leftArmZ = 0.35;
      targetPose.rightUpLegX = -0.75;
      targetPose.rightLegX = 1.05;
      targetPose.leftUpLegX = -0.35;
      targetPose.leftLegX = 0.55;
    } else if (animName === 'fall') {
      targetPose.rightArmZ = -0.85;
      targetPose.leftArmZ = 0.85;
      targetPose.rightArmX = -0.4;
      targetPose.leftArmX = -0.4;
      targetPose.spineX = 0.14;
      targetPose.rightUpLegX = -0.35;
      targetPose.rightLegX = 0.55;
      targetPose.leftUpLegX = 0.22;
      targetPose.leftLegX = 0.35;
    } else if (animName === 'land') {
      targetPose.spineX = 0.42;
      targetPose.rightUpLegX = -0.95;
      targetPose.rightLegX = 1.45;
      targetPose.leftUpLegX = -0.85;
      targetPose.leftLegX = 1.35;
      targetPose.rightArmX = 0.38;
      targetPose.leftArmX = -0.55;
    } else if (animName === 'web-shoot') {
      targetPose.rightArmX = -1.42;
      targetPose.rightArmZ = -0.05;
      targetPose.rightForeX = -0.15;
      targetPose.leftArmX = 0.35;
      targetPose.spineX = 0.12;
    } else if (animName === 'swing') {
      targetPose.rightArmX = -2.45;
      targetPose.rightArmZ = -0.25;
      targetPose.leftArmZ = 0.9;
      targetPose.leftArmX = 0.25;
      targetPose.spineX = -0.15;
      targetPose.rightUpLegX = -0.85;
      targetPose.rightLegX = 1.2;
      targetPose.leftUpLegX = -0.45;
      targetPose.leftLegX = 0.75;
    } else if (animName === 'zip') {
      targetPose.spineX = 0.42;
      targetPose.rightArmX = -1.55;
      targetPose.leftArmX = -1.3;
      targetPose.rightUpLegX = -0.35;
      targetPose.leftUpLegX = -0.55;
      targetPose.leftLegX = 0.75;
    } else if (animName === 'scared') {
      targetPose.spineX = -0.18 + Math.sin(t * 28) * 0.04;
      targetPose.rightArmX = -1.15;
      targetPose.rightForeX = -1.25;
      targetPose.leftArmX = -1.15;
      targetPose.leftForeX = -1.25;
    } else if (animName === 'struggle') {
      const wave = Math.sin(t * 16);
      targetPose.rightArmX = -0.95 + wave * 0.55;
      targetPose.leftArmX = -0.95 - wave * 0.55;
      targetPose.rightArmZ = -0.45;
      targetPose.leftArmZ = 0.45;
      targetPose.spineX = Math.cos(t * 14) * 0.18;
    }

    const b = blendWeightsRef.current;
    const dampRate = 13;
    Object.keys(targetPose).forEach((k) => {
      b[k] = THREE.MathUtils.damp(b[k], targetPose[k], dampRate, delta);
    });

    const bones = bonesRef.current;
    if (bones['mixamorig:Spine']) bones['mixamorig:Spine'].rotation.x += b.spineX;
    if (bones['mixamorig:RightArm']) {
      bones['mixamorig:RightArm'].rotation.x += b.rightArmX;
      bones['mixamorig:RightArm'].rotation.z += b.rightArmZ;
    }
    if (bones['mixamorig:RightForeArm']) bones['mixamorig:RightForeArm'].rotation.x += b.rightForeX;
    if (bones['mixamorig:LeftArm']) {
      bones['mixamorig:LeftArm'].rotation.x += b.leftArmX;
      bones['mixamorig:LeftArm'].rotation.z += b.leftArmZ;
    }
    if (bones['mixamorig:LeftForeArm']) bones['mixamorig:LeftForeArm'].rotation.x += b.leftForeX;
    if (bones['mixamorig:RightUpLeg']) bones['mixamorig:RightUpLeg'].rotation.x += b.rightUpLegX;
    if (bones['mixamorig:RightLeg']) bones['mixamorig:RightLeg'].rotation.x += b.rightLegX;
    if (bones['mixamorig:LeftUpLeg']) bones['mixamorig:LeftUpLeg'].rotation.x += b.leftUpLegX;
    if (bones['mixamorig:LeftLeg']) bones['mixamorig:LeftLeg'].rotation.x += b.leftLegX;
  });

  return (
    <group ref={group} position={[0, -0.87, 0]} scale={1.0}>
      <primitive object={clonedScene} />
    </group>
  );
}

class ModelFallbackBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { err: false };
  }
  static getDerivedStateFromError() {
    return { err: true };
  }
  render() {
    if (this.state.err) {
      return (
        <mesh castShadow>
          <capsuleGeometry args={[0.32, 0.9, 8, 16]} />
          <meshStandardMaterial color={SUNSET_COLORS.royalPurple} />
        </mesh>
      );
    }
    return this.props.children;
  }
}

export default function Player({ handWorldPosRef, activeWebRef, yawRef, emoteTestRef }) {
  const rbRef = useRef(null);
  const meshGroupRef = useRef(null);
  const handBoneRef = useRef(null);
  const flashlightRef = useRef(null);
  const flashTarget = useMemo(() => new THREE.Object3D(), []);
  const mountPos = useMemo(() => useGameStore.getState().playerPos, []);
  const animStateRef = useRef('idle');
  const keysRef = useRef({});
  const wasAirborneRef = useRef(false);
  const landUntilRef = useRef(0);
  const webShootUntilRef = useRef(0);
  const checkpointTimerRef = useRef(0);
  const telemetryTimerRef = useRef(0);
  const prevNearbyIdRef = useRef(null);
  const staminaRef = useRef(100);
  const sprintLockedRef = useRef(false);
  const lastSprintNoiseRef = useRef(0);
  const fearRef = useRef(0);
  const nextHeartbeatRef = useRef(0);

  const { world, rapier } = useRapier();
  const webCommand = useGameStore((s) => s.webCommand);
  const clearWebCommand = useGameStore((s) => s.clearWebCommand);
  const teleportTarget = useGameStore((s) => s.teleportTarget);
  const clearTeleportTarget = useGameStore((s) => s.clearTeleportTarget);
  const hideAvatar = useGameStore((s) =>
    ['coaster_ride', 'droptower_ride', 'bumper_ride', 'gokart_ride'].includes(s.screen) || s.isHiding
  );

  // Movement keyboard listeners (UI hotkeys E / M / Esc are handled globally in App.jsx)
  useEffect(() => {
    const onKeyDown = (e) => {
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e) => {
      keysRef.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Clear active web if fast-travel starts before rb ticks
  useEffect(() => {
    if (teleportTarget) {
      activeWebRef.current = null;
    }
  }, [teleportTarget, activeWebRef]);

  // Execute Click-to-Web Travel Physics when user clicks a 3D target
  useEffect(() => {
    if (!webCommand || !rbRef.current) return;

    const rb = rbRef.current;
    const pos = rb.translation();
    const target = new THREE.Vector3(...webCommand.point);
    const deltaVec = target.clone().sub(new THREE.Vector3(pos.x, pos.y, pos.z));
    const dist = deltaVec.length();

    // Character turns smoothly to face clicked web point
    if (meshGroupRef.current && dist > 0.35) {
      meshGroupRef.current.rotation.y = Math.atan2(deltaVec.x, deltaVec.z);
    }

    webShootUntilRef.current = performance.now() + 260;

    if (webCommand.mode === 'swing') {
      // Pendulum swing with forward & upward momentum
      const dir = deltaVec.clone().normalize();
      rb.setLinvel({ x: dir.x * 13.5, y: Math.max(9.8, dir.y * 12.5), z: dir.z * 13.5 }, true);
      activeWebRef.current = {
        target: webCommand.point,
        normal: webCommand.normal || [0, 1, 0],
        mode: 'swing',
        length: Math.max(5.5, Math.min(dist * 0.84, 17)),
        expiresAt: performance.now() + 1450,
      };
    } else if (webCommand.mode === 'zip') {
      // Fast web-zip pull directly toward high or near point
      const dir = deltaVec.clone().normalize();
      const speed = Math.min(26, Math.max(15, dist * 1.45));
      rb.setLinvel(
        { x: dir.x * speed, y: Math.max(7.2, dir.y * speed + 4.2), z: dir.z * speed },
        true
      );
      activeWebRef.current = {
        target: webCommand.point,
        normal: webCommand.normal || [0, 1, 0],
        mode: 'zip',
        expiresAt: performance.now() + Math.min(620, Math.max(260, (dist / speed) * 1000)),
      };
    } else {
      // Long web-assisted leap for distant ground points
      const horizDir = new THREE.Vector3(deltaVec.x, 0, deltaVec.z);
      if (horizDir.lengthSq() > 0.001) horizDir.normalize();
      const horizSpeed = Math.min(23, Math.max(13.5, dist * 0.78));
      rb.setLinvel({ x: horizDir.x * horizSpeed, y: 11.4, z: horizDir.z * horizSpeed }, true);
      activeWebRef.current = {
        target: webCommand.point,
        normal: webCommand.normal || [0, 1, 0],
        mode: 'leap',
        expiresAt: performance.now() + 540,
      };
    }

    clearWebCommand();
  }, [webCommand, clearWebCommand, activeWebRef]);

  useFrame((state, delta) => {
    const store = useGameStore.getState();
    const rb = rbRef.current;
    if (!rb) return;

    // Reliable teleportation as soon as Rapier RigidBody exists (resilient across WASM Suspense & zone swaps)
    if (store.teleportTarget) {
      const tp = store.teleportTarget.pos;
      rb.setTranslation({ x: tp[0], y: tp[1], z: tp[2] }, true);
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      activeWebRef.current = null;
      wasAirborneRef.current = false;
      store.setPlayerState([tp[0], tp[1], tp[2]], 'idle');
      store.clearTeleportTarget();
      return;
    }

    // Live world position of right hand bone for web rope origin
    if (handBoneRef.current) {
      handBoneRef.current.getWorldPosition(handWorldPosRef.current);
    } else {
      const p = rb.translation();
      handWorldPosRef.current.set(p.x + 0.3, p.y + 0.45, p.z);
    }

    const pos = rb.translation();
    const vel = rb.linvel();

    // Fall safety: respawn cleanly at last checkpoint (never die)
    if (pos.y < -8) {
      const cp = store.lastCheckpoint;
      rb.setTranslation({ x: cp[0], y: cp[1], z: cp[2] }, true);
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      activeWebRef.current = null;
      wasAirborneRef.current = false;
      return;
    }

    // Ground contact probe via Rapier raycast below capsule
    const groundRay = new rapier.Ray(
      { x: pos.x, y: pos.y - GROUND_CHECK_OFFSET, z: pos.z },
      { x: 0, y: -1, z: 0 }
    );
    const groundHit = world.castRay(groundRay, 0.28, true);
    const grounded = Boolean(groundHit) && vel.y <= 3.5;

    // Landing transition detection
    const now = performance.now();
    if (wasAirborneRef.current && grounded && vel.y < -2.2) {
      landUntilRef.current = now + 260;
    }
    wasAirborneRef.current = !grounded;

    // Update safe checkpoint when standing steadily on valid ground/platform
    if (grounded && Math.abs(vel.y) < 0.8 && state.clock.elapsedTime - checkpointTimerRef.current > 1.2) {
      checkpointTimerRef.current = state.clock.elapsedTime;
      store.setLastCheckpoint([pos.x, pos.y + 0.25, pos.z]);
    }

    const playable = store.screen === 'playing';
    let nextAnim = 'idle';

    if (playable) {
      const keys = keysRef.current;
      const keyForward =
        (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
        (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
      const keyStrafe =
        (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
        (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);

      const forward = Math.max(-1, Math.min(1, keyForward + mobileInput.moveY));
      const strafe = Math.max(-1, Math.min(1, keyStrafe + mobileInput.moveX));

      const wantsSprint = Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || mobileInput.sprint);
      let sprinting = wantsSprint;

      if (store.zone === 'haunted') {
        const isMoving = Math.abs(forward) > 0 || Math.abs(strafe) > 0;
        if (sprintLockedRef.current && staminaRef.current >= 18) {
          sprintLockedRef.current = false;
        }
        if (wantsSprint && isMoving && !sprintLockedRef.current && !store.isHiding) {
          staminaRef.current = Math.max(0, staminaRef.current - 24 * delta);
          if (staminaRef.current <= 0.5) sprintLockedRef.current = true;
          if (now - lastSprintNoiseRef.current > 650) {
            lastSprintNoiseRef.current = now;
            store.triggerPlayerNoise([pos.x, pos.y, pos.z], 1.15);
          }
        } else {
          staminaRef.current = Math.min(100, staminaRef.current + 26 * delta);
        }
        sprinting = wantsSprint && isMoving && !sprintLockedRef.current && staminaRef.current > 0.5;
      }

      // Apply any Pendulum Blade pushback impulse cleanly
      if (ghostRuntime.pushbackImpulse) {
        rb.setLinvel(ghostRuntime.pushbackImpulse, true);
        ghostRuntime.pushbackImpulse = null;
      }

      const isLockedInTrapOrCutscene =
        store.zone === 'haunted' &&
        (store.playerTrapState === 'STRUGGLE' || store.playerTrapState === 'TRAPPED' || store.playerTrapState === 'CAUGHT');

      const trapSlowFactor = store.zone === 'haunted' && now < store.trapSlowUntil ? 0.42 : 1.0;
      const escapeBoostFactor = store.zone === 'haunted' && now < store.speedBoostUntil ? 1.45 : 1.0;
      const targetSpeed = 10.5 * (sprinting ? 1.55 : 1.0) * trapSlowFactor * escapeBoostFactor;

      if (store.isHiding || isLockedInTrapOrCutscene) {
        rb.setLinvel({ x: 0, y: Math.min(0, vel.y), z: 0 }, true);
        if (store.isHiding && (Math.abs(forward) > 0 || Math.abs(strafe) > 0 || keys['Space'])) {
          store.exitHidingSpot();
        }
      } else {
        const sinY = Math.sin(yawRef.current);
        const cosY = Math.cos(yawRef.current);
        const moveX = -sinY * forward + cosY * strafe;
        const moveZ = -cosY * forward - sinY * strafe;
        const inputLen = Math.hypot(moveX, moveZ);

        const activeWeb = activeWebRef.current;
        const hasActiveWeb = Boolean(activeWeb && now < activeWeb.expiresAt);

        if (inputLen > 0.05) {
          const nx = moveX / inputLen;
          const nz = moveZ / inputLen;

          if (!hasActiveWeb) {
            // Smooth ground/air acceleration
            const accel = grounded ? 14 : 4.2;
            const vx = THREE.MathUtils.damp(vel.x, nx * targetSpeed, accel, delta);
            const vz = THREE.MathUtils.damp(vel.z, nz * targetSpeed, accel, delta);
            rb.setLinvel({ x: vx, y: vel.y, z: vz }, true);
          } else {
            // Subtle directional air steering during swing/leap
            rb.applyImpulse({ x: nx * 16 * delta, y: 0, z: nz * 16 * delta }, true);
          }

          // Smooth character rotation toward movement direction (unless shooting web right now)
          if (meshGroupRef.current && now > webShootUntilRef.current) {
            const targetAngle = Math.atan2(nx, nz);
            const diff = Math.atan2(
              Math.sin(targetAngle - meshGroupRef.current.rotation.y),
              Math.cos(targetAngle - meshGroupRef.current.rotation.y)
            );
            meshGroupRef.current.rotation.y += diff * Math.min(1, delta * 12);
          }
        } else if (!hasActiveWeb && grounded) {
          // Smooth deceleration to stop
          const vx = THREE.MathUtils.damp(vel.x, 0, 12, delta);
          const vz = THREE.MathUtils.damp(vel.z, 0, 12, delta);
          rb.setLinvel({ x: vx, y: vel.y, z: vz }, true);
        }

        // Space Jump (or release swing into upward flight boost! Also supports mobile Jump button)
        const jumpRequested = Boolean(keys['Space'] || mobileInput.jumpQueued);
        if (jumpRequested) {
          mobileInput.jumpQueued = false;
          if (hasActiveWeb && activeWeb.mode === 'swing') {
            activeWebRef.current = null;
            rb.setLinvel({ x: vel.x * 1.15, y: Math.max(vel.y + 5.5, 11.5), z: vel.z * 1.15 }, true);
            keys['Space'] = false;
          } else if (grounded) {
            rb.setLinvel({ x: vel.x, y: 10.6, z: vel.z }, true);
            playSound('jump', store.soundEnabled);
            keys['Space'] = false;
          }
        }

        // Active Web Pendulum Swing constraint + release momentum
        if (hasActiveWeb) {
          if (activeWeb.mode === 'swing') {
            const anchor = new THREE.Vector3(...activeWeb.target);
            const pVec = new THREE.Vector3(pos.x, pos.y, pos.z);
            const toAnchor = anchor.clone().sub(pVec);
            const dist = toAnchor.length();

            if (dist > activeWeb.length && dist > 0.01) {
              const radialDir = toAnchor.clone().divideScalar(dist);
              const stretch = dist - activeWeb.length;
              rb.applyImpulse(
                {
                  x: radialDir.x * stretch * delta * 34,
                  y: radialDir.y * stretch * delta * 42,
                  z: radialDir.z * stretch * delta * 34,
                },
                true
              );
            }

            // Smooth release into flight at swing apex
            if (pos.y > anchor.y - 1.5 && now > activeWeb.expiresAt - 650) {
              activeWebRef.current = null;
              rb.setLinvel({ x: vel.x * 1.12, y: Math.max(vel.y, 8.2), z: vel.z * 1.12 }, true);
            }
          }
        } else {
          activeWebRef.current = null;
        }
      }

      // Determine priority animation state across all 11 supported animations
      const horizSpeed = Math.hypot(vel.x, vel.z);
      const isTrapStruggle =
        store.zone === 'haunted' &&
        (store.playerTrapState === 'STRUGGLE' || store.playerTrapState === 'TRAPPED' || now < store.trapSlowUntil);
      const isBurstScared =
        store.zone === 'haunted' &&
        (store.playerTrapState === 'CAUGHT' || (store.lastScareEvent && now - store.lastScareEvent.ts < 1400));
      const sinMoveLen = Math.hypot(forward, strafe);
      if (isBurstScared) {
        nextAnim = 'scared';
      } else if (isTrapStruggle) {
        nextAnim = 'struggle';
      } else if (emoteTestRef?.current && now < emoteTestRef.current.until) {
        nextAnim = emoteTestRef.current.type; // 'scared' or 'struggle'
      } else if (now < webShootUntilRef.current) {
        nextAnim = 'web-shoot';
      } else if (activeWebRef.current && now < activeWebRef.current.expiresAt) {
        nextAnim = activeWebRef.current.mode === 'swing' ? 'swing' : 'zip';
      } else if (!grounded && !store.isHiding) {
        nextAnim = vel.y > 1.2 ? 'jump' : 'fall';
      } else if (now < landUntilRef.current) {
        nextAnim = 'land';
      } else if (!store.isHiding && (sinMoveLen > 0.05 || horizSpeed > 1.8)) {
        nextAnim = sprinting && sinMoveLen > 0.05 ? 'sprint' : 'run';
      } else {
        nextAnim = 'idle';
      }
    } else {
      rb.setLinvel({ x: 0, y: vel.y, z: 0 }, true);
      nextAnim = 'idle';
    }

    animStateRef.current = nextAnim;

    // Proximity detection for park attraction signboards & badge auto-discovery
    if (playable && store.zone === 'park') {
      let matched = null;
      for (const attr of STEP4_ATTRACTIONS) {
        const d = Math.hypot(attr.signPos[0] - pos.x, attr.signPos[2] - pos.z);
        if (d <= attr.radius) {
          matched = attr;
          break;
        }
      }
      const nextId = matched ? matched.id : null;
      if (nextId !== prevNearbyIdRef.current) {
        prevNearbyIdRef.current = nextId;
        store.setNearbyAttraction(matched);
        if (matched && matched.countsForBadge) {
          store.markBadgeVisited(matched.id);
        }
      }
    } else if (prevNearbyIdRef.current !== null) {
      prevNearbyIdRef.current = null;
      store.setNearbyAttraction(null);
    }

    // Update Haunted House Flashlight Spotlight (with Flash Burst overload + proximity flicker!)
    if (flashlightRef.current) {
      const active = store.zone === 'haunted' && store.flashlightOn && store.screen === 'playing' && !store.isHiding;
      flashlightRef.current.visible = active;
      if (active) {
        const isBurst = now < store.flashBurstUntil;
        const nearDist = ghostRuntime.nearestGhostDist ?? 99;
        let flicker = 1.0;
        if (!isBurst && nearDist < 10.5 && !store.reduceScares && !store.reduceMotion) {
          const proximity = (10.5 - nearDist) / 10.5;
          const gate = Math.sin(state.clock.elapsedTime * 31) * Math.cos(state.clock.elapsedTime * 19);
          flicker = gate > 0.45 - proximity * 0.4 ? 0.15 : 1.0;
        }
        flashlightRef.current.intensity = (isBurst ? 46 : 18) * flicker;
        flashlightRef.current.angle = isBurst ? 0.85 : 0.56;
        const fy = yawRef.current;
        flashlightRef.current.position.set(pos.x, pos.y + 0.55, pos.z);
        flashTarget.position.set(
          pos.x - Math.sin(fy) * 9,
          pos.y - 0.35,
          pos.z - Math.cos(fy) * 9
        );
        flashTarget.updateMatrixWorld();
      }
    }

    // Compute Fear meter + Heartbeat audio cadence + Spatial Listener inside Haunted House
    if (store.zone === 'haunted' && store.screen === 'playing') {
      updateAudioListener([pos.x, pos.y, pos.z], yawRef.current);
      fearRef.current = store.fear;
      let minGhostDist = Infinity;
      for (const gp of Object.values(ghostRuntime.ghostWorldPos)) {
        const gd = Math.hypot(gp[0] - pos.x, gp[1] - pos.y, gp[2] - pos.z);
        if (gd < minGhostDist) minGhostDist = gd;
      }
      ghostRuntime.nearestGhostDist = minGhostDist;

      if (store.playerTrapState === 'STRUGGLE' || store.playerTrapState === 'CAUGHT') {
        fearRef.current = Math.min(100, fearRef.current + 28 * delta);
      } else if (minGhostDist < 13) {
        const proximityFactor = (13 - minGhostDist) / 13;
        fearRef.current = Math.min(100, fearRef.current + (6 + proximityFactor * 16) * delta);
      } else {
        fearRef.current = Math.max(0, fearRef.current - 4.5 * delta);
      }

      if (fearRef.current > 28 || store.playerTrapState === 'STRUGGLE') {
        const interval = store.playerTrapState === 'STRUGGLE'
          ? 0.36
          : Math.max(0.38, 1.05 - (fearRef.current / 100) * 0.65);
        if (state.clock.elapsedTime >= nextHeartbeatRef.current) {
          nextHeartbeatRef.current = state.clock.elapsedTime + interval;
          playSound('heartbeat', store.soundEnabled, store.reduceScares);
        }
      }
    }

    // Throttled store telemetry for HUD + camera
    if (state.clock.elapsedTime - telemetryTimerRef.current > 0.05) {
      telemetryTimerRef.current = state.clock.elapsedTime;
      store.setPlayerState([pos.x, pos.y, pos.z], nextAnim);
      if (store.zone === 'haunted') {
        store.setStamina(Math.round(staminaRef.current));
        store.setFear(Math.round(fearRef.current));
      }
    }
  });

  return (
    <>
      <primitive object={flashTarget} />
      <spotLight
        ref={flashlightRef}
        target={flashTarget}
        color="#E0F2FE"
        intensity={18}
        distance={26}
        angle={0.56}
        penumbra={0.55}
        decay={1.5}
        visible={false}
      />
      <RigidBody
        ref={rbRef}
        position={mountPos}
        enabledRotations={[false, false, false]}
        mass={1}
        linearDamping={0.2}
        colliders={false}
        userData={{ ignoreWeb: true, ignoreCameraCollision: true }}
      >
        <CapsuleCollider args={[0.55, 0.32]} />
        <group ref={meshGroupRef} visible={!hideAvatar}>
          <ModelFallbackBoundary>
            <RiggedHumanoid animStateRef={animStateRef} handBoneRef={handBoneRef} />
          </ModelFallbackBoundary>
        </group>
      </RigidBody>
    </>
  );
}

useGLTF.preload('/models/xbot.glb');
