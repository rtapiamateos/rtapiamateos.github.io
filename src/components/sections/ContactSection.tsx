import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Copy, Download, Mail } from 'lucide-react'
import { contact, profile } from '../../data/portfolioData'
import { useLang } from '../../i18n/LanguageContext'
import { Sprite } from '../Sprite'

export function GithubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}
export function LinkedinIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  )
}

export function ContactSection() {
  const { t } = useLang()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      window.location.href = `mailto:${contact.email}`
    }
  }

  const links = [
    { href: `mailto:${contact.email}`, label: contact.email, tag: 'EMAIL', icon: <Mail size={18} />, color: '#F5C542' },
    { href: contact.linkedin, label: 'linkedin.com/in/rubentapiamateos', tag: 'LINKEDIN', icon: <LinkedinIcon size={18} />, color: '#00D2FF' },
    { href: contact.github, label: 'github.com/rtapiamateos', tag: 'GITHUB', icon: <GithubIcon size={18} />, color: '#E2E8F0' },
  ]

  return (
    <div>
      {/* Banner panorámico: cabina en París */}
      <div className="relative h-48 overflow-hidden border-b-2 border-bevel-lo sm:h-64">
        <motion.img
          src={profile.photos.banner}
          alt={t({ es: 'Rubén en una cabina de DJ en París con dos robots', en: 'Rubén in a DJ booth in Paris with two robots' })}
          className="h-full w-full object-cover object-[50%_35%]"
          initial={{ scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-panel via-panel/20 to-transparent" />
        <div className="scanlines absolute inset-0" />
        <p className="absolute bottom-3 left-4 font-lcd text-2xl text-gold text-glow sm:text-3xl">LIVE FROM PARIS // 1997</p>
      </div>

      <div className="grid gap-5 p-4 sm:p-5 @2xl:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-3">
          <h2 className="font-sans text-2xl font-bold text-chrome">{t({ es: '¿Hablamos?', en: "Let's talk" })}</h2>
          <p className="max-w-[60ch] text-[15px] leading-relaxed text-chrome/80">
            {t({
              es: 'Estoy abierto a proyectos Fullstack .NET + React y a todo lo que tenga IA aplicada. Escríbeme y respondo en menos de 24 h.',
              en: "I'm open to Fullstack .NET + React roles and anything involving applied AI. Drop me a line and I'll reply within 24 h.",
            })}
          </p>
          <ul className="grid gap-2">
            {links.map((l, i) => (
              <motion.li key={l.tag} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.07 }}>
                <a
                  href={l.href}
                  target={l.href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  className="bevel group flex items-center gap-3 bg-panel-2 px-3 py-3 transition-colors hover:bg-bevel-hi"
                >
                  <span style={{ color: l.color }}>{l.icon}</span>
                  <span className="w-20 font-mono text-[11px] font-bold tracking-wider" style={{ color: l.color }}>
                    {l.tag}
                  </span>
                  <span className="truncate font-mono text-[13px] text-chrome group-hover:underline">{l.label}</span>
                </a>
              </motion.li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={copy} className="btn-hw flex items-center gap-1.5 px-3 py-2 text-gold">
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? t({ es: 'COPIADO', en: 'COPIED' }) : t({ es: 'COPIAR EMAIL', en: 'COPY EMAIL' })}
            </button>
            {contact.cvUrl ? (
              <a href={contact.cvUrl} download className="btn-hw flex items-center gap-1.5 px-3 py-2 text-phosphor">
                <Download size={14} /> {t({ es: 'DESCARGAR CV', en: 'DOWNLOAD CV' })}
              </a>
            ) : (
              <span className="btn-hw flex cursor-not-allowed items-center gap-1.5 px-3 py-2 opacity-50" title={t({ es: 'Próximamente', en: 'Coming soon' })}>
                <Download size={14} /> CV.PDF — {t({ es: 'PRÓXIMAMENTE', en: 'COMING SOON' })}
              </span>
            )}
          </div>
        </div>
        <div className="hidden items-end gap-2 @2xl:flex">
          <Sprite name="silver-wave" alt="" className="h-28 w-auto" />
          <Sprite name="gold-thumbs" alt="" className="h-28 w-auto" />
        </div>
      </div>
    </div>
  )
}
