import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { audioBus, useMusicPlaying } from '../audio/audioBus'
import { HELMET_FRAMES, type HelmetFrameKey } from '../data/helmetFrames'
import { useLang } from '../i18n/LanguageContext'

/**
 * 3D_RENDER_VIEWER.EXE — casco a partir de las hojas de giro de Gemini (~11° entre fotogramas).
 *  · Arrastra en horizontal: 17 vistas reales de perfil izq. a perfil der.
 *  · Arrastra en vertical (de frente): 9 vistas desde abajo / desde arriba.
 *  · Entre dos fotogramas se funden y cada uno gira en 3D lo que le falta -> movimiento continuo.
 *  · Al soltar, muelle con inercia hasta el fotograma más cercano.
 *  · La visera la pinta la web: texto LED en movimiento (música OFF) o ecualizador en vivo (ON).
 */

const base = `${import.meta.env.BASE_URL}assets/helmet/`
const YAW_MIN = -8
const YAW_MAX = 8
const TILT_MIN = -5 // desde abajo
const TILT_MAX = 4 // desde arriba
const DEG_PER_STEP = 11.25
const PX_PER_YAW = 22 // píxeles de arrastre por fotograma horizontal
const PX_PER_TILT = 30
const RESIDUAL = 0.75 // fracción del giro entre fotogramas que se simula con 3D
const FACE_FOLLOW = 0.5
const TEXT = '.NET // REACT // AI // '

type Frame = { key: HelmetFrameKey; yaw: number; tilt: number }
const yawKey = (n: number) => `y${n}` as HelmetFrameKey
const tiltKey = (t: number) => `p${-t}` as HelmetFrameKey // p+ = desde abajo (tilt < 0)
const FRAMES: Frame[] = [
  ...Array.from({ length: YAW_MAX - YAW_MIN + 1 }, (_, i) => ({ key: yawKey(YAW_MIN + i), yaw: YAW_MIN + i, tilt: 0 })),
  ...[-5, -4, -3, -2, -1, 1, 2, 3, 4].map((t) => ({ key: tiltKey(t), yaw: 0, tilt: t })),
]
const META = FRAMES.map((f) => HELMET_FRAMES[f.key])
// tamaño de referencia del escenario (unidades comunes) para que quepa la vista más grande
const REF = Math.max(...META.map((m) => Math.max(m.w * m.s, m.h * m.s + Math.abs(m.dy) * 2))) * 1.04
const FACE = META.map((m) => (m.visor.x0 + m.visor.x1) / 2 - m.cx)

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const clamp01 = (x: number) => clamp(x, 0, 1)

/** Peso de cada fotograma para un ángulo continuo. Suman 1. */
function frameWeights(yaw: number, tilt: number): number[] {
  const y = clamp(yaw, YAW_MIN, YAW_MAX)
  const t = clamp(tilt, TILT_MIN, TILT_MAX)
  // las vistas verticales solo existen de frente: se desvanecen al girar en horizontal
  const v = clamp01(Math.abs(t)) * clamp01(1 - Math.abs(y))
  const ylo = Math.floor(y)
  const fy = y - ylo
  // dentro de lo vertical: entre los dos fotogramas de inclinación vecinos (el 0 es el frente)
  const tlo = Math.floor(t)
  const ft = t - tlo
  return FRAMES.map((f) => {
    let w = 0
    if (f.tilt === 0) {
      if (f.yaw === ylo) w += (1 - v) * (1 - fy)
      if (f.yaw === ylo + 1) w += (1 - v) * fy
      // el frente también participa en la mezcla vertical cuando la inclinación está entre 0 y ±1
      if (f.yaw === 0) {
        if (tlo === 0) w += v * (1 - ft)
        if (tlo + 1 === 0) w += v * ft
      }
    } else {
      if (f.tilt === tlo) w += v * (1 - ft)
      if (f.tilt === tlo + 1) w += v * ft
    }
    return w
  })
}

// Colores del ecualizador como en el diseño: verde -> cian -> ámbar
const eqColor = (t: number) => (t < 0.45 ? '#22f08a' : t < 0.72 ? '#2fd6ff' : t < 0.88 ? '#7ef0c0' : '#ffb547')

