import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, PerformanceMonitor, SpotLight } from '@react-three/drei'
import { EffectComposer, Bloom, GodRays, Vignette, ChromaticAberration, SMAA } from '@react-three/postprocessing'
import { BlendFunction, KernelSize } from 'postprocessing'
import * as THREE from 'three'
import Atmosphere, { SUN_DIR, HORIZON } from './Atmosphere'
import City from './City'
import Core from './Core'
import Particles from './Particles'
import AreaNodes from './AreaNodes'
import { MotionBlur } from './MotionBlur'
import { scroll, pointer, ui, TIERS } from './state'

// Una toma de cámara por capítulo (sección del sitio).
const SHOTS = [
  { p: [0, 4, 19], t: [-6.5, 3.2, 0] },   // 0 hero (núcleo a la derecha del texto)
  { p: [16, 9, 22], t: [0, 3, 0] },       // 1 problema: caos
  { p: [0, 16, 15], t: [0, 2.5, 0] },     // 2 método: anillos desde arriba
  { p: [0, 7, 23], t: [0, 2.5, 0] },      // 3 áreas: vista amplia de los nodos
  { p: [-19, 5, 9], t: [0, 3, 0] },       // 4 servicios
  { p: [11, 3.5, -15], t: [0, 3, 0] },    // 5 casos
  { p: [0, 26, 4], t: [0, 0, 0] },        // 6 para quién: vista cenital
  { p: [-9, 6, 21], t: [0, 3, 0] },       // 7 academia
  { p: [0, 3.5, 13], t: [0, 2.8, 0] },    // 8 contacto
]
const UP = new THREE.Vector3(0, 1, 0)
const SHOTS_V = SHOTS.map((s) => ({ p: new THREE.Vector3(...s.p), t: new THREE.Vector3(...s.t) }))

function CameraRig({ blurRef, blurOn }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const look = useRef(new THREE.Vector3(0, 2.5, 0))
  const goalP = useMemo(() => new THREE.Vector3(), [])
  const goalT = useMemo(() => new THREE.Vector3(), [])
  const prevVP = useMemo(() => new THREE.Matrix4(), [])
  const vp = useMemo(() => new THREE.Matrix4(), [])
  const probe = useMemo(() => new THREE.Vector3(), [])
  const a = useMemo(() => new THREE.Vector3(), [])
  const b = useMemo(() => new THREE.Vector3(), [])
  const orbit = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    camera.fov = size.width < size.height ? 60 : size.width < 900 ? 50 : 42
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])

  useFrame((state, dt) => {
    const ch = THREE.MathUtils.clamp(scroll.chapter, 0, SHOTS_V.length - 1)
    const i = Math.floor(ch)
    const j = Math.min(i + 1, SHOTS_V.length - 1)
    const f = THREE.MathUtils.smootherstep(ch - i, 0, 1)
    goalP.lerpVectors(SHOTS_V[i].p, SHOTS_V[j].p, f)
    goalT.lerpVectors(SHOTS_V[i].t, SHOTS_V[j].t, f)

    // en pantallas angostas el texto va arriba: centramos el núcleo
    // celular / pantallas angostas: centramos el núcleo y alejamos la cámara
    // para ver más ciudad alrededor
    const portrait = size.width < size.height
    if (size.width < 900) {
      goalT.x *= 0.15
      const k = portrait ? 1.55 : 1.25
      goalP.sub(goalT).multiplyScalar(k).add(goalT)
      goalP.y += portrait ? 3 : 1.5
    }
    // en vertical, la cámara orbita alrededor del núcleo conforme se hace scroll:
    // cada movimiento del dedo hace girar la ciudad
    if (portrait) {
      const yaw = scroll.progress * Math.PI * 1.6 + Math.sin(scroll.chapter * 1.3) * 0.25
      orbit.copy(goalP).sub(goalT).applyAxisAngle(UP, yaw)
      goalP.copy(goalT).add(orbit)
    }
    // vaivén suave: la cámara siempre se mueve un poco entre los edificios
    const tt = state.clock.elapsedTime
    goalP.x += Math.sin(tt * 0.13) * (portrait ? 3.2 : 1.6)
    goalP.y += Math.sin(tt * 0.21) * 0.8
    goalP.z += Math.cos(tt * 0.11) * 1.2
    // parallax con el mouse
    goalP.x += pointer.x * 1.2
    goalP.y += pointer.y * 0.8

    // llegada desde el salto de luz: la cámara viene de muy lejos y alto
    if (ui.intro > 0) {
      const e = ui.intro * ui.intro
      goalP.z += e * 170
      goalP.y += e * 32
      camera.position.copy(goalP)
      look.current.copy(goalT)
    }
    const lambda = portrait ? 3.6 : 2.4
    camera.position.x = THREE.MathUtils.damp(camera.position.x, goalP.x, lambda, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, goalP.y, lambda, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, goalP.z, lambda, dt)
    look.current.lerp(goalT, 1 - Math.exp(-lambda * dt))
    camera.lookAt(look.current)
    camera.updateMatrixWorld()

    // velocidad en pantalla para el motion blur
    const fx = blurRef.current
    if (fx && blurOn) {
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      camera.getWorldDirection(probe).multiplyScalar(12).add(camera.position)
      probe.y -= 3
      a.copy(probe).applyMatrix4(prevVP)
      b.copy(probe).applyMatrix4(vp)
      const vel = fx.uniforms.get('uVelocity').value
      // normalizado a 60 fps: un equipo lento no se ve más borroso
      const k = 0.5 * (1 / 60) / Math.max(dt, 1 / 240)
      vel.set((b.x - a.x) * k, (b.y - a.y) * k)
      if (!Number.isFinite(vel.x) || !Number.isFinite(vel.y)) vel.set(0, 0)
      prevVP.copy(vp)
    }
  })
  return null
}

