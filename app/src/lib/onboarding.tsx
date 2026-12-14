// Answers collected across the onboarding screens. Saved to Supabase only on the last screen,
// so a half-finished onboarding never shows the main app.
import { createContext, useContext, useState, type ReactNode } from 'react'

import { BUSINESS_TYPES } from '@/constants/business'
import { PALETTES, type Tone } from '@/constants/nepal'

export type Draft = {
  type: string | null
  name: string
  district: string
  phone: string
  about: string
  palette: number
  tone: Tone
  perWeek: 3 | 5 | 7
  days: string[]
  approval: 'each' | 'weekly'
}

const initial: Draft = {
  type: null,
  name: '',
  district: '',
  phone: '',
  about: '',
  palette: 0,
  tone: 'friendly',
  perWeek: 5,
  days: ['sun', 'tue', 'fri'],
  approval: 'each',
}

type Ctx = { draft: Draft; set: (patch: Partial<Draft>) => void }
const OnboardingCtx = createContext<Ctx | null>(null)

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>(initial)
  const set = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }))
  return <OnboardingCtx.Provider value={{ draft, set }}>{children}</OnboardingCtx.Provider>
}

export function useOnboarding() {
  const v = useContext(OnboardingCtx)
  if (!v) throw new Error('useOnboarding must be used inside <OnboardingProvider>')
  return v
}

/** The row we insert into public.businesses. */
export function draftToBusinessRow(d: Draft) {
  const type = BUSINESS_TYPES.find((b) => b.id === d.type)
  const [main, accent, bg] = PALETTES[d.palette]
  return {
    type: d.type,
    mode: type?.mode ?? 'business',
    name: d.name.trim(),
    district: d.district || null,
    phone: d.phone.trim() || null,
    about: d.about.trim() || null,
    brand: { colors: { main, accent, bg }, tone: d.tone },
    rhythm: { per_week: d.perWeek, days: d.days, approval: d.approval },
  }
}

export const initials = (name: string) =>
  (name.trim() || 'CH')
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
