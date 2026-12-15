// Create: write a post, add a photo, pick where it goes, post now or at a set time.
// AI captions need the ANTHROPIC_API_KEY secret and the ai-caption function; until then the
// button writes SAMPLE captions (lib/demo-data sampleCaptions) so the flow can be tried (AI_CAPTIONS_READY). Approval queue (weeks 10–11) builds on this later.
import { Image } from 'expo-image'
import * as ImagePicker from 'expo-image-picker'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { useCallback, useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import { CreateTiles, type CreateFlow } from '@/components/create-tiles'
import { Chip, Field } from '@/components/onboarding-ui'
import { PlatformPreview } from '@/components/platform-preview'
import { Button, ErrorText, Screen } from '@/components/ui'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { sampleCaptions } from '@/lib/demo-data'
import { useLang } from '@/lib/lang'
import { generateCaptions, publishNow, uploadPhoto, type Caption } from '@/lib/publish'
import { listAccounts, type SocialAccount } from '@/lib/social'

/** Flip to true once ANTHROPIC_API_KEY is set and ai-caption is deployed (ships as an update). */
const AI_CAPTIONS_READY = false

type Photo = { uri: string; mimeType: string; url?: string }

// Simple time choices instead of a date picker (no new native module, works for Simple mode too).
type When = { id: string; at: Date | null; en: string; ne: string }
function whenOptions(now = new Date()): When[] {
  const at = (days: number, hour: number) => {
    const d = new Date(now)
    d.setDate(d.getDate() + days)
    d.setHours(hour, 0, 0, 0)
    return d
  }
  const opts: When[] = [
    { id: 'now', at: null, en: 'Now', ne: 'अहिले' },
    { id: 't-18', at: at(0, 18), en: 'Today 6 PM', ne: 'आज बेलुका ६ बजे' },
    { id: 'n-9', at: at(1, 9), en: 'Tomorrow 9 AM', ne: 'भोलि बिहान ९ बजे' },
    { id: 'n-18', at: at(1, 18), en: 'Tomorrow 6 PM', ne: 'भोलि बेलुका ६ बजे' },
    { id: 'p-9', at: at(2, 9), en: 'Day after 9 AM', ne: 'पर्सि बिहान ९ बजे' },
  ]
  // Drop times that are already (almost) past.
  return opts.filter((o) => !o.at || o.at.getTime() - now.getTime() > 10 * 60 * 1000)
}
type Outcome = { account: SocialAccount; ok: boolean; scheduled?: boolean; error?: string }

export default function Create() {
  const { tx, lang } = useLang()
  const { session, business } = useAuth()
  const [accounts, setAccounts] = useState<SocialAccount[] | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  const [text, setText] = useState('')
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [outcomes, setOutcomes] = useState<Outcome[] | null>(null)
  const [ideas, setIdeas] = useState<Caption[] | null>(null)
  const [thinking, setThinking] = useState(false)
  const [sample, setSample] = useState(false)
  const [whenId, setWhenId] = useState('now')
  // null = the tiles landing; 'photo' / 'line' = the composer.
  const [flow, setFlow] = useState<'photo' | 'line' | null>(null)
  // An offer made on the Offer screen comes back here as text + a photo of the card.
  const back = useLocalSearchParams<{ offerText?: string; offerPhoto?: string }>()
  useFocusEffect(
    useCallback(() => {
      if (!back.offerText && !back.offerPhoto) return
      if (back.offerText) setText(back.offerText)
      if (back.offerPhoto) setPhoto({ uri: back.offerPhoto, mimeType: 'image/jpeg' })
      setFlow('photo')
      setOutcomes(null)
      router.setParams({ offerText: undefined, offerPhoto: undefined })
    }, [back.offerText, back.offerPhoto]),
  )
  const whens = whenOptions()
  const when = whens.find((w) => w.id === whenId) ?? whens[0]

  useFocusEffect(
    useCallback(() => {
      if (!business) return
      listAccounts(business.id)
        .then((list) => {
          const active = list.filter((a) => a.status === 'active')
          setAccounts(active)
          setPicked((prev) => prev.filter((id) => active.some((a) => a.id === id)))
        })
        .catch((e) => setError(e instanceof Error ? e.message : String(e)))
    }, [business]),
  )

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  const pickPhoto = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: false })
    if (r.canceled || !r.assets[0]) return
    const a = r.assets[0]
    setPhoto({ uri: a.uri, mimeType: a.mimeType === 'image/png' ? 'image/png' : 'image/jpeg' })
  }

  // Upload once; the same public link is used for AI captions and for posting.
  const photoUrl = async (): Promise<string | null> => {
    if (!photo || !session) return null
    if (photo.url) return photo.url
    const url = await uploadPhoto(session.user.id, photo.uri, photo.mimeType)
    setPhoto((p) => (p && p.uri === photo.uri ? { ...p, url } : p))
    return url
  }

  const askAi = async () => {
    if (!business) return
    setThinking(true)
    setError(null)
    setIdeas(null)
    setSample(false)
    const fallback = () => {
      setIdeas(sampleCaptions(text, business.name, lang))
      setSample(true)
    }
    if (!AI_CAPTIONS_READY) {
      setTimeout(() => {
        fallback()
        setThinking(false)
      }, 900)
      return
    }
    try {
      const r = await generateCaptions(business.id, text, await photoUrl(), lang)
      if (r.ok) setIdeas(r.captions)
      else if (r.error === 'ai_key') fallback()
      else
        setError(
          r.error === 'ai_key'
            ? tx('AI is not set up yet (API key missing).', 'AI अझै सेटअप भएको छैन (API key छैन)।')
            : r.error === 'busy'
              ? tx('AI is busy. Try again in a minute.', 'AI व्यस्त छ। एक मिनेटपछि फेरि प्रयास गर्नुहोस्।')
              : tx(`Could not write captions (${r.error}).`, `caption लेख्न सकिएन (${r.error})।`),
        )
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setThinking(false)
    }
  }

  const pickIdea = (c: Caption) => {
    setText(c.hashtags.length ? `${c.text}\n\n${c.hashtags.join(' ')}` : c.text)
    setIdeas(null)
  }

  const chosen = (accounts ?? []).filter((a) => picked.includes(a.id))
  const needsPhoto = chosen.some((a) => a.platform === 'instagram') && !photo
  const canPost = chosen.length > 0 && (text.trim().length > 0 || !!photo) && !needsPhoto

  const post = async () => {
    if (!session) return
    setBusy(true)
    setError(null)
    setOutcomes(null)
    try {
      const imageUrl = await photoUrl()
      const results: Outcome[] = []
      for (const a of chosen) {
        const r = await publishNow(a.id, text, imageUrl, when.at)
        results.push(r.ok ? { account: a, ok: true, scheduled: !!r.scheduled } : { account: a, ok: false, error: r.error })
      }
      setOutcomes(results)
      if (results.every((r) => r.ok)) {
        setText('')
        setPhoto(null)
        setWhenId('now')
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const open = (f: CreateFlow) => {
    if (f === 'offer') router.navigate('/offer')
    else if (f === 'template') router.navigate('/template')
    else if (f === 'photo') {
      setFlow('photo')
      if (!photo) pickPhoto()
    } else if (f === 'line') setFlow('line')
    else if (f === 'idea') router.navigate('/ideas')
    else router.navigate({ pathname: '/studio/[kind]', params: { kind: f } })
  }

  const label = (a: SocialAccount) => (a.platform === 'instagram' ? `Instagram @${a.username ?? a.name}` : `Facebook · ${a.name}`)

  return (
    <Screen style={{ backgroundColor: Colors.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ gap: Space.md, paddingBottom: Space.xl }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={[Type.h1, { color: Colors.ink, paddingTop: Space.lg }]} accessibilityRole="header">
            {tx('Create a post', 'पोस्ट बनाउनुहोस्')}
          </Text>

          {accounts !== null && accounts.length === 0 ? (
            <View style={styles.card}>
              <Text style={[Type.body, { color: Colors.ink }]}>{tx('Connect your Facebook Page first.', 'पहिले आफ्नो Facebook पेज जोड्नुहोस्।')}</Text>
              <Button label={tx('Go to Hub', 'Hub मा जानुहोस्')} onPress={() => router.navigate('/hub')} style={{ marginTop: Space.md }} />
            </View>
          ) : (
            flow === null ? (
              <CreateTiles color={business?.brand?.colors?.main ?? Colors.primary} onOpen={open} />
            ) : (
            <>
              <Pressable onPress={() => setFlow(null)} accessibilityRole="button" style={styles.link}>
                <Text style={[Type.sm, { color: Colors.primary, fontWeight: '600' }]}>← {tx('All ways to create', 'बनाउने सबै तरिका')}</Text>
              </Pressable>
              <View style={styles.card}>
                <Field
                  id="post-text"
                  label={tx('What do you want to say?', 'के भन्न चाहनुहुन्छ?')}
                  placeholder={tx('e.g. Fresh vegetables arrived today', 'जस्तै: आज ताजा तरकारी आयो')}
                  value={text}
                  onChangeText={setText}
                  multiline
                  maxLength={2200}
                />
                {photo ? (
                  <View style={{ marginTop: Space.md }}>
                    <Image source={{ uri: photo.uri }} style={styles.photo} contentFit="cover" accessibilityLabel={tx('Chosen photo', 'छानिएको फोटो')} />
                    <Pressable onPress={() => setPhoto(null)} accessibilityRole="button" style={styles.link}>
                      <Text style={[Type.sm, { color: Colors.danger, fontWeight: '600' }]}>{tx('Remove photo', 'फोटो हटाउनुहोस्')}</Text>
                    </Pressable>
                  </View>
                ) : (
                  <Button variant="secondary" label={tx('Add a photo', 'फोटो थप्नुहोस्')} onPress={pickPhoto} style={{ marginTop: Space.md }} />
                )}
                <Button
                  variant="secondary"
                  label={tx('✨ Write captions with AI', '✨ AI ले caption लेखोस्')}
                  loading={thinking}
                  disabled={!text.trim() && !photo}
                  onPress={askAi}
                  style={{ marginTop: Space.sm }}
                />
                <Text style={[Type.xs, { color: Colors.ink2, marginTop: 4 }]}>
                  {tx('Write one line or add a photo, then ask AI. Check it before posting.', 'एक लाइन लेख्नुहोस् वा फोटो थप्नुहोस्, अनि AI लाई सोध्नुहोस्। पोस्ट गर्नुअघि पढेर जाँच्नुहोस्।')}
                </Text>
              </View>

              {ideas ? (
                <View style={styles.card}>
                  <Text style={[Type.body, { fontWeight: '700', color: Colors.ink, marginBottom: Space.sm }]}>{tx('Pick one (you can edit it)', 'एउटा छान्नुहोस् (पछि बदल्न मिल्छ)')}</Text>
                  {sample ? (
                    <Text style={[Type.xs, { color: Colors.warn, backgroundColor: Colors.warnSoft, padding: 8, borderRadius: 8, marginBottom: Space.sm }]}>
                      {tx('Sample captions: real AI starts once the AI key is added.', 'नमुना caption: AI key राखेपछि साँच्चैको AI चल्छ।')}
                    </Text>
                  ) : null}
                  {ideas.map((c, i) => (
                    <Pressable key={i} onPress={() => pickIdea(c)} accessibilityRole="button" style={styles.idea}>
                      <Text style={[Type.body, { color: Colors.ink }]}>{c.text}</Text>
                      {c.hashtags.length ? <Text style={[Type.sm, { color: Colors.primary, marginTop: 4 }]}>{c.hashtags.join(' ')}</Text> : null}
                    </Pressable>
                  ))}
                </View>
              ) : null}

              <View style={styles.card}>
                <Text style={[Type.body, { fontWeight: '700', color: Colors.ink, marginBottom: Space.sm }]}>{tx('Post to', 'कहाँ पोस्ट गर्ने')}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm }}>
                  {(accounts ?? []).map((a) => (
                    <Chip key={a.id} role="checkbox" label={label(a)} on={picked.includes(a.id)} onPress={() => toggle(a.id)} />
                  ))}
                </View>
                {needsPhoto ? (
                  <Text style={[Type.sm, { color: Colors.warn, marginTop: Space.sm }]}>{tx('Instagram needs a photo.', 'Instagram मा पोस्ट गर्न फोटो चाहिन्छ।')}</Text>
                ) : null}
              </View>

              <View style={styles.card}>
                <Text style={[Type.body, { fontWeight: '700', color: Colors.ink, marginBottom: Space.sm }]}>{tx('When', 'कहिले')}</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm }}>
                  {whens.map((w) => (
                    <Chip key={w.id} label={tx(w.en, w.ne)} on={when.id === w.id} onPress={() => setWhenId(w.id)} />
                  ))}
                </View>
              </View>

              <ErrorText>{error}</ErrorText>
              {outcomes?.map((o) => (
                <Text key={o.account.id} style={[Type.sm, o.ok ? styles.ok : styles.fail]} accessibilityLiveRegion="polite">
                  {o.ok && o.scheduled
                    ? tx(`Scheduled for ${label(o.account)} ✓ (see Calendar)`, `${label(o.account)} का लागि समय तोकियो ✓ (पात्रोमा हेर्नुहोस्)`)
                    : o.ok
                      ? tx(`Posted to ${label(o.account)} ✓`, `${label(o.account)} मा पोस्ट भयो ✓`)
                      : tx(`${label(o.account)}: ${o.error}`, `${label(o.account)}: पोस्ट भएन (${o.error})`)}
                </Text>
              ))}

              <PlatformPreview accounts={(accounts ?? []).filter((a) => picked.includes(a.id))} text={text} photo={photo?.uri ?? null} />

              <Button label={when.at ? tx(`Schedule: ${when.en}`, `समय तोक्नुहोस्: ${when.ne}`) : tx('Post now', 'अहिले पोस्ट गर्नुहोस्')} loading={busy} disabled={!canPost} onPress={post} />
            </>
            )
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Space.lg, borderWidth: 1, borderColor: Colors.line },
  photo: { width: '100%', aspectRatio: 1, borderRadius: Radius.md, backgroundColor: Colors.neutralSoft },
  link: { minHeight: 44, justifyContent: 'center' },
  idea: { borderWidth: 1, borderColor: Colors.line, borderRadius: Radius.md, padding: Space.md, marginBottom: Space.sm },
  ok: { color: Colors.success, backgroundColor: Colors.successSoft, padding: Space.md, borderRadius: Radius.sm },
  fail: { color: Colors.danger, backgroundColor: Colors.dangerSoft, padding: Space.md, borderRadius: Radius.sm },
})
