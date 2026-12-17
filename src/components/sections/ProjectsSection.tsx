import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ExternalLink, FolderGit2 } from 'lucide-react'
import { projects, type ProjectCategory } from '../../data/portfolioData'
import { useLang } from '../../i18n/LanguageContext'
import { Sprite } from '../Sprite'
import { TempusShowcase } from '../showcases/TempusShowcase'

const CAT_COLOR: Record<ProjectCategory, string> = { dotnet: '#00D2FF', react: '#FF2A2A', ai: '#00FF66', lab: '#F5C542' }
const CAT_LABEL: Record<ProjectCategory, string> = { dotnet: '.NET', react: 'REACT', ai: 'AI', lab: 'LAB' }
const FILTERS: (ProjectCategory | 'all')[] = ['all', 'dotnet', 'react', 'ai', 'lab']

/** Animación de "inserción de disquete" + barra de progreso antes de mostrar las tarjetas. */
function DiskLoader({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0)
  const doneRef = useRef(onDone)
  doneRef.current = onDone
  useEffect(() => {
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const p = Math.max(0, Math.min(100, ((now - start) / 420) * 100))
      setPct(p)
      if (p < 100) raf = requestAnimationFrame(tick)
      else doneRef.current()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  const blocks = Math.max(0, Math.min(20, Math.round(pct / 5)))
  return (
    <motion.div className="flex flex-col items-center justify-center gap-4 py-16" exit={{ opacity: 0, transition: { duration: 0.12 } }}>
      <div className="relative h-24 w-28 overflow-hidden">
        {/* ranura de la disquetera */}
        <div className="absolute inset-x-0 bottom-0 h-3 rounded-sm bg-black shadow-[inset_0_2px_4px_#000]" />
        <motion.div initial={{ y: -40, opacity: 0 }} animate={{ y: 18, opacity: 1 }} transition={{ duration: 0.3, ease: 'easeIn' }} className="absolute left-1/2 -translate-x-1/2">
          <Sprite name="icon-floppy" className="h-20 w-20" />
        </motion.div>
      </div>
      <p className="font-lcd text-xl text-studio">A:\PROJECTS_97&gt; LOADING...</p>
      <div className="lcd flex w-72 max-w-full px-2 py-1 text-lg tracking-tighter">
        {'█'.repeat(blocks)}
        <span className="text-phosphor/20">{'░'.repeat(20 - blocks)}</span>
        <span className="ml-auto pl-2">{Math.round(pct)}%</span>
      </div>
    </motion.div>
  )
}

export function ProjectsSection() {
  const { t } = useLang()
  const [loaded, setLoaded] = useState(false)
  const [filter, setFilter] = useState<ProjectCategory | 'all'>('all')
  const list = projects.filter((p) => filter === 'all' || p.category === filter)

  return (
    <div className="p-4 sm:p-5">
      <AnimatePresence mode="wait">
        {!loaded ? (
          <DiskLoader key="loader" onDone={() => setLoaded(true)} />
        ) : (
          <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }}>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-muted">FILTER:</span>
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className="btn-hw px-2.5 py-1 text-[11px]"
                  style={{ color: f === 'all' ? undefined : CAT_COLOR[f] }}
                >
                  {f === 'all' ? t({ es: 'TODOS', en: 'ALL' }) : CAT_LABEL[f]}
                </button>
              ))}
              <span className="ml-auto font-lcd text-lg text-studio">
                {String(list.length).padStart(2, '0')} {t({ es: 'ARCHIVOS', en: 'FILES' })}
              </span>
            </div>

            <motion.ul
              className="grid gap-4 @2xl:grid-cols-2"
              initial="hidden"
              animate="show"
              key={filter}
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
            >
              {list.map((p) => {
                const c = CAT_COLOR[p.category]
                return (
                  <motion.li
                    key={p.code}
                    variants={{ hidden: { opacity: 0, y: 14, rotateX: -12 }, show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.28 } } }}
                    className={`group relative ${p.showcase ? '@2xl:col-span-2' : ''}`}
                  >
                    {/* pestaña tipo carpeta */}
                    <div className="ml-3 inline-block rounded-t-md border-x-2 border-t-2 border-bevel-hi bg-[#d8d4c8] px-3 pt-0.5 font-mono text-[10px] font-bold text-[#1a1d24]">
                      {p.code}.DSK
                    </div>
                    <article className="bevel flex h-full flex-col gap-3 bg-[#e9e5d8] p-4 text-[#1a1d24] transition-transform duration-200 group-hover:-translate-y-0.5">
                      <header className="flex items-start gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] font-semibold" style={{ color: '#5a6170' }}>
                            {p.code} · {p.year}
                          </p>
                          <h3 className="font-mono text-lg font-bold tracking-tight">{p.name}</h3>
                        </div>
                        <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] font-bold">
                          <span className="led" style={{ color: p.status === 'online' ? '#00c853' : '#f5a300' }} />
                          {p.status === 'online' ? 'ONLINE' : 'WIP'}
                        </span>
                      </header>
                      {p.showcase === 'tempus' && (
                        <div className="@container">
                          <TempusShowcase />
                        </div>
                      )}
                      <p className="text-[15px] leading-snug">{t(p.summary)}</p>
                      <dl className="grid gap-2 text-[13px] leading-snug">
                        <div>
                          <dt className="font-mono text-[10px] font-bold tracking-wider text-[#5a6170]">{t({ es: 'ARQUITECTURA', en: 'ARCHITECTURE' })}</dt>
                          <dd>{t(p.architecture)}</dd>
                        </div>
                        <div>
                          <dt className="font-mono text-[10px] font-bold tracking-wider text-[#5a6170]">{t({ es: 'IMPACTO', en: 'IMPACT' })}</dt>
                          <dd>{t(p.impact)}</dd>
                        </div>
                      </dl>
                      {p.progress !== undefined && (
                        <div className="font-mono text-[11px]">
                          WIP loading: {p.progress}%
                          <div className="bevel-in mt-1 h-3 bg-white">
                            <div className="h-full bg-[#1e66d0]" style={{ width: `${p.progress}%` }} />
                          </div>
                        </div>
                      )}
                      <ul className="flex flex-wrap gap-1.5">
                        {p.stack.map((s) => (
                          <li key={s} className="rounded-sm px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-white" style={{ background: '#1a1d24', boxShadow: `inset 0 -2px 0 ${c}` }}>
                            {s}
                          </li>
                        ))}
                      </ul>
                      <footer className="mt-auto flex gap-2 pt-1">
                        {p.repoUrl && (
                          <a href={p.repoUrl} target="_blank" rel="noreferrer" className="btn-hw flex items-center gap-1.5 px-3 py-1.5 text-[11px]">
                            <FolderGit2 size={13} /> REPO
                          </a>
                        )}
                        {p.demoUrl && (
                          <a href={p.demoUrl} target="_blank" rel="noreferrer" className="btn-hw flex items-center gap-1.5 px-3 py-1.5 text-[11px] text-studio">
                            <ExternalLink size={13} /> LIVE DEMO
                          </a>
                        )}
                      </footer>
                    </article>
                  </motion.li>
                )
              })}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
