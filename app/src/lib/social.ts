// Connecting Facebook Pages and Instagram accounts (weeks 4–5).
// The app never sees a Facebook password or token: Facebook's own login page opens in a
// browser, our meta-callback function stores the Page token (encrypted), and we come back here.
import * as Linking from 'expo-linking'
import * as WebBrowser from 'expo-web-browser'

import { supabase } from './supabase'

export type SocialAccount = {
  id: string
  platform: 'facebook' | 'instagram'
  external_id: string
  name: string
  username: string | null
  picture_url: string | null
  status: 'active' | 'expired' | 'revoked'
  connected_at: string
}

export type ConnectResult =
  | { status: 'ok'; pages: number; instagram: number }
  | { status: 'cancelled' }
  | { status: 'error'; reason: string }

export async function listAccounts(businessId: string): Promise<SocialAccount[]> {
  const { data, error } = await supabase
    .from('social_accounts')
    .select('id, platform, external_id, name, username, picture_url, status, connected_at')
    .eq('business_id', businessId)
    .order('platform')
    .order('connected_at')
  if (error) throw error
  return (data ?? []) as SocialAccount[]
}

export async function disconnect(accountId: string) {
  const { error } = await supabase.from('social_accounts').delete().eq('id', accountId)
  if (error) throw error
}

export async function connectMeta(businessId: string): Promise<ConnectResult> {
  const returnTo = Linking.createURL('meta-connected')
  const { data, error } = await supabase.functions.invoke<{ url: string }>('meta-start', {
    body: { business_id: businessId, return_to: returnTo },
  })
  if (error || !data?.url) return { status: 'error', reason: error?.message ?? 'start' }

  const res = await WebBrowser.openAuthSessionAsync(data.url, returnTo)
  if (res.type !== 'success') return { status: 'cancelled' }

  const { queryParams } = Linking.parse(res.url)
  const status = String(queryParams?.status ?? 'error')
  if (status === 'ok') {
    return { status: 'ok', pages: Number(queryParams?.pages ?? 0), instagram: Number(queryParams?.instagram ?? 0) }
  }
  if (status === 'cancelled') return { status: 'cancelled' }
  return { status: 'error', reason: String(queryParams?.reason ?? 'unknown') }
}
