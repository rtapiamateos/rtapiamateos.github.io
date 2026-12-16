import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useLang } from '../i18n/LanguageContext'

const LINES = [
  'DAFT-LAB BIOS v1.97  (C) 1997 RTM SYSTEMS',
  'CPU: TECHNO-LOGIC 486DX @ 123 BPM',
  'MEMORY TEST: 65536K OK',
  '',
  'CHECKING .NET CORE.............. OK',
  'MOUNTING SQL SERVER............. OK',
  'LOADING REACT 3D ENGINE......... OK',
  'CALIBRATING AI NEURAL ENGINE.... OK',
  'WARMING UP ANALOG SYNTHS........ OK',
  '',
  'BOOTING SYSTEM OS v1.97 ...',
]

/** BIOS de 1997 + encendido de tubo CRT. Se salta con un clic o una tecla. */
export function BootScreen({ onDone }: { onDone: () => void }) {
  const { t } = useLang()
  const [shown, setShown] = useState(0)
  const [phase, setPhase] = useState<'crt' | 'bios' | 'out'>('crt')

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      onDone()
      return
    }
    const timers: number[] = []
    timers.push(window.setTimeout(() => setPhase('bios'), 450))
    LINES.forEach((_, i) => timers.push(window.setTimeout(() => setShown(i + 1), 500 + i * 120)))
    timers.push(window.setTimeout(() => setPhase('out'), 500 + LINES.length * 120 + 350))
    timers.push(window.setTimeout(onDone, 500 + LINES.length * 120 + 700))
    const skip = () => onDone()
    window.addEventListener('keydown', skip)
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('keydown', skip)
    }
  }, [onDone])

  return (
    <motion.div
      role="dialog"
      aria-label="Boot screen"
      className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center bg-black"
      onClick={onDone}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
    >
      {/* Línea horizontal del tubo CRT que se expande */}
      <motion.div
        className="scanlines absolute inset-0 origin-center bg-crt"
        initial={{ scaleY: 0.004, scaleX: 0 }}
        animate={
          phase === 'out'
            ? { scaleY: 0.004, scaleX: 1, transition: { duration: 0.3 } }
            : { scaleX: 1, scaleY: 1, transition: { scaleX: { duration: 0.2 }, scaleY: { delay: 0.2, duration: 0.25 } } }
        }
        style={{ boxShadow: '0 0 60px rgba(0,255,102,0.25) inset' }}
      />
      <div className="relative w-full max-w-2xl px-6 font-lcd text-xl leading-snug text-phosphor text-glow sm:text-2xl">
        {phase !== 'crt' &&
          LINES.slice(0, shown).map((l, i) => (
            <div key={i} className="whitespace-pre">
              {l.endsWith('OK') ? (
                <>
                  {l.slice(0, -2)}
                  <span className="text-chrome">OK</span>
                </>
              ) : (
                l || ' '
              )}
            </div>
          ))}
        {phase === 'bios' && <span className="inline-block h-5 w-3 animate-pulse bg-phosphor align-middle" />}
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onDone()
        }}
        className="btn-hw absolute right-4 bottom-4 px-3 py-2"
      >
        {t({ es: 'SALTAR [ESC]', en: 'SKIP [ESC]' })}
      </button>
    </motion.div>
  )
}
