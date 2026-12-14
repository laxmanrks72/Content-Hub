// Create: write a post, add a photo, pick where it goes, post now.
// AI captions (weeks 6–7) and scheduling/approval (weeks 10–12) build on this screen later.
import { Image } from 'expo-image'
import * as ImagePicker from 'expo-image-picker'
import { router, useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import { Chip, Field } from '@/components/onboarding-ui'
import { Button, ErrorText, Screen } from '@/components/ui'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { useLang } from '@/lib/lang'
import { publishNow, uploadPhoto } from '@/lib/publish'
import { listAccounts, type SocialAccount } from '@/lib/social'

type Photo = { uri: string; mimeType: string }
type Outcome = { account: SocialAccount; ok: boolean; error?: string }

export default function Create() {
  const { tx } = useLang()
  const { session, business } = useAuth()
  const [accounts, setAccounts] = useState<SocialAccount[] | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  const [text, setText] = useState('')
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [outcomes, setOutcomes] = useState<Outcome[] | null>(null)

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

  const chosen = (accounts ?? []).filter((a) => picked.includes(a.id))
  const needsPhoto = chosen.some((a) => a.platform === 'instagram') && !photo
  const canPost = chosen.length > 0 && (text.trim().length > 0 || !!photo) && !needsPhoto

  const post = async () => {
    if (!session) return
    setBusy(true)
    setError(null)
    setOutcomes(null)
    try {
      const imageUrl = photo ? await uploadPhoto(session.user.id, photo.uri, photo.mimeType) : null
      const results: Outcome[] = []
      for (const a of chosen) {
        const r = await publishNow(a.id, text, imageUrl)
        results.push(r.ok ? { account: a, ok: true } : { account: a, ok: false, error: r.error })
      }
      setOutcomes(results)
      if (results.every((r) => r.ok)) {
        setText('')
        setPhoto(null)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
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
            <>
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
              </View>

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

              <ErrorText>{error}</ErrorText>
              {outcomes?.map((o) => (
                <Text key={o.account.id} style={[Type.sm, o.ok ? styles.ok : styles.fail]} accessibilityLiveRegion="polite">
                  {o.ok ? tx(`Posted to ${label(o.account)} ✓`, `${label(o.account)} मा पोस्ट भयो ✓`) : tx(`${label(o.account)}: ${o.error}`, `${label(o.account)}: पोस्ट भएन (${o.error})`)}
                </Text>
              ))}

              <Button label={tx('Post now', 'अहिले पोस्ट गर्नुहोस्')} loading={busy} disabled={!canPost} onPress={post} />
            </>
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
  ok: { color: Colors.success, backgroundColor: Colors.successSoft, padding: Space.md, borderRadius: Radius.sm },
  fail: { color: Colors.danger, backgroundColor: Colors.dangerSoft, padding: Space.md, borderRadius: Radius.sm },
})
