import { useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { areas } from '../content'
import { ui, scroll } from './state'

// Las áreas del negocio orbitando el núcleo: nodos PBR interactivos.
function Node({ item, index, total, onSelect, portal, lite }) {
  const g = useRef()
  const [shown, setShown] = useState(false)
  const shownRef = useRef(false)
  const mesh = useRef()
  const [hover, setHover] = useState(false)
  const base = (index / total) * Math.PI * 2

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const a = base + t * 0.08
    g.current.position.set(Math.cos(a) * 9.5, 2.5 + Math.sin(t * 0.8 + index) * 0.6, Math.sin(a) * 9.5)
    // solo aparecen alrededor del capítulo "Áreas" (3)
    const ch = scroll.chapter
    const vis = THREE.MathUtils.smoothstep(ch, 2.3, 2.9) * (1 - THREE.MathUtils.smoothstep(ch, 3.8, 4.5))
    const active = ui.activeArea === index
    const goal = (hover || active ? 1.5 : 1) * vis
    const s = THREE.MathUtils.damp(mesh.current.scale.x, goal, 6, dt)
    mesh.current.scale.setScalar(Math.max(s, 0.0001))
    const on = vis > 0.6
    if (on !== shownRef.current) { shownRef.current = on; setShown(on) }
    mesh.current.rotation.x += dt * 0.6
    mesh.current.rotation.y += dt * 0.9
  })

  const color = new THREE.Color(item.color)
  return (
    <group ref={g}>
      <mesh
        ref={mesh}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = '' }}
        onClick={(e) => { e.stopPropagation(); onSelect(index) }}
      >
        <octahedronGeometry args={[1.1, 0]} />
        {lite ? (
          <meshStandardMaterial color={item.color} emissive={color} emissiveIntensity={hover ? 3 : 1.6} metalness={0.7} roughness={0.25} flatShading />
        ) : (
          <meshPhysicalMaterial color={item.color} emissive={color} emissiveIntensity={hover ? 3 : 1.6} metalness={0.7} roughness={0.2} clearcoat={1} flatShading />
        )}
      </mesh>
      {shown && (
        <Html portal={portal} center distanceFactor={12} position={[0, 1.9, 0]} zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
          <span className="node-label" style={{ '--c': item.color }}>{item.t}</span>
        </Html>
      )}
    </group>
  )
}

export default function AreaNodes({ onSelect, lite }) {
  // las etiquetas van en la capa fija del canvas, no en #root (que hace scroll)
  const gl = useThree((s) => s.gl)
  const portal = useMemo(() => ({ current: gl.domElement.parentNode }), [gl])
  return (
    <group>
      {areas.items.map((it, i) => (
        <Node key={it.id} item={it} index={i} total={areas.items.length} onSelect={onSelect} portal={portal} lite={lite} />
      ))}
    </group>
  )
}
