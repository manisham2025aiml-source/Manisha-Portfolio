import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { SUNSET_COLORS } from '../theme';
import { useGameStore } from '../store/gameStore';
import { PARK_ASSIST_ANCHORS } from './parkAnchors';
import { getWebSplatTexture } from '../utils/proceduralTextures';
import { playSound } from '../utils/soundEngine';
import { ghostRuntime } from './haunted/ghostRuntime';

export const MAX_WEB_RANGE = 48;

function classifyTravelMode(targetVec, playerVec) {
  const dist = targetVec.distanceTo(playerVec);
  const dy = targetVec.y - playerVec.y;
  if (dy > 3.2 && dist >= 10) return 'swing';
  if (dy > 1.8 || dist < 16) return 'zip';
  return 'leap';
}

const NO_RAYCAST = () => null;

function shouldIgnoreObject(obj) {
  if (!obj.visible || obj.isPoints || obj.isLine || obj.isLine2) return true;
  let cur = obj;
  while (cur) {
    if (cur.userData?.ignoreWeb) return true;
    cur = cur.parent;
  }
  return false;
}

function findInteractiveMeta(obj) {
  let cur = obj;
  let attractionId = null;
  let ferrisCategory = null;
  let categoryLabel = null;
  let isCrystalBall = false;
  let ghostId = null;
  let ghostName = null;
  let isCeilingBeam = false;
  let isStruggleAnchor = false;

  while (cur) {
    if (!attractionId && cur.userData?.attractionId) {
      attractionId = cur.userData.attractionId;
    }
    if (!ferrisCategory && cur.userData?.ferrisCategory) {
      ferrisCategory = cur.userData.ferrisCategory;
      categoryLabel = cur.userData.categoryLabel || ferrisCategory;
    }
    if (cur.userData?.isCrystalBall) {
      isCrystalBall = true;
    }
    if (!ghostId && cur.userData?.ghostId) {
      ghostId = cur.userData.ghostId;
      ghostName = cur.userData.ghostName || 'Ghost';
    }
    if (cur.userData?.isCeilingBeam) {
      isCeilingBeam = true;
    }
    if (cur.userData?.isStruggleAnchor) {
      isStruggleAnchor = true;
    }
    cur = cur.parent;
  }

  return { attractionId, ferrisCategory, categoryLabel, isCrystalBall, ghostId, ghostName, isCeilingBeam, isStruggleAnchor };
}

/**
 * Click-to-Web System:
 * - Cursor raycast + forgiving auto-aim assist onto elevated poles/platforms
 * - Valid hover soft pink-gold 3D target glow + cursor crosshair telemetry
 * - Out-of-range / sky faded crosshair telemetry
 * - Real curved white-aqua rope anchored live from the character's right hand bone
 * - Hot-pink impact spark + surface-aligned 3D web splat decal where the web sticks
 */
