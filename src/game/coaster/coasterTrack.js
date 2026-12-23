import * as THREE from 'three';

const CONTROL_POINTS = [
  // Station straight heading +X
  [-12, 2.2, -38],
  [0, 2.2, -38],
  [12, 2.2, -38],

  // Chain Lift Hill (~35.2 units summit)
  [21, 9.5, -38.5],
  [30, 23.0, -39.5],
  [38, 35.2, -41.5],

  // First Big Drop
  [40, 26.0, -47.5],
  [35, 6.2, -52.5],

  // Airtime Hill
  [24, 19.5, -55.0],
  [12, 7.2, -56.5],

  // Banked Left Turn toward Vertical Loop
  [0, 9.0, -58.0],
  [-14, 11.2, -55.5],
  [-23, 6.8, -49.5],

  // Vertical Loop (shifted slightly along Z so entry/exit rails clear cleanly)
  [-24, 5.4, -47.2],
  [-16.5, 13.5, -47.6],
  [-22.5, 22.8, -48.1],
  [-29.5, 13.8, -48.6],
  [-22.5, 5.2, -49.1],

  // Corkscrew Barrel Section
  [-11, 6.5, -49.2],
  [-2, 14.5, -47.0],
  [6, 16.5, -44.0],
  [13, 9.8, -41.5],

  // Banked Right Turn into Brake Run
  [10, 7.2, -45.5],
  [-2, 5.5, -45.0],
  [-15, 3.6, -42.0],
  [-22, 2.3, -39.0],
  [-17, 2.2, -38.0],
];

const UP_WORLD = new THREE.Vector3(0, 1, 0);

