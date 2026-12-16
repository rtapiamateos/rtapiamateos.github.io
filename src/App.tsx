import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { BootScreen } from './components/BootScreen'
import { TopBar } from './components/TopBar'
import { TransportPanel, NavMixer, MobileTabs } from './components/ControlDeck'
import { RetroWindow } from './components/RetroWindow'
import { AiAssistant } from './components/AiAssistant'
import { Winamp } from './components/Winamp'
import { Sprite } from './components/Sprite'
import { ErrorBoundary } from './components/ErrorBoundary'
import HelmetSprites from './components/HelmetSprites'
import { AboutSection } from './components/sections/AboutSection'
import { ProjectsSection } from './components/sections/ProjectsSection'
import { ExperienceSection } from './components/sections/ExperienceSection'
import { SkillsSection } from './components/sections/SkillsSection'
import { CertificationsSection } from './components/sections/CertificationsSection'
import { ContactSection } from './components/sections/ContactSection'
import { sectionById, sections, type SectionId } from './data/sections'
import { useLang } from './i18n/LanguageContext'


const isSection = (s: string): s is SectionId => sections.some((x) => x.id === s)
const fromHash = (): SectionId => {
  const h = window.location.hash.replace('#', '')
  return isSection(h) ? h : 'about'
}

// Transición de entrada temática por sección (300–500 ms)
const enter: Record<SectionId, Variants> = {
  about: { initial: { opacity: 0, scale: 0.98 }, animate: { opacity: 1, scale: 1 } },
  projects: { initial: { opacity: 0, y: -16 }, animate: { opacity: 1, y: 0 } },
  experience: { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 } },
  skills: { initial: { opacity: 0, scaleY: 0.92 }, animate: { opacity: 1, scaleY: 1 } },
  certifications: { initial: { opacity: 0, rotateY: -8 }, animate: { opacity: 1, rotateY: 0 } },
  contact: { initial: { opacity: 0, filter: 'blur(6px)' }, animate: { opacity: 1, filter: 'blur(0px)' } },
}

const SECTION_ROBOT: Record<SectionId, Parameters<typeof Sprite>[0]['name']> = {
  about: 'gold-wave',
  projects: 'gold-coding',
  experience: 'silver-coding',
  skills: 'gold-chip',
  certifications: 'silver-thumbs',
  contact: 'silver-wave',
}


