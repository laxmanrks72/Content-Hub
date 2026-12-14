// Sending one post to Facebook or Instagram. Used by meta-publish (post now) and publish-due (scheduled).
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2'

import { GRAPH, decryptToken } from './meta.ts'

export type Account = {
  id: string
  business_id: string
  owner_id: string
  platform: 'facebook' | 'instagram'
  external_id: string
  page_id: string
  token_encrypted: string
  status: string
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

/** Posts to the network and returns the network's post id. Throws with a readable message. */
export async function sendToNetwork(acc: Account, text: string, image: string | null): Promise<string> {
  if (acc.status !== 'active') throw new Error('This account needs to be connected again')
  if (acc.platform === 'instagram' && !image) throw new Error('Instagram needs a photo')
  const token = await decryptToken(acc.token_encrypted)
  if (acc.platform === 'facebook') {
    if (image) {
      const r = await graphPost<{ id: string; post_id?: string }>(`/${acc.page_id}/photos`, { url: image, caption: text, access_token: token })
      return r.post_id ?? r.id
    }
    const r = await graphPost<{ id: string }>(`/${acc.page_id}/feed`, { message: text, access_token: token })
    return r.id
  }
  const c = await graphPost<{ id: string }>(`/${acc.external_id}/media`, { image_url: image!, caption: text, access_token: token })
  await waitForContainer(c.id, token)
  const p = await graphPost<{ id: string }>(`/${acc.external_id}/media_publish`, { creation_id: c.id, access_token: token })
  return p.id
}

export const ACCOUNT_COLUMNS = 'id, business_id, owner_id, platform, external_id, page_id, token_encrypted, status'

const MAX_ATTEMPTS = 3
const RETRY_AFTER_MIN = 10

/** Sends a posts row that is already marked 'publishing', then records the result.
 *  With retry (scheduled posts), a failure goes back in the queue 10 minutes later,
 *  up to 3 tries in all, unless the account is gone (that will not fix itself). */
export async function sendPostRow(
  admin: SupabaseClient,
  post: { id: string; account_id: string | null; message: string; image_url: string | null; attempts?: number },
  opts: { retry?: boolean } = {},
): Promise<{ ok: true; post_id: string } | { ok: false; error: string; retrying: boolean }> {
  try {
    if (!post.account_id) throw new Error('The account was removed')
    const { data: acc, error } = await admin.from('social_accounts').select(ACCOUNT_COLUMNS).eq('id', post.account_id).single()
    if (error || !acc) throw new Error('The account was removed')
    const postId = await sendToNetwork(acc as Account, post.message, post.image_url)
    await admin.from('posts').update({ status: 'published', external_post_id: postId, published_at: new Date().toISOString(), error: null }).eq('id', post.id)
    return { ok: true, post_id: postId }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    const attempts = (post.attempts ?? 0) + 1
    const retrying = !!opts.retry && attempts < MAX_ATTEMPTS && !/account was removed/i.test(msg)
    if (retrying) {
      const next = new Date(Date.now() + RETRY_AFTER_MIN * 60_000).toISOString()
      await admin.from('posts').update({ status: 'scheduled', scheduled_for: next, attempts, error: msg.slice(0, 500) }).eq('id', post.id)
    } else {
      await admin.from('posts').update({ status: 'failed', attempts, error: msg.slice(0, 500) }).eq('id', post.id)
    }
    return { ok: false, error: msg, retrying }
  }
}
