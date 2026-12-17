import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../i18n/LanguageContext'

/**
 * TEMPUS.EXE — "osciloscopio de pronósticos".
 * Cinco modelos meteorológicos llegan como trazas desordenadas sobre la silueta del Pirineo,
 * se ponen de acuerdo, aparece la línea de consenso y Nivi responde a una pregunta.
 * Es la idea central de Tempus contada en 11 segundos, sin vídeo: SVG + un único bucle rAF.
 */

const LOOP = 11
const W = 640
const H = 250
const X0 = 34
const X1 = W - 14
const HOURS = 48

const SOURCES = [
  { id: 'YR', color: '#00C48C', a: 2.6, f: 0.21, p: 0.4, b: 1.4 },
  { id: 'ECMWF', color: '#E58BC9', a: 1.9, f: 0.33, p: 2.1, b: -1.6 },
  { id: 'AROME', color: '#FF7A1A', a: 3.1, f: 0.17, p: 4.0, b: 0.6 },
  { id: 'ICON', color: '#5CC2FF', a: 2.2, f: 0.27, p: 1.2, b: -2.4 },
  { id: 'GFS', color: '#A98BFF', a: 2.8, f: 0.24, p: 5.3, b: 2.6 },
] as const

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2)
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a))

const consensusAt = (h: number) => 1.5 + 4.5 * Math.sin((2 * Math.PI * (h - 9)) / 24) - 0.07 * h
const xOf = (h: number) => X0 + (h / HOURS) * (X1 - X0)
const yOf = (temp: number) => 214 - ((temp + 8) / 20) * 180

function path(fn: (h: number) => number) {
  let d = ''
  for (let h = 0; h <= HOURS; h += 1) d += `${h ? 'L' : 'M'}${xOf(h).toFixed(1)},${yOf(fn(h)).toFixed(1)}`
  return d
}

// Silueta del Pirineo en curvas de nivel apiladas (guiño al isotipo de Tempus).
function ridge(offset: number) {
  const pts: string[] = []
  for (let i = 0; i <= 64; i++) {
    const x = (i / 64) * W
    const peak = Math.exp(-Math.pow((x - 400) / 62, 2)) * 112 + Math.exp(-Math.pow((x - 250) / 58, 2)) * 62 + Math.exp(-Math.pow((x - 540) / 46, 2)) * 50 + Math.exp(-Math.pow((x - 110) / 70, 2)) * 26
    const y = 236 - peak * (1 - offset / 90) + Math.sin(i * 1.7) * 2.2
    pts.push(`${i ? 'L' : 'M'}${x.toFixed(1)},${(y + offset).toFixed(1)}`)
  }
  return pts.join('')
}
const RIDGES = [0, 12, 24, 36].map(ridge)

const FLAKES = Array.from({ length: 22 }, (_, i) => ({
  x: (i * 97) % W,
  speed: 24 + ((i * 37) % 30),
  drift: ((i * 13) % 7) - 3,
  r: 1.2 + ((i * 7) % 3) * 0.5,
  off: (i * 53) % 120,
}))

