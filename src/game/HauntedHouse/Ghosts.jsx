import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store';
import { findGhostStep } from './GhostAI';
import { playSound } from '../../utils/soundEngine';

function createGhostShaderMaterial(baseColor = '#5EEAD4', glitchStrength = 0.08) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(baseColor) },
      uGlitch: { value: glitchStrength },
      uOpacity: { value: 0.78 },
      uStunned: { value: 0 },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uGlitch;
      varying vec2 vUv;
      varying float vNoise;
      void main() {
        vUv = uv;
        vec3 p = position;
        float wave = sin(p.y * 8.0 + uTime * 7.0) * uGlitch;
        p.x += wave;
        vNoise = wave;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uStunned;
      varying vec2 vUv;
      varying float vNoise;
      void main() {
        float flicker = 0.78 + 0.22 * sin(uTime * 18.0 + vUv.y * 12.0);
        vec3 whiteGreen = mix(vec3(0.92, 1.0, 0.96), uColor, 0.55);
        vec3 finalCol = mix(whiteGreen, vec3(0.93, 0.28, 0.6), uStunned);
        float alpha = uOpacity * flicker * (0.45 + 0.55 * sin(vUv.y * 3.14159));
        gl_FragColor = vec4(finalCol + abs(vNoise), alpha);
      }
    `,
  });
}

function ChasingGhost({ id, name, startPos, patrolTarget, color, speed = 2.6, isPaleLady = false }) {
  const ref = useRef(null);
  const mat = useMemo(() => createGhostShaderMaterial(color, isPaleLady ? 0.05 : 0.1), [color, isPaleLady]);
  const patrolDir = useRef(1);
  const { camera } = useThree();
  const lastSound = useRef(0);

  useFrame((state, delta) => {
    const g = ref.current;
    if (!g) return;
    const store = useGameStore.getState();
    if (store.screen !== 'haunted') return;

    const now = performance.now();
    const stunnedUntil = store.stunnedGhosts[id] || 0;
    const isStunned = now < stunnedUntil;

    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uStunned.value = isStunned ? 1.0 : 0.0;
    if (isStunned) return;

    const pPos = new THREE.Vector3(store.playerPos[0], 0, store.playerPos[2]);
    const gPos = new THREE.Vector3(g.position.x, 0, g.position.z);
    const dist = gPos.distanceTo(pPos);

    if (isPaleLady && store.flashlightOn && dist < 13) {
      const camDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      const toGhost = gPos.clone().sub(pPos).normalize();
      mat.uniforms.uOpacity.value = camDir.dot(toGhost) > 0.88 ? 0.12 : 0.82;
    }

    const canDetect = !store.isHiding && (dist < 11 || (store.flashlightOn && dist < 15));
    const tensionBoost = 1 + store.collectedProjectCards.length * 0.08;

    let goal = null;
    if (canDetect) {
      goal = pPos;
    } else {
      const targetPt = patrolDir.current > 0 ? new THREE.Vector3(...patrolTarget) : new THREE.Vector3(...startPos);
      if (gPos.distanceTo(targetPt) < 1.2) patrolDir.current *= -1;
      goal = targetPt;
    }

    const nextStep = findGhostStep(gPos, goal);
    const moveDir = nextStep.sub(gPos);
    if (moveDir.lengthSq() > 0.01) {
      moveDir.normalize();
      const stepSpeed = (canDetect ? speed * tensionBoost : speed * 0.65) * delta;
      g.position.x += moveDir.x * stepSpeed;
      g.position.z += moveDir.z * stepSpeed;
      g.rotation.y = Math.atan2(moveDir.x, moveDir.z);
    }
    g.position.y = 1.45 + Math.sin(state.clock.elapsedTime * 2.5) * 0.2;

    if (dist < 1.45 && !store.isHiding) {
      if (state.clock.elapsedTime - lastSound.current > 2.5) {
        lastSound.current = state.clock.elapsedTime;
        playSound('horrorStinger', store.soundEnabled, store.reduceScares);
        store.triggerScareFlash();
        store.clearTrap();
        useGameStore.setState({
          teleportTarget: { pos: [0, 1.8, 16], ts: Date.now() },
        });
      }
    }
  });

  return (
    <group
      ref={ref}
      position={startPos}
      userData={{ webInteractive: { kind: 'ghost', id, label: `Web-Stun ${name}` } }}
    >
      <mesh material={mat}>
        <coneGeometry args={[0.55, 2.2, 14, 6, true]} />
      </mesh>
      <mesh position={[0, 1.15, 0]} material={mat}>
        <sphereGeometry args={[0.32, 14, 14]} />
      </mesh>
      {/* Hollow Dark Eyes */}
      <mesh position={[-0.1, 1.2, 0.28]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshBasicMaterial color="#2E1065" />
      </mesh>
      <mesh position={[0.1, 1.2, 0.28]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshBasicMaterial color="#2E1065" />
      </mesh>
    </group>
  );
}

function InstancedWisps({ count = 18 }) {
  const meshRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 11) % 34) - 17,
        y: 1.5 + (i % 4) * 1.1,
        z: ((i * 17) % 34) - 17,
        s: 0.4 + (i % 5) * 0.18,
      })),
    [count]
  );

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    seeds.forEach((s, i) => {
      dummy.position.set(
        s.x + Math.sin(t * s.s + i) * 2.5,
        s.y + Math.cos(t * 1.2 + i) * 0.4,
        s.z + Math.cos(t * s.s + i) * 2.5
      );
      dummy.scale.setScalar(0.28);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} userData={{ ignoreWeb: true }}>
      <sphereGeometry args={[1, 10, 10]} />
      <meshBasicMaterial color="#5EEAD4" transparent opacity={0.4} />
    </instancedMesh>
  );
}

export default function Ghosts() {
  const crawlerRef = useRef(null);
  const poltergeistRef = useRef(null);
  const quality = useGameStore((s) => s.quality);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (crawlerRef.current) {
      crawlerRef.current.position.x = Math.sin(t * 1.4) * 9;
      crawlerRef.current.position.y = 4.2 + Math.abs(Math.sin(t * 7)) * 0.3;
    }
    if (poltergeistRef.current) {
      poltergeistRef.current.position.y = 1.6 + Math.sin(t * 4) * 0.45;
      poltergeistRef.current.rotation.z = Math.sin(t * 6) * 0.25;
    }
  });

  return (
    <group>
      <ChasingGhost
        id="pale-lady"
        name="The Pale Lady"
        startPos={[-10, 1.4, -2]}
        patrolTarget={[10, 1.4, -2]}
        color="#5EEAD4"
        speed={2.8}
        isPaleLady
      />
      <ChasingGhost
        id="shadow-man"
        name="The Shadow Man"
        startPos={[11, 1.4, -12]}
        patrolTarget={[-11, 1.4, -12]}
        color="#34D399"
        speed={2.5}
      />
      <ChasingGhost
        id="hollow-child"
        name="The Hollow Child"
        startPos={[0, 1.4, 4]}
        patrolTarget={[12, 1.4, 10]}
        color="#5EEAD4"
        speed={2.4}
      />

      <group
        ref={crawlerRef}
        position={[0, 4.2, -6]}
        userData={{ webInteractive: { kind: 'ghost', id: 'crawler', label: 'Web-Stun The Crawler' } }}
      >
        <mesh>
          <boxGeometry args={[0.9, 0.4, 1.3]} />
          <meshStandardMaterial color="#2E1065" emissive="#34D399" emissiveIntensity={0.65} />
        </mesh>
      </group>

      <mesh ref={poltergeistRef} position={[-12, 1.6, 8]}>
        <boxGeometry args={[0.7, 0.9, 0.7]} />
        <meshStandardMaterial color="#FDBA74" />
      </mesh>

      <InstancedWisps count={quality === 'low' ? 8 : 20} />
    </group>
  );
}
