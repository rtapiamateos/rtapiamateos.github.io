import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { skillCategories, skills, type SkillCategory } from '../../data/portfolioData'
import { useLang } from '../../i18n/LanguageContext'
import { Sprite } from '../Sprite'

const SEGMENTS = 16
const colorOf = (cat: SkillCategory) => skillCategories.find((c) => c.id === cat)!.color
const segColor = (i: number) => (i >= SEGMENTS - 2 ? '#FF2A2A' : i >= SEGMENTS - 5 ? '#F5C542' : '#00FF66')

function Fader({ name, level, color, index }: { name: string; level: number; color: string; index: number }) {
  const lit = Math.round((level / 100) * SEGMENTS)
  const delay = index * 0.035
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2, delay }}
      className="bevel flex w-[74px] shrink-0 flex-col items-center gap-2 bg-panel-2 px-1.5 pt-2 pb-2"
    >
      <span className="lcd w-full py-0.5 text-center text-base leading-none">{level}</span>
      <div className="flex h-40 items-stretch gap-1.5">
        {/* columna LED */}
        <div className="flex flex-col-reverse gap-[2px]" aria-hidden>
          {Array.from({ length: SEGMENTS }).map((_, i) => (
            <motion.span
              key={i}
              className="h-[8px] w-2.5 rounded-[1px]"
              initial={{ backgroundColor: '#1b1f27', boxShadow: 'none' }}
              animate={
                i < lit
                  ? { backgroundColor: segColor(i), boxShadow: `0 0 5px ${segColor(i)}` }
                  : { backgroundColor: '#1b1f27', boxShadow: 'none' }
              }
              transition={{ delay: delay + i * 0.018, duration: 0.05 }}
            />
          ))}
        </div>
        {/* carril del fader */}
        <div className="relative w-5">
          <div className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 rounded bg-black shadow-[inset_0_1px_2px_#000]" />
          <motion.div
            className="absolute left-1/2 h-4 w-5 -translate-x-1/2 rounded-[2px] border border-black bg-gradient-to-b from-[#e8ecf2] via-[#9aa3b2] to-[#5d6574]"
            style={{ boxShadow: `0 0 0 1px #000, 0 2px 4px #000, inset 0 -2px 0 ${color}` }}
            initial={{ bottom: '0%' }}
            animate={{ bottom: `${level * 0.9}%` }}
            transition={{ delay, duration: 0.45, type: 'spring', stiffness: 140, damping: 16 }}
          />
        </div>
      </div>
      <span className="text-center font-mono text-[10px] leading-tight font-semibold text-chrome">{name}</span>
      <span className="h-1 w-6 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
    </motion.li>
  )
}

export function SkillsSection() {
  const { t } = useLang()
  const [cat, setCat] = useState<SkillCategory | 'all'>('all')
  const list = skills.filter((s) => cat === 'all' || s.category === cat)

  return (
    <div className="p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Sprite name="silver-chip" alt="" className="h-14 w-auto" />
        <div className="mr-auto">
          <p className="font-lcd text-xl leading-none text-phosphor">GRAPHIC EQ // SYNTH RACK</p>
          <p className="font-mono text-[11px] text-muted">{t({ es: 'Nivel de dominio por tecnología (0–100)', en: 'Proficiency level per technology (0–100)' })}</p>
        </div>
        <Sprite name="gold-chip" alt="" className="h-14 w-auto" />
      </div>

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={t({ es: 'Filtrar por categoría', en: 'Filter by category' })}>
        {skillCategories.map((c) => (
          <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className="btn-hw flex items-center gap-1.5 px-2.5 py-1 text-[11px]">
            <span className={`led ${cat === c.id ? '' : 'led-off'}`} style={{ color: c.color }} />
            {t(c.label)}
          </button>
        ))}
      </div>

      <div className="bevel-in overflow-x-auto bg-black/50 p-3">
        <motion.ul layout className="flex min-w-min gap-2" key={cat}>
          <AnimatePresence>
            {list.map((s, i) => (
              <Fader key={s.name} name={s.name} level={s.level} color={colorOf(s.category)} index={i} />
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
        {(['badge-dotnet', 'badge-react', 'badge-ai', 'badge-certified', 'badge-60fps'] as const).map((b, i) => (
          <motion.div key={b} initial={{ opacity: 0, rotate: -6, scale: 0.8 }} animate={{ opacity: 1, rotate: 0, scale: 1 }} transition={{ delay: 0.3 + i * 0.06 }} whileHover={{ rotate: 3, scale: 1.06 }}>
            <Sprite name={b} pixel={false} className="h-20 w-auto drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)] sm:h-24" />
          </motion.div>
        ))}
      </div>
    </div>
  )
}