function useLoopTime(active: boolean, reduced: boolean) {
  const [t, setT] = useState(reduced ? 9.8 : 0)
  useEffect(() => {
    if (reduced || !active) return
    let raf = 0
    let last = performance.now()
    let acc = 0
    const tick = (now: number) => {
      const dt = (now - last) / 1000
      // Tiempo real; si la pestaña estuvo oculta (salto grande) no avanzamos de golpe.
      if (dt < 0.5) acc += dt
      last = now
      setT(acc % LOOP)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, reduced])
  return t
}

export function TempusShowcase() {
  const { t: tr } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const t = useLoopTime(visible, reduced)

  // --- Línea de tiempo ---
  const reveal = ease(span(t, 0.2, 2.2)) // barrido de izquierda a derecha
  const k = 1 - 0.88 * ease(span(t, 3, 5.6)) // 1 = caos, 0.12 = consenso
  const consensusDraw = ease(span(t, 5.2, 6.4))
  const fadeOut = 1 - span(t, 10.5, 11)
  const wobble = (1 - span(t, 3, 5.6)) * 0.9

  const curves = SOURCES.map((s, i) =>
    path((h) => consensusAt(h) + k * (s.a * Math.sin(h * s.f + s.p) + s.b) + wobble * Math.sin(t * 2.3 + i * 1.3 + h * 0.35)),
  )
  const spread = k * 4.1
  const agree = clamp((0.95 - k) / 0.83)
  const level = agree > 0.8 ? 'HIGH' : agree > 0.4 ? 'MED' : 'LOW'
  const levelEs = agree > 0.8 ? 'ALTO' : agree > 0.4 ? 'MEDIO' : 'BAJO'
  const levelColor = agree > 0.8 ? '#00ff66' : agree > 0.4 ? '#f5c542' : '#ff2a2a'
  const lit = SOURCES.map((_, i) => k < 0.85 - i * 0.13)

  const question = tr({ es: '¿Va a nevar en Cerler el finde?', en: 'Will it snow in Cerler this weekend?' })
  const answer = tr({
    es: 'Sí: nieve el sábado, cota 1650 m. Acuerdo ALTO, 5/5 fuentes.',
    en: 'Yes: snow on Saturday, snow line 1650 m. HIGH agreement, 5/5 sources.',
  })
  const qChars = Math.floor(span(t, 6.4, 7.6) * question.length)
  const aChars = Math.floor(span(t, 8, 9.6) * answer.length)
  const snow = span(t, 8, 8.6) * fadeOut
  const caret = Math.floor(t * 3) % 2 === 0

  const status =
    t < 2.2
      ? tr({ es: 'ESCANEANDO 5 MODELOS…', en: 'SCANNING 5 MODELS…' })
      : t < 5.6
        ? tr({ es: 'COMPARANDO…', en: 'COMPARING…' })
        : tr({ es: 'CONSENSO FIJADO', en: 'CONSENSUS LOCKED' })

  return (
    <div
      ref={ref}
      className="relative overflow-hidden rounded-md border-2 border-[#08090c] bg-[#070a08] text-[#c8ffd9] shadow-[inset_0_0_40px_rgba(0,255,102,0.08)]"
      role="img"
      aria-label={tr({
        es: 'Animación: cinco modelos meteorológicos se ponen de acuerdo en una línea de consenso sobre el Pirineo y Nivi responde si va a nevar en Cerler.',
        en: 'Animation: five weather models converge into a consensus line over the Pyrenees and Nivi answers whether it will snow in Cerler.',
      })}
    >
      {/* cabecera */}
      <div className="flex items-center gap-2 border-b border-[#00ff66]/15 px-3 py-1.5 font-mono text-[10px] tracking-wider">
        <span
          aria-hidden
          className="inline-block h-4 w-5 bg-[#00ff66]"
          style={{ WebkitMask: 'url(./assets/projects/tempus/isotype.png) center / contain no-repeat', mask: 'url(./assets/projects/tempus/isotype.png) center / contain no-repeat' }}
        />
        <span className="font-bold text-[#00ff66]">TEMPUS.EXE</span>
        <span className="hidden text-[#00ff66]/50 @md:inline">// FORECAST_SCOPE</span>
        <span className="ml-auto whitespace-nowrap text-[#00ff66]/70">BENASQUE 1140m · 48H</span>
      </div>

      <div className="grid gap-0 @xl:grid-cols-[1fr_150px]">
        {/* osciloscopio */}
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" style={{ opacity: fadeOut }}>
          <defs>
            <clipPath id="tempus-reveal">
              <rect x="0" y="0" width={X0 + reveal * (X1 - X0)} height={H} />
            </clipPath>
            <linearGradient id="tempus-ridge" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#00ff66" stopOpacity="0.07" />
              <stop offset="1" stopColor="#00ff66" stopOpacity="0" />
            </linearGradient>
            <filter id="tempus-glow" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="2.2" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* rejilla */}
          {Array.from({ length: 9 }, (_, i) => (
            <line key={`v${i}`} x1={xOf(i * 6)} x2={xOf(i * 6)} y1={22} y2={216} stroke="#00ff66" strokeOpacity={i % 4 === 0 ? 0.16 : 0.07} />
          ))}
          {[-5, 0, 5, 10].map((v) => (
            <g key={v}>
              <line x1={X0} x2={X1} y1={yOf(v)} y2={yOf(v)} stroke="#00ff66" strokeOpacity={v === 0 ? 0.28 : 0.08} strokeDasharray={v === 0 ? '4 4' : undefined} />
              <text x={X0 - 6} y={yOf(v) + 3} textAnchor="end" fontSize="9" fill="#00ff66" fillOpacity="0.5" fontFamily="JetBrains Mono, monospace">
                {v}°
              </text>
            </g>
          ))}

          {/* Pirineo en curvas de nivel */}
          <path d={`${RIDGES[0]}L${W},${H}L0,${H}Z`} fill="url(#tempus-ridge)" />
          {RIDGES.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#00ff66" strokeOpacity={0.22 - i * 0.04} strokeWidth="1.2" />
          ))}
          <g fontFamily="JetBrains Mono, monospace" fontSize="8.5" fill="#00ff66" fillOpacity="0.6">
            <text x="400" y="114" textAnchor="middle">▲ ANETO 3404</text>
          </g>

          {/* trazas de cada fuente */}
          <g clipPath="url(#tempus-reveal)" filter="url(#tempus-glow)">
            {curves.map((d, i) => (
              <path key={SOURCES[i].id} d={d} fill="none" stroke={SOURCES[i].color} strokeWidth="1.6" strokeOpacity={0.35 + 0.55 * (1 - consensusDraw * 0.5)} strokeLinejoin="round" />
            ))}
            <path
              d={path(consensusAt)}
              fill="none"
              stroke="#ffffff"
              strokeWidth="3"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - consensusDraw}
            />
          </g>

          {/* cabezal del barrido */}
          {reveal < 1 && <line x1={X0 + reveal * (X1 - X0)} x2={X0 + reveal * (X1 - X0)} y1={22} y2={216} stroke="#00ff66" strokeOpacity="0.8" strokeWidth="1.5" />}

          {/* nieve */}
          {snow > 0 &&
            FLAKES.map((f, i) => {
              const y = ((t - 8) * f.speed + f.off) % 230
              return <circle key={i} cx={(f.x + f.drift * (t - 8) * 4 + W) % W} cy={y} r={f.r} fill="#ffffff" opacity={snow * 0.85} />
            })}

          {/* lecturas */}
          <g fontFamily="JetBrains Mono, monospace" fontSize="10">
            <text x={X0 + 4} y="16" fill="#00ff66" fillOpacity="0.85">
              {status}
            </text>
            <text x={X1} y="16" textAnchor="end" fill="#00ff66" fillOpacity="0.85">
              {tr({ es: 'DISPERSIÓN', en: 'SPREAD' })} ±{spread.toFixed(1)}°C
            </text>
            {['+0h', '+12h', '+24h', '+36h', '+48h'].map((l, i) => (
              <text key={l} x={xOf(i * 12)} y="232" textAnchor="middle" fill="#00ff66" fillOpacity="0.45" fontSize="8.5">
                {l}
              </text>
            ))}
          </g>
        </svg>

        {/* panel de fuentes y medidor de acuerdo */}
        <div className="flex flex-row flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#00ff66]/15 px-3 py-2 font-mono text-[10px] @xl:flex-col @xl:flex-nowrap @xl:items-stretch @xl:border-t-0 @xl:border-l @xl:py-3">
          {SOURCES.map((s, i) => (
            <div key={s.id} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full transition-shadow"
                style={{ background: lit[i] ? s.color : '#1d2420', boxShadow: lit[i] ? `0 0 8px ${s.color}` : 'none' }}
              />
              <span style={{ color: lit[i] ? s.color : '#5b6b60' }}>{s.id}</span>
            </div>
          ))}
          <div className="ml-auto flex items-center gap-1.5 @xl:mt-auto @xl:ml-0 @xl:flex-col @xl:items-stretch">
            <span className="text-[#00ff66]/60">{tr({ es: 'ACUERDO', en: 'AGREEMENT' })}</span>
            <div className="flex gap-[2px]">
              {Array.from({ length: 10 }, (_, i) => (
                <span
                  key={i}
                  className="h-3 w-[7px]"
                  style={{ background: i < Math.round(agree * 10) ? levelColor : '#1d2420', boxShadow: i < Math.round(agree * 10) ? `0 0 5px ${levelColor}` : 'none' }}
                />
              ))}
            </div>
            <span className="font-lcd text-lg leading-none" style={{ color: levelColor }}>
              {tr({ es: levelEs, en: level })}
            </span>
          </div>
        </div>
      </div>

      {/* terminal con Nivi */}
      <div className="flex min-h-[64px] items-start gap-2.5 border-t border-[#00ff66]/15 bg-[#050705] px-3 py-2 font-mono text-[12px] leading-relaxed">
        <img
          src="./assets/projects/tempus/avatar.webp"
          alt=""
          className="mt-0.5 h-9 w-9 flex-none rounded-full border border-[#00ff66]/40 transition-opacity"
          style={{ opacity: aChars > 0 ? 1 : 0.35 }}
        />
        <div className="min-w-0" style={{ opacity: fadeOut }}>
          <p>
            <span className="text-[#00ff66]/60">C:\TEMPUS&gt; </span>
            <span className="text-white">{question.slice(0, qChars)}</span>
            {aChars === 0 && caret && <span className="text-[#00ff66]">█</span>}
          </p>
          {aChars > 0 && (
            <p>
              <span className="font-bold text-[#f5c542]">NIVI&gt; </span>
              <span className="text-[#c8ffd9]">{answer.slice(0, aChars)}</span>
              {aChars < answer.length && caret && <span className="text-[#00ff66]">█</span>}
            </p>
          )}
        </div>
      </div>

      {/* scanlines CRT */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0 1px, transparent 1px 3px)', mixBlendMode: 'multiply' }}
      />
    </div>
  )
}
