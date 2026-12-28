import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Section, Reveal, Kicker, Title, WhatsIcon, track } from './ui'
import * as C from '../content'

const waClick = (origen) => () => track('Contact', { content_name: origen })

export function Hero() {
  return (
    <Section id="inicio" chapter={0} className="!items-end md:!items-center">
      <div className="max-w-2xl pt-16">
        <Reveal>
          <p className="mb-6 font-display text-xs font-semibold uppercase tracking-[0.25em] text-cyan/90">{C.hero.kicker}</p>
        </Reveal>
        <Reveal delay={0.1}>
          <h1 className="font-display text-4xl font-bold leading-[1.05] text-white text-glow sm:text-5xl md:text-7xl">
            {C.hero.title[0]} <span className="gradient-text">{C.hero.title[1]}</span> {C.hero.title[2]}
          </h1>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-xl text-lg text-slate-300 md:text-xl">{C.hero.text}</p>
        </Reveal>
        <Reveal delay={0.3} className="mt-9 flex flex-wrap gap-4">
          <a href={C.WHATSAPP} target="_blank" rel="noopener" className="btn-primary" onClick={waClick('hero')}>
            <WhatsIcon /> {C.hero.cta}
            <span className="sr-only">(abre WhatsApp en una pestaña nueva)</span>
          </a>
          <a href="#metodo" className="btn-ghost">{C.hero.cta2} →</a>
        </Reveal>
      </div>
      <div className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs uppercase tracking-[0.3em] text-slate-400 md:flex" aria-hidden="true">
        Explora
        <span className="h-10 w-px animate-pulse bg-gradient-to-b from-cyan to-transparent" />
      </div>
    </Section>
  )
}

