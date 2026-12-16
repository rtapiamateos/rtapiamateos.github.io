import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Pause, Play, Square, ChevronUp, ChevronDown, Volume2 } from 'lucide-react'
import { audioBus, useMusicPlaying } from '../audio/audioBus'
import { Sprite } from './Sprite'
import { useLang } from '../i18n/LanguageContext'

const BARS = 14

/** Mini reproductor estilo Winamp. Audio sintetizado en directo (Web Audio API). */
export function Winamp({ className = '' }: { className?: string }) {
  const { t } = useLang()
  const barsRef = useRef<HTMLDivElement>(null)
  const playing = useMusicPlaying()
  const [open, setOpen] = useState(false)
  const [vol, setVol] = useState(0.6)
  const [beat, setBeat] = useState({ step: 0, bar: 0 })
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => audioBus.onStep((step, bar) => step % 4 === 0 && setBeat({ step, bar })), [])
  useEffect(() => () => audioBus.stop(), [])

  // ecualizador en tiempo real
  useEffect(() => {
    if (!playing) return
    let raf = 0
    const data = new Uint8Array(32)
    const loop = () => {
      const an = audioBus.analyser
      const el = barsRef.current
      if (an && el) {
        an.getByteFrequencyData(data)
        for (let i = 0; i < BARS; i++) {
          const v = data[Math.min(31, Math.floor(i * 1.6) + 1)] / 255
          ;(el.children[i] as HTMLElement).style.transform = `scaleY(${Math.max(0.06, v)})`
        }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    const timer = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => {
      cancelAnimationFrame(raf)
      clearInterval(timer)
      const el = barsRef.current
      if (el) Array.from(el.children).forEach((c) => ((c as HTMLElement).style.transform = 'scaleY(0.06)'))
    }
  }, [playing])

  const play = async () => {
    await audioBus.play(vol)
    setOpen(true)
  }
  const pause = () => audioBus.stop()
  const stop = () => {
    pause()
    setElapsed(0)
  }

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const ss = String(elapsed % 60).padStart(2, '0')

  return (
    <div
      className={`bevel bg-panel font-mono text-[11px] shadow-[0_10px_30px_rgba(0,0,0,0.5)] ${open ? 'w-[min(320px,calc(100vw-1rem))]' : 'w-auto'} xl:w-auto ${className}`}
    >
      <div className="flex h-7 items-center gap-2 border-b-2 border-bevel-lo bg-gradient-to-r from-[#2b2f8f] to-[#14163f] px-2 select-none">
        <span className="text-gold">⚡</span>
        <span className="font-semibold tracking-wide text-chrome">WINAMP v97</span>
        <span className={`led ml-1 ${playing ? 'text-phosphor' : 'led-off text-studio'}`} />
        <span className="text-[10px] text-muted">{playing ? 'ON' : 'OFF'}</span>
        <button
          type="button"
          onClick={playing ? pause : play}
          className="btn-hw ml-2 flex h-[18px] w-[18px] items-center justify-center p-0 text-phosphor xl:hidden"
          aria-label={playing ? 'Pause' : 'Play'}
        >
          {playing ? <Pause size={11} /> : <Play size={11} />}
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="btn-hw ml-auto flex h-[18px] w-[18px] items-center justify-center p-0"
          aria-expanded={open}
          aria-label={open ? t({ es: 'Minimizar', en: 'Minimize' }) : t({ es: 'Expandir', en: 'Expand' })}
        >
          {open ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
        </button>
      </div>

      <div className={`${open ? 'flex' : 'hidden'} items-center gap-2 p-2 xl:flex`}>
        <button type="button" onClick={playing ? pause : play} className="btn-hw flex h-8 w-8 items-center justify-center p-0 text-phosphor" aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <Pause size={14} /> : <Play size={14} />}
        </button>
        <button type="button" onClick={stop} className="btn-hw flex h-8 w-8 items-center justify-center p-0" aria-label="Stop">
          <Square size={12} />
        </button>
        <div className="lcd flex h-8 min-w-0 flex-1 items-center overflow-hidden px-2 text-lg">
          <span className="shrink-0 pr-2">{mm}:{ss}</span>
          <div className="relative min-w-0 flex-1 overflow-hidden whitespace-nowrap">
            <span className={`inline-block ${playing ? 'animate-[marquee_9s_linear_infinite]' : ''}`}>
              TRACK 01: AROUND THE CODE — DAFT-LAB (123 BPM) ★
            </span>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
            <div className="flex items-end gap-3 px-2 pb-2">
              <div className="bevel-in flex h-16 flex-1 items-end gap-[3px] bg-black px-1.5 py-1" ref={barsRef} aria-hidden>
                {Array.from({ length: BARS }).map((_, i) => (
                  <div
                    key={i}
                    className="h-full flex-1 origin-bottom transition-transform duration-75"
                    style={{
                      transform: 'scaleY(0.06)',
                      background: 'linear-gradient(to top, #00ff66 0%, #00ff66 55%, #f5c542 75%, #ff2a2a 100%)',
                    }}
                  />
                ))}
              </div>
              <Sprite
                name="gold-dj"
                alt={t({ es: 'Robot dorado pinchando', en: 'Gold robot DJing' })}
                className={`h-16 w-auto ${playing ? 'animate-[bob_0.49s_ease-in-out_infinite]' : ''}`}
              />
            </div>
            <div className="flex items-center gap-2 px-2 pb-2">
              <Volume2 size={13} className="text-muted" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={vol}
                onChange={(e) => {
                  const v = Number(e.target.value)
                  setVol(v)
                  audioBus.setVolume(v)
                }}
                aria-label="Volume"
                className="h-1 flex-1 accent-gold"
              />
              <span className="w-24 text-right text-[10px] text-muted">
                BAR {beat.bar + 1}/4 · {'●'.repeat(beat.step / 4 + 1).padEnd(4, '○')}
              </span>
            </div>
            <p className="px-2 pb-2 text-[10px] text-muted">
              {t({ es: '0 KB de MP3: síntesis en directo con Web Audio API.', en: '0 KB of MP3s: live synthesis with the Web Audio API.' })}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
