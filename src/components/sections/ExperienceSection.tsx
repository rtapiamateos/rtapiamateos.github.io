import { motion } from 'framer-motion'
import { experience } from '../../data/portfolioData'
import { useLang } from '../../i18n/LanguageContext'
import { Sprite } from '../Sprite'

const COLORS = { electric: '#00D2FF', studio: '#FF2A2A', phosphor: '#00FF66', gold: '#F5C542' } as const

const NOW = new Date().getFullYear() + 1
const FIRST = Math.min(...experience.map((e) => e.start))
const YEARS = Array.from({ length: NOW - FIRST + 1 }, (_, i) => FIRST + i)
const pos = (y: number) => ((y - FIRST) / (NOW - FIRST)) * 100

/** Forma de onda pseudo-aleatoria estable para la "región" de audio de cada pista. */
function Waveform({ seed, color }: { seed: number; color: string }) {
  const bars = Array.from({ length: 48 }, (_, i) => 0.25 + Math.abs(Math.sin(i * 1.7 + seed) * Math.cos(i * 0.37 + seed * 2)) * 0.75)
  return (
    <div className="flex h-full items-center gap-[2px] px-1">
      {bars.map((h, i) => (
        <span key={i} className="w-[2px] flex-1 rounded-full" style={{ height: `${h * 80}%`, background: color, opacity: 0.85 }} />
      ))}
    </div>
  )
}

export function ExperienceSection() {
  const { t } = useLang()
  return (
    <div className="p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-3">
        <Sprite name="silver-coding" alt="" className="h-12 w-auto" />
        <div>
          <p className="font-lcd text-xl leading-none text-electric">SEQUENCER // {experience.length} TRACKS</p>
          <p className="font-mono text-[11px] text-muted">{t({ es: 'Línea de tiempo multipista · 1 pista = 1 empresa', en: 'Multitrack timeline · 1 track = 1 company' })}</p>
        </div>
      </div>

      {/* Regla de compases (años) */}
      <div className="bevel-in relative overflow-hidden bg-black/60">
        {/* cabezal de reproducción */}
        <div className="pointer-events-none absolute inset-y-0 right-0 left-0 z-10 @lg:left-44">
          <motion.span
            className="absolute inset-y-0 w-px origin-top bg-studio shadow-[0_0_6px_#ff2a2a]"
            style={{ left: `${pos(new Date().getFullYear() + new Date().getMonth() / 12)}%` }}
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.35, ease: 'easeOut' }}
          />
        </div>
        <div className="relative ml-0 h-6 border-b border-bevel-hi @lg:ml-44">
          {YEARS.map((y) => (
            <span key={y} className="absolute top-0 flex h-full items-center border-l border-bevel-hi pl-1 font-mono text-[10px] text-muted" style={{ left: `${pos(y)}%` }}>
              {y}
            </span>
          ))}
        </div>

        <div className="overflow-hidden">
          {experience.map((e, i) => {
            const c = COLORS[e.color]
            const left = pos(e.start)
            const width = pos(e.end ?? new Date().getFullYear() + new Date().getMonth() / 12) - left
            return (
              <motion.div
                key={e.id}
                className="flex flex-col border-b border-bevel-hi/60 @lg:flex-row"
                initial={{ opacity: 0.25 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.08 + i * 0.1, duration: 0.2 }}
              >
                {/* Tira de canal */}
                <div className="flex shrink-0 items-center gap-2 border-bevel-hi/60 bg-panel-2 px-2 py-2 @lg:w-44 @lg:border-r">
                  <motion.span className="led" style={{ color: c }} initial={{ opacity: 0.15 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 + i * 0.1 }} />
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] text-muted">{e.id}</p>
                    <p className="truncate font-mono text-[12px] font-semibold text-chrome">{e.company}</p>
                  </div>
                  <div className="ml-auto flex gap-1 font-mono text-[9px]">
                    <span className="bevel bg-panel px-1 text-muted">M</span>
                    <span className="bevel bg-panel px-1" style={{ color: c }}>
                      S
                    </span>
                  </div>
                </div>
                {/* Región de audio */}
                <div className="relative h-12 flex-1">
                  <motion.div
                    className="absolute top-1.5 bottom-1.5 origin-left overflow-hidden rounded-sm border"
                    style={{ left: `${left}%`, width: `${width}%`, borderColor: c, background: `${c}22` }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.12 + i * 0.1, duration: 0.35, ease: 'easeOut' }}
                  >
                    <p className="absolute top-0 left-1 z-10 font-mono text-[9px] font-bold" style={{ color: c }}>
                      {t(e.period)}
                    </p>
                    <Waveform seed={i + 1} color={c} />
                  </motion.div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Detalle de cada pista */}
      <ol className="mt-5 grid gap-4">
        {experience.map((e, i) => {
          const c = COLORS[e.color]
          return (
            <motion.li
              key={e.id}
              className="bevel bg-panel-2 p-4"
              style={{ boxShadow: `inset 3px 0 0 ${c}` }}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.25 + i * 0.08, duration: 0.25 }}
            >
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="font-sans text-lg font-semibold text-chrome">{t(e.role)}</h3>
                <span className="font-mono text-sm" style={{ color: c }}>
                  @ {e.company}
                </span>
                <span className="ml-auto font-mono text-[11px] text-muted">
                  {t(e.period)} · {t(e.location)}
                </span>
              </div>
              <p className="mt-1 text-[15px] text-chrome/80">{t(e.summary)}</p>
              <ul className="mt-3 grid gap-1.5">
                {e.achievements.map((a, j) => (
                  <li key={j} className="flex gap-2 text-[14.5px] leading-snug text-chrome/90">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: c, boxShadow: `0 0 6px ${c}` }} />
                    {t(a)}
                  </li>
                ))}
              </ul>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {e.stack.map((s) => (
                  <li key={s} className="bevel-in bg-black/40 px-1.5 py-0.5 font-mono text-[10.5px]" style={{ color: c }}>
                    {s}
                  </li>
                ))}
              </ul>
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}