export function Problema() {
  return (
    <Section id="problema" chapter={1}>
      <div className="ml-auto max-w-xl">
        <Reveal><Kicker>{C.problema.kicker}</Kicker></Reveal>
        <Reveal delay={0.1}><Title>{C.problema.title}</Title></Reveal>
        <Reveal delay={0.2}><p className="mt-5 text-lg text-slate-300">{C.problema.text}</p></Reveal>
        <ul className="mt-8 space-y-3">
          {C.problema.dolores.map((d, i) => (
            <Reveal key={d} delay={0.25 + i * 0.08}>
              <li className="glass flex items-start gap-3 rounded-2xl p-4 text-slate-200">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-400 shadow-[0_0_12px_#fb7185]" aria-hidden="true" />
                {d}
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  )
}

export function Metodo() {
  const colors = ['#22d3ee', '#a78bfa', '#f59e0b', '#34d399']
  return (
    <Section id="metodo" chapter={2}>
      <Reveal><Kicker>{C.metodo.kicker}</Kicker></Reveal>
      <Reveal delay={0.1}><Title className="max-w-2xl">{C.metodo.title}</Title></Reveal>
      <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {C.metodo.fases.map((f, i) => (
          <Reveal key={f.n} delay={0.15 + i * 0.1}>
            <li className="glass group h-full rounded-3xl p-6 transition hover:-translate-y-1" style={{ '--c': colors[i] }}>
              <span className="font-display text-sm font-bold" style={{ color: colors[i] }}>{f.n}</span>
              <h3 className="mt-3 font-display text-2xl font-bold text-white">{f.t}</h3>
              <p className="mt-3 text-slate-300">{f.d}</p>
              <span className="mt-6 block h-0.5 w-12 rounded transition-all group-hover:w-full" style={{ background: colors[i], boxShadow: `0 0 12px ${colors[i]}` }} aria-hidden="true" />
            </li>
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}

export function Areas({ active, setActive }) {
  const item = active >= 0 ? C.areas.items[active] : null
  return (
    <Section id="areas" chapter={3}>
      <div className="grid items-end gap-10 md:grid-cols-[1fr_380px]">
        <div>
          <Reveal><Kicker>{C.areas.kicker}</Kicker></Reveal>
          <Reveal delay={0.1}><Title>{C.areas.title}</Title></Reveal>
          <Reveal delay={0.2}>
            <div className="mt-8 flex flex-wrap gap-3" role="tablist" aria-label="Áreas del negocio">
              {C.areas.items.map((a, i) => (
                <button
                  key={a.id}
                  role="tab"
                  aria-selected={active === i}
                  onClick={() => setActive(active === i ? -1 : i)}
                  className="rounded-full border px-4 py-2 font-display text-sm font-semibold transition"
                  style={{
                    borderColor: a.color,
                    color: active === i ? '#05060f' : '#fff',
                    background: active === i ? a.color : 'rgba(5,6,15,.55)',
                    boxShadow: active === i ? `0 0 24px ${a.color}` : 'none',
                  }}
                >
                  {a.t}
                </button>
              ))}
            </div>
          </Reveal>
        </div>
        <div className="min-h-[190px]" aria-live="polite">
          <AnimatePresence mode="wait">
            {item ? (
              <motion.div key={item.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="glass rounded-3xl p-6" style={{ borderColor: item.color }}>
                <h3 className="font-display text-2xl font-bold" style={{ color: item.color }}>{item.t}</h3>
                <p className="mt-3 text-slate-200">{item.d}</p>
              </motion.div>
            ) : (
              <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass rounded-3xl p-6 text-slate-300">
                Selecciona un área (aquí o en los nodos de la escena) para ver qué controlamos en ella.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Section>
  )
}

export function Servicios() {
  return (
    <Section id="servicios" chapter={4}>
      <Reveal><Kicker>{C.servicios.kicker}</Kicker></Reveal>
      <Reveal delay={0.1}><Title className="max-w-2xl">{C.servicios.title}</Title></Reveal>
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {C.servicios.items.map((s, i) => (
          <Reveal key={s.t} delay={0.15 + i * 0.08}>
            <article className="glass h-full rounded-3xl p-7">
              <span className="rounded-full bg-cyan/10 px-3 py-1 font-display text-xs font-semibold uppercase tracking-widest text-cyan">{s.tag}</span>
              <h3 className="mt-4 font-display text-2xl font-bold text-white">{s.t}</h3>
              <p className="mt-3 text-slate-300">{s.d}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

export function Casos() {
  return (
    <Section id="casos" chapter={5}>
      <Reveal><Kicker>{C.casos.kicker}</Kicker></Reveal>
      <Reveal delay={0.1}><Title>{C.casos.title}</Title></Reveal>
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {C.casos.items.map((c, i) => (
          <Reveal key={c.t} delay={0.15 + i * 0.08}>
            <article className="glass group relative h-full overflow-hidden rounded-3xl p-7">
              <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-violet/20 blur-3xl transition group-hover:bg-cyan/30" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-widest text-violet">{c.tipo}</p>
              <h3 className="mt-2 font-display text-2xl font-bold text-white">{c.t}</h3>
              <p className="mt-3 text-slate-300">{c.d}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

export function ParaQuien() {
  return (
    <Section id="para-quien" chapter={6}>
      <div className="text-center">
        <Reveal><Kicker>{C.paraQuien.kicker}</Kicker></Reveal>
        <Reveal delay={0.1}><Title className="mx-auto max-w-3xl">{C.paraQuien.title}</Title></Reveal>
      </div>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {C.paraQuien.items.map((p, i) => (
          <Reveal key={p.t} delay={0.15 + i * 0.1}>
            <div className="glass h-full rounded-3xl p-7 text-center">
              <h3 className="font-display text-xl font-bold text-white">{p.t}</h3>
              <p className="mt-3 text-slate-300">{p.d}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

const PUBLICO_COLOR = { directivos: '#22d3ee', emprendedores: '#a78bfa', jovenes: '#f59e0b', ninos: '#34d399' }

export function Academia() {
  const [abierto, setAbierto] = useState(0)
  return (
    <Section id="academia" chapter={7}>
      <div className="grid gap-10 md:grid-cols-[1fr_1.15fr] md:items-start">
        <div className="md:sticky md:top-28">
          <Reveal><Kicker>{C.academia.kicker}</Kicker></Reveal>
          <Reveal delay={0.1}><Title>{C.academia.title}</Title></Reveal>
          <Reveal delay={0.2}><p className="mt-5 text-lg text-slate-300">{C.academia.text}</p></Reveal>
          <Reveal delay={0.3}>
            <div className="mt-7 flex items-start gap-4 rounded-2xl border border-amber/40 bg-amber/10 p-4">
              <svg viewBox="0 0 24 24" className="mt-0.5 h-8 w-8 shrink-0 text-amber" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="12" cy="9" r="6" /><path d="M8.5 13.9 7 22l5-3 5 3-1.5-8.1" /><path d="m9.5 9 1.7 1.7L14.5 7.5" />
              </svg>
              <p className="text-sm text-amber-100">
                <strong className="block font-display text-base text-white">Certificación con aval oficial</strong>
                {C.academia.aval}
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.35}>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Públicos">
              {Object.entries(C.academia.publicos).map(([k, v]) => (
                <li key={k} className="rounded-full border px-3 py-1 text-xs font-semibold" style={{ borderColor: PUBLICO_COLOR[k], color: PUBLICO_COLOR[k] }}>{v}</li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.2}>
          <ul className="glass divide-y divide-white/10 rounded-3xl p-2">
            {C.academia.cursos.map((c, i) => {
              const open = abierto === i
              const color = PUBLICO_COLOR[c.publico]
              return (
                <li key={c.t}>
                  <h3>
                    <button
                      type="button"
                      id={`curso-btn-${i}`}
                      aria-expanded={open}
                      aria-controls={`curso-${i}`}
                      onClick={() => setAbierto(open ? -1 : i)}
                      className="flex w-full items-center gap-4 rounded-2xl px-5 py-4 text-left transition hover:bg-white/5"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="mb-1 block text-[11px] font-semibold uppercase tracking-widest" style={{ color }}>{C.academia.publicos[c.publico]}</span>
                        <span className="block font-display font-semibold text-white">{c.t}</span>
                      </span>
                      <motion.span animate={{ rotate: open ? 45 : 0 }} className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 text-lg text-cyan" aria-hidden="true">+</motion.span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        id={`curso-${i}`}
                        role="region"
                        aria-labelledby={`curso-btn-${i}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5">
                          <p className="text-slate-300">{c.d}</p>
                          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber">
                            <span aria-hidden="true">★</span> Avalado por Red CONOCER · SEP
                          </p>
                          <div className="mt-4 flex flex-wrap gap-3">
                            <a href={C.waCurso(c.wa)} target="_blank" rel="noopener" onClick={waClick(`curso:${c.wa}`)} className="btn-primary !px-4 !py-2 text-sm">
                              <WhatsIcon className="h-4 w-4" /> Pedir información
                              <span className="sr-only">(abre WhatsApp)</span>
                            </a>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              )
            })}
          </ul>
        </Reveal>
      </div>
    </Section>
  )
}

export function Contacto() {
  const [estado, setEstado] = useState('idle') // idle | ok
  const [waUrl, setWaUrl] = useState('')

  function onSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const nombre = fd.get('nombre')
    const email = fd.get('email')
    const empresa = fd.get('empresa')
    const mensaje = fd.get('mensaje')

    // 1) WhatsApp con el mensaje ya escrito (se abre en el mismo clic para que el navegador no lo bloquee)
    const texto = [
      'Hola, quiero agendar mi *asesoría gratuita en línea* 👋',
      '',
      `*Nombre:* ${nombre}`,
      `*Correo:* ${email}`,
      empresa ? `*Empresa:* ${empresa}` : null,
      `*Qué quiero mejorar:* ${mensaje}`,
    ].filter((l) => l !== null).join('\n')
    const url = `https://wa.me/${C.WHATSAPP_NUM}?text=${encodeURIComponent(texto)}`
    setWaUrl(url)
    // sin 'noopener' en los features: con él window.open siempre devuelve null
    const win = window.open(url, '_blank')
    if (win) win.opener = null
    else window.location.href = url // el navegador bloqueó la ventana nueva

    // 2) Respaldo en Google Sheets (el script espera: nombre, email, mensaje)
    if (empresa) fd.set('mensaje', `[Empresa: ${empresa}] ${mensaje}`)
    fd.delete('empresa')
    fetch(C.contacto.endpoint, { method: 'POST', mode: 'cors', body: fd }).catch(() => {})

    track('Lead', { content_name: 'asesoria' })
    setEstado('ok')
    form.reset()
  }

  return (
    <Section id="contacto" chapter={8}>
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <Reveal><Kicker>{C.contacto.kicker}</Kicker></Reveal>
          <Reveal delay={0.1}><Title>{C.contacto.title}</Title></Reveal>
          <Reveal delay={0.2}><p className="mt-5 text-lg text-slate-300">{C.contacto.text}</p></Reveal>
          <Reveal delay={0.3} className="mt-8">
            <a href={C.WHATSAPP} target="_blank" rel="noopener" className="btn-primary" onClick={waClick('contacto')}>
              <WhatsIcon /> Escríbenos: 477 919 8052
              <span className="sr-only">(abre WhatsApp en una pestaña nueva)</span>
            </a>
          </Reveal>
        </div>
        <Reveal delay={0.2}>
          <form onSubmit={onSubmit} className="glass space-y-4 rounded-3xl p-6 md:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm text-slate-300">Nombre
                <input name="nombre" required autoComplete="name" className="field mt-1.5" placeholder="Tu nombre completo" />
              </label>
              <label className="block text-sm text-slate-300">Correo
                <input name="email" type="email" required autoComplete="email" className="field mt-1.5" placeholder="tu@empresa.com" />
              </label>
            </div>
            <label className="block text-sm text-slate-300">Empresa (opcional)
              <input name="empresa" autoComplete="organization" className="field mt-1.5" placeholder="Nombre de tu negocio" />
            </label>
            <label className="block text-sm text-slate-300">¿Qué te gustaría mejorar?
              <textarea name="mensaje" required rows={4} className="field mt-1.5" placeholder="Ej. no tengo control de inventario y las ventas dependen de WhatsApp…" />
            </label>
            <button type="submit" className="btn-primary w-full justify-center">
              <WhatsIcon /> Enviar por WhatsApp
            </button>
            <p className="text-center text-xs text-slate-400">Se abrirá WhatsApp con tu mensaje listo: solo presiona <strong className="text-slate-200">Enviar</strong>.</p>
            <p role="status" className="min-h-6 text-center text-sm">
              {estado === 'ok' && (
                <span className="text-emerald-300">
                  ¡Gracias! Si WhatsApp no se abrió, <a href={waUrl} target="_blank" rel="noopener" className="underline">toca aquí</a>.
                </span>
              )}
            </p>
          </form>
        </Reveal>
      </div>
    </Section>
  )
}