function smoothstep01(x) {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

/**
 * Computes closed CatmullRomCurve3 + parallel-transport frames with curvature banking,
 * vertical loop inversion, and corkscrew roll, plus rails, instanced ties, supports, and rings.
 */
export function buildCoasterTrackData() {
  const curve = new THREE.CatmullRomCurve3(
    CONTROL_POINTS.map((p) => new THREE.Vector3(...p)),
    true,
    'catmullrom',
    0.45
  );

  const totalLength = curve.getLength();
  const N = 640;
  const rawFrames = [];

  // 1. Parallel-transport frame propagation (no gimbal flips inside vertical loops!)
  let curUp = new THREE.Vector3(0, 1, 0);
  let prevTan = curve.getTangentAt(0).normalize();

  for (let i = 0; i <= N; i++) {
    const u = (i % N) / N;
    const pos = curve.getPointAt(u);
    const tan = curve.getTangentAt(u).normalize();

    if (i > 0) {
      const rotQ = new THREE.Quaternion().setFromUnitVectors(prevTan, tan);
      curUp = curUp.clone().applyQuaternion(rotQ).normalize();
      // Orthogonalize against tangent
      const rightTmp = new THREE.Vector3().crossVectors(curUp, tan).normalize();
      curUp = new THREE.Vector3().crossVectors(tan, rightTmp).normalize();
    }

    rawFrames.push({ u, pos, tangent: tan.clone(), baseUp: curUp.clone() });
    prevTan = tan;
  }

  // Locate corkscrew section (~u 0.64..0.77) and heal seam smoothly in station/brake (u >= 0.85)
  const frames = [];
  for (let i = 0; i <= N; i++) {
    const f = rawFrames[i];
    const u = i / N;

    // Horizontal turning curvature -> automatic banking tilt
    const prev = rawFrames[Math.max(0, i - 3)];
    const next = rawFrames[Math.min(N, i + 3)];
    const crossHoriz = prev.tangent.x * next.tangent.z - prev.tangent.z * next.tangent.x;

    // Detect if track is near upside-down / loop vs regular turn
    const isUpright = f.baseUp.y > 0.35;
    let bankAngle = isUpright
      ? THREE.MathUtils.clamp(-crossHoriz * 5.2, -0.68, 0.68)
      : 0;

    // Corkscrew roll twist over u in [0.65, 0.77]
    if (u >= 0.65 && u <= 0.77) {
      const cT = smoothstep01((u - 0.65) / 0.12);
      bankAngle += cT * Math.PI * 2;
    }

    // Apply banking + corkscrew roll around tangent axis
    const up = f.baseUp.clone().applyAxisAngle(f.tangent, bankAngle).normalize();

    // Heal any tiny parallel-transport drift smoothly on station/brake approaches
    if (u >= 0.86 || u <= 0.08) {
      const targetFlatUp = UP_WORLD.clone();
      const proj = targetFlatUp
        .clone()
        .addScaledVector(f.tangent, -targetFlatUp.dot(f.tangent))
        .normalize();
      const w = u >= 0.86 ? smoothstep01((u - 0.86) / 0.12) : 1.0 - smoothstep01(u / 0.08);
      up.lerp(proj, w).normalize();
    }

    const right = new THREE.Vector3().crossVectors(f.tangent, up).normalize();
    up.crossVectors(right, f.tangent).normalize();

    // Orientation matrix where local +Z is forward tangent and +Y is track up
    const basis = new THREE.Matrix4().makeBasis(right, up, f.tangent);
    const quaternion = new THREE.Quaternion().setFromRotationMatrix(basis);

    frames.push({
      u,
      pos: f.pos,
      tangent: f.tangent,
      up,
      right,
      quaternion,
      bankAngle,
    });
  }

  // Build parallel rail & spine curves cleanly from oriented frames
  const railSampleCount = 260;
  const leftPts = [];
  const rightPts = [];
  const spinePts = [];
  for (let i = 0; i < railSampleCount; i++) {
    const idx = Math.floor((i / railSampleCount) * N);
    const fr = frames[idx];
    leftPts.push(fr.pos.clone().addScaledVector(fr.right, -0.64).addScaledVector(fr.up, 0.16));
    rightPts.push(fr.pos.clone().addScaledVector(fr.right, 0.64).addScaledVector(fr.up, 0.16));
    spinePts.push(fr.pos.clone().addScaledVector(fr.up, -0.22));
  }

  const leftRailCurve = new THREE.CatmullRomCurve3(leftPts, true);
  const rightRailCurve = new THREE.CatmullRomCurve3(rightPts, true);
  const spineCurve = new THREE.CatmullRomCurve3(spinePts, true);

  function sampleFrame(tRaw) {
    const t = ((tRaw % 1) + 1) % 1;
    const fIdx = t * N;
    const i0 = Math.floor(fIdx) % N;
    const i1 = (i0 + 1) % N;
    const alpha = fIdx - Math.floor(fIdx);

    const f0 = frames[i0];
    const f1 = frames[i1];

    return {
      pos: f0.pos.clone().lerp(f1.pos, alpha),
      tangent: f0.tangent.clone().lerp(f1.tangent, alpha).normalize(),
      up: f0.up.clone().lerp(f1.up, alpha).normalize(),
      right: f0.right.clone().lerp(f1.right, alpha).normalize(),
      quaternion: f0.quaternion.clone().slerp(f1.quaternion, alpha),
    };
  }

  // Instanced cross-ties every 0.6 units along total length
  const tieCount = Math.floor(totalLength / 0.6);
  const tieMatrices = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < tieCount; i++) {
    const fr = sampleFrame(i / tieCount);
    dummy.position.copy(fr.pos).addScaledVector(fr.up, -0.02);
    dummy.quaternion.copy(fr.quaternion);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    tieMatrices.push(dummy.matrix.clone());
  }

  // Hot-pink support pillars reaching y = 0 at regular intervals (skip station deck & inverted loop top)
  const pillars = [];
  for (let u = 0.08; u <= 0.92; u += 0.038) {
    const fr = sampleFrame(u);
    if (fr.up.y < 0.25) continue; // skip inverted portion inside loop
    if (fr.pos.y < 2.6 && Math.abs(fr.pos.x) < 12 && Math.abs(fr.pos.z + 38) < 3) continue; // station floor supports

    const attach = fr.pos.clone().addScaledVector(fr.up, -0.25);
    if (attach.y > 0.6) {
      pillars.push({
        pos: [attach.x, attach.y / 2, attach.z],
        height: attach.y,
      });
    }
  }

  // Gold rail lights spaced along the spine/edges
  const railLights = [];
  for (let i = 0; i < 44; i++) {
    const fr = sampleFrame(i / 44);
    const sideSign = i % 2 === 0 ? 1 : -1;
    const lp = fr.pos.clone().addScaledVector(fr.right, sideSign * 0.78).addScaledVector(fr.up, 0.24);
    railLights.push(lp.toArray());
  }

  // 16 Glowing Floating Gold Rings spread along thrilling moments of the track
  const ringTs = [
    0.11, 0.17, 0.23, 0.29, 0.34, 0.39, 0.44, 0.49,
    0.53, 0.58, 0.63, 0.68, 0.73, 0.78, 0.84, 0.90,
  ];
  const rings = ringTs.map((u, idx) => {
    const fr = sampleFrame(u);
    const ringPos = fr.pos.clone().addScaledVector(fr.up, 1.55);
    return {
      id: idx,
      u,
      pos: ringPos.toArray(),
      quaternion: fr.quaternion.clone(),
    };
  });

  return {
    curve,
    totalLength,
    leftRailCurve,
    rightRailCurve,
    spineCurve,
    tieMatrices,
    pillars,
    railLights,
    rings,
    sampleFrame,
  };
}
