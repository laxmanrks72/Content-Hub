// AI captions (weeks 6–7): turn one line (and optionally a photo) into ready-to-post captions.
// POST { business_id, idea, image_url?, lang: 'ne' | 'en' }  (Authorization: Bearer <user JWT>, Verify JWT ON)
// → { ok: true, captions: [{ text, hashtags[] }] } or { ok: false, error }
// Secret: ANTHROPIC_API_KEY (Supabase > Edge Functions > Secrets). Never in the app.
import Anthropic from 'npm:@anthropic-ai/sdk'
import { zodOutputFormat } from 'npm:@anthropic-ai/sdk/helpers/zod'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { z } from 'npm:zod'

import { anonKey, cors, env } from '../_shared/meta.ts'

// Captions are short, high-volume and cost-sensitive: Haiku, as planned in the book.
const MODEL = Deno.env.get('CAPTION_MODEL') ?? 'claude-haiku-5-5'

const Captions = z.object({
  captions: z.array(
    z.object({
      text: z.string(),
      hashtags: z.array(z.string()),
    }),
  ),
})

const TONES: Record<string, string> = {
  friendly: 'warm and friendly, like a neighbour talking',
  formal: 'polite and professional',
  fun: 'playful and lively, light emoji use',
}

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json(405, { ok: false, error: 'POST only' })

  try {
    const { business_id, idea, image_url, lang } = await req.json()
    const line = typeof idea === 'string' ? idea.trim().slice(0, 500) : ''
    const image = typeof image_url === 'string' && image_url.startsWith('https://') ? image_url : null
    if (typeof business_id !== 'string' || (!line && !image)) return json(400, { ok: false, error: 'business_id and an idea or photo are required' })
    const nepali = lang !== 'en'

    // Read the business as the signed-in user, so Row Level Security proves it is theirs.
    const asUser = createClient(env('SUPABASE_URL'), anonKey(), {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })
    const { data: biz } = await asUser
      .from('businesses')
      .select('name, type, district, about, brand')
      .eq('id', business_id)
      .maybeSingle()
    if (!biz) return json(403, { ok: false, error: 'Business not found' })

    const tone = TONES[(biz.brand as { tone?: string } | null)?.tone ?? 'friendly'] ?? TONES.friendly
    const system = [
      'You write Facebook and Instagram captions for small businesses in Nepal.',
      `Business: ${biz.name} (${biz.type})${biz.district ? `, ${biz.district} district` : ''}.`,
      biz.about ? `About the business: ${biz.about}` : '',
      `Tone: ${tone}.`,
      nepali
        ? 'Write in simple, natural Nepali (Devanagari) that a shop owner would say. English brand or product names may stay in English.'
        : 'Write in simple, natural English.',
      'Write 3 different captions. Each is 1 to 4 short sentences and ends with a clear call to action (visit, call, message).',
      'Only state facts given by the owner or visible in the photo. Never invent prices, discounts, dates or phone numbers.',
      'Give 3 to 6 relevant hashtags per caption, each starting with #, mixing Nepali and English where natural.',
    ]
      .filter(Boolean)
      .join('\n')

    const content: Anthropic.ContentBlockParam[] = []
    if (image) content.push({ type: 'image', source: { type: 'url', url: image } })
    content.push({ type: 'text', text: line ? `Post idea from the owner: ${line}` : 'Write captions for this photo.' })

    const client = new Anthropic({ apiKey: env('ANTHROPIC_API_KEY') })
    const response = await client.messages.parse({
      model: MODEL,
      max_tokens: 4000,
      system,
      output_config: { effort: 'low', format: zodOutputFormat(Captions) },
      messages: [{ role: 'user', content }],
    })

    if (response.stop_reason === 'refusal') return json(200, { ok: false, error: 'refused' })
    const parsed = response.parsed_output
    if (!parsed || !parsed.captions.length) return json(200, { ok: false, error: 'no_captions' })

    const captions = parsed.captions.slice(0, 3).map((c) => ({
      text: c.text.trim(),
      hashtags: c.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`).replace(/\s+/g, '')).slice(0, 6),
    }))
    return json(200, { ok: true, captions })
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) {
      console.error('ai-caption: bad or missing ANTHROPIC_API_KEY')
      return json(200, { ok: false, error: 'ai_key' })
    }
    if (e instanceof Anthropic.RateLimitError) return json(200, { ok: false, error: 'busy' })
    if (e instanceof Anthropic.APIError) {
      console.error('ai-caption API error', e.status, e.message)
      return json(200, { ok: false, error: 'ai_error' })
    }
    const msg = e instanceof Error ? e.message : String(e)
    console.error('ai-caption failed', msg)
    return json(200, { ok: false, error: msg.includes('ANTHROPIC_API_KEY') ? 'ai_key' : 'server' })
  }
})