// Limita a N cuadros por segundo (frameloop="demand")
function FpsLimiter({ fps }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    let id, last = 0
    const step = 1000 / fps
    const tick = (t) => {
      id = requestAnimationFrame(tick)
      if (t - last >= step - 1) { last = t; invalidate() }
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [fps, invalidate])
  return null
}

function Sun({ onReady }) {
  const pos = useMemo(() => SUN_DIR.clone().multiplyScalar(160).add(new THREE.Vector3(0, 6, 0)), [])
  return (
    <mesh ref={onReady} position={pos}>
      <sphereGeometry args={[9, 32, 32]} />
      <meshBasicMaterial color={[0.4, 1.2, 1.9]} toneMapped={false} fog={false} transparent />
    </mesh>
  )
}

export default function Experience({ tier, onDecline, onSelectArea }) {
  const cfg = TIERS[tier]
  const [sun, setSun] = useState(null)
  const blur = useRef()

  const effects = [
    <Bloom key="bloom" mipmapBlur intensity={tier === 'low' ? 0.8 : 1.15} luminanceThreshold={0.55} luminanceSmoothing={0.3} kernelSize={KernelSize.LARGE} />,
  ]
  if (cfg.godrays && sun)
    effects.push(<GodRays key="rays" sun={sun} samples={tier === 'high' ? 70 : 40} density={0.96} decay={0.94} weight={0.5} exposure={0.45} clampMax={1} blur kernelSize={KernelSize.SMALL} />)
  if (cfg.blur) effects.push(<MotionBlur key="mb" ref={blur} />)
  if (tier === 'high') effects.push(<ChromaticAberration key="ca" offset={[0.0006, 0.0008]} blendFunction={BlendFunction.NORMAL} />)
  effects.push(<Vignette key="vig" offset={0.25} darkness={0.75} />)
  if (!cfg.msaa) effects.push(<SMAA key="smaa" />)

  return (
    <Canvas
      dpr={cfg.dpr}
      frameloop={cfg.fps ? 'demand' : 'always'}
      key={tier}
      gl={{ antialias: !!cfg.lite, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 42, near: 0.1, far: 900, position: [0, 4, 19] }}
      eventSource={document.getElementById('root')}
      eventPrefix="client"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 0.82
      }}
    >
      {cfg.fps && <FpsLimiter fps={cfg.fps} />}
      <PerformanceMonitor onDecline={onDecline} flipflops={2} />
      <color attach="background" args={[HORIZON]} />
      <fogExp2 attach="fog" args={[HORIZON, 0.011]} />

      {/* iluminación PBR: reflejos generados localmente, sin descargar HDRIs */}
      <Environment resolution={tier === 'high' ? 256 : 128} frames={1}>
        <Lightformer form="ring" intensity={4} color="#22d3ee" position={[0, 6, -10]} scale={8} />
        <Lightformer form="rect" intensity={2.5} color="#a78bfa" position={[-10, 2, 4]} scale={[6, 12, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.5} color="#f59e0b" position={[10, 1, 4]} scale={[4, 8, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="circle" intensity={1} color="#ffffff" position={[0, 12, 0]} scale={6} rotation-x={Math.PI / 2} />
      </Environment>

      <ambientLight intensity={0.08} />
      <directionalLight position={[SUN_DIR.x * 50, 20, SUN_DIR.z * 50]} intensity={0.8} color="#7dd3fc" />
      {cfg.volumetric && (
        <>
          <SpotLight position={[-14, 22, -6]} target-position={[0, 0, 0]} color="#22d3ee" angle={0.32} attenuation={26} anglePower={4} intensity={40} distance={60} opacity={0.35} />
          <SpotLight position={[16, 20, 4]} color="#a78bfa" angle={0.28} attenuation={24} anglePower={4} intensity={30} distance={60} opacity={0.3} />
        </>
      )}

      <Atmosphere />
      <Sun onReady={setSun} />
      <City buildings={cfg.buildings} trails={cfg.trails} />
      <Core lite={cfg.lite} />
      <Particles count={cfg.particles} />
      <AreaNodes onSelect={onSelectArea} lite={cfg.lite} />

      <CameraRig blurRef={blur} blurOn={cfg.blur} />
      {!cfg.lite && (
        <EffectComposer multisampling={cfg.msaa || 0} disableNormalPass>
          {effects}
        </EffectComposer>
      )}
    </Canvas>
  )
}
