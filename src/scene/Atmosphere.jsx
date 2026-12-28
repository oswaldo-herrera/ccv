import { useMemo } from 'react'
import * as THREE from 'three'

// Cúpula de cielo con dispersión atmosférica aproximada (Rayleigh + Mie).
export const SUN_DIR = new THREE.Vector3(0, 0.12, -1).normalize()
export const HORIZON = new THREE.Color('#060a20')

const vert = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * p;
    gl_Position.z = gl_Position.w; // siempre al fondo
  }
`

const frag = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uHorizon;
  uniform vec3 uZenith;
  uniform vec3 uSunColor;
  varying vec3 vDir;

  // Fase de Rayleigh y de Henyey-Greenstein (Mie)
  float rayleigh(float c) { return 0.0596831 * (1.0 + c * c); }
  float mie(float c, float g) {
    float g2 = g * g;
    return 0.0795775 * ((1.0 - g2) / pow(1.0 + g2 - 2.0 * g * c, 1.5));
  }

  void main() {
    vec3 d = normalize(vDir);
    float c = dot(d, uSun);
    float h = clamp(d.y, -0.2, 1.0);

    // Espesor óptico: más aire cerca del horizonte → más dispersión
    float optical = 1.0 / (max(h, 0.0) + 0.08);
    vec3 beta = vec3(0.18, 0.32, 0.9); // dispersa más el azul/violeta
    vec3 extinction = exp(-beta * optical * 0.18);

    vec3 sky = mix(uHorizon, uZenith, pow(max(h, 0.0), 0.45));
    sky = sky * (0.55 + rayleigh(c) * 6.0) * mix(vec3(1.0), extinction, 0.6);

    vec3 inscatter = uSunColor * mie(c, 0.76) * (1.0 - extinction) * 1.6;
    vec3 disc = uSunColor * smoothstep(0.9993, 0.9998, c) * 4.0;

    vec3 col = sky + inscatter + disc;
    col = mix(col, uHorizon * 0.6, smoothstep(0.0, -0.2, d.y)); // bajo el horizonte
    gl_FragColor = vec4(col, 1.0);
  }
`

export default function Atmosphere() {
  const uniforms = useMemo(
    () => ({
      uSun: { value: SUN_DIR },
      uHorizon: { value: HORIZON },
      uZenith: { value: new THREE.Color('#010208') },
      uSunColor: { value: new THREE.Color('#5fbfe6') },
    }),
    []
  )
  return (
    <mesh renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[400, 48, 24]} />
      <shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={uniforms} side={THREE.BackSide} depthWrite={false} fog={false} />
    </mesh>
  )
}