export default function App() {
  const { t } = useLang()
  const [booting, setBooting] = useState(() => sessionStorage.getItem('daftlab.booted') !== '1')
  const [active, setActive] = useState<SectionId>(fromHash)
  const contentRef = useRef<HTMLDivElement>(null)
  const meta = sectionById(active)

  const finishBoot = useCallback(() => {
    sessionStorage.setItem('daftlab.booted', '1')
    setBooting(false)
  }, [])

  const navigate = useCallback((s: SectionId) => {
    setActive(s)
    if (window.location.hash !== `#${s}`) history.replaceState(null, '', `#${s}`)
    contentRef.current?.scrollTo({ top: 0 })
    // en móvil, lleva la ventana de contenido a la vista
    if (window.innerWidth < 1280) document.getElementById('section-window')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  useEffect(() => {
    const onHash = () => setActive(fromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // atajos 1–6
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return
      const n = Number(e.key)
      if (n >= 1 && n <= sections.length) navigate(sections[n - 1].id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  return (
    <>
      <AnimatePresence>{booting && <BootScreen key="boot" onDone={finishBoot} />}</AnimatePresence>

      <div className="mx-auto min-h-dvh max-w-[1800px] p-1.5 sm:p-3 xl:h-dvh xl:p-4">
        <div className="bevel flex flex-col bg-[#14161c] shadow-[0_0_0_4px_#08090c,0_30px_80px_rgba(0,0,0,0.7)] xl:h-full">
          <TopBar onReboot={() => setBooting(true)} />

          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] gap-3 p-2 sm:p-3 xl:grid-cols-[264px_minmax(0,1fr)_340px] 2xl:grid-cols-[280px_minmax(0,1fr)_400px]">
            {/* Columna izquierda: transporte, navegación, Winamp */}
            <div className="flex min-h-0 flex-col gap-3">
              <TransportPanel active={active} onNavigate={navigate} />
              <div className="hidden min-h-0 flex-1 xl:flex xl:flex-col">
                <NavMixer active={active} onNavigate={navigate} />
              </div>
              <Winamp className="fixed bottom-2 left-2 z-40 xl:static xl:z-auto" />
            </div>

            {/* Columna central: visor 3D + sección activa */}
            <div className="flex min-h-0 flex-col gap-3">
              <RetroWindow
                title="3D_RENDER_VIEWER.EXE"
                accent={meta.color}
                icon={<span className="h-3 w-3 rotate-45 border-2" style={{ borderColor: meta.color }} />}
                className="h-60 shrink-0 sm:h-72 xl:h-[34%] xl:min-h-[220px]"
                bodyClassName="relative bg-black bg-[linear-gradient(#ffffff08_1px,transparent_1px),linear-gradient(90deg,#ffffff08_1px,transparent_1px)] bg-[size:32px_32px]"
              >
                <ErrorBoundary>
                  <HelmetSprites color={meta.color} />
                </ErrorBoundary>
                <div className="pointer-events-none absolute top-2 left-2 font-mono text-[10px] text-muted">
                  VISOR: <span style={{ color: meta.color }}>{meta.exe}</span>
                </div>
                <div className="pointer-events-none absolute right-2 bottom-2 font-mono text-[10px] text-muted">
                  {t({ es: 'arrastra para girar ⟲', en: 'drag to rotate ⟲' })}
                </div>
              </RetroWindow>

              <MobileTabs active={active} onNavigate={navigate} />

              <RetroWindow
                id="section-window"
                as="section"
                title={`${meta.exe}  —  ${t(meta.label).toUpperCase()}`}
                accent={meta.color}
                icon={<span className="led" style={{ color: meta.color }} />}
                className="scroll-mt-16 xl:min-h-0 xl:flex-1"
                bodyClassName="relative"
                actions={<Sprite name={SECTION_ROBOT[active]} className="mr-1 hidden h-7 w-auto sm:block" />}
              >
                <div ref={contentRef} className="@container h-full overflow-y-auto [perspective:1200px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={active}
                      variants={enter[active]}
                      initial="initial"
                      animate="animate"
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      transition={{ duration: 0.32, ease: [0.2, 0.8, 0.2, 1] }}
                      style={{ transformOrigin: 'top center' }}
                    >
                      <ErrorBoundary resetKey={active}>
                      {active === 'about' && <AboutSection onNavigate={navigate} />}
                      {active === 'projects' && <ProjectsSection />}
                      {active === 'experience' && <ExperienceSection />}
                      {active === 'skills' && <SkillsSection />}
                      {active === 'certifications' && <CertificationsSection />}
                      {active === 'contact' && <ContactSection />}
                      </ErrorBoundary>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </RetroWindow>
            </div>

            {/* Columna derecha: asistente IA */}
            <ErrorBoundary>
              <AiAssistant onNavigate={navigate} className="h-[560px] xl:h-auto xl:min-h-0" />
            </ErrorBoundary>
          </div>

          <footer className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t-2 border-bevel-hi px-3 py-1.5 pb-14 font-mono text-[10px] text-muted xl:pb-1.5">
            <span>© {new Date().getFullYear()} Rubén Tapia Mateos</span>
            <span>{t({ es: 'Hecho con React · TypeScript · R3F · Web Audio', en: 'Built with React · TypeScript · R3F · Web Audio' })}</span>
            <span className="ml-auto">{t({ es: 'Atajos: teclas 1–6', en: 'Shortcuts: keys 1–6' })}</span>
          </footer>
        </div>
      </div>
    </>
  )
}
