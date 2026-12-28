import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { fbm, noise2 } from './noise'

// Ciudad digital procedural estilo Tron:
// edificios instanciados (PBR + contornos de neón + ventanas), piso de rejilla y estelas de luz.

const PLAZA = 30 // radio libre al centro (núcleo y cámara, también alejada en celular)
const EXTENT = 150

function buildCity(count) {
  const items = []
  const cell = 5.2
  const half = Math.floor(EXTENT / cell)
  for (let gx = -half; gx <= half; gx++)
    for (let gz = -half; gz <= half; gz++) {
      // avenidas cada 5 cuadras (aquí corren las estelas de luz)
      if (gx % 5 === 0 || gz % 5 === 0) continue
      const x = gx * cell + (noise2(gx * 3.1, gz * 1.7) - 0.5) * 1.2
      const z = gz * cell + (noise2(gx * 1.3, gz * 2.9) - 0.5) * 1.2
      const r = Math.hypot(x, z)
      if (r < PLAZA || r > EXTENT) continue
      if (noise2(gx * 7.7, gz * 5.3) < 0.18) continue // lotes vacíos
      const ramp = THREE.MathUtils.smoothstep(r, PLAZA, PLAZA + 50)
      const district = fbm(x * 0.015, z * 0.015, 3) // zonas de rascacielos
      const tall = Math.pow(noise2(gx * 11.1, gz * 9.7), 3)
      const h = 1.2 + ramp * (3 + district * 22 + tall * 38)
      const w = 2.2 + noise2(gx * 4.4, gz * 6.6) * 2.2
      const d = 2.2 + noise2(gx * 8.8, gz * 2.2) * 2.2
      items.push({ x, z, w, d, h, r, hue: noise2(gx * 2.2, gz * 3.3) })
    }
  // los más cercanos primero; recortamos por nivel de calidad
  items.sort((a, b) => a.r - b.r)
  return items.slice(0, count)
}

function patchBuilding(m) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = m.userData.uTime
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         attribute vec3 aNeon;
         attribute float aSeed;
         varying vec3 vNeon;
         varying float vSeed;
         varying vec3 vLocal;
         varying vec3 vWorldP;
         varying vec3 vScale;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vNeon = aNeon; vSeed = aSeed; vLocal = position;
         vScale = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
         vWorldP = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;`
      )
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         varying vec3 vNeon;
         varying float vSeed;
         varying vec3 vLocal;
         varying vec3 vWorldP;
         varying vec3 vScale;
         float h21(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         // distancia a las aristas en unidades de mundo (grosor constante)
         vec3 q = (0.5 - abs(vLocal)) * vScale;           // 0 en la cara exterior
         vec3 an = abs(vLocal) * 2.0;
         float e1 = an.x > 0.999 ? min(q.y, q.z) : an.y > 0.999 ? min(q.x, q.z) : min(q.x, q.y);
         float edge = 1.0 - smoothstep(0.0, 0.09, e1);
         float roof = step(0.999, an.y) * step(0.0, vLocal.y);
         // ventanas por piso
         vec2 wuv = an.y > 0.999 ? vec2(0.0) : vec2((an.x > 0.999 ? vWorldP.z : vWorldP.x) * 1.4, vWorldP.y * 1.1);
         vec2 cell = floor(wuv);
         vec2 f = fract(wuv);
         float win = step(0.25, f.x) * step(f.x, 0.75) * step(0.3, f.y) * step(f.y, 0.7);
         float lit = step(0.78, h21(cell + vSeed * 37.0 + floor(uTime * 0.15 + vSeed * 9.0)));
         win *= lit * (1.0 - roof);
         // franja de escaneo que sube por la ciudad
         float scan = smoothstep(0.0, 0.5, 1.0 - abs(fract(vWorldP.y * 0.02 - uTime * 0.08 + vSeed * 0.3) - 0.5) * 8.0);
         totalEmissiveRadiance += vNeon * (edge * (2.4 + roof * 0.8) + win * 0.55 + scan * edge * 1.5);`
      )
  }
}

const floorVert = /* glsl */ `
  varying vec3 vW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`
