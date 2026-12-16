import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { SkipBack, SkipForward, Home } from 'lucide-react'
import { sections, type SectionId } from '../data/sections'
import { useLang } from '../i18n/LanguageContext'

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const h = window.setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(h)
  }, [])
  return now
}

/** Panel de transporte con LCD: sección actual, reloj y botones anterior/siguiente. */
export function TransportPanel({ active, onNavigate }: { active: SectionId; onNavigate: (s: SectionId) => void }) {
  const now = useClock()
  const idx = sections.findIndex((s) => s.id === active)
  const go = (d: number) => onNavigate(sections[(idx + d + sections.length) % sections.length].id)
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  const ss = String(now.getSeconds()).padStart(2, '0')
  return (
    <div className="bevel bg-panel p-3">
      <div className="flex items-center gap-3">
        <span className="bevel flex h-11 w-11 shrink-0 items-center justify-center bg-panel-2" aria-hidden>
          <span className="h-6 w-6 rounded-sm bg-studio shadow-[0_0_14px_#ff2a2a] motion-safe:animate-[blink_1.4s_steps(1)_infinite]" />
        </span>
        <div className="lcd flex flex-1 items-baseline justify-between px-2 py-1 text-3xl leading-none" aria-label="LCD">
          <span>
            {String(idx + 1).padStart(2, '0')}
            <span className="text-phosphor/25">/</span>
            {String(sections.length).padStart(2, '0')}
          </span>
          <span className="text-xl">
            {hh}:{mm}
            <span className="text-phosphor/50">:{ss}</span>
          </span>
          <span className="text-lg text-gold">97</span>
        </div>
      </div>
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={() => go(-1)} className="btn-hw flex flex-1 items-center justify-center py-1.5" aria-label="Previous section">
          <SkipBack size={14} />
        </button>
        <button type="button" onClick={() => onNavigate('about')} className="btn-hw flex flex-1 items-center justify-center py-1.5" aria-label="Home">
          <Home size={14} />
        </button>
        <button type="button" onClick={() => go(1)} className="btn-hw flex flex-1 items-center justify-center py-1.5" aria-label="Next section">
          <SkipForward size={14} />
        </button>
      </div>
    </div>
  )
}

/** Navegación principal como mesa de mezclas: cada sección es un canal con fader. */
export function NavMixer({ active, onNavigate }: { active: SectionId; onNavigate: (s: SectionId) => void }) {
  const { t } = useLang()
  return (
    <nav aria-label={t({ es: 'Secciones', en: 'Sections' })} className="bevel flex min-h-0 flex-col bg-panel">
      <div className="flex h-8 items-center border-b-2 border-bevel-lo px-2 font-mono text-[12px] font-semibold tracking-wide text-chrome">
        SOUNDBOARD // NAV
        <span className="ml-auto font-lcd text-sm text-muted">1-6</span>
      </div>
      <ul className="grid flex-1 grid-cols-3 gap-1.5 p-2">
        {sections.map((s, i) => {
          const on = s.id === active
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onNavigate(s.id)}
                aria-current={on ? 'page' : undefined}
                className={`group flex h-full w-full flex-col items-center gap-1.5 rounded-sm border px-1 py-2 transition-colors ${
                  on ? 'border-bevel-hi bg-panel-2' : 'border-transparent hover:border-bevel-hi/60 hover:bg-panel-2/60'
                }`}
              >
                <span className={`led ${on ? '' : 'led-off'}`} style={{ color: s.color }} />
                {/* carril + fader */}
                <span className="relative h-16 w-4" aria-hidden>
                  <span className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 rounded bg-black shadow-[inset_0_1px_2px_#000]" />
                  <motion.span
                    className="absolute left-0 h-3.5 w-4 rounded-[2px] border border-black bg-gradient-to-b from-[#e8ecf2] via-[#9aa3b2] to-[#5d6574]"
                    style={{ boxShadow: on ? `0 0 8px ${s.color}, inset 0 -2px 0 ${s.color}` : 'inset 0 -2px 0 #3a404d' }}
                    animate={{ top: on ? '0%' : '72%' }}
                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  />
                </span>
                <span className="font-mono text-[10px] font-bold tracking-wide" style={{ color: on ? s.color : '#8a93a6' }}>
                  {i + 1}·{s.short}
                </span>
                <span className="text-center text-[11px] leading-tight text-chrome/80">{t(s.label)}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/** Barra de pestañas para móvil (sticky). */
export function MobileTabs({ active, onNavigate }: { active: SectionId; onNavigate: (s: SectionId) => void }) {
  const { t } = useLang()
  return (
    <nav aria-label={t({ es: 'Secciones', en: 'Sections' })} className="bevel sticky top-0 z-30 -mx-0 overflow-x-auto bg-panel xl:hidden">
      <ul className="flex min-w-max gap-1 p-1.5">
        {sections.map((s) => {
          const on = s.id === active
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onNavigate(s.id)}
                aria-current={on ? 'page' : undefined}
                aria-pressed={on}
                className="btn-hw flex items-center gap-1.5 px-2.5 py-1.5 text-[11px]"
              >
                <span className={`led ${on ? '' : 'led-off'}`} style={{ color: s.color }} />
                {t(s.label)}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
