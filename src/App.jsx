import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { Hero, Problema, Metodo, Areas, Servicios, Casos, ParaQuien, Academia, Contacto } from './components/Sections'
import { track } from './components/ui'
import WhatsAppWidget from './components/WhatsAppWidget'
import IntroGate from './components/IntroGate'
import { nav, redes, WHATSAPP } from './content'
import { detectTier, scroll, pointer, ui } from './scene/state'

// La escena 3D se carga aparte: el texto aparece al instante.
const Experience = lazy(() => import('./scene/Experience'))

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e) { console.warn('Escena 3D desactivada:', e); this.props.onFail?.() }
  render() { return this.state.failed ? null : this.props.children }
}

const DOWNGRADE = { high: 'mid', mid: 'low', low: 'low' }

export default function App() {
  const [tier, setTier] = useState(() => detectTier())
  const [area, setAreaState] = useState(-1)
  const [menu, setMenu] = useState(false)
  const [cookies, setCookies] = useState(() => !localStorage.getItem('cookiesAccepted'))
  // la intro se muestra siempre al entrar o recargar
  const [gate, setGate] = useState(() => {
    ui.intro = 1
    return true
  })
  const lenisRef = useRef(null)

  // al iniciar: la cámara vuela hacia la ciudad mientras termina el salto de luz
  const startIntro = useCallback(() => {
    window.scrollTo(0, 0)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const delay = reduced ? 0 : 1150
    const dur = reduced ? 600 : 2600
    const t0 = performance.now() + delay
    const step = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / dur))
      ui.intro = 1 - (1 - Math.pow(1 - k, 3)) // ease-out
      if (k < 1) requestAnimationFrame(step)
      else ui.intro = 0
    }
    requestAnimationFrame(step)
  }, [])
  const endIntro = useCallback(() => {
    setGate(false)
    lenisRef.current?.start()
    document.documentElement.style.overflow = ''
    // si llegaron con un link a una sección (ej. /#servicios desde la tarjeta), bajamos ahí
    const el = location.hash && document.querySelector(location.hash)
    if (el) lenisRef.current ? lenisRef.current.scrollTo(el, { duration: 1.6 }) : el.scrollIntoView()
  }, [])

  const setArea = useCallback((i) => {
    ui.activeArea = i
    setAreaState(i)
  }, [])
  const selectFromScene = useCallback((i) => {
    setArea(i)
    document.getElementById('areas')?.scrollIntoView({ behavior: 'smooth' })
  }, [setArea])

  // Scroll suave + capítulo actual para la cámara
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = reduced ? null : new Lenis({ lerp: 0.09, smoothWheel: true })
    lenisRef.current = lenis
    lenis?.stop()
    document.documentElement.style.overflow = 'hidden'

    // medimos las secciones solo cuando cambia el tamaño (no en cada cuadro)
    let tops = [], ends = [], maxScroll = 1
    const measure = () => {
      const list = [...document.querySelectorAll('[data-chapter]')]
      tops = list.map((el) => el.offsetTop)
      ends = list.map((el, i) => (list[i + 1] ? tops[i + 1] : el.offsetTop + el.offsetHeight))
      maxScroll = document.documentElement.scrollHeight - innerHeight
      lastY = -1
    }
    let lastY = -1
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    let prevY = window.scrollY
    const update = () => {
      const dy = window.scrollY - prevY
      prevY = window.scrollY
      scroll.velocity += (dy - scroll.velocity) * 0.18
      if (Math.abs(scroll.velocity) < 0.01) scroll.velocity = 0
      if (window.scrollY === lastY) return
      lastY = window.scrollY
      const y = window.scrollY + innerHeight * 0.5
      let ch = 0
      for (let i = 0; i < tops.length; i++) {
        if (y >= tops[i]) ch = i + Math.min(1, (y - tops[i]) / (ends[i] - tops[i]))
      }
      // centramos cada sección en su toma: el capítulo i se "asienta" a mitad de la sección
      scroll.chapter = Math.max(0, ch - 0.5)
      scroll.progress = maxScroll > 0 ? window.scrollY / maxScroll : 0
    }

    let raf
    const loop = (t) => {
      lenis?.raf(t)
      update()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    // anclas internas (#metodo, etc.) con el scroll suave
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]')
      if (!a) return
      const el = document.querySelector(a.getAttribute('href'))
      if (!el) return
      e.preventDefault()
      setMenu(false)
      lenis ? lenis.scrollTo(el, { offset: 0, duration: 1.6 }) : el.scrollIntoView()
    }
    const onMove = (e) => {
      pointer.x = (e.clientX / innerWidth) * 2 - 1
      pointer.y = -(e.clientY / innerHeight) * 2 + 1
    }
    document.addEventListener('click', onClick)
    addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      lenis?.destroy()
      document.removeEventListener('click', onClick)
      removeEventListener('pointermove', onMove)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.tier = tier
  }, [tier])

  const changeQuality = (t) => {
    localStorage.setItem('ccv-quality', t)
    setTier(t)
  }

  return (
    <>
      {/* Capa 3D (decorativa: todo el contenido está en el HTML) */}
      <div className="bg-static fixed inset-0 -z-10" aria-hidden="true">
        {tier !== 'none' && (
          <SceneBoundary onFail={() => setTier('none')}>
            <Suspense fallback={null}>
              <Experience tier={tier} onDecline={() => setTier((t) => DOWNGRADE[t])} onSelectArea={selectFromScene} />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      {/* velo para legibilidad del texto */}
      <div className="pointer-events-none fixed inset-0 -z-[5] bg-gradient-to-r from-ink/90 via-ink/45 to-ink/5 md:via-ink/35" aria-hidden="true" />

      {gate && <IntroGate onStart={startIntro} onDone={endIntro} />}

      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-ink">Saltar al contenido</a>

      <header className="fixed inset-x-0 top-0 z-40">
        <div className="mx-auto mt-3 flex max-w-6xl items-center justify-between gap-4 rounded-full px-4 py-2.5 md:px-6 glass">
          <a href="#inicio" className="flex items-center gap-3" aria-label="Centro de Conocimiento Virtual, inicio">
            <img src="/assets/images/ccv_logo_header.png" alt="" width="1125" height="425" className="h-11 w-auto sm:h-12" />
          </a>
          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex gap-6 text-sm text-slate-300">
              {nav.map((n) => (
                <li key={n.id}><a href={`#${n.id}`} className="transition hover:text-white">{n.label}</a></li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            <a href={WHATSAPP} target="_blank" rel="noopener" onClick={() => track('Contact', { content_name: 'header' })} className="btn-primary !px-3 !py-2 text-xs sm:!px-4 sm:text-sm">
              Asesoría gratis<span className="sr-only"> (abre WhatsApp)</span>
            </a>
            <button className="rounded-full p-2 text-white lg:hidden" aria-expanded={menu} aria-controls="menu-movil" aria-label="Abrir menú" onClick={() => setMenu((m) => !m)}>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={menu ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
            </button>
          </div>
        </div>
        {menu && (
          <nav id="menu-movil" aria-label="Menú móvil" className="glass mx-3 mt-2 rounded-3xl p-4 lg:hidden">
            <ul className="grid gap-1">
              {nav.map((n) => (
                <li key={n.id}><a href={`#${n.id}`} className="block rounded-xl px-4 py-3 text-white hover:bg-white/5">{n.label}</a></li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main id="contenido">
        <Hero />
        <Problema />
        <Metodo />
        <Areas active={area} setActive={setArea} />
        <Servicios />
        <Casos />
        <ParaQuien />
        <Academia />
        <Contacto />
      </main>

      <footer className="relative border-t border-white/10 bg-ink/80 py-10 text-sm text-slate-400 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 md:flex-row md:items-center md:justify-between md:px-8">
          <p>© {new Date().getFullYear()} Centro de Conocimiento Virtual</p>
          <ul className="flex flex-wrap gap-5">
            {redes.map((r) => (
              <li key={r.t}><a href={r.href} target="_blank" rel="noopener" className="hover:text-white">{r.t}</a></li>
            ))}
            <li><a href="/aviso-privacidad.html" className="hover:text-white">Privacidad</a></li>
            <li><a href="/cookies.html" className="hover:text-white">Cookies</a></li>
          </ul>
          {tier !== 'none' && (
            <label className="flex items-center gap-2">
              Calidad visual
              <select value={tier} onChange={(e) => changeQuality(e.target.value)} className="rounded-lg border border-white/15 bg-ink px-2 py-1 text-slate-200">
                <option value="high">Alta</option>
                <option value="mid">Media</option>
                <option value="low">Ligera</option>
              </select>
            </label>
          )}
        </div>
      </footer>

      <WhatsAppWidget />

      {cookies && (
        <div role="dialog" aria-label="Aviso de cookies" className="glass fixed inset-x-3 bottom-24 z-50 mx-auto max-w-xl rounded-2xl p-4 text-sm text-slate-300 md:bottom-5">
          Usamos cookies y almacenamiento local para mejorar tu experiencia. Consulta nuestra{' '}
          <a href="/aviso-privacidad.html" className="text-cyan underline">Política de Privacidad</a> y{' '}
          <a href="/cookies.html" className="text-cyan underline">Política de Cookies</a>.
          <button className="btn-primary ml-3 mt-3 !px-4 !py-1.5 text-sm" onClick={() => { localStorage.setItem('cookiesAccepted', 'true'); setCookies(false) }}>Aceptar</button>
        </div>
      )}
    </>
  )
}
