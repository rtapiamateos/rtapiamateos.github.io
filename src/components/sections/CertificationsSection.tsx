import { useState } from 'react'
import { motion } from 'framer-motion'
import { Award, GraduationCap, Trophy, BookOpen, ExternalLink } from 'lucide-react'
import { certifications, type Certification } from '../../data/portfolioData'
import { useLang } from '../../i18n/LanguageContext'
import { Sprite } from '../Sprite'

const KIND_ICON = { degree: GraduationCap, cert: Award, course: BookOpen, hackathon: Trophy }
const KIND_LABEL = {
  degree: { es: 'TITULACIÓN', en: 'DEGREE' },
  cert: { es: 'CERTIFICACIÓN', en: 'CERTIFICATION' },
  course: { es: 'CURSO', en: 'COURSE' },
  hackathon: { es: 'HACKATHON', en: 'HACKATHON' },
}

function JewelCase({ c, index }: { c: Certification; index: number }) {
  const { t } = useLang()
  const [flipped, setFlipped] = useState(false)
  const Icon = KIND_ICON[c.kind]
  return (
    <motion.li
      initial={{ opacity: 0, rotateY: -50, x: -20 }}
      animate={{ opacity: 1, rotateY: 0, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4, ease: 'easeOut' }}
      className="[perspective:1000px]"
    >
      <button
        type="button"
        onClick={(e) => e.detail === 0 || (e.nativeEvent as PointerEvent).pointerType !== 'mouse' ? setFlipped((f) => !f) : undefined}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setFlipped(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setFlipped(false)}
        aria-pressed={flipped}
        aria-label={`${t(c.title)} — ${t({ es: 'girar caja', en: 'flip case' })}`}
        className="relative block aspect-square w-full text-left transition-transform duration-500 [transform-style:preserve-3d]"
        style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
      >
        {/* PORTADA */}
        <div className="absolute inset-0 flex overflow-hidden rounded-[3px] border border-white/25 bg-[#0b0c10] shadow-[0_12px_24px_rgba(0,0,0,0.6)] [backface-visibility:hidden]">
          {/* lomo con bisagras */}
          <div className="flex w-5 shrink-0 flex-col justify-between border-r border-white/20 bg-gradient-to-r from-white/20 to-white/5 py-3">
            <span className="mx-auto h-4 w-1.5 rounded-sm bg-white/40" />
            <span className="mx-auto h-4 w-1.5 rounded-sm bg-white/40" />
          </div>
          <div className="relative flex flex-1 flex-col p-3" style={{ background: `radial-gradient(circle at 70% 75%, ${c.color}55, transparent 60%), linear-gradient(160deg, #1a1d24, #0d0e12)` }}>
            <Sprite name="icon-cd" pixel className="absolute -right-6 -bottom-6 h-32 w-32 opacity-80 motion-safe:animate-[spin-slow_12s_linear_infinite]" />
            <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-widest" style={{ color: c.color }}>
              <Icon size={13} /> {t(KIND_LABEL[c.kind])}
            </span>
            <h3 className="relative mt-2 font-sans text-[15px] leading-tight font-semibold text-chrome">{t(c.title)}</h3>
            <p className="relative mt-auto font-lcd text-lg text-chrome/70">{c.year}</p>
            {/* brillo del plástico */}
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-transparent" />
          </div>
        </div>
        {/* CONTRAPORTADA */}
        <div className="absolute inset-0 flex flex-col gap-2 rounded-[3px] border border-white/25 bg-[#e9e5d8] p-4 text-[#1a1d24] shadow-[0_12px_24px_rgba(0,0,0,0.6)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <p className="font-mono text-[10px] font-bold tracking-widest text-[#5a6170]">{c.id} · {c.issuer}</p>
          <p className="text-[14px] leading-snug">{t(c.description)}</p>
          <div className="mt-auto flex items-center justify-between font-mono text-[11px]">
            <span>{c.year}</span>
            {c.url && (
              <a href={c.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 underline" onClick={(e) => e.stopPropagation()}>
                <ExternalLink size={12} /> {t({ es: 'Credencial', en: 'Credential' })}
              </a>
            )}
          </div>
          {/* código de barras decorativo */}
          <div className="flex h-6 items-end gap-[1px]" aria-hidden>
            {Array.from({ length: 38 }).map((_, i) => (
              <span key={i} className="bg-[#1a1d24]" style={{ width: (i * 7) % 3 === 0 ? 2 : 1, height: '100%' }} />
            ))}
          </div>
        </div>
      </button>
    </motion.li>
  )
}

export function CertificationsSection() {
  const { t } = useLang()
  return (
    <div className="p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-3">
        <Sprite name="silver-thumbs" alt="" className="h-14 w-auto" />
        <div>
          <p className="font-lcd text-xl leading-none text-chrome">CD-ROM // {t({ es: 'FORMACIÓN Y CREDENCIALES', en: 'EDUCATION & CREDENTIALS' })}</p>
          <p className="font-mono text-[11px] text-muted">{t({ es: 'Pasa el ratón o pulsa una caja para girarla', en: 'Hover or tap a case to flip it' })}</p>
        </div>
      </div>
      <ul className="grid grid-cols-1 gap-5 @md:grid-cols-2 @4xl:grid-cols-4">
        {certifications.map((c, i) => (
          <JewelCase key={c.id} c={c} index={i} />
        ))}
      </ul>
    </div>
  )
}
