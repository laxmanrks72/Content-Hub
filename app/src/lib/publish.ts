// Posting now to Facebook / Instagram. The app uploads the photo to Storage (public link,
// because Instagram fetches it from a URL), then asks the meta-publish function to post.
import { supabase } from './supabase'

export type PublishResult = { ok: true; post_id: string } | { ok: false; error: string }

export async function uploadPhoto(userId: string, uri: string, mimeType = 'image/jpeg'): Promise<string> {
  const ext = mimeType === 'image/png' ? 'png' : 'jpg'
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const body = await (await fetch(uri)).arrayBuffer()
  const { error } = await supabase.storage.from('post-media').upload(path, body, { contentType: mimeType })
  if (error) throw error
  return supabase.storage.from('post-media').getPublicUrl(path).data.publicUrl
}

export async function publishNow(accountId: string, message: string, imageUrl: string | null): Promise<PublishResult> {
  const { data, error } = await supabase.functions.invoke<PublishResult>('meta-publish', {
    body: { account_id: accountId, message, image_url: imageUrl },
  })
  if (error || !data) return { ok: false, error: error?.message ?? 'No answer from the server' }
  return data
}

export type Caption = { text: string; hashtags: string[] }
export type CaptionResult = { ok: true; captions: Caption[] } | { ok: false; error: string }

/** AI captions from one line and/or a photo (ai-caption function, Claude Haiku). */
export async function generateCaptions(businessId: string, idea: string, imageUrl: string | null, lang: 'ne' | 'en'): Promise<CaptionResult> {
  const { data, error } = await supabase.functions.invoke<CaptionResult>('ai-caption', {
    body: { business_id: businessId, idea, image_url: imageUrl, lang },
  })
  if (error || !data) return { ok: false, error: error?.message ?? 'No answer from the server' }
  return data
}
