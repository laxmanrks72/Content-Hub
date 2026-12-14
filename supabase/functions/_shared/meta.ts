// Shared helpers for the Meta (Facebook + Instagram) connect flow.
// Secrets (Supabase > Edge Functions > Secrets):
//   META_APP_ID           Meta app id (not secret, but kept here so it lives in one place)
//   META_APP_SECRET       Meta app secret
//   TOKEN_ENCRYPTION_KEY  32 random bytes, base64. Encrypts stored tokens and signs the OAuth state.
// Optional: META_GRAPH_VERSION (default v26.0)

export const GRAPH_VERSION = Deno.env.get('META_GRAPH_VERSION') ?? 'v26.0'
export const GRAPH = `https://graph.facebook.com/${GRAPH_VERSION}`

/** Permissions we ask for. Pages: list, read, post. Instagram (via the Page): read, publish. */
export const META_SCOPES = [
  'pages_show_list',
  'pages_read_engagement',
  'pages_manage_posts',
  'instagram_basic',
  'instagram_content_publish',
  'business_management',
]

export function env(name: string): string {
  const v = Deno.env.get(name)
  if (!v) throw new Error(`Missing secret ${name}`)
  return v
}

export function callbackUrl(): string {
  return `${env('SUPABASE_URL')}/functions/v1/meta-callback`
}

/** Only send people back into our own app (prevents open redirects). */
export function isAllowedReturn(url: string): boolean {
  return /^(contenthub|exp|exps):\/\//.test(url)
}

// ---------- base64url ----------
const enc = new TextEncoder()
const dec = new TextDecoder()

function b64url(bytes: Uint8Array): string {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
function fromB64url(s: string): Uint8Array {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4))
  return Uint8Array.from(b, (c) => c.charCodeAt(0))
}

// ---------- keys (two separate keys derived from TOKEN_ENCRYPTION_KEY) ----------
async function baseKey() {
  const raw = Uint8Array.from(atob(env('TOKEN_ENCRYPTION_KEY')), (c) => c.charCodeAt(0))
  if (raw.length < 32) throw new Error('TOKEN_ENCRYPTION_KEY must be at least 32 bytes (base64)')
  return crypto.subtle.importKey('raw', raw, 'HKDF', false, ['deriveKey'])
}
async function derive(info: string, alg: AesKeyGenParams | HmacImportParams, usages: KeyUsage[]) {
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: enc.encode('content-hub'), info: enc.encode(info) },
    await baseKey(),
    alg,
    false,
    usages,
  )
}
const aesKey = () => derive('token-encryption-v1', { name: 'AES-GCM', length: 256 }, ['encrypt', 'decrypt'])
const hmacKey = () => derive('oauth-state-v1', { name: 'HMAC', hash: 'SHA-256', length: 256 }, ['sign', 'verify'])

// ---------- token encryption ----------
export async function encryptToken(plain: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(), enc.encode(plain)))
  return `v1.${b64url(iv)}.${b64url(ct)}`
}

export async function decryptToken(stored: string): Promise<string> {
  const [v, iv, ct] = stored.split('.')
  if (v !== 'v1' || !iv || !ct) throw new Error('Unknown token format')
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64url(iv) }, await aesKey(), fromB64url(ct))
  return dec.decode(pt)
}

// ---------- signed OAuth state ----------
export type OAuthState = { u: string; b: string; r: string; exp: number; n: string }

export async function signState(s: Omit<OAuthState, 'exp' | 'n'>, ttlSeconds = 600): Promise<string> {
  const body: OAuthState = { ...s, exp: Math.floor(Date.now() / 1000) + ttlSeconds, n: b64url(crypto.getRandomValues(new Uint8Array(9))) }
  const payload = b64url(enc.encode(JSON.stringify(body)))
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', await hmacKey(), enc.encode(payload)))
  return `${payload}.${b64url(sig)}`
}

export async function verifyState(state: string): Promise<OAuthState | null> {
  const [payload, sig] = state.split('.')
  if (!payload || !sig) return null
  const ok = await crypto.subtle.verify('HMAC', await hmacKey(), fromB64url(sig), enc.encode(payload))
  if (!ok) return null
  const s = JSON.parse(dec.decode(fromB64url(payload))) as OAuthState
  if (s.exp < Date.now() / 1000) return null
  return s
}

// ---------- Graph API ----------
export async function graphGet<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(path.startsWith('http') ? path : `${GRAPH}${path}`)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  const res = await fetch(url)
  const json = await res.json()
  if (!res.ok || json.error) throw new Error(json.error?.message ?? `Graph error ${res.status}`)
  return json as T
}

export const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

// Supabase provides these to every Edge Function. Newer projects may only have the new key names.
export const anonKey = () => Deno.env.get('SUPABASE_ANON_KEY') ?? env('SUPABASE_PUBLISHABLE_KEY')
export const serviceKey = () => Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? env('SUPABASE_SECRET_KEY')
