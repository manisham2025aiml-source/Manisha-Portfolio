import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';
import { coasterRuntime } from './coaster/coasterRuntime';
import { rideRuntime } from './rides/rideRuntime';
import { ghostRuntime } from './haunted/ghostRuntime';

const WORLD_UP = new THREE.Vector3(0, 1, 0);

/**
 * Third-Person Follow Camera + Coaster First-Person / Chase Camera + Train On-Rails Tour
 */
export default function CameraRig({ yawRef }) {
  const { camera, gl, scene } = useThree();
  const pitchRef = useRef(0.28);
  const desiredDistRef = useRef(9.0);
  const smoothDistRef = useRef(9.0);
  const draggingRef = useRef(false);
  const dragPointerIdRef = useRef(null);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const pivotSmoothRef = useRef(new THREE.Vector3(0, 3.0, 54));

  const collisionRaycaster = useMemo(() => new THREE.Raycaster(), []);

  useEffect(() => {
    const dom = gl.domElement;

    const onContextMenu = (e) => e.preventDefault();

    const onPointerDown = (e) => {
      if (e.button === 2 || e.pointerType === 'touch') {
        draggingRef.current = true;
        dragPointerIdRef.current = e.pointerId;
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerMove = (e) => {
      if (!draggingRef.current || e.pointerId !== dragPointerIdRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      yawRef.current -= dx * 0.0065;
      pitchRef.current = THREE.MathUtils.clamp(pitchRef.current + dy * 0.0048, 0.05, 1.05);
    };

    const onPointerUp = (e) => {
      if (e.pointerId === dragPointerIdRef.current || e.button === 2) {
        draggingRef.current = false;
        dragPointerIdRef.current = null;
      }
    };

    const onWheel = (e) => {
      const store = useGameStore.getState();
      if (store.screen !== 'playing') return;
      desiredDistRef.current = THREE.MathUtils.clamp(
        desiredDistRef.current + e.deltaY * 0.008,
        4.2,
        18.5
      );
    };

    dom.addEventListener('contextmenu', onContextMenu);
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      dom.removeEventListener('contextmenu', onContextMenu);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [gl, yawRef]);

  useFrame((state, delta) => {
    const store = useGameStore.getState();

    // Gentle orbital framing looking through Park Entrance Arch on Start Screen
    if (store.screen === 'start') {
      camera.up.lerp(WORLD_UP, 0.2).normalize();
      if (Math.abs(camera.fov - 55) > 0.1) {
        camera.fov = THREE.MathUtils.damp(camera.fov, 55, 6, delta);
        camera.updateProjectionMatrix();
      }
      const t = state.clock.elapsedTime;
      const startPos = new THREE.Vector3(
        Math.sin(t * 0.2) * 14,
        7.5 + Math.sin(t * 0.35) * 1.2,
        66
      );
      camera.position.lerp(startPos, 1 - Math.exp(-delta * 3.5));
      camera.lookAt(0, 6.2, 34);
      return;
    }

    // Step 6 Roller Coaster First-Person & Third-Person Chase Camera
    if (store.screen === 'coaster_ride') {
      const leadPos = coasterRuntime.leadPos;
      const tangent = coasterRuntime.leadTangent;
      const up = coasterRuntime.leadUp;
      const speedNorm = coasterRuntime.speedNormalized;
      const tNow = state.clock.elapsedTime;

      // Dynamic FOV surge at high drop speed (unless Reduce Motion enabled)
      const targetFov = store.reduceMotion ? 55 : 55 + speedNorm * 14;
      if (Math.abs(camera.fov - targetFov) > 0.08) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, delta);
        camera.updateProjectionMatrix();
      }

      // Subtle high-speed drop shake (disabled in Reduce Motion)
      const shakeAmp = !store.reduceMotion && speedNorm > 0.52 ? (speedNorm - 0.52) * 0.18 : 0;
      const shakeX = shakeAmp * Math.sin(tNow * 42);
      const shakeY = shakeAmp * Math.cos(tNow * 37);

      if (store.coasterCamera === 'first') {
        // First-Person View seated in front cart tilted by track banking/loop
        const eyePos = leadPos
          .clone()
          .addScaledVector(up, 1.52)
          .addScaledVector(tangent, 0.22);
        eyePos.x += shakeX;
        eyePos.y += shakeY;

        const lookTarget = eyePos
          .clone()
          .addScaledVector(tangent, 16)
          .addScaledVector(up, 0.2);

        camera.position.copy(eyePos);
        camera.up.lerp(up, 1 - Math.exp(-delta * 14)).normalize();
        camera.lookAt(lookTarget);
      } else {
        // Third-Person Chase Camera trailing the 3-car train
        const chasePos = leadPos
          .clone()
          .addScaledVector(tangent, -8.8)
          .addScaledVector(up, 3.2);
        chasePos.x += shakeX;
        chasePos.y = Math.max(1.4, chasePos.y + shakeY);

        camera.position.lerp(chasePos, 1 - Math.exp(-delta * 12));
        camera.up.lerp(up.clone().lerp(WORLD_UP, 0.35).normalize(), 1 - Math.exp(-delta * 8)).normalize();
        camera.lookAt(leadPos.clone().addScaledVector(tangent, 3.5));
      }
      return;
    }

    // Express Train On-Rails 3-Stop Experience Tour
    if (store.screen === 'train_ride') {
      camera.up.lerp(WORLD_UP, 0.2).normalize();
      const stopAngles = [0.0, 2.09, 4.19];
      const targetAngle = stopAngles[store.trainStop] ?? 0;
      const radiusX = 9.5;
      const radiusZ = 7.5;
      const centerX = -16;
      const centerZ = 16;

      const camX = centerX + Math.cos(targetAngle) * (radiusX + 5.5);
      const camZ = centerZ + Math.sin(targetAngle) * (radiusZ + 5.5);
      camera.position.lerp(new THREE.Vector3(camX, 5.2, camZ), 1 - Math.exp(-delta * 4.2));
      camera.lookAt(
        centerX + Math.cos(targetAngle) * 3.5,
        2.2,
        centerZ + Math.sin(targetAngle) * 3.5
      );
      return;
    }

    // Step 7A Drop Tower + Quiz Camera (free-fall drop shake & FOV rush!)
    if (store.screen === 'droptower_ride') {
      camera.up.lerp(WORLD_UP, 0.25).normalize();
      const dy = rideRuntime.dropY;
      const speedNorm = Math.min(1, rideRuntime.dropSpeed / 26);
      const targetFov = store.reduceMotion ? 55 : 55 + speedNorm * 14;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, delta);
        camera.updateProjectionMatrix();
      }
      const shake = !store.reduceMotion && speedNorm > 0.35 ? Math.sin(state.clock.elapsedTime * 45) * 0.2 : 0;
      camera.position.lerp(new THREE.Vector3(-20 + shake, dy + 2.2, -20.5 + shake), 1 - Math.exp(-delta * 10));
      camera.lookAt(-20, Math.max(2, dy - 3.5), -30);
      return;
    }

    // Step 7B Bumper Arena Chase View
    if (store.screen === 'bumper_ride') {
      camera.up.lerp(WORLD_UP, 0.25).normalize();
      const bp = rideRuntime.bumperPos;
      const by = rideRuntime.bumperYaw;
      const desired = new THREE.Vector3(
        bp.x - Math.sin(by) * 8.5,
        bp.y + 6.2,
        bp.z - Math.cos(by) * 8.5
      );
      camera.position.lerp(desired, 1 - Math.exp(-delta * 8));
      camera.lookAt(bp.x, bp.y + 0.5, bp.z);
      return;
    }

    // Step 7C Go-Kart Chase View
    if (store.screen === 'gokart_ride') {
      camera.up.lerp(WORLD_UP, 0.25).normalize();
      const kp = rideRuntime.kartPos;
      const ky = rideRuntime.kartYaw;
      const desired = new THREE.Vector3(
        kp.x - Math.sin(ky) * 7.8,
        kp.y + 3.6,
        kp.z - Math.cos(ky) * 7.8
      );
      camera.position.lerp(desired, 1 - Math.exp(-delta * 10));
      camera.lookAt(kp.x + Math.sin(ky) * 4, kp.y + 0.8, kp.z + Math.cos(ky) * 4);
      return;
    }

    // Standard upright FOV when leaving coaster
    if (camera.up.distanceTo(WORLD_UP) > 0.01) {
      camera.up.lerp(WORLD_UP, 1 - Math.exp(-delta * 10)).normalize();
    }
    if (Math.abs(camera.fov - 55) > 0.1) {
      camera.fov = THREE.MathUtils.damp(camera.fov, 55, 8, delta);
      camera.updateProjectionMatrix();
    }

    if (store.screen !== 'playing') return;

    // Step 10 SCARE Cutscene Camera: snaps straight to catching ghost's face + screen shake!
    if (store.zone === 'haunted' && store.playerTrapState === 'CAUGHT' && store.scareCutscene) {
      const gp = ghostRuntime.ghostWorldPos[store.scareCutscene.ghostId] || store.playerPos;
      const t = state.clock.elapsedTime;
      const shakeAmt = store.reduceMotion || store.reduceScares ? 0.04 : 0.16;
      const shakeX = Math.sin(t * 58) * shakeAmt;
      const shakeY = Math.cos(t * 64) * shakeAmt;
      const p = store.playerPos;
      const dirX = p[0] - gp[0];
      const dirZ = p[2] - gp[2];
      const len = Math.max(0.01, Math.hypot(dirX, dirZ));
      const camX = gp[0] + (dirX / len) * 1.65 + shakeX;
      const camZ = gp[2] + (dirZ / len) * 1.65 + shakeY;
      camera.position.lerp(new THREE.Vector3(camX, gp[1] + 1.58 + shakeY, camZ), 1 - Math.exp(-delta * 18));
      camera.lookAt(gp[0], gp[1] + 1.56, gp[2]);
      return;
    }

    const p = store.playerPos;
    const targetPivot = new THREE.Vector3(p[0], p[1] + 1.45, p[2]);
    pivotSmoothRef.current.lerp(targetPivot, 1 - Math.exp(-delta * 14));

    const sinY = Math.sin(yawRef.current);
    const cosY = Math.cos(yawRef.current);
    const cosP = Math.cos(pitchRef.current);
    const sinP = Math.sin(pitchRef.current);

    const dirToCam = new THREE.Vector3(sinY * cosP, sinP, cosY * cosP).normalize();

    const targetDist = store.zone === 'haunted' ? Math.min(desiredDistRef.current, 4.6) : desiredDistRef.current;

    // Camera Collision Raycast against solid walls / obstacles / ground
    collisionRaycaster.camera = camera;
    collisionRaycaster.set(pivotSmoothRef.current, dirToCam);
    collisionRaycaster.far = targetDist + 0.6;
    const hits = collisionRaycaster.intersectObjects(scene.children, true);

    let safeDist = targetDist;
    for (const hit of hits) {
      if (!hit.object.visible) continue;
      if (hit.object.isPoints || hit.object.isLine || hit.object.isLine2) continue;

      let blocked = true;
      let cur = hit.object;
      while (cur) {
        if (cur.userData?.ignoreCameraCollision || cur.userData?.ignoreWeb) {
          blocked = false;
          break;
        }
        cur = cur.parent;
      }
      if (!blocked) continue;

      if (hit.distance < safeDist) {
        safeDist = Math.max(1.75, hit.distance - 0.5);
        break;
      }
    }

    const rate = safeDist < smoothDistRef.current ? 18 : 7.5;
    smoothDistRef.current = THREE.MathUtils.damp(smoothDistRef.current, safeDist, rate, delta);

    const camPos = pivotSmoothRef.current
      .clone()
      .addScaledVector(dirToCam, smoothDistRef.current);
    const minCamY = store.zone === 'haunted' && p[1] < -1.0 ? -3.4 : 1.15;
    camPos.y = Math.max(minCamY, camPos.y);

    // Subtle Fear-driven camera sway inside Haunted House
    if (store.zone === 'haunted' && store.fear > 15 && !store.reduceMotion) {
      const sway = (store.fear / 100) * 0.095;
      const t = state.clock.elapsedTime;
      camPos.x += Math.sin(t * 2.6) * sway;
      camPos.y += Math.cos(t * 3.4) * sway * 0.65;
    }

    camera.position.copy(camPos);
    camera.lookAt(pivotSmoothRef.current);
  });

  return null;
}
