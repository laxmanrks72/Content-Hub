// पात्रो: posts waiting to go out (with cancel) and what already went out.
// Week/month grid and festival suggestions come in week 12.
import { Image } from 'expo-image'
import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'

import { ErrorText, Screen } from '@/components/ui'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { useLang } from '@/lib/lang'
import { cancelPost, listPosts, type Post } from '@/lib/publish'

const BRAND = { facebook: '#1877F2', instagram: '#C13584' } as const

export default function Calendar() {
  const { tx, lang } = useLang()
  const { business } = useAuth()
  const [posts, setPosts] = useState<Post[] | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!business) return
    try {
      setPosts(await listPosts(business.id))
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setPosts((p) => p ?? [])
    }
  }, [business])

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load]),
  )

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  const fmt = (iso: string | null) =>
    iso
      ? new Date(iso).toLocaleString(lang === 'ne' ? 'ne-NP' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
      : ''

  const cancel = (p: Post) => {
    Alert.alert(tx('Cancel this post?', 'यो पोस्ट रद्द गर्ने?'), tx('It will not be posted.', 'यो पोस्ट हुँदैन।'), [
      { text: tx('Keep', 'राख्नुहोस्'), style: 'cancel' },
      {
        text: tx('Cancel post', 'रद्द गर्नुहोस्'),
        style: 'destructive',
        onPress: async () => {
          try {
            await cancelPost(p.id)
            load()
          } catch (e) {
            setError(e instanceof Error ? e.message : String(e))
          }
        },
      },
    ])
  }

  const upcoming = (posts ?? [])
    .filter((p) => p.status === 'scheduled')
    .sort((a, b) => (a.scheduled_for ?? '').localeCompare(b.scheduled_for ?? ''))
  const done = (posts ?? []).filter((p) => p.status !== 'scheduled')

  const statusText = (p: Post) =>
    p.status === 'published'
      ? tx(`Posted ${fmt(p.published_at)}`, `पोस्ट भयो · ${fmt(p.published_at)}`)
      : p.status === 'publishing'
        ? tx('Posting…', 'पोस्ट हुँदैछ…')
        : tx(`Failed: ${p.error ?? ''}`, `पोस्ट भएन: ${p.error ?? ''}`)

  const row = (p: Post, right?: React.ReactNode) => (
    <View key={p.id} style={styles.row}>
      {p.image_url ? <Image source={{ uri: p.image_url }} style={styles.thumb} contentFit="cover" /> : <View style={[styles.thumb, { backgroundColor: Colors.neutralSoft }]} />}
      <View style={{ flex: 1 }}>
        <Text style={[Type.xs, { color: BRAND[p.platform], fontWeight: '700' }]}>{p.platform === 'facebook' ? 'Facebook' : 'Instagram'}</Text>
        <Text style={[Type.sm, { color: Colors.ink }]} numberOfLines={2}>
          {p.message || tx('(photo only)', '(फोटो मात्र)')}
        </Text>
        <Text style={[Type.xs, { color: p.status === 'failed' ? Colors.danger : Colors.ink2, marginTop: 2 }]} numberOfLines={2}>
          {p.status === 'scheduled' ? tx(`Goes out ${fmt(p.scheduled_for)}`, `${fmt(p.scheduled_for)} मा जान्छ`) : statusText(p)}
        </Text>
      </View>
      {right}
    </View>
  )

  return (
    <Screen style={{ backgroundColor: Colors.bg }}>
      <ScrollView
        contentContainerStyle={{ gap: Space.md, paddingBottom: Space.xl }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[Colors.primary]} />}>
        <Text style={[Type.h1, { color: Colors.ink, paddingTop: Space.lg }]} accessibilityRole="header">
          {tx('Calendar', 'पात्रो')}
        </Text>
        <ErrorText>{error}</ErrorText>

        {posts === null ? (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: Space.xl }} />
        ) : (
          <>
            <View style={styles.card}>
              <Text style={[Type.h2, { color: Colors.ink, marginBottom: Space.sm }]}>{tx('Coming up', 'आउँदै गरेका पोस्ट')}</Text>
              {upcoming.length === 0 ? (
                <Text style={[Type.sm, { color: Colors.ink2 }]}>{tx('Nothing scheduled. Pick a time on Create.', 'केही तोकिएको छैन। Create मा समय छान्नुहोस्।')}</Text>
              ) : (
                upcoming.map((p) =>
                  row(
                    p,
                    <Pressable onPress={() => cancel(p)} accessibilityRole="button" style={styles.action}>
                      <Text style={[Type.sm, { color: Colors.danger, fontWeight: '600' }]}>{tx('Cancel', 'रद्द')}</Text>
                    </Pressable>,
                  ),
                )
              )}
            </View>

            <View style={styles.card}>
              <Text style={[Type.h2, { color: Colors.ink, marginBottom: Space.sm }]}>{tx('Already posted', 'पोस्ट भइसकेका')}</Text>
              {done.length === 0 ? (
                <Text style={[Type.sm, { color: Colors.ink2 }]}>{tx('No posts yet.', 'अहिलेसम्म कुनै पोस्ट छैन।')}</Text>
              ) : (
                done.map((p) => row(p))
              )}
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Space.lg, borderWidth: 1, borderColor: Colors.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: Space.md, paddingVertical: Space.sm },
  thumb: { width: 48, height: 48, borderRadius: Radius.sm },
  action: { minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: Space.sm },
})
