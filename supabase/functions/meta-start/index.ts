// Step 1 of "Connect Facebook & Instagram": the signed-in app asks for the Facebook login URL.
// POST { business_id, return_to }  (Authorization: Bearer <user JWT>, Verify JWT ON)
// → { url } to open in the in-app browser.
import { createClient } from 'npm:@supabase/supabase-js@2'

import { META_SCOPES, anonKey, callbackUrl, cors, env, isAllowedReturn, signState } from '../_shared/meta.ts'

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json(405, { error: 'POST only' })

  try {
    const { business_id, return_to } = await req.json()
    if (typeof business_id !== 'string' || typeof return_to !== 'string' || !isAllowedReturn(return_to)) {
      return json(400, { error: 'business_id and a valid return_to are required' })
    }

    // Act as the signed-in user, so Row Level Security checks they own this business.
    const supabase = createClient(env('SUPABASE_URL'), anonKey(), {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })
    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user
    if (!user) return json(401, { error: 'Not signed in' })

    const { data: biz } = await supabase.from('businesses').select('id').eq('id', business_id).maybeSingle()
    if (!biz) return json(403, { error: 'Business not found' })

    const state = await signState({ u: user.id, b: business_id, r: return_to })
    const url = new URL(`https://www.facebook.com/${Deno.env.get('META_GRAPH_VERSION') ?? 'v26.0'}/dialog/oauth`)
    url.searchParams.set('client_id', env('META_APP_ID'))
    url.searchParams.set('redirect_uri', callbackUrl())
    url.searchParams.set('state', state)
    url.searchParams.set('response_type', 'code')
    url.searchParams.set('scope', META_SCOPES.join(','))
    return json(200, { url: url.toString() })
  } catch (e) {
    console.error('meta-start failed', e)
    return json(500, { error: 'Could not start Facebook login' })
  }
})