/** Ecualizador LED en canvas leyendo el analizador compartido. Solo pinta si su capa es visible. */
function VisorEq({ color, live }: { color: string; live: { on: boolean } }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const g = c.getContext('2d')!
    const data = new Uint8Array(64)
    const peaks = new Float32Array(32)
    let raf = 0
    const draw = () => {
      raf = requestAnimationFrame(draw)
      if (!live.on) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const W = Math.max(1, Math.round(c.offsetWidth * dpr))
      const H = Math.max(1, Math.round(c.offsetHeight * dpr))
      if (c.width !== W || c.height !== H) {
        c.width = W
        c.height = H
      }
      g.clearRect(0, 0, W, H)
      const an = audioBus.analyser
      if (an) an.getByteFrequencyData(data)
      const bars = 28
      const gap = W / bars
      const bw = Math.max(1, gap * 0.62)
      const seg = Math.max(2, H / 14)
      for (let i = 0; i < bars; i++) {
        const idx = Math.min(47, Math.floor(Math.pow(i / bars, 1.35) * 46) + 1)
        const v = an ? data[idx] / 255 : 0
        const level = Math.min(1, Math.pow(v, 1.15) * (1.15 + i / bars))
        peaks[i] = Math.max(level, peaks[i] - 0.015)
        const n = Math.round(level * 13)
        const x = i * gap + (gap - bw) / 2
        for (let s = 0; s < n; s++) {
          const y = H - (s + 1) * seg
          g.fillStyle = eqColor(s / 13)
          g.shadowColor = g.fillStyle
          g.shadowBlur = 6 * dpr
          g.fillRect(x, y + seg * 0.18, bw, seg * 0.64)
        }
        const py = H - Math.max(1, Math.round(peaks[i] * 13)) * seg
        g.shadowBlur = 0
        g.fillStyle = color
        g.fillRect(x, py + seg * 0.3, bw, seg * 0.25)
      }
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [color, live])
  return <canvas ref={ref} className="absolute inset-x-[3%] bottom-[6%] h-[58%] w-[94%]" aria-hidden />
}

/** Texto LED que se desplaza en bucle (marquee). */
function VisorText({ color, compact }: { color: string; compact: boolean }) {
  return (
    <div
      className={`absolute inset-x-0 flex overflow-hidden whitespace-nowrap ${compact ? 'top-[6%] h-[34%]' : 'top-0 h-full'} items-center`}
      style={{ containerType: 'size' } as CSSProperties}
    >
      <div className="flex animate-[visor-scroll_7s_linear_infinite] font-mono font-bold" style={{ color, textShadow: `0 0 6px ${color}, 0 0 14px ${color}88`, fontSize: compact ? '64cqh' : '30cqh' }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <span key={i} className="pr-[0.6em]">
            {TEXT}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Un fotograma (sprite + visera animada). Opacidad y transform los fija el bucle de animación. */
function HelmetLayer({
  frame,
  color,
  music,
  live,
  elRef,
}: {
  frame: Frame
  color: string
  music: boolean
  live: { on: boolean }
  elRef: (el: HTMLDivElement | null) => void
}) {
  const m = HELMET_FRAMES[frame.key]
  const v = m.visor
  const mask = `url(${base}${frame.key}-visor.png)`
  const box: CSSProperties = {
    left: `${v.x0 * 100}%`,
    top: `${v.y0 * 100}%`,
    width: `${(v.x1 - v.x0) * 100}%`,
    height: `${(v.y1 - v.y0) * 100}%`,
  }
  // perspectiva del contenido de la visera según el ángulo del fotograma
  const visorTransform = `perspective(220px) rotateY(${(-frame.yaw * 5.5).toFixed(1)}deg) rotateX(${(-frame.tilt * 3.5).toFixed(1)}deg)`
  const origin = frame.yaw < 0 ? '100% 50%' : frame.yaw > 0 ? '0% 50%' : '50% 50%'
  return (
    <div
      ref={elRef}
      className="absolute left-1/2 will-change-[transform,opacity]"
      style={{
        top: `${50 + (m.dy / REF) * 100}%`,
        height: `${((m.h * m.s) / REF) * 100}%`,
        aspectRatio: `${m.w} / ${m.h}`,
        opacity: 0,
        visibility: 'hidden',
        transformOrigin: `${m.cx * 100}% 50%`,
      }}
    >
      <img src={`${base}${frame.key}.png`} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0" style={{ WebkitMaskImage: mask, maskImage: mask, WebkitMaskSize: '100% 100%', maskSize: '100% 100%' }}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#0c1d17_0%,#040a08_55%,#000_100%)]" />
        <div className="absolute overflow-hidden" style={box}>
          <div className="absolute inset-[4%_5%]" style={{ transform: visorTransform, transformOrigin: origin }}>
            <VisorText color={music ? '#22f08a' : color} compact={music} />
            {music && <VisorEq color={color} live={live} />}
          </div>
        </div>
        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.35)_0_1px,transparent_1px_3px),repeating-linear-gradient(90deg,rgba(0,0,0,0.25)_0_1px,transparent_1px_3px)]" />
        <div
          className="absolute"
          style={{
            ...box,
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 18%, transparent 30%, transparent 78%, rgba(0,0,0,0.55) 100%), linear-gradient(90deg, rgba(0,0,0,0.6) 0%, transparent 14%, transparent 86%, rgba(0,0,0,0.6) 100%)',
          }}
        />
      </div>
    </div>
  )
}

