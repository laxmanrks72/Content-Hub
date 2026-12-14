// Posting now to Facebook / Instagram. The app uploads the photo to Storage (public link,
// because Instagram fetches it from a URL), then asks the meta-publish function to post.
import { supabase } from './supabase'

export type PublishResult = { ok: true; post_id?: string; scheduled?: boolean } | { ok: false; error: string }

export async function uploadPhoto(userId: string, uri: string, mimeType = 'image/jpeg'): Promise<string> {
  const ext = mimeType === 'image/png' ? 'png' : 'jpg'
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const body = await (await fetch(uri)).arrayBuffer()
  const { error } = await supabase.storage.from('post-media').upload(path, body, { contentType: mimeType })
  if (error) throw error
  return supabase.storage.from('post-media').getPublicUrl(path).data.publicUrl
}

/** Posts now, or saves it for later when scheduledFor is given (publish-due sends it). */
export async function publishNow(accountId: string, message: string, imageUrl: string | null, scheduledFor?: Date | null): Promise<PublishResult> {
  const { data, error } = await supabase.functions.invoke<PublishResult>('meta-publish', {
    body: { account_id: accountId, message, image_url: imageUrl, scheduled_for: scheduledFor ? scheduledFor.toISOString() : null },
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

export type Post = {
  id: string
  platform: 'facebook' | 'instagram'
  message: string
  image_url: string | null
  status: 'scheduled' | 'publishing' | 'published' | 'failed'
  scheduled_for: string | null
  published_at: string | null
  created_at: string
  error: string | null
}

export async function listPosts(businessId: string): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('id, platform, message, image_url, status, scheduled_for, published_at, created_at, error')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) throw error
  return (data ?? []) as Post[]
}

/** Cancel a post that has not gone out yet. */
export async function cancelPost(id: string) {
  const { error } = await supabase.from('posts').delete().eq('id', id).eq('status', 'scheduled')
  if (error) throw error
}
