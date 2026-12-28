import { forwardRef, useMemo } from 'react'
import { Effect, EffectAttribute } from 'postprocessing'
import { Uniform, Vector2 } from 'three'

// Desenfoque de movimiento de cámara: se muestrea la imagen a lo largo
// del vector de velocidad en pantalla (calculado en Experience con las matrices
// de cámara del cuadro anterior y el actual).
const frag = /* glsl */ `
  uniform vec2 uVelocity;
  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec2 v = uVelocity;
    float len = length(v);
    // zona muerta: el vaivén lento de la cámara no desenfoca (imagen nítida)
    const float DEAD = 0.0035;
    if (len < DEAD) { outputColor = inputColor; return; }
    v *= (len - DEAD) / len;
    v *= min(1.0, 0.05 / len); // límite para que nunca sea molesto
    vec4 acc = inputColor;
    const int N = 10;
    for (int i = 1; i < N; i++) {
      float t = float(i) / float(N - 1) - 0.5;
      acc += texture2D(inputBuffer, uv + v * t);
    }
    outputColor = acc / float(N);
  }
`

class MotionBlurEffect extends Effect {
  constructor() {
    super('MotionBlurEffect', frag, {
      attributes: EffectAttribute.CONVOLUTION,
      uniforms: new Map([['uVelocity', new Uniform(new Vector2())]]),
    })
  }
}

export const MotionBlur = forwardRef(function MotionBlur(_, ref) {
  const effect = useMemo(() => new MotionBlurEffect(), [])
  return <primitive ref={ref} object={effect} dispose={null} />
})
