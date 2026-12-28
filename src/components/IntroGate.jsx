import { useEffect, useRef, useState } from 'react'
import { ui } from '../scene/state'

const LINES = [
  'INICIALIZANDO NÚCLEO CCV',
  'CARGANDO CIUDAD DIGITAL',
  'SINCRONIZANDO PROCESOS + IA',
  'CONECTANDO ÁREAS DEL NEGOCIO',
]

const WARP_MS = 1700
const FADE_MS = 700

// Pantalla de inicio: carga tipo terminal → botón INICIAR → salto a la velocidad de la luz.
export default function IntroGate({ onStart, onDone }) {
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const [phase, setPhase] = useState('loading') // loading | warp | fade
  const [typed, setTyped] = useState(['', '', '', ''])
  const canvas = useRef()
  const reduced = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

  // progreso real: espera a que llegue el código de la escena 3D
  useEffect(() => {
    let done = false, p = 0, raf
    import('../scene/Experience').catch(() => {}).finally(() => { done = true })
    const minTime = performance.now() + 1800 // tiempo mínimo para que se lean las líneas
    const tick = () => {
      const target = done && performance.now() > minTime ? 100 : 92
      p += (target - p) * (target === 100 ? 0.12 : 0.025)
      if (target === 100 && p > 99.5) p = 100
      setProgress(p)
      if (p >= 100) { setReady(true); return }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  // texto que se escribe solo, línea por línea según el progreso
  useEffect(() => {
    const n = LINES.length
    setTyped(LINES.map((l, i) => {
      const start = (i / n) * 100, end = ((i + 1) / n) * 100
      const k = Math.min(1, Math.max(0, (progress - start) / (end - start)))
      return l.slice(0, Math.round(l.length * k))
    }))
  }, [progress])

  // campo de estrellas: lento mientras carga, se estira en líneas en el salto
  useEffect(() => {
    const c = canvas.current
    const ctx = c.getContext('2d')
    let raf, w, h, dpr
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2)
      w = c.width = innerWidth * dpr
      h = c.height = innerHeight * dpr
    }
    resize()
    addEventListener('resize', resize)
    const N = innerWidth < 768 ? 450 : 900
    const colors = ['#67e8f9', '#a78bfa', '#ffffff', '#22d3ee', '#f0abfc']
    const stars = Array.from({ length: N }, () => ({
      x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random(),
      c: colors[(Math.random() * colors.length) | 0],
    }))
    let speed = 0.0015
    const t0 = { warp: 0 }
    const draw = (t) => {
      raf = requestAnimationFrame(draw)
      const warping = ui.warp > 0
      if (warping && !t0.warp) t0.warp = t
      const wt = warping ? Math.min(1, (t - t0.warp) / WARP_MS) : 0
      speed = warping ? 0.0015 + Math.pow(wt, 2.2) * 0.09 : 0.0015
      ctx.fillStyle = warping ? `rgba(2,3,10,${0.35 - wt * 0.2})` : 'rgba(2,3,10,0.9)'
      ctx.fillRect(0, 0, w, h)
      const cx = w / 2, cy = h / 2, f = Math.min(w, h) * 0.6
      ctx.lineCap = 'round'
      for (const s of stars) {
        const pz = s.z
        s.z -= speed
        if (s.z <= 0.01) { s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; s.z = 1; continue }
        const x1 = cx + (s.x / pz) * f, y1 = cy + (s.y / pz) * f
        const x2 = cx + (s.x / s.z) * f, y2 = cy + (s.y / s.z) * f
        const a = Math.min(1, (1 - s.z) * 1.4)
        ctx.strokeStyle = s.c
        ctx.globalAlpha = a
        ctx.lineWidth = (1 - s.z) * 2.2 * dpr + (warping ? wt * 1.2 * dpr : 0)
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
      }
      ctx.globalAlpha = 1
      // destello final del salto
      if (wt > 0.8) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.7)
        const k = (wt - 0.8) / 0.2
        g.addColorStop(0, `rgba(200,250,255,${k})`)
        g.addColorStop(1, `rgba(34,211,238,${k * 0.4})`)
        ctx.fillStyle = g
        ctx.fillRect(0, 0, w, h)
      }
    }
    raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); ui.warp = 0 }
  }, [])

  function start() {
    if (phase !== 'loading') return
    onStart?.()
    if (reduced) {
      setPhase('fade')
      setTimeout(onDone, FADE_MS)
      return
    }
    ui.warp = 1
    setPhase('warp')
    setTimeout(() => setPhase('fade'), WARP_MS)
    setTimeout(onDone, WARP_MS + FADE_MS)
  }

  const pct = Math.floor(progress)
  const bars = Math.round(progress / 5)

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bienvenida a Centro de Conocimiento Virtual"
      className="fixed inset-0 z-[60] bg-[#02030a] transition-opacity ease-out"
      style={{ opacity: phase === 'fade' ? 0 : 1, transitionDuration: `${FADE_MS}ms`, pointerEvents: phase === 'fade' ? 'none' : 'auto' }}
    >
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      <div
        className="relative flex h-full flex-col items-center justify-center px-6 text-center transition-all duration-500"
        style={{ opacity: phase === 'loading' ? 1 : 0, transform: phase === 'loading' ? 'scale(1)' : 'scale(1.15)' }}
      >
        <img src="/assets/images/ccv_logo_header.png" alt="Centro de Conocimiento Virtual" className="mb-10 h-16 w-auto drop-shadow-[0_0_24px_rgba(34,211,238,.45)] md:h-20" />

        <div className="font-mono-tech w-full max-w-md text-left text-[13px] leading-7 text-cyan/90 md:text-sm" aria-live="polite">
          {LINES.map((l, i) => (
            <p key={l} className="min-h-7 whitespace-nowrap">
              <span className="text-violet">&gt;</span> {typed[i]}
              {typed[i].length === l.length ? <span className="text-emerald-400"> [OK]</span> : typed[i] && <span className="animate-pulse">▌</span>}
            </p>
          ))}
          <p className="mt-3 flex items-center gap-3 text-slate-300">
            <span className="tracking-[-0.1em] text-cyan">{'█'.repeat(bars)}<span className="text-white/15">{'█'.repeat(20 - bars)}</span></span>
            <span className="w-12 text-right tabular-nums">{pct}%</span>
          </p>
        </div>

        <button
          type="button"
          onClick={start}
          disabled={!ready}
          className="intro-btn font-tron mt-12 rounded-xl px-12 py-4 text-lg font-bold tracking-[0.5em] text-cyan disabled:cursor-wait md:text-xl"
          style={{ opacity: ready ? 1 : 0.25 }}
        >
          {ready ? 'INICIAR' : 'CARGANDO'}
        </button>
        <p className="font-mono-tech mt-5 h-5 text-xs uppercase tracking-[0.3em] text-slate-500">
          {ready ? <span className="animate-pulse">Sistema listo</span> : 'Preparando experiencia…'}
        </p>
      </div>
    </div>
  )
}
