import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { scroll } from './state'

// Partículas 100% en GPU: la posición se calcula en el vertex shader.
// uOrder = 0 → caos (el problema)   uOrder = 1 → 4 flujos ordenados (el método)
const vert = /* glsl */ `
  uniform float uTime;
  uniform float uOrder;
  uniform float uPixel;
  attribute vec3 aChaos;
  attribute vec4 aFlow;   // x: anillo (0-3), y: ángulo, z: offset radial, w: semilla
  varying float vRing;
  varying float vAlpha;

  mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,-s, 0.,s,c); }
  mat3 rotZ(float a){ float c=cos(a), s=sin(a); return mat3(c,-s,0., s,c,0., 0.,0.,1.); }

  void main() {
    float seed = aFlow.w;
    // caos: deriva turbulenta
    vec3 chaos = aChaos + vec3(
      sin(uTime * 0.5 + seed * 40.0),
      cos(uTime * 0.4 + seed * 31.0),
      sin(uTime * 0.3 + seed * 17.0)) * 1.6;

    // orden: cada anillo es una fase del método, girando como un flujo de proceso
    float ring = aFlow.x;
    float r = 4.2 + ring * 2.1 + aFlow.z;
    float speed = 0.35 - ring * 0.05;
    float th = aFlow.y + uTime * speed;
    vec3 flow = vec3(cos(th) * r, sin(th * 3.0 + ring) * 0.25, sin(th) * r);
    flow = rotZ(ring * 0.35 - 0.5) * rotX(0.25 + ring * 0.18) * flow;
    flow.y += 2.5;

    // cada partícula se ordena con un pequeño retraso propio
    float k = smoothstep(seed * 0.5, seed * 0.5 + 0.5, uOrder);
    vec3 pos = mix(chaos, flow, k);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = mix(1.6, 2.4, fract(seed * 13.7));
    gl_PointSize = size * uPixel * (24.0 / -mv.z);
    vRing = mix(4.0, ring, k);
    vAlpha = mix(0.45, 0.95, k);
  }
`
const frag = /* glsl */ `
  varying float vRing;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    vec3 c0 = vec3(0.13, 0.83, 0.93);  // cian
    vec3 c1 = vec3(0.65, 0.55, 0.98);  // violeta
    vec3 c2 = vec3(0.96, 0.62, 0.04);  // ámbar
    vec3 c3 = vec3(0.20, 0.83, 0.60);  // verde
    vec3 caos = vec3(0.9, 0.35, 0.45); // rojizo: desorden
    vec3 col = vRing < 0.5 ? c0 : vRing < 1.5 ? c1 : vRing < 2.5 ? c2 : vRing < 3.5 ? c3 : caos;
    gl_FragColor = vec4(col * 1.6, a * vAlpha);
  }
`

export default function Particles({ count = 30000 }) {
  const gl = useThree((s) => s.gl)
  const boost = useRef(0)

  const { geometry, uniforms } = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const chaos = new Float32Array(count * 3)
    const flow = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      // nube esférica irregular
      const u = Math.random(), v = Math.random()
      const th = u * Math.PI * 2, ph = Math.acos(2 * v - 1)
      const r = 6 + Math.pow(Math.random(), 0.6) * 22
      chaos[i * 3] = Math.sin(ph) * Math.cos(th) * r
      chaos[i * 3 + 1] = Math.cos(ph) * r * 0.5 + 3
      chaos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * r
      flow[i * 4] = Math.floor(Math.random() * 4)
      flow[i * 4 + 1] = Math.random() * Math.PI * 2
      flow[i * 4 + 2] = (Math.random() - 0.5) * 0.7
      flow[i * 4 + 3] = Math.random()
    }
    g.setAttribute('position', new THREE.BufferAttribute(chaos, 3)) // requerido; se reemplaza en el shader
    g.setAttribute('aChaos', new THREE.BufferAttribute(chaos, 3))
    g.setAttribute('aFlow', new THREE.BufferAttribute(flow, 4))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 3, 0), 40)
    return {
      geometry: g,
      uniforms: { uTime: { value: 0 }, uOrder: { value: 0 }, uPixel: { value: 1 } },
    }
  }, [count])

  useFrame((_, dt) => {
    boost.current = THREE.MathUtils.damp(boost.current, Math.min(Math.abs(scroll.velocity) / 25, 1.5), 4, dt)
    uniforms.uTime.value += dt * (1 + boost.current * 3)
    uniforms.uPixel.value = gl.getPixelRatio()
    // capítulo 1 = problema (caos) → capítulo 2 = método (orden)
    const ch = scroll.chapter
    const target = THREE.MathUtils.clamp(ch - 1.1, 0, 1)
    uniforms.uOrder.value = THREE.MathUtils.damp(uniforms.uOrder.value, target, 3, dt)
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}
