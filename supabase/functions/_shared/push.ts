// Phone notifications through Expo's push service (free, no key needed by default).
// Tokens that Expo says are gone (DeviceNotRegistered) are removed.
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2'

const PUSH_URL = 'https://exp.host/--/api/v2/push/send'

export async function notifyOwner(admin: SupabaseClient, ownerId: string, title: string, body: string, data: Record<string, string> = {}) {
  try {
    const { data: rows } = await admin.from('push_tokens').select('token').eq('owner_id', ownerId)
    const tokens = (rows ?? []).map((r: { token: string }) => r.token)
    if (!tokens.length) return
    const messages = tokens.slice(0, 100).map((to) => ({ to, title, body, data, channelId: 'default', priority: 'high' }))
    const res = await fetch(PUSH_URL, {
      method: 'POST',
      headers: { accept: 'application/json', 'content-type': 'application/json' },
      body: JSON.stringify(messages),
    })
    const out = await res.json().catch(() => null)
    const tickets: { status: string; details?: { error?: string } }[] = out?.data ?? []
    const gone = tokens.filter((_, i) => tickets[i]?.details?.error === 'DeviceNotRegistered')
    if (gone.length) await admin.from('push_tokens').delete().in('token', gone)
  } catch (e) {
    // A notification must never break posting.
    console.error('push failed', e instanceof Error ? e.message : String(e))
  }
}
