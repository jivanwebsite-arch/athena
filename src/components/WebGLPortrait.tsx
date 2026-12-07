import { useEffect, useRef } from 'react'
import { prefersReducedMotion, isCoarsePointer } from '../lib/gsap'

interface Props {
  src: string
  alt: string
}

/**
 * Custom WebGL liquid-displacement treatment for the hero portrait.
 * A single textured quad with a value-noise + pointer-ripple shader —
 * no 3D library. Falls back to the plain <img> underneath for touch
 * devices, reduced motion, or failed WebGL init.
 */
export default function WebGLPortrait({ src, alt }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (prefersReducedMotion() || isCoarsePointer()) return

    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    const gl =
      canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        premultipliedAlpha: false,
      }) ?? (null as WebGLRenderingContext | null)
    if (!gl) return

    /* Shaders ------------------------------------------------------------ */
    const vertSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `

    const fragSrc = `
      precision mediump float;
      varying vec2 vUv;
      uniform sampler2D uTex;
      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uHover;
      uniform vec2 uScale;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec2 uv = (vUv - 0.5) * uScale + 0.5;

        float n1 = valueNoise(uv * 3.2 + vec2(uTime * 0.10, uTime * 0.07));
        float n2 = valueNoise(uv * 5.5 - vec2(uTime * 0.06, uTime * 0.09));

        vec2 toMouse = uv - uMouse;
        float dist = length(toMouse);
        float ripple = smoothstep(0.42, 0.0, dist) * uHover;

        vec2 disp = vec2(n1 - 0.5, n2 - 0.5) * (0.012 + 0.022 * uHover);
        disp += normalize(toMouse + 0.0001) * ripple * 0.030;

        float ab = 1.6 + 5.0 * uHover;
        vec3 color = vec3(
          texture2D(uTex, uv + disp * ab).r,
          texture2D(uTex, uv + disp).g,
          texture2D(uTex, uv - disp * ab).b
        );

        float vig = smoothstep(1.15, 0.30, length(vUv - 0.5));
        color *= mix(0.82, 1.0, vig);
        color += vec3(0.012, 0.009, 0.004) * (0.4 + uHover * 0.6);

        gl_FragColor = vec4(color, 1.0);
      }
    `

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader)
        return null
      }
      return shader
    }

    const vs = compile(gl.VERTEX_SHADER, vertSrc)
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc)
    if (!vs || !fs) {
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      return
    }

    const program = gl.createProgram()!
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program)
      return
    }
    gl.useProgram(program)

    /* Quad --------------------------------------------------------------- */
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    )
    const aPos = gl.getAttribLocation(program, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(program, 'uTime')
    const uMouse = gl.getUniformLocation(program, 'uMouse')
    const uHover = gl.getUniformLocation(program, 'uHover')
    const uScale = gl.getUniformLocation(program, 'uScale')

    /* Texture ------------------------------------------------------------- */
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    // 1×1 placeholder until the image arrives
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([19, 19, 19, 255]),
    )
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    let imageAspect = 3 / 4
    let textureReady = false

    const image = new Image()
    image.onload = () => {
      if (disposed) return
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      imageAspect = image.naturalWidth / image.naturalHeight
      textureReady = true
      // Fade the shader in over the static <img> — identical pixels, so
      // the swap is seamless.
      canvas.classList.add('is-ready')
    }
    image.src = src

    /* Sizing -------------------------------------------------------------- */
    let disposed = false
    let raf = 0

    const resize = () => {
      if (disposed) return
      const rect = wrap.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      const w = Math.max(1, Math.round(rect.width * dpr))
      const h = Math.max(1, Math.round(rect.height * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
      // Cover-fit: sample only the centre portion of the texture that the
      // canvas actually shows (uScale = visible fraction per axis).
      const canvasAspect = w / h
      const sx =
        imageAspect > canvasAspect ? canvasAspect / imageAspect : 1
      const sy =
        imageAspect > canvasAspect ? 1 : imageAspect / canvasAspect
      gl.uniform2f(uScale, sx, sy)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    resize()

    /* Pointer ------------------------------------------------------------- */
    const target = { x: 0.5, y: 0.5, hover: 0 }
    const current = { x: 0.5, y: 0.5, hover: 0 }

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect()
      target.x = (e.clientX - rect.left) / rect.width
      target.y = 1 - (e.clientY - rect.top) / rect.height
      target.hover = 1
    }
    const onLeave = () => {
      target.hover = 0
    }
    wrap.addEventListener('pointermove', onMove, { passive: true })
    wrap.addEventListener('pointerleave', onLeave)

    /* Render loop ---------------------------------------------------------- */
    const start = performance.now()

    const render = (now: number) => {
      if (disposed) return
      raf = requestAnimationFrame(render)
      if (!textureReady) return

      current.x += (target.x - current.x) * 0.06
      current.y += (target.y - current.y) * 0.06
      current.hover += (target.hover - current.hover) * 0.05

      gl.uniform1f(uTime, (now - start) / 1000)
      gl.uniform2f(uMouse, current.x, current.y)
      gl.uniform1f(uHover, current.hover)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }
    raf = requestAnimationFrame(render)

    const onContextLost = (e: Event) => {
      e.preventDefault()
      disposed = true
      cancelAnimationFrame(raf)
    }
    canvas.addEventListener('webglcontextlost', onContextLost)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      wrap.removeEventListener('pointermove', onMove)
      wrap.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [src])

  return (
    <div className="hero__portrait" ref={wrapRef}>
      <img
        src={src}
        alt={alt}
        width={1200}
        height={1600}
        fetchPriority="high"
        decoding="async"
      />
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  )
}
