// Sends scheduled posts whose time has come. Called every 5 minutes by pg_cron (see the
// 20261214060000_scheduling migration). Verify JWT is OFF: calling it early or often is harmless,
// because it only ever sends posts that are already due, and each post is claimed atomically
// (scheduled → publishing) so two runs can never send the same post twice.
import { createClient } from 'npm:@supabase/supabase-js@2'

import { env, serviceKey } from '../_shared/meta.ts'
import { sendPostRow } from '../_shared/publish.ts'
import { notifyOwner } from '../_shared/push.ts'

const BATCH = 20

Deno.serve(async () => {
  const admin = createClient(env('SUPABASE_URL'), serviceKey(), { auth: { persistSession: false } })
  const { data: due, error } = await admin
    .from('posts')
    .select('id')
    .eq('status', 'scheduled')
    .lte('scheduled_for', new Date().toISOString())
    .order('scheduled_for')
    .limit(BATCH)
  if (error) {
    console.error('publish-due: query failed', error.message)
    return new Response(JSON.stringify({ ok: false }), { status: 500 })
  }

  let sent = 0
  let failed = 0
  for (const { id } of due ?? []) {
    // Claim it: only one run wins this update.
    const { data: claimed } = await admin
      .from('posts')
      .update({ status: 'publishing' })
      .eq('id', id)
      .eq('status', 'scheduled')
      .select('id, owner_id, platform, account_id, message, image_url, attempts')
      .maybeSingle()
    if (!claimed) continue
    const r = await sendPostRow(admin, claimed, { retry: true })
    const where = claimed.platform === 'instagram' ? 'Instagram' : 'Facebook'
    const preview = (claimed.message || '').slice(0, 80)
    if (r.ok) {
      sent++
      await notifyOwner(admin, claimed.owner_id, `✅ ${where} मा पोस्ट भयो`, preview, { post_id: claimed.id })
    } else {
      failed++
      // Only tell the owner once it has really given up.
      if (!r.retrying) await notifyOwner(admin, claimed.owner_id, `⚠️ ${where} मा पोस्ट हुन सकेन`, 'App खोलेर फेरि पोस्ट गर्नुहोस्।', { post_id: claimed.id })
    }
  }
  return new Response(JSON.stringify({ ok: true, sent, failed }), { headers: { 'Content-Type': 'application/json' } })
})
