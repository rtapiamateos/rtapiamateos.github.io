import { useLang } from '../i18n/LanguageContext'
import { Sprite } from './Sprite'

export function TopBar({ onReboot }: { onReboot: () => void }) {
  const { lang, setLang, t } = useLang()
  return (
    <header className="flex h-11 shrink-0 items-center gap-2 border-b-2 border-bevel-lo bg-gradient-to-r from-[#1e2230] via-panel to-[#1e2230] px-2 sm:gap-3 sm:px-3">
      <Sprite name="assistant-hello" className="h-7 w-7 object-contain" />
      <p className="min-w-0 truncate font-mono text-[13px] font-semibold tracking-wide text-chrome sm:text-[15px]">
        DAFT-LAB <span className="text-muted">//</span> SYSTEM OS v1.97
        <span className="hidden md:inline">
          {' '}
          <span className="text-muted">—</span> <span className="text-electric">.NET</span> <span className="text-muted">·</span>{' '}
          <span className="text-studio">REACT</span> <span className="text-muted">·</span> <span className="text-phosphor">AI</span>
        </span>
      </p>
      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <div className="hidden gap-1.5 sm:flex" aria-hidden>
          <span className="led text-phosphor" />
          <span className="led text-gold" />
          <span className="led text-studio" />
        </div>
        <button type="button" onClick={onReboot} className="btn-hw hidden px-2 py-1 text-[10px] sm:block" title={t({ es: 'Ver de nuevo la BIOS', en: 'Replay the BIOS' })}>
          REBOOT
        </button>
        <div className="bevel-in flex bg-black p-0.5" role="group" aria-label={t({ es: 'Idioma', en: 'Language' })}>
          {(['es', 'en'] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lang === l}
              onClick={() => setLang(l)}
              className={`px-2 py-0.5 font-mono text-[11px] font-bold uppercase transition-colors ${lang === l ? 'bg-gold text-crt' : 'text-muted hover:text-chrome'}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
