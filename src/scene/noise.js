// Ruido de valor 2D + fBm para geometría procedural (CPU) y texturas.
function hash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}
const fade = (t) => t * t * (3 - 2 * t)

export function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y)
  const xf = x - xi, yf = y - yi
  const a = hash(xi, yi), b = hash(xi + 1, yi)
  const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1)
  const u = fade(xf), v = fade(yf)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

export function fbm(x, y, oct = 5) {
  let f = 0, amp = 0.5, freq = 1
  for (let i = 0; i < oct; i++) {
    f += amp * noise2(x * freq, y * freq)
    freq *= 2.03
    amp *= 0.5
  }
  return f
}

// Crestas afiladas (ridged) para un relieve más "tecnológico"
export function ridged(x, y, oct = 5) {
  let f = 0, amp = 0.5, freq = 1
  for (let i = 0; i < oct; i++) {
    const n = 1 - Math.abs(noise2(x * freq, y * freq) * 2 - 1)
    f += amp * n * n
    freq *= 2.1
    amp *= 0.5
  }
  return f
}
