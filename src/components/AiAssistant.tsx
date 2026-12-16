import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CornerDownLeft } from 'lucide-react'
import { RetroWindow } from './RetroWindow'
import { Sprite, type UiAsset } from './Sprite'
import { ask, suggestions, type KbAction } from '../data/knowledgeBase'
import { useLang } from '../i18n/LanguageContext'
import type { SectionId } from '../data/sections'

type Msg = { id: number; from: 'user' | 'ai'; text: string; actions?: KbAction[]; done?: boolean }

const TYPE_MS = 12

export function AiAssistant({ onNavigate, className = '' }: { onNavigate: (s: SectionId) => void; className?: string }) {
  const { t, lang } = useLang()
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState<{ id: number; shown: number } | null>(null)
  const [face, setFace] = useState<UiAsset>('assistant-hello')
  const idRef = useRef(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Mensaje de bienvenida (se regenera al cambiar de idioma si aún no hay conversación)
  useEffect(() => {
    setMsgs((m) => {
      if (m.some((x) => x.from === 'user')) return m
      const a = ask('hola', lang)
      return [{ id: ++idRef.current, from: 'ai', text: a.text, done: true }]
    })
  }, [lang])

  // Efecto máquina de escribir
  useEffect(() => {
    if (!typing) return
    const msg = msgs.find((m) => m.id === typing.id)
    if (!msg) return
    if (typing.shown >= msg.text.length) {
      setMsgs((ms) => ms.map((m) => (m.id === typing.id ? { ...m, done: true } : m)))
      setTyping(null)
      setFace('assistant-ok')
      return
    }
    const h = window.setTimeout(() => setTyping({ id: typing.id, shown: typing.shown + 3 }), TYPE_MS)
    return () => clearTimeout(h)
  }, [typing, msgs])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [msgs, typing])

  const send = (q: string) => {
    const query = q.trim()
    if (!query || typing) return
    const answer = ask(query, lang)
    const userMsg: Msg = { id: ++idRef.current, from: 'user', text: query, done: true }
    const aiMsg: Msg = { id: ++idRef.current, from: 'ai', text: answer.text, actions: answer.actions }
    setMsgs((m) => [...m, userMsg, aiMsg])
    setTyping({ id: aiMsg.id, shown: 0 })
    setFace(answer.intent === 'fallback' ? 'assistant-ai' : 'assistant-talk')
    setInput('')
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send(input)
  }

  return (
    <RetroWindow
      as="aside"
      title="DAFT_AI_ASSISTANT.BAT"
      accent="#00FF66"
      icon={<Sprite name="icon-bat" className="h-4 w-4" />}
      className={className}
      bodyClassName="flex flex-col p-2 gap-2"
    >
      <div className="bevel-in scanlines relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-sm bg-[#04100a]">
        {/* Cabecera con el robot plateado */}
        <div className="flex items-center gap-3 border-b border-phosphor/20 px-3 py-2">
          <motion.div key={face} initial={{ scale: 0.92, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.2 }}>
            <Sprite name={face} alt={t({ es: 'Robot asistente plateado', en: 'Silver assistant robot' })} className="h-16 w-16 object-contain drop-shadow-[0_0_10px_rgba(0,255,102,0.25)]" />
          </motion.div>
          <div className="font-lcd text-lg leading-tight text-phosphor">
            <div className="text-glow">&gt; {t({ es: 'PREGÚNTAME SOBRE RUBÉN', en: 'ASK ME ABOUT RUBÉN' })}</div>
            <div className="text-sm text-phosphor/60">.NET · REACT · AI · CV</div>
          </div>
        </div>

        {/* Log */}
        <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3 font-mono text-[12.5px] leading-relaxed" aria-live="polite">
          <AnimatePresence initial={false}>
            {msgs.map((m) => {
              const visible = typing?.id === m.id ? m.text.slice(0, typing.shown) : m.text
              return (
                <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>
                  {m.from === 'user' ? (
                    <p className="text-electric">
                      <span className="text-muted">C:\&gt;</span> {m.text}
                    </p>
                  ) : (
                    <div className="border-l-2 border-phosphor/40 pl-2">
                      <p className="whitespace-pre-wrap text-phosphor/90">
                        {visible}
                        {typing?.id === m.id && <span className="ml-0.5 inline-block h-3.5 w-2 animate-pulse bg-phosphor align-middle" />}
                      </p>
                      {m.done && m.actions && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {m.actions.map((a) =>
                            a.type === 'section' ? (
                              <button key={a.label} type="button" onClick={() => onNavigate(a.section)} className="btn-hw px-2 py-1 text-[10px] text-phosphor">
                                ▶ {a.label}
                              </button>
                            ) : (
                              <a key={a.label} href={a.href} target={a.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="btn-hw px-2 py-1 text-[10px] text-phosphor">
                                ↗ {a.label}
                              </a>
                            ),
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        {/* Sugerencias rápidas */}
        <div className="flex gap-1.5 overflow-x-auto border-t border-phosphor/20 px-2 py-2">
          {suggestions[lang].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => send(s)}
              disabled={!!typing}
              className="shrink-0 rounded-sm border border-phosphor/30 bg-phosphor/5 px-2 py-1 font-mono text-[11px] text-phosphor/90 transition-colors hover:bg-phosphor/15 disabled:opacity-40"
            >
              &gt; {s}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-phosphor/20 px-2 py-2">
          <label htmlFor="ai-input" className="font-lcd text-xl text-phosphor">
            C:\&gt;
          </label>
          <input
            id="ai-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t({ es: 'escribe una pregunta…', en: 'type a question…' })}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-phosphor placeholder:text-phosphor/35 focus:outline-none"
          />
          <button type="submit" className="btn-hw p-1.5 text-phosphor" aria-label={t({ es: 'Enviar', en: 'Send' })}>
            <CornerDownLeft size={14} />
          </button>
        </form>
      </div>
      <div className="flex items-center justify-between px-1 font-mono text-[10px] text-muted">
        <span>
          <span className="led mr-1.5 text-phosphor" />
          {t({ es: 'MOTOR IA: ONLINE // LOCAL', en: 'AI ENGINE: ONLINE // LOCAL' })}
        </span>
        <span>TEMP: 42°C</span>
      </div>
    </RetroWindow>
  )
}
