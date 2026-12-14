// Supabase "Send SMS Hook": Supabase Auth calls this function whenever a phone OTP
// must be sent, and we pass it on to Sparrow SMS (Nepal).
// Docs: https://supabase.com/docs/guides/auth/auth-hooks/send-sms-hook
//
// Secrets (Dashboard > Edge Functions > Secrets), never in git:
//   SEND_SMS_HOOK_SECRET  the "v1,whsec_..." value shown when you enable the hook
//   SPARROW_TOKEN         token from Sparrow SMS
//   SPARROW_FROM          sender identity approved by Sparrow (e.g. "InfoAlert" or your own)
// Deploy with "Verify JWT" turned OFF: Supabase Auth signs the request with the hook secret instead.
import { Webhook } from 'https://esm.sh/standardwebhooks@1.0.0'

const SPARROW_URL = Deno.env.get('SPARROW_URL') ?? 'http://api.sparrowsms.com/v2/sms/'

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function hookError(status: number, message: string) {
  return json(status, { error: { http_code: status, message } })
}

// Supabase stores phones without "+", e.g. "9779812345678". Sparrow wants the 10-digit local number.
function toNepalLocal(phone: string): string | null {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 13 && digits.startsWith('977')) return digits.slice(3)
  if (digits.length === 10 && digits.startsWith('9')) return digits
  return null
}

Deno.serve(async (req) => {
  const secret = Deno.env.get('SEND_SMS_HOOK_SECRET')
  const token = Deno.env.get('SPARROW_TOKEN')
  const from = Deno.env.get('SPARROW_FROM')
  if (!secret || !token || !from) return hookError(500, 'SMS hook is not configured')

  let user: { phone: string }
  let sms: { otp: string }
  try {
    const payload = await req.text()
    const wh = new Webhook(secret.replace('v1,whsec_', ''))
    ;({ user, sms } = wh.verify(payload, Object.fromEntries(req.headers)) as { user: { phone: string }; sms: { otp: string } })
  } catch {
    return hookError(401, 'Invalid hook signature')
  }

  const to = toNepalLocal(user.phone)
  if (!to) return hookError(400, 'SMS login works only for Nepal numbers for now. Please use Google sign-in.')

  const text = `Content Hub code: ${sms.otp}\nयो कोड कसैलाई नदिनुहोस्।`
  const res = await fetch(SPARROW_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ token, from, to, text }),
  })
  const out = await res.json().catch(() => ({}))
  if (!res.ok || (out.response_code && out.response_code !== 200)) {
    console.error('Sparrow SMS failed', res.status, out)
    return hookError(502, 'Could not send the SMS. Please try again.')
  }
  return json(200, {})
})
