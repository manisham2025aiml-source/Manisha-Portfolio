import * as THREE from 'three';

/**
 * Custom GLSL Spectral Ghost ShaderMaterial:
 * - Translucency with depthWrite disabled
 * - View-dependent Fresnel edge glow in white-teal
 * - Glitch vertex wave & horizontal scanline distortion
 * - Smooth fade in/out via uAlpha + web stun overload tint
 */
export function createGhostShaderMaterial({
  baseColor = '#67E8F9',
  glowColor = '#ECFEFF',
  fresnelPower = 2.2,
  opacity = 0.72,
  glitchAmount = 0.18,
} = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color(baseColor) },
      uGlowColor: { value: new THREE.Color(glowColor) },
      uStunColor: { value: new THREE.Color('#EC4899') },
      uFresnelPower: { value: fresnelPower },
      uAlpha: { value: opacity },
      uGlitch: { value: glitchAmount },
      uStunned: { value: 0 },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uGlitch;
      uniform float uStunned;
      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      varying float vWorldY;

      void main() {
        vec3 pos = position;
        float scan = sin(pos.y * 22.0 + uTime * 28.0);
        float burst = step(0.84, fract(sin(uTime * 11.7) * 43758.54));
        float wave = scan * uGlitch * (0.045 + burst * 0.14 + uStunned * 0.12);
        pos.x += wave;
        pos.z += cos(pos.y * 17.0 - uTime * 20.0) * wave * 0.6;

        vec4 worldPos = modelMatrix * vec4(pos, 1.0);
        vWorldY = worldPos.y;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);

        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uBaseColor;
      uniform vec3 uGlowColor;
      uniform vec3 uStunColor;
      uniform float uFresnelPower;
      uniform float uAlpha;
      uniform float uGlitch;
      uniform float uStunned;

      varying vec3 vNormalWorld;
      varying vec3 vViewDir;
      varying float vWorldY;

      void main() {
        vec3 n = normalize(vNormalWorld);
        vec3 v = normalize(vViewDir);
        float ndotv = clamp(abs(dot(n, v)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, uFresnelPower);

        float scanline = 0.85 + 0.15 * sin(vWorldY * 45.0 - uTime * 16.0);
        float glitchFlicker = 1.0 - step(0.92, sin(vWorldY * 32.0 + uTime * 42.0)) * uGlitch * 0.45;

        vec3 spectral = mix(uBaseColor, uGlowColor, clamp(fresnel * 1.15, 0.0, 1.0));
        spectral = mix(spectral, uStunColor, uStunned * 0.65);
        spectral += uGlowColor * fresnel * 0.7;

        float alpha = clamp((0.28 + fresnel * 0.72) * uAlpha * scanline * glitchFlicker, 0.0, 1.0);
        if (alpha < 0.02) discard;

        gl_FragColor = vec4(spectral, alpha);
      }
    `,
  });
}
