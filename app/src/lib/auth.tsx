// Who is signed in, and which business they post for.
import type { Session } from '@supabase/supabase-js'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

import { isSupabaseConfigured, supabase } from './supabase'

export type Business = {
  id: string
  name: string
  type: string
  mode: 'simple' | 'business' | 'creator' | 'enterprise'
  phone: string | null
  district: string | null
  brand: { colors?: { main: string; accent: string; bg: string }; tone?: string } | null
}

type AuthCtx = {
  /** True until we know whether someone is signed in. */
  loading: boolean
  session: Session | null
  business: Business | null
  reloadBusiness: () => Promise<void>
  signOut: () => Promise<void>
}

const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [session, setSession] = useState<Session | null>(null)
  const [business, setBusiness] = useState<Business | null>(null)

  const loadBusiness = useCallback(async (s: Session | null) => {
    if (!s) {
      setBusiness(null)
      return
    }
    const { data, error } = await supabase
      .from('businesses')
      .select('id, name, type, mode, phone, district, brand')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle()
    if (error) console.warn('Could not load business', error.message)
    setBusiness((data as Business | null) ?? null)
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      await loadBusiness(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      // Don't await Supabase calls inside this callback (it can deadlock); run them next tick.
      // Load the business first so a returning user never flashes the onboarding screen.
      setTimeout(async () => {
        await loadBusiness(s)
        setSession(s)
      }, 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [loadBusiness])

  const value: AuthCtx = {
    loading,
    session,
    business,
    reloadBusiness: () => loadBusiness(session),
    signOut: async () => {
      await supabase.auth.signOut()
    },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAuth must be used inside <AuthProvider>')
  return v
}
