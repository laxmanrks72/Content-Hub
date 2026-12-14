// Post to a connected Facebook Page or Instagram account, now or later.
// POST { account_id, message, image_url?, scheduled_for? }  (Authorization: Bearer <user JWT>, Verify JWT ON)
//   Facebook: text only → /{page}/feed, with photo → /{page}/photos
//   Instagram: photo required → /{ig}/media then /{ig}/media_publish
//   scheduled_for (ISO time, at least 2 minutes ahead): saved as 'scheduled'; publish-due sends it.
// → { ok: true, post_id } | { ok: true, scheduled: true, id } | { ok: false, error }
// Every post is a row in public.posts so the app can show history.
import { createClient } from 'npm:@supabase/supabase-js@2'

import { anonKey, cors, env, serviceKey } from '../_shared/meta.ts'
import { ACCOUNT_COLUMNS, sendPostRow } from '../_shared/publish.ts'

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
}

const MAX_AHEAD_MS = 60 * 24 * 60 * 60 * 1000 // 60 days

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json(405, { ok: false, error: 'POST only' })

  const admin = createClient(env('SUPABASE_URL'), serviceKey(), { auth: { persistSession: false } })

  try {
    const { account_id, message, image_url, scheduled_for } = await req.json()
    const text = typeof message === 'string' ? message.trim() : ''
    const image = typeof image_url === 'string' && image_url.startsWith('https://') ? image_url : null
    if (typeof account_id !== 'string' || (!text && !image)) return json(400, { ok: false, error: 'account_id and a message or photo are required' })
    if (text.length > 2200) return json(400, { ok: false, error: 'Message is too long (2200 characters max)' })

    let when: Date | null = null
    if (scheduled_for != null) {
      when = new Date(String(scheduled_for))
      const ahead = when.getTime() - Date.now()
      if (isNaN(ahead) || ahead < 2 * 60 * 1000 || ahead > MAX_AHEAD_MS) return json(400, { ok: false, error: 'Pick a time between a few minutes and 60 days from now' })
    }

    // As the signed-in user: Row Level Security proves this account is theirs.
    const asUser = createClient(env('SUPABASE_URL'), anonKey(), {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })
    const { data: userData } = await asUser.auth.getUser()
    if (!userData.user) return json(401, { ok: false, error: 'Not signed in' })
    const { data: mine } = await asUser.from('social_accounts').select('id').eq('id', account_id).maybeSingle()
    if (!mine) return json(403, { ok: false, error: 'Account not found' })

    const { data: acc, error: accErr } = await admin.from('social_accounts').select(ACCOUNT_COLUMNS).eq('id', account_id).single()
    if (accErr || !acc) throw accErr ?? new Error('Account not found')
    if (acc.status !== 'active') return json(409, { ok: false, error: 'This account needs to be connected again' })
    if (acc.platform === 'instagram' && !image) return json(400, { ok: false, error: 'Instagram needs a photo' })

    const { data: row, error: insErr } = await admin
      .from('posts')
      .insert({
        business_id: acc.business_id,
        owner_id: acc.owner_id,
        account_id: acc.id,
        platform: acc.platform,
        message: text,
        image_url: image,
        status: when ? 'scheduled' : 'publishing',
        scheduled_for: when?.toISOString() ?? null,
      })
      .select('id, account_id, message, image_url')
      .single()
    if (insErr || !row) throw insErr ?? new Error('Could not save the post')

    if (when) return json(200, { ok: true, scheduled: true, id: row.id })
    return json(200, await sendPostRow(admin, row))
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('meta-publish failed', msg)
    return json(200, { ok: false, error: msg })
  }
})