type Drag = { x: number; y: number; yaw: number; tilt: number; axis: 'x' | 'y' | null; lastT: number }
type Motion = { yaw: number; tilt: number; vYaw: number; vTilt: number; tYaw: number; tTilt: number; drag: Drag | null }

export default function HelmetSprites({ color }: { color: string }) {
  const { t } = useLang()
  const music = useMusicPlaying()
  const [dragging, setDragging] = useState(false)
  const [snap, setSnap] = useState({ yaw: 0, tilt: 0 })
  const stageRef = useRef<HTMLDivElement>(null)
  const pulseRef = useRef<HTMLDivElement>(null)
  const layerEls = useRef<(HTMLDivElement | null)[]>([])
  const live = useRef(FRAMES.map(() => ({ on: false }))).current
  const m = useRef<Motion>({ yaw: 0, tilt: 0, vYaw: 0, vTilt: 0, tYaw: 0, tTilt: 0, drag: null })

  // Bucle de animación: muelle hacia el objetivo (si no se arrastra) + composición de fotogramas
  useEffect(() => {
    let raf = 0
    let prev = performance.now()
    let lastSnap = ''
    let lastKey = ''
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - prev) / 1000)
      prev = now
      const s = m.current
      if (!s.drag) {
        const k = 110
        const c = 2 * Math.sqrt(k) // críticamente amortiguado: suave y sin rebote
        s.vYaw += (k * (s.tYaw - s.yaw) - c * s.vYaw) * dt
        s.vTilt += (k * (s.tTilt - s.tilt) - c * s.vTilt) * dt
        s.yaw += s.vYaw * dt
        s.tilt += s.vTilt * dt
        if (Math.abs(s.tYaw - s.yaw) < 1e-3 && Math.abs(s.vYaw) < 1e-2) (s.yaw = s.tYaw), (s.vYaw = 0)
        if (Math.abs(s.tTilt - s.tilt) < 1e-3 && Math.abs(s.vTilt) < 1e-2) (s.tilt = s.tTilt), (s.vTilt = 0)
      }
      const key = `${s.yaw.toFixed(4)},${s.tilt.toFixed(4)}`
      if (key !== lastKey) {
        lastKey = key
        const w = frameWeights(s.yaw, s.tilt)
        const yc = clamp(s.yaw, YAW_MIN, YAW_MAX)
        const tc = clamp(s.tilt, TILT_MIN, TILT_MAX)
        const overY = s.yaw - yc // estirado elástico más allá del perfil
        const overT = s.tilt - tc
        let face = 0
        w.forEach((wi, i) => (face += wi * FACE[i]))
        // Composición correcta: el fotograma con más peso abajo y opaco; el resto encima con
        // opacidad w_i / (suma acumulada) -> mezcla ponderada exacta, sin transparencias
        const order = w.map((wi, i) => [wi, i] as const).filter(([wi]) => wi > 0.004).sort((a, b) => b[0] - a[0])
        const opac = new Array<number>(FRAMES.length).fill(0)
        const rank = new Array<number>(FRAMES.length).fill(0)
        let acc = 0
        order.forEach(([wi, i], r) => {
          acc += wi
          opac[i] = r === 0 ? 1 : wi / acc
          rank[i] = r
        })
        FRAMES.forEach((f, i) => {
          const el = layerEls.current[i]
          if (!el) return
          const op = opac[i]
          live[i].on = op > 0.02
          if (op <= 0.001) {
            if (el.style.visibility !== 'hidden') {
              el.style.visibility = 'hidden'
              el.style.opacity = '0'
            }
            return
          }
          const ry = ((yc - f.yaw) * RESIDUAL + overY * 2.5) * DEG_PER_STEP
          const rx = -((f.tilt === 0 && f.yaw !== 0 ? 0 : tc - f.tilt) * RESIDUAL + overT * 2.5) * DEG_PER_STEP * 0.8
          const shift = (face - FACE[i]) * FACE_FOLLOW
          el.style.visibility = 'visible'
          el.style.zIndex = String(rank[i] + 1)
          el.style.opacity = op.toFixed(3)
          el.style.transform = `translate(${((-HELMET_FRAMES[f.key].cx + shift) * 100).toFixed(2)}%, -50%) perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
        })
      }
      const sk = `${Math.round(clamp(s.yaw, YAW_MIN, YAW_MAX))},${Math.round(clamp(s.tilt, TILT_MIN, TILT_MAX))}`
      if (sk !== lastSnap) {
        lastSnap = sk
        const [a, b] = sk.split(',').map(Number)
        setSnap({ yaw: a, tilt: b })
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [live, music])

  const rubber = (v: number, min: number, max: number) =>
    v < min ? min - (1 - Math.exp((v - min) / 2)) * 0.6 : v > max ? max + (1 - Math.exp((max - v) / 2)) * 0.6 : v

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    const s = m.current
    s.drag = { x: e.clientX, y: e.clientY, yaw: s.yaw, tilt: s.tilt, axis: null, lastT: performance.now() }
    s.vYaw = 0
    s.vTilt = 0
    setDragging(true)
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const s = m.current
    const el = stageRef.current
    if (el) {
      const r = el.getBoundingClientRect()
      el.style.setProperty('--tilt-x', `${(-((e.clientY - r.top) / r.height - 0.5) * 5).toFixed(2)}deg`)
      el.style.setProperty('--tilt-y', `${(((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(2)}deg`)
    }
    const d = s.drag
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    // bloquea el eje con el primer movimiento claro: girar o inclinar, no las dos cosas a la vez
    if (!d.axis) {
      if (Math.hypot(dx, dy) < 6) return
      d.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y'
    }
    const now = performance.now()
    const dts = Math.max(1, now - d.lastT) / 1000
    d.lastT = now
    let yaw = s.yaw
    let tilt = s.tilt
    if (d.axis === 'x') {
      yaw = rubber(d.yaw + dx / PX_PER_YAW, YAW_MIN, YAW_MAX)
      tilt = d.tilt * clamp01(1 - Math.abs(yaw)) // al girar, la inclinación vuelve a cero
    } else {
      tilt = rubber(d.tilt + dy / PX_PER_TILT, TILT_MIN, TILT_MAX)
      yaw = d.yaw * clamp01(1 - Math.abs(tilt)) // al inclinar, vuelve de frente
    }
    s.vYaw = s.vYaw * 0.55 + ((yaw - s.yaw) / dts) * 0.45
    s.vTilt = s.vTilt * 0.55 + ((tilt - s.tilt) / dts) * 0.45
    s.yaw = yaw
    s.tilt = tilt
  }

  const onPointerUp = () => {
    const s = m.current
    if (!s.drag) return
    if (performance.now() - s.drag.lastT > 90) {
      s.vYaw = 0
      s.vTilt = 0
    }
    s.drag = null
    setDragging(false)
    // inercia: proyecta adonde iría con la velocidad que lleva y se asienta en ese fotograma
    s.tYaw = clamp(Math.round(s.yaw + s.vYaw * 0.18), YAW_MIN, YAW_MAX)
    s.tTilt = s.tYaw !== 0 ? 0 : clamp(Math.round(s.tilt + s.vTilt * 0.15), TILT_MIN, TILT_MAX)
  }

  const goTo = (yaw: number, tilt: number) => {
    const s = m.current
    s.tYaw = clamp(yaw, YAW_MIN, YAW_MAX)
    s.tTilt = s.tYaw !== 0 ? 0 : clamp(tilt, TILT_MIN, TILT_MAX)
  }

  const onKey = (e: React.KeyboardEvent) => {
    const s = m.current
    const k = e.key
    if (k === 'ArrowLeft') goTo(s.tYaw - 2, 0)
    else if (k === 'ArrowRight') goTo(s.tYaw + 2, 0)
    else if (k === 'ArrowUp') goTo(0, s.tTilt - 1)
    else if (k === 'ArrowDown') goTo(0, s.tTilt + 1)
    else if (k === 'Home' || k === 'Enter' || k === ' ') goTo(0, 0)
    else return
    e.preventDefault()
  }

  // pulso del casco con el bombo
  useEffect(() => {
    if (!music) return
    const data = new Uint8Array(64)
    let raf = 0
    let smooth = 0
    const loop = () => {
      const an = audioBus.analyser
      if (an && pulseRef.current) {
        an.getByteFrequencyData(data)
        const bass = (data[1] + data[2] + data[3]) / (3 * 255)
        smooth = Math.max(bass, smooth * 0.86)
        pulseRef.current.style.transform = `scale(${1 + smooth * 0.035})`
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    const el = pulseRef.current
    return () => {
      cancelAnimationFrame(raf)
      if (el) el.style.transform = ''
    }
  }, [music])

  const deg = Math.round(snap.yaw * DEG_PER_STEP)
  const tiltDeg = Math.round(snap.tilt * DEG_PER_STEP * 0.8)

  return (
    <div
      ref={stageRef}
      role="slider"
      tabIndex={0}
      aria-label={t({ es: 'Casco 3D: arrastra o usa las flechas para girarlo', en: '3D helmet: drag or use arrow keys to rotate' })}
      aria-valuemin={Math.round(YAW_MIN * DEG_PER_STEP)}
      aria-valuemax={Math.round(YAW_MAX * DEG_PER_STEP)}
      aria-valuenow={deg}
      aria-valuetext={`${deg}°${tiltDeg ? ` / ${tiltDeg}°` : ''}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={(e) => {
        if (!m.current.drag) {
          ;(e.currentTarget as HTMLElement).style.setProperty('--tilt-x', '0deg')
          ;(e.currentTarget as HTMLElement).style.setProperty('--tilt-y', '0deg')
        }
      }}
      onDoubleClick={() => goTo(0, 0)}
      onKeyDown={onKey}
      className={`relative flex h-full w-full touch-none items-center justify-center select-none focus-visible:outline-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
    >
      {/* suelo / halo */}
      <div className="pointer-events-none absolute bottom-[6%] left-1/2 h-[10%] w-[46%] -translate-x-1/2 rounded-[50%] blur-xl" style={{ background: `${color}40` }} />

      <div className="relative aspect-square h-[92%] motion-safe:animate-[helmet-float_4s_ease-in-out_infinite]">
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{ transform: 'perspective(900px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))' }}
        >
          <div ref={pulseRef} className="absolute inset-0 drop-shadow-[0_18px_24px_rgba(0,0,0,0.65)] transition-transform duration-75">
            {FRAMES.map((f, i) => (
              <HelmetLayer
                key={`${music ? 'b' : 'a'}-${f.key}`}
                frame={f}
                color={color}
                music={music}
                live={live[i]}
                elRef={(el) => {
                  layerEls.current[i] = el
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* indicador de ángulo */}
      <div className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 font-mono text-[9px] text-muted" aria-hidden>
        <span className="relative block h-1 w-24 rounded-full bg-[#2a3140]">
          <span
            className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[left] duration-150"
            style={{ left: `${((snap.yaw - YAW_MIN) / (YAW_MAX - YAW_MIN)) * 100}%`, background: color, boxShadow: `0 0 6px ${color}` }}
          />
        </span>
        <span className="w-14 tabular-nums">
          {deg > 0 ? '+' : ''}
          {deg}°{tiltDeg ? ` ${tiltDeg > 0 ? '▼' : '▲'}` : ''}
        </span>
      </div>
    </div>
  )
}