export default function WebSystem({ handWorldPosRef, activeWebRef }) {
  const { camera, scene, gl } = useThree();
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const pointer = useRef(new THREE.Vector2(0, 0));
  const downPos = useRef({ x: 0, y: 0 });
  const dragMoved = useRef(false);
  const lastHoverTs = useRef(0);

  const [hover3D, setHover3D] = useState(null);
  const [webRope, setWebRope] = useState(null);
  const [splats, setSplats] = useState([]);

  const splatTex = useMemo(() => getWebSplatTexture(), []);
  const screen = useGameStore((s) => s.screen);

  function evaluateCursor(clientX, clientY) {
    const rect = gl.domElement.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
    pointer.current.set(nx, ny);
    raycaster.setFromCamera(pointer.current, camera);

    const pArr = useGameStore.getState().playerPos;
    const pVec = new THREE.Vector3(...pArr);

    // 1. Check forgiving Auto-Aim Assist onto tall swing poles & elevated platforms first
    let bestAssist = null;
    let bestAssistScore = Infinity;
    const cursorPxX = clientX - rect.left;
    const cursorPxY = clientY - rect.top;

    for (const anchor of PARK_ASSIST_ANCHORS) {
      const aVec = new THREE.Vector3(...anchor.pos);
      const distToPlayer = aVec.distanceTo(pVec);
      if (distToPlayer < 2.2 || distToPlayer > MAX_WEB_RANGE) continue;

      const proj = aVec.clone().project(camera);
      if (proj.z < -1 || proj.z > 1) continue; // behind camera

      const sx = (proj.x * 0.5 + 0.5) * rect.width;
      const sy = (-proj.y * 0.5 + 0.5) * rect.height;
      const pxDist = Math.hypot(sx - cursorPxX, sy - cursorPxY);

      if (pxDist <= anchor.assistPx && pxDist < bestAssistScore) {
        bestAssistScore = pxDist;
        bestAssist = {
          point: anchor.pos,
          normal: [0, 1, 0],
          dist: Math.round(distToPlayer),
          inRange: true,
          isAssisted: true,
          label: anchor.label,
          mode: classifyTravelMode(aVec, pVec),
          screenX: sx,
          screenY: sy,
        };
      }
    }

    // 2. Direct cursor raycast against world geometry
    const hits = raycaster.intersectObjects(scene.children, true);
    let directHit = null;
    for (const hit of hits) {
      if (shouldIgnoreObject(hit.object)) continue;
      const dist = hit.point.distanceTo(pVec);
      if (dist < 1.1) continue;

      const normal = hit.face
        ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize()
        : new THREE.Vector3(0, 1, 0);

      const meta = findInteractiveMeta(hit.object);

      directHit = {
        point: [hit.point.x, hit.point.y, hit.point.z],
        normal: [normal.x, normal.y, normal.z],
        dist: Math.round(dist),
        inRange: dist <= MAX_WEB_RANGE,
        isAssisted: false,
        attractionId: meta.attractionId,
        ferrisCategory: meta.ferrisCategory,
        categoryLabel: meta.categoryLabel,
        isCrystalBall: meta.isCrystalBall,
        ghostId: meta.ghostId,
        ghostName: meta.ghostName,
        isCeilingBeam: meta.isCeilingBeam,
        isStruggleAnchor: meta.isStruggleAnchor,
        label: meta.isStruggleAnchor
          ? 'Rip Free From Trap!'
          : meta.ghostId
            ? `Stun ${meta.ghostName} (3s)`
            : meta.isCeilingBeam
              ? 'Zip to Ceiling Beam'
              : meta.ferrisCategory
                ? `Swing to ${meta.categoryLabel}`
                : meta.isCrystalBall
                  ? 'Open Crystal Ball'
                  : meta.attractionId
                    ? 'Enter Attraction'
                    : hit.point.y > 2.2
                      ? 'Elevated Target'
                      : 'Ground Surface',
        mode: meta.isCeilingBeam ? 'zip' : classifyTravelMode(hit.point, pVec),
        screenX: cursorPxX,
        screenY: cursorPxY,
      };
      break;
    }

    // Prefer tight assisted anchor in the Park only (skip outdoor park anchors inside Haunted House)
    const inPark = useGameStore.getState().zone === 'park';
    if (
      inPark &&
      bestAssist &&
      (!directHit || !directHit.inRange || bestAssistScore < 42 || directHit.dist > bestAssist.dist + 4)
    ) {
      return bestAssist;
    }

    if (directHit) return directHit;

    // Sky / open void -> faded out-of-range crosshair
    return {
      point: null,
      normal: [0, 1, 0],
      dist: null,
      inRange: false,
      isAssisted: false,
      label: 'Out of Range',
      mode: null,
      screenX: cursorPxX,
      screenY: cursorPxY,
    };
  }

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e) => {
      if (e.button !== 0) return;
      downPos.current = { x: e.clientX, y: e.clientY };
      dragMoved.current = false;
    };

    const onPointerMove = (e) => {
      if (e.buttons === 1) {
        const dx = e.clientX - downPos.current.x;
        const dy = e.clientY - downPos.current.y;
        if (Math.hypot(dx, dy) > 8) dragMoved.current = true;
      }

      const store = useGameStore.getState();
      if (store.screen !== 'playing') return;

      const now = performance.now();
      if (now - lastHoverTs.current < 32) return;
      lastHoverTs.current = now;

      const res = evaluateCursor(e.clientX, e.clientY);
      store.setHoverTarget(res);

      if (res.inRange && res.point) {
        setHover3D({
          pos: res.point,
          normal: res.normal,
          assisted: res.isAssisted,
        });
      } else {
        setHover3D(null);
      }
    };

    const onPointerLeave = () => {
      useGameStore.getState().setHoverTarget(null);
      setHover3D(null);
    };

    const onPointerUp = (e) => {
      if (e.button !== 0 || dragMoved.current) return;
      const store = useGameStore.getState();
      if (store.screen !== 'playing') return;

      const res = evaluateCursor(e.clientX, e.clientY);
      if (!res.inRange || !res.point) return;

      // Web-swinging onto a Ferris Wheel gondola shoots the web AND opens that Skill category!
      if (res.ferrisCategory) {
        playSound('swingWhoosh', store.soundEnabled);
        store.triggerWebTo({
          point: res.point,
          normal: res.normal,
          mode: res.mode,
          dist: res.dist,
        });
        setTimeout(() => {
          useGameStore.getState().openInfoPanel('ferris', res.ferrisCategory);
        }, 420);
        return;
      }

      // Clicking a glowing Struggle Anchor while trapped fires a web to rip free quickly!
      if (res.isStruggleAnchor && store.playerTrapState === 'STRUGGLE') {
        store.mashStruggle(55, true);
        activeWebRef.current = {
          target: res.point,
          normal: [0, 1, 0],
          mode: 'stun',
          expiresAt: performance.now() + 340,
        };
        return;
      }

      // Clicking a Ghost in Haunted House shoots a web to stun it for 3s (6s cooldown)!
      if (res.ghostId) {
        if (!store.canUseWebStun()) return;
        store.recordWebStunShot();
        ghostRuntime.requestStun(res.ghostId, 3000);
        activeWebRef.current = {
          target: res.point,
          normal: res.normal || [0, 0, 1],
          mode: 'stun',
          expiresAt: performance.now() + 340,
        };
        const splatId = performance.now() + Math.random();
        setSplats((prev) => [
          ...prev.slice(-7),
          {
            id: splatId,
            pos: res.point,
            quat: [0, 0, 0, 1],
            expiresAt: performance.now() + 1400,
          },
        ]);
        return;
      }

      // Clicking a nearby attraction signboard, Crystal Ball, Train, or Arcade opens its InfoPanel!
      if (res.attractionId && (res.dist <= 22 || res.isCrystalBall)) {
        store.openInfoPanel(res.attractionId);
        return;
      }

      // Add lingering surface-aligned web splat decal at impact point
      const normalVec = new THREE.Vector3(...(res.normal || [0, 1, 0])).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normalVec);
      const offsetPos = new THREE.Vector3(...res.point).addScaledVector(normalVec, 0.04);

      const splatId = performance.now() + Math.random();
      setSplats((prev) => [
        ...prev.slice(-7),
        {
          id: splatId,
          pos: offsetPos.toArray(),
          quat: quat.toArray(),
          expiresAt: performance.now() + 2600,
        },
      ]);

      playSound(res.mode === 'swing' ? 'swingWhoosh' : 'webShoot', store.soundEnabled);

      store.triggerWebTo({
        point: res.point,
        normal: res.normal,
        mode: res.mode,
        dist: res.dist,
      });
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerleave', onPointerLeave);
    dom.addEventListener('pointerup', onPointerUp);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerleave', onPointerLeave);
      dom.removeEventListener('pointerup', onPointerUp);
    };
  }, [gl, camera, scene]);

  // Animate curved glowing white-aqua rope from live hand bone to hit point & prune expired splats
  useFrame((state) => {
    const now = performance.now();
    const active = activeWebRef.current;

    if (active && now < active.expiresAt) {
      const start = handWorldPosRef.current.clone();
      const end = new THREE.Vector3(...active.target);
      const mid = start.clone().lerp(end, 0.5);
      const sag = Math.min(1.35, start.distanceTo(end) * 0.075);
      mid.y -= sag;

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      setWebRope({
        points: curve.getPoints(14).map((v) => [v.x, v.y, v.z]),
        end: active.target,
        pulse: 1 + Math.sin(state.clock.elapsedTime * 32) * 0.15,
      });
    } else if (webRope) {
      setWebRope(null);
    }

    setSplats((prev) => (prev.some((s) => now > s.expiresAt) ? prev.filter((s) => now <= s.expiresAt) : prev));
  });

  if (screen !== 'playing') return null;

  return (
    <group userData={{ ignoreWeb: true, ignoreCameraCollision: true }}>
      {/* Soft Pink-Gold Hover Target Glow Ring */}
      {hover3D && (
        <group position={hover3D.pos}>
          <mesh raycast={NO_RAYCAST}>
            <sphereGeometry args={[hover3D.assisted ? 0.42 : 0.24, 14, 14]} />
            <meshBasicMaterial
              color={hover3D.assisted ? SUNSET_COLORS.sunnyGold : SUNSET_COLORS.hotPink}
              transparent
              opacity={0.88}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} raycast={NO_RAYCAST}>
            <torusGeometry args={[hover3D.assisted ? 0.72 : 0.45, 0.055, 8, 24]} />
            <meshBasicMaterial
              color={SUNSET_COLORS.sunnyGold}
              transparent
              opacity={0.75}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {/* Glowing White-Aqua Web Rope + Hot-Pink Spark at Impact */}
      {webRope && (
        <group>
          <Line points={webRope.points} color="#FFFFFF" lineWidth={2.8} raycast={NO_RAYCAST} />
          <Line
            points={webRope.points}
            color={SUNSET_COLORS.cyan}
            lineWidth={6}
            transparent
            opacity={0.5}
            raycast={NO_RAYCAST}
          />

          {/* Hot-Pink Impact Spark */}
          <mesh position={webRope.end} scale={webRope.pulse} raycast={NO_RAYCAST}>
            <sphereGeometry args={[0.3, 12, 12]} />
            <meshBasicMaterial color={SUNSET_COLORS.hotPink} toneMapped={false} />
          </mesh>
          <mesh position={webRope.end} scale={webRope.pulse * 1.45} raycast={NO_RAYCAST}>
            <sphereGeometry args={[0.45, 10, 10]} />
            <meshBasicMaterial
              color={SUNSET_COLORS.sunnyGold}
              transparent
              opacity={0.35}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {/* Stuck Surface-Aligned 3D Web Splats */}
      {splats.map((splat) => (
        <mesh key={splat.id} position={splat.pos} quaternion={splat.quat} raycast={NO_RAYCAST}>
          <planeGeometry args={[1.4, 1.4]} />
          <meshBasicMaterial
            map={splatTex}
            transparent
            opacity={0.92}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
