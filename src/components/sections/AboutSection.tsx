import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MapPin, Radio } from 'lucide-react'
import { profile, projects, skills } from '../../data/portfolioData'
import { useLang } from '../../i18n/LanguageContext'
import { Sprite } from '../Sprite'
import type { SectionId } from '../../data/sections'

type Side = 'studio' | 'pro'

export function AboutSection({ onNavigate }: { onNavigate: (s: SectionId) => void }) {
  const { t } = useLang()
  const [side, setSide] = useState<Side>('studio')

  const stats = [
    { k: t({ es: 'AÑOS EXP.', en: 'YEARS EXP.' }), v: `${String(profile.yearsExperience).padStart(2, '0')}+` },
    { k: t({ es: 'PROYECTOS', en: 'PROJECTS' }), v: String(projects.length).padStart(2, '0') },
    { k: 'SKILLS', v: String(skills.length).padStart(2, '0') },
    { k: 'BPM', v: '123' },
  ]

  return (
    <div className="grid gap-5 p-4 sm:p-5 @xl:grid-cols-[minmax(180px,230px)_1fr] @3xl:grid-cols-[minmax(220px,300px)_1fr]">
      {/* Foto + switch Flip Diskette */}
      <div className="mx-auto flex w-full max-w-[300px] flex-col gap-3">
        <div className="bevel-in relative aspect-[3/4] overflow-hidden bg-black [perspective:900px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.img
              key={side}
              src={side === 'studio' ? profile.photos.studio : profile.photos.pro}
              alt={
                side === 'studio'
                  ? t({ es: 'Rubén en un estudio analógico de 1997', en: 'Rubén in a 1997 analog studio' })
                  : t({ es: 'Rubén, retrato profesional', en: 'Rubén, professional portrait' })
              }
              className="h-full w-full object-cover"
              initial={{ rotateY: 90, opacity: 0.4 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: -90, opacity: 0.4 }}
              transition={{ duration: 0.22 }}
            />
          </AnimatePresence>
          <span className="pointer-events-none absolute top-2 left-2 bg-black/70 px-1.5 font-lcd text-base text-gold">
            {side === 'studio' ? 'SIDE A // STUDIO_97' : 'SIDE B // RECRUITER_MODE'}
          </span>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={side === 'pro'}
          onClick={() => setSide((s) => (s === 'studio' ? 'pro' : 'studio'))}
          className="btn-hw group flex items-center gap-3 px-3 py-2 text-left"
        >
          <motion.span animate={{ rotateY: side === 'pro' ? 180 : 0 }} transition={{ duration: 0.35 }} className="inline-block [transform-style:preserve-3d]">
            <Sprite name="icon-floppy" className="h-9 w-9" />
          </motion.span>
          <span className="flex flex-col">
            <span className="text-[11px] font-bold text-gold">FLIP DISKETTE</span>
            <span className="text-[10px] normal-case text-muted">
              {side === 'studio' ? t({ es: 'Ver foto formal para recruiters', en: 'Show formal photo for recruiters' }) : t({ es: 'Volver al estudio del 97', en: 'Back to the 97 studio' })}
            </span>
          </span>
          <span className="ml-auto flex gap-1 font-mono text-[10px]">
            <span className={side === 'studio' ? 'text-gold' : 'text-muted'}>A</span>/<span className={side === 'pro' ? 'text-gold' : 'text-muted'}>B</span>
          </span>
        </button>
      </div>

      {/* Texto */}
      <div className="flex min-w-0 flex-col gap-4">
        <div>
          <p className="flex items-center gap-2 font-mono text-[11px] text-phosphor">
            <span className="led text-phosphor" /> {t(profile.status).toUpperCase()}
          </p>
          <h1 className="mt-1 font-sans text-3xl font-bold tracking-tight text-chrome sm:text-4xl">{profile.name}</h1>
          <p className="mt-1 font-mono text-sm text-gold">{t(profile.role)}</p>
          <p className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-muted">
            <MapPin size={12} /> {t(profile.location)}
          </p>
        </div>

        <p className="text-lg leading-snug text-chrome">{t(profile.tagline)}</p>
        <p className="max-w-[68ch] text-[15px] leading-relaxed text-chrome/80">{t(profile.bio)}</p>

        <dl className="grid grid-cols-2 gap-2 @lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.k} className="lcd px-2 py-1.5">
              <dt className="font-mono text-[9px] tracking-wider text-phosphor/60">{s.k}</dt>
              <dd className="text-3xl leading-none">{s.v}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onNavigate('projects')} className="btn-hw px-3 py-2 text-studio">
            ▶ PROJECTS_97
          </button>
          <button type="button" onClick={() => onNavigate('experience')} className="btn-hw px-3 py-2 text-electric">
            ▶ EXPERIENCE_LOG
          </button>
          <button type="button" onClick={() => onNavigate('contact')} className="btn-hw flex items-center gap-1.5 px-3 py-2 text-gold">
            <Radio size={13} /> CONTACT
          </button>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div className="flex gap-3">
            {(['badge-dotnet', 'badge-react', 'badge-ai'] as const).map((b) => (
              <Sprite key={b} name={b} pixel={false} className="h-16 w-auto drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]" />
            ))}
          </div>
          <Sprite name="gold-wave" alt={t({ es: 'Robot dorado saludando', en: 'Gold robot waving' })} className="hidden h-24 w-auto sm:block" />
        </div>
      </div>
    </div>
  )
}
