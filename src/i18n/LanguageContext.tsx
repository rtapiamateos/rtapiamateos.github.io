import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Lang = 'es' | 'en'
/** Texto bilingüe. Usa un string plano cuando no necesita traducción. */
export type L = { es: string; en: string }
export type Localizable = string | L

type Ctx = {
  lang: Lang
  setLang: (l: Lang) => void
  toggle: () => void
  t: (text: Localizable) => string
}

const LanguageContext = createContext<Ctx | null>(null)

function initialLang(): Lang {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('daftlab.lang') : null
  if (saved === 'es' || saved === 'en') return saved
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang
    localStorage.setItem('daftlab.lang', lang)
  }, [lang])

  const t = useCallback((text: Localizable) => (typeof text === 'string' ? text : text[lang]), [lang])
  const value = useMemo<Ctx>(
    () => ({ lang, setLang: setLangState, toggle: () => setLangState((l) => (l === 'es' ? 'en' : 'es')), t }),
    [lang, t],
  )
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLang() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLang must be used inside <LanguageProvider>')
  return ctx
}
