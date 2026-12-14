// App language (नेपाली first, English optional). Saved on the phone so it survives restarts.
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

import { neNum } from './phone'

export type Lang = 'ne' | 'en'
const KEY = 'ch.lang'

type LangCtx = {
  lang: Lang
  setLang: (l: Lang) => void
  /** Pick the string for the current language: tx('Hello', 'नमस्ते') */
  tx: (en: string, ne: string) => string
  /** Digits in the current language: num(5) → '५' in Nepali */
  num: (n: string | number) => string
}

const Ctx = createContext<LangCtx | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ne')

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => {
      if (v === 'en' || v === 'ne') setLangState(v)
    })
  }, [])

  const setLang = (l: Lang) => {
    setLangState(l)
    AsyncStorage.setItem(KEY, l)
  }

  const value: LangCtx = {
    lang,
    setLang,
    tx: (en, ne) => (lang === 'en' ? en : ne),
    num: (n) => (lang === 'en' ? String(n) : neNum(n)),
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useLang() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useLang must be used inside <LangProvider>')
  return v
}