const floorFrag = /* glsl */ `
  uniform float uTime;
  varying vec3 vW;
  float line(float c, float w) { float d = abs(fract(c - 0.5) - 0.5) / fwidth(c); return 1.0 - min(d / w, 1.0); }
  void main() {
    vec2 p = vW.xz;
    float d = length(p);
    float fine = max(line(p.x / 5.2, 1.0), line(p.y / 5.2, 1.0)) * 0.35;
    float ave = max(line(p.x / 26.0, 1.6), line(p.y / 26.0, 1.6));
    float pulse = smoothstep(0.93, 1.0, sin(d * 0.3 - uTime * 1.8) * 0.5 + 0.5) * exp(-d * 0.012);
    float plaza = 1.0 - smoothstep(${PLAZA - 2}.0, ${PLAZA}.0, d);
    float ring = smoothstep(0.6, 0.0, abs(d - ${PLAZA}.0)) ;
    float fade = exp(-d * 0.011);
    vec3 cyan = vec3(0.13, 0.83, 0.93);
    vec3 col = cyan * (fine + ave * 0.9) * (0.35 + pulse * 2.5) * fade;
    col += cyan * ring * 1.6 + vec3(0.65, 0.55, 0.98) * plaza * fine * 0.6;
    float a = clamp((fine + ave) * fade * (0.6 + pulse) + ring, 0.0, 1.0);
    gl_FragColor = vec4(col, a);
  }
`

// Estelas de luz que recorren las avenidas
function LightTrails({ count = 14 }) {
  const ref = useRef()
  const trails = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        axis: i % 2,
        lane: (Math.floor(Math.random() * 10) - 5) * 26 || 26,
        speed: (18 + Math.random() * 22) * (Math.random() < 0.5 ? -1 : 1),
        off: Math.random() * 300,
        color: new THREE.Color(i % 3 === 0 ? '#f59e0b' : i % 3 === 1 ? '#22d3ee' : '#a78bfa').multiplyScalar(4),
      })),
    [count]
  )
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useLayoutEffect(() => {
    trails.forEach((t, i) => ref.current.setColorAt(i, t.color))
    ref.current.instanceColor.needsUpdate = true
  }, [trails])

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    trails.forEach((t, i) => {
      const pos = ((t.off + time * t.speed) % 300 + 300) % 300 - 150
      if (t.axis === 0) { dummy.position.set(pos, 0.25, t.lane); dummy.rotation.set(0, 0, 0) }
      else { dummy.position.set(t.lane, 0.25, pos); dummy.rotation.set(0, Math.PI / 2, 0) }
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[null, null, count]} frustumCulled={false}>
      <boxGeometry args={[9, 0.18, 0.18]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  )
}

export default function City({ buildings = 900, trails = 14 }) {
  const mesh = useRef()
  const items = useMemo(() => buildCity(buildings), [buildings])

  const material = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: '#05070f', metalness: 0.85, roughness: 0.32, emissive: '#000000', envMapIntensity: 0.7 })
    m.userData.uTime = { value: 0 }
    patchBuilding(m)
    return m
  }, [])

  const geometry = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1)
    const neon = new Float32Array(items.length * 3)
    const seed = new Float32Array(items.length)
    const cyan = new THREE.Color('#22d3ee'), violet = new THREE.Color('#a78bfa'), amber = new THREE.Color('#f59e0b')
    items.forEach((it, i) => {
      const c = it.hue < 0.55 ? cyan : it.hue < 0.88 ? violet : amber
      neon.set([c.r, c.g, c.b], i * 3)
      seed[i] = Math.random()
    })
    g.setAttribute('aNeon', new THREE.InstancedBufferAttribute(neon, 3))
    g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1))
    return g
  }, [items])

  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    items.forEach((it, i) => {
      o.position.set(it.x, it.h / 2 - 0.01, it.z)
      o.scale.set(it.w, it.h, it.d)
      o.updateMatrix()
      mesh.current.setMatrixAt(i, o.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [items])

  const floorUniforms = useMemo(() => ({ uTime: { value: 0 } }), [])
  useFrame((_, dt) => {
    material.userData.uTime.value += dt
    floorUniforms.uTime.value += dt
  })

  return (
    <group position-y={-1.5}>
      {/* piso oscuro reflejante */}
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[EXTENT * 2.4, EXTENT * 2.4]} />
        <meshStandardMaterial color="#02030a" metalness={0.9} roughness={0.38} envMapIntensity={0.6} />
      </mesh>
      {/* rejilla Tron */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
        <planeGeometry args={[EXTENT * 2.4, EXTENT * 2.4]} />
        <shaderMaterial vertexShader={floorVert} fragmentShader={floorFrag} uniforms={floorUniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <instancedMesh ref={mesh} args={[geometry, material, items.length]} />
      <LightTrails count={trails} />
    </group>
  )
}
