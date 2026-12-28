// Estado mutable compartido entre el DOM y la escena (sin re-renders de React).
// chapter: posición fraccional entre secciones (0 = hero … 8 = contacto)
export const scroll = { progress: 0, velocity: 0, chapter: 0 }
export const pointer = { x: 0, y: 0 }
// warp: salto de luz activo · intro: 1 = cámara lejos (antes de llegar a la ciudad) → 0
export const ui = { activeArea: -1, warp: 0, intro: 0 }

// Cantidad de "capítulos" (secciones) que la cámara recorre.
export const CHAPTERS = 9

/**
 * Nivel de calidad según el dispositivo:
 *  high  → computadoras potentes: todo (rayos volumétricos, motion blur, 60k partículas)
 *  mid   → laptops / celulares potentes
 *  low   → celulares modestos o "reducir movimiento"
 *  none  → sin WebGL: fondo estático
 */
export function detectTier() {
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    if (!gl) return 'none'
  } catch {
    return 'none'
  }
  const saved = localStorage.getItem('ccv-quality')
  if (saved) return saved
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 'low'
  const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 768
  const cores = navigator.hardwareConcurrency || 4
  const mem = navigator.deviceMemory || 4
  if (mobile) return cores >= 8 && mem >= 6 ? 'mid' : 'low'
  return cores >= 8 ? 'high' : 'mid'
}

export const TIERS = {
  high: { particles: 60000, buildings: 1400, trails: 18, dpr: [1, 2], msaa: 4, godrays: true, blur: true, volumetric: true },
  // mid: solo bloom (sin rayos ni motion blur), materiales completos
  mid: { particles: 18000, buildings: 650, trails: 10, dpr: [1, 1.75], msaa: 0, godrays: false, blur: false, volumetric: false },
  // low: sin posprocesado, materiales simples, 30 fps y menos resolución
  low: { particles: 6000, buildings: 300, trails: 5, dpr: [1, 1.5], godrays: false, blur: false, volumetric: false, lite: true, fps: 30 },
}
