import { forwardRef, useCallback, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { scroll } from './state'

// Núcleo: geometría procedural (icosaedro deformado por ruido en el shader) + material PBR físico.
const Core = forwardRef(function Core({ lite }, sunRef) {
  const shell = useRef()
  const inner = useRef()
  const rings = useRef()
  const boost = useRef(0)
  const setInner = useCallback(
    (m) => {
      inner.current = m
      if (typeof sunRef === 'function') sunRef(m)
      else if (sunRef) sunRef.current = m
    },
    [sunRef]
  )

  const shellMat = useMemo(() => {
    const m = lite
      ? new THREE.MeshStandardMaterial({ color: '#0e1a3a', metalness: 0.9, roughness: 0.2, flatShading: true, envMapIntensity: 1.6 })
      : new THREE.MeshPhysicalMaterial({
          color: '#0e1a3a',
          metalness: 0.9,
          roughness: 0.18,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
          iridescence: 1,
          iridescenceIOR: 1.6,
          flatShading: true,
          envMapIntensity: 1.6,
        })
    m.userData.uTime = { value: 0 }
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = m.userData.uTime
      s.vertexShader = s.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform float uTime;
           float n3(vec3 p){ return sin(p.x*1.7+uTime)*sin(p.y*1.9+uTime*1.3)*sin(p.z*2.1+uTime*0.7); }`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           transformed += normal * n3(position * 1.4) * 0.28;`
        )
    }
    return m
  }, [lite])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    shellMat.userData.uTime.value = t * 0.6
    // impulso por scroll (0 = quieto, ~1.5 = scroll rápido)
    const push = Math.min(Math.abs(scroll.velocity) / 25, 1.5)
    boost.current = THREE.MathUtils.damp(boost.current, push, 4, dt)
    shell.current.rotation.y += dt * (0.12 + boost.current * 2.2)
    shell.current.rotation.x = Math.sin(t * 0.2) * 0.2
    if (inner.current) inner.current.scale.setScalar(1 + Math.sin(t * 2.2) * 0.06)
    rings.current.rotation.z += dt * (0.25 + boost.current * 3)
    rings.current.rotation.y = boost.current * 0.5
    rings.current.rotation.x = Math.PI / 2.4 + scroll.progress * 1.2
  })

  return (
    <group position={[0, 2.5, 0]}>
      <mesh ref={shell} material={shellMat} castShadow>
        <icosahedronGeometry args={[2.2, lite ? 2 : 3]} />
      </mesh>
      {/* núcleo emisivo: también es la fuente de los rayos volumétricos */}
      <mesh ref={setInner}>
        <sphereGeometry args={[1.25, 32, 32]} />
        <meshBasicMaterial color={[0.6, 2.2, 3.0]} toneMapped={false} />
      </mesh>
      <group ref={rings}>
        {[3.4, 4.3, 5.4].map((r, i) => (
          <mesh key={r} rotation={[0, i * 0.7, i * 0.4]}>
            <torusGeometry args={[r, 0.015 + i * 0.006, 8, 160]} />
            <meshBasicMaterial color={i === 1 ? [2.0, 1.2, 3.0] : [0.4, 1.8, 2.4]} toneMapped={false} transparent opacity={0.8} />
          </mesh>
        ))}
      </group>
      <pointLight color="#38bdf8" intensity={60} distance={40} decay={2} />
    </group>
  )
})

export default Core
