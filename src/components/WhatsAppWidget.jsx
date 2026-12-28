import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { WhatsIcon, track } from './ui'
import { WHATSAPP_NUM } from '../content'

// Botón flotante: en PC se abre al acercar el mouse, en celular al tocarlo.
export default function WhatsAppWidget() {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const closeTimer = useRef()
  const input = useRef()
  const canHover = useRef(typeof window !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches)

  const show = () => {
    clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const hideSoon = () => {
    if (!canHover.current) return
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => {
      // no cerramos si la persona está escribiendo
      if (document.activeElement === input.current || input.current?.value) return
      setOpen(false)
    }, 700)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])
  useEffect(() => () => clearTimeout(closeTimer.current), [])

  function send(e) {
    e?.preventDefault()
    const msg = text.trim() || 'Hola, me gustaría recibir información sobre los servicios de Centro de Conocimiento Virtual.'
    const url = `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(msg)}`
    const win = window.open(url, '_blank')
    if (win) win.opener = null
    else window.location.href = url
    track('Contact', { content_name: 'widget' })
    setText('')
    setOpen(false)
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3" onMouseEnter={canHover.current ? show : undefined} onMouseLeave={hideSoon}>
      <AnimatePresence>
        {open && (
          <motion.div
            id="wa-widget"
            role="dialog"
            aria-label="Enviar mensaje por WhatsApp"
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            style={{ transformOrigin: 'bottom right' }}
            className="w-[min(340px,calc(100vw-2.5rem))] overflow-hidden rounded-3xl border border-white/10 bg-[#0b1120] shadow-[0_20px_60px_-10px_rgba(0,0,0,.7),0_0_40px_-12px_#25D366]"
          >
            <div className="flex items-center gap-3 bg-gradient-to-r from-[#075E54] to-[#128C7E] px-4 py-3">
              <img src="/assets/images/oswaldo_avatar.webp" alt="" width="44" height="44" className="h-11 w-11 rounded-full border-2 border-white/70 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-semibold text-white">CCV · Asesoría en línea</p>
                <p className="text-xs leading-snug text-emerald-100/90">Centro de Conocimiento Virtual</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar" className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>

            <div className="bg-[radial-gradient(circle_at_20%_20%,rgba(37,211,102,.08),transparent_60%)] px-4 py-4">
              <div className="flex items-end gap-2">
                <img src="/assets/images/oswaldo_avatar.webp" alt="" width="28" height="28" className="h-7 w-7 rounded-full object-cover" />
                <p className="max-w-[85%] rounded-2xl rounded-bl-sm bg-white/10 px-3.5 py-2.5 text-sm text-slate-100">
                  Hola 👋 ¿En qué podemos ayudarte? Escríbenos y agenda tu <strong>asesoría gratuita en línea</strong>.
                </p>
              </div>
            </div>

            <form onSubmit={send} className="flex items-end gap-2 border-t border-white/10 p-3">
              <label htmlFor="wa-text" className="sr-only">Tu mensaje</label>
              <textarea
                id="wa-text"
                ref={input}
                rows={1}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) send(e) }}
                onBlur={hideSoon}
                placeholder="Escribe tu mensaje…"
                className="max-h-28 min-h-11 flex-1 resize-none rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#25D366] focus:outline-none"
              />
              <button type="submit" aria-label="Enviar por WhatsApp" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#25D366] text-white transition hover:scale-105">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" /></svg>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => (open ? setOpen(false) : show())}
        aria-expanded={open}
        aria-controls="wa-widget"
        aria-label={open ? 'Cerrar chat de WhatsApp' : 'Escríbenos por WhatsApp'}
        className="relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_0_30px_-4px_#25D366] transition hover:scale-110"
      >
        {!open && <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/40 motion-reduce:hidden" aria-hidden="true" />}
        <WhatsIcon className="relative h-7 w-7" />
      </button>
    </div>
  )
}
