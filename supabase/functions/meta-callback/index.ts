// Step 2: Facebook sends the person back here after they approve (Verify JWT OFF —
// Facebook can't send a Supabase token; the signed `state` proves who started it).
// We swap the code for tokens, save each Page (and its Instagram account) with the Page
// token encrypted, then send the person back into the app.
import { createClient } from 'npm:@supabase/supabase-js@2'

import { META_SCOPES, callbackUrl, encryptToken, env, graphGet, serviceKey, verifyState } from '../_shared/meta.ts'

type Page = {
  id: string
  name: string
  access_token: string
  picture?: { data?: { url?: string } }
  instagram_business_account?: { id: string; username?: string; profile_picture_url?: string }
}

function back(returnTo: string, params: Record<string, string>) {
  const url = new URL(returnTo)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  return new Response(null, { status: 302, headers: { Location: url.toString() } })
}

Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams
  const state = await verifyState(q.get('state') ?? '').catch(() => null)
  if (!state) return new Response('This link has expired. Please go back to the app and try again.', { status: 400 })

  if (q.get('error')) return back(state.r, { status: 'cancelled' })
  const code = q.get('code')
  if (!code) return back(state.r, { status: 'error', reason: 'no_code' })

  try {
    const appId = env('META_APP_ID')
    const secret = env('META_APP_SECRET')

    // 1) code → short-lived user token → long-lived user token (Page tokens from it don't expire)
    const short = await graphGet<{ access_token: string }>('/oauth/access_token', {
      client_id: appId, client_secret: secret, redirect_uri: callbackUrl(), code,
    })
    const long = await graphGet<{ access_token: string }>('/oauth/access_token', {
      grant_type: 'fb_exchange_token', client_id: appId, client_secret: secret, fb_exchange_token: short.access_token,
    })

    // 2) which permissions were actually granted
    const perms = await graphGet<{ data: { permission: string; status: string }[] }>('/me/permissions', { access_token: long.access_token })
    const granted = perms.data.filter((p) => p.status === 'granted').map((p) => p.permission)
    const scopes = META_SCOPES.filter((s) => granted.includes(s))

    // 3) the Pages the person allowed, with their linked Instagram business account
    const pages = await graphGet<{ data: Page[] }>('/me/accounts', {
      access_token: long.access_token,
      fields: 'id,name,access_token,picture{url},instagram_business_account{id,username,profile_picture_url}',
      limit: '100',
    })
    if (!pages.data.length) return back(state.r, { status: 'error', reason: 'no_pages' })

    const rows = []
    for (const p of pages.data) {
      const token = await encryptToken(p.access_token)
      rows.push({
        business_id: state.b, owner_id: state.u, platform: 'facebook', external_id: p.id, page_id: p.id,
        name: p.name, username: null, picture_url: p.picture?.data?.url ?? null, token_encrypted: token, scopes, status: 'active',
      })
      const ig = p.instagram_business_account
      if (ig) {
        rows.push({
          business_id: state.b, owner_id: state.u, platform: 'instagram', external_id: ig.id, page_id: p.id,
          name: ig.username ?? p.name, username: ig.username ?? null, picture_url: ig.profile_picture_url ?? null,
          token_encrypted: token, scopes, status: 'active',
        })
      }
    }

    const admin = createClient(env('SUPABASE_URL'), serviceKey(), { auth: { persistSession: false } })
    // Make sure the business still belongs to the person who started this.
    const { data: biz } = await admin.from('businesses').select('id').eq('id', state.b).eq('owner_id', state.u).maybeSingle()
    if (!biz) return back(state.r, { status: 'error', reason: 'business' })

    const { error } = await admin.from('social_accounts').upsert(rows, { onConflict: 'business_id,platform,external_id' })
    if (error) throw error

    return back(state.r, {
      status: 'ok',
      pages: String(pages.data.length),
      instagram: String(rows.filter((r) => r.platform === 'instagram').length),
    })
  } catch (e) {
    console.error('meta-callback failed', e)
    return back(state.r, { status: 'error', reason: 'exchange' })
  }
})
