// Post right now to a connected Facebook Page or Instagram account.
// POST { account_id, message, image_url? }  (Authorization: Bearer <user JWT>, Verify JWT ON)
//   Facebook: text only → /{page}/feed, with photo → /{page}/photos
//   Instagram: photo required → /{ig}/media then /{ig}/media_publish
// → { ok: true, post_id } or { ok: false, error }
// Every attempt is written to public.posts so the app can show history later.
import { createClient } from 'npm:@supabase/supabase-js@2'

import { GRAPH, anonKey, cors, decryptToken, env, serviceKey } from '../_shared/meta.ts'

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
}

async function graphPost<T>(path: string, params: Record<string, string>): Promise<T> {
  const res = await fetch(`${GRAPH}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params),
  })
  const body = await res.json()
  if (!res.ok || body.error) throw new Error(body.error?.error_user_msg ?? body.error?.message ?? `Graph error ${res.status}`)
  return body as T
}

// Instagram processes the photo before it can be published; wait until the container is ready.
async function waitForContainer(id: string, token: string) {
  for (let i = 0; i < 10; i++) {
    const url = new URL(`${GRAPH}/${id}`)
    url.searchParams.set('fields', 'status_code')
    url.searchParams.set('access_token', token)
    const r = await (await fetch(url)).json()
    if (r.status_code === 'FINISHED') return
    if (r.status_code === 'ERROR' || r.status_code === 'EXPIRED') throw new Error('Instagram could not process the photo')
    await new Promise((ok) => setTimeout(ok, 1500))
  }
  throw new Error('Instagram is still processing the photo. Try again in a minute.')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json(405, { ok: false, error: 'POST only' })

  let logId: string | null = null
  const admin = createClient(env('SUPABASE_URL'), serviceKey(), { auth: { persistSession: false } })

  try {
    const { account_id, message, image_url } = await req.json()
    const text = typeof message === 'string' ? message.trim() : ''
    const image = typeof image_url === 'string' && image_url.startsWith('https://') ? image_url : null
    if (typeof account_id !== 'string' || (!text && !image)) return json(400, { ok: false, error: 'account_id and a message or photo are required' })
    if (text.length > 2200) return json(400, { ok: false, error: 'Message is too long (2200 characters max)' })

    // As the signed-in user: Row Level Security proves this account is theirs.
    const asUser = createClient(env('SUPABASE_URL'), anonKey(), {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })
    const { data: userData } = await asUser.auth.getUser()
    if (!userData.user) return json(401, { ok: false, error: 'Not signed in' })
    const { data: mine } = await asUser.from('social_accounts').select('id').eq('id', account_id).maybeSingle()
    if (!mine) return json(403, { ok: false, error: 'Account not found' })

    // The token column is only readable with the service key.
    const { data: acc, error: accErr } = await admin
      .from('social_accounts')
      .select('id, business_id, owner_id, platform, external_id, page_id, token_encrypted, status')
      .eq('id', account_id)
      .single()
    if (accErr || !acc) throw accErr ?? new Error('Account not found')
    if (acc.status !== 'active') return json(409, { ok: false, error: 'This account needs to be connected again' })
    if (acc.platform === 'instagram' && !image) return json(400, { ok: false, error: 'Instagram needs a photo' })

    const { data: log } = await admin
      .from('posts')
      .insert({ business_id: acc.business_id, owner_id: acc.owner_id, account_id: acc.id, platform: acc.platform, message: text, image_url: image, status: 'publishing' })
      .select('id')
      .single()
    logId = log?.id ?? null

    const token = await decryptToken(acc.token_encrypted)
    let postId: string
    if (acc.platform === 'facebook') {
      const r = image
        ? await graphPost<{ id: string; post_id?: string }>(`/${acc.page_id}/photos`, { url: image, caption: text, access_token: token })
        : await graphPost<{ id: string }>(`/${acc.page_id}/feed`, { message: text, access_token: token })
      postId = ('post_id' in r && r.post_id) || r.id
    } else {
      const c = await graphPost<{ id: string }>(`/${acc.external_id}/media`, { image_url: image!, caption: text, access_token: token })
      await waitForContainer(c.id, token)
      const p = await graphPost<{ id: string }>(`/${acc.external_id}/media_publish`, { creation_id: c.id, access_token: token })
      postId = p.id
    }

    if (logId) await admin.from('posts').update({ status: 'published', external_post_id: postId, published_at: new Date().toISOString() }).eq('id', logId)
    return json(200, { ok: true, post_id: postId })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    console.error('meta-publish failed', msg)
    if (logId) await admin.from('posts').update({ status: 'failed', error: msg.slice(0, 500) }).eq('id', logId)
    return json(200, { ok: false, error: msg })
  }
})
