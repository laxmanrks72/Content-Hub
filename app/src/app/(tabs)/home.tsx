// Home, as in the prototype (spec §6.2): brand-colour summary card, then the
// स्वीकृत · जवाफ · सकियो queue. Real counts come from posts; AI drafts to approve and
// comment replies arrive in later weeks, so those tabs show what is coming.
import { Image } from 'expo-image'
import { router, useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'

import { SocialAccounts } from '@/components/social-accounts'
import { Button, Screen } from '@/components/ui'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { useLang } from '@/lib/lang'
import { neNum } from '@/lib/phone'
import { listPosts, type Post } from '@/lib/publish'
import { listAccounts, type SocialAccount } from '@/lib/social'

type Tab = 'approve' | 'replies' | 'done'

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()

export default function Home() {
  const { lang, tx } = useLang()
  const { business } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [accounts, setAccounts] = useState<SocialAccount[] | null>(null)
  const [tab, setTab] = useState<Tab>('approve')
  const [refreshing, setRefreshing] = useState(false)
  const num = (n: number | string) => (lang === 'ne' ? neNum(n) : String(n))

  const load = useCallback(async () => {
    if (!business) return
    const [p, a] = await Promise.allSettled([listPosts(business.id), listAccounts(business.id)])
    if (p.status === 'fulfilled') setPosts(p.value)
    if (a.status === 'fulfilled') setAccounts(a.value)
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

  const now = new Date()
  const scheduled = posts.filter((p) => p.status === 'scheduled').sort((a, b) => (a.scheduled_for ?? '').localeCompare(b.scheduled_for ?? ''))
  const done = posts.filter((p) => p.status === 'published' || p.status === 'failed')
  const failedPosts = posts.filter((p) => p.status === 'failed')
  const postedToday = posts.filter((p) => p.status === 'published' && p.published_at && sameDay(new Date(p.published_at), now)).length
  const next = scheduled[0]?.scheduled_for ? new Date(scheduled[0].scheduled_for) : null
  const color = business?.brand?.colors?.main ?? Colors.primary

  const when = (d: Date) => {
    const day = sameDay(d, now) ? tx('today', 'आज') : d.toLocaleDateString(lang === 'ne' ? 'ne-NP' : 'en-GB', { day: 'numeric', month: 'short' })
    const time = d.toLocaleTimeString(lang === 'ne' ? 'ne-NP' : 'en-US', { hour: 'numeric', minute: '2-digit' })
    return `${day} ${time}`
  }

  const tabs: [Tab, string, number | null][] = [
    ['approve', tx('Approve', 'स्वीकृत'), failedPosts.length],
    ['replies', tx('Replies', 'जवाफ'), null],
    ['done', tx('Done', 'सकियो'), done.length],
  ]

  return (
    <Screen style={{ backgroundColor: Colors.bg }}>
      <ScrollView
        contentContainerStyle={{ gap: Space.lg, paddingBottom: Space.xl }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[Colors.primary]} />}>
        <View style={{ paddingTop: Space.lg }}>
          <Text style={[Type.h1, { color: Colors.ink }]} accessibilityRole="header">
            {tx('Namaste 🙏', 'नमस्ते 🙏')}
          </Text>
          {business?.name ? <Text style={[Type.sm, { color: Colors.ink2 }]}>{business.name}</Text> : null}
        </View>

        {/* Summary card */}
        <View style={[styles.summary, { backgroundColor: color }]}>
          <Text style={[Type.sm, { color: 'rgba(255,255,255,0.8)' }]}>{tx('To review today', 'आज हेर्नुपर्ने')}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: Space.sm, marginTop: 4 }}>
            <Text style={{ fontSize: 40, fontWeight: '800', color: '#fff', lineHeight: 46 }}>{num(failedPosts.length)}</Text>
            <Text style={{ fontSize: 18, fontWeight: '700', color: '#fff' }}>{tx('need you', 'तपाईंलाई चाहिन्छ')}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: Space.sm, marginTop: Space.lg }}>
            {[
              [tx('Scheduled', 'तालिकामा'), num(scheduled.length)],
              [tx('Posted today', 'आज पोस्ट'), num(postedToday)],
              [tx('Pages linked', 'जोडिएका पेज'), num(accounts?.length ?? 0)],
            ].map(([k, v]) => (
              <View key={k} style={styles.stat}>
                <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)' }} numberOfLines={1}>
                  {k}
                </Text>
                <Text style={{ fontSize: 19, fontWeight: '800', color: '#fff' }}>{v}</Text>
              </View>
            ))}
          </View>
          <Text style={[Type.xs, { color: 'rgba(255,255,255,0.85)', marginTop: Space.md }]}>
            🕒 {next ? `${tx('Next post', 'अर्को पोस्ट')}: ${when(next)}` : tx('Nothing scheduled yet', 'अहिले कुनै पोस्ट तालिकामा छैन')}
          </Text>
        </View>

        {accounts !== null && accounts.length === 0 ? <SocialAccounts compact /> : null}

        {/* Queue tabs */}
        <View style={styles.segmented} accessibilityRole="tablist">
          {tabs.map(([id, label, count]) => {
            const on = tab === id
            return (
              <Pressable key={id} onPress={() => setTab(id)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[styles.seg, on && styles.segOn]}>
                <Text style={[Type.sm, { fontWeight: '600', color: on ? Colors.ink : Colors.ink2 }]}>{label}</Text>
                {count !== null ? (
                  <Text style={[styles.count, on ? { backgroundColor: Colors.primary, color: '#fff' } : { backgroundColor: Colors.surface, color: Colors.ink2 }]}>{num(count)}</Text>
                ) : null}
              </Pressable>
            )
          })}
        </View>

        {tab === 'approve' ? (
          failedPosts.length > 0 ? (
            <View style={{ gap: Space.sm }}>
              {failedPosts.map((p) => (
                <PostRow key={p.id} post={p} sub={p.error ?? ''} chip={tx('Failed', 'असफल')} danger />
              ))}
              <Button variant="secondary" label={tx('Post again from Create', 'Create बाट फेरि पोस्ट गर्नुहोस्')} onPress={() => router.navigate('/create')} />
            </View>
          ) : (
            <View style={[styles.card, { alignItems: 'center', padding: Space.xl, gap: Space.sm }]}>
              <View style={styles.okCircle}>
                <Text style={{ fontSize: 28, color: Colors.success }}>✓</Text>
              </View>
              <Text style={{ fontSize: 18, fontWeight: '700', color: Colors.ink }}>{tx('All done ✓', 'सबै काम सकियो ✓')}</Text>
              <Text style={[Type.sm, { color: Colors.ink2, textAlign: 'center' }]}>
                {tx('Nothing to approve right now.', 'अहिले स्वीकृत गर्नुपर्ने केही छैन।')}
                {next ? ` ${tx('Next post goes out', 'अर्को पोस्ट जान्छ')} ${when(next)}.` : ''}
              </Text>
              <Button variant="secondary" label={`+ ${tx('Create a post', 'पोस्ट बनाउनुहोस्')}`} onPress={() => router.navigate('/create')} style={{ marginTop: Space.sm, alignSelf: 'stretch' }} />
            </View>
          )
        ) : null}

        {tab === 'replies' ? (
          <View style={[styles.card, { padding: Space.lg, gap: 4 }]}>
            <Text style={[Type.body, { fontWeight: '700', color: Colors.ink }]}>{tx('Comment replies', 'कमेन्टका जवाफ')}</Text>
            <Text style={[Type.sm, { color: Colors.ink2 }]}>
              {tx('Replies to Facebook and Instagram comments will show here. Coming soon.', 'Facebook र Instagram का कमेन्टका जवाफ यहाँ देखिन्छ। छिट्टै आउँदैछ।')}
            </Text>
          </View>
        ) : null}

        {tab === 'done' ? (
          done.length === 0 ? (
            <Text style={[Type.sm, { color: Colors.ink2, textAlign: 'center' }]}>{tx('Nothing posted yet.', 'अहिलेसम्म केही पोस्ट भएको छैन।')}</Text>
          ) : (
            <View style={styles.card}>
              {done.map((p, i) => (
                <View key={p.id} style={i > 0 ? { borderTopWidth: 1, borderTopColor: Colors.line } : undefined}>
                  <PostRow
                    post={p}
                    sub={when(new Date(p.published_at ?? p.created_at))}
                    chip={p.status === 'published' ? tx('Posted', 'पोस्ट भयो') : tx('Failed', 'असफल')}
                    danger={p.status === 'failed'}
                    flat
                  />
                </View>
              ))}
            </View>
          )
        ) : null}
      </ScrollView>
    </Screen>
  )
}

function PostRow({ post, sub, chip, danger, flat }: { post: Post; sub: string; chip: string; danger?: boolean; flat?: boolean }) {
  const { tx } = useLang()
  return (
    <View style={[{ flexDirection: 'row', gap: Space.md, padding: Space.md, alignItems: 'center' }, !flat && styles.card]}>
      {post.image_url ? (
        <Image source={{ uri: post.image_url }} style={styles.thumb} contentFit="cover" />
      ) : (
        <View style={[styles.thumb, { backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ fontSize: 20 }}>✍️</Text>
        </View>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[Type.sm, { fontWeight: '600', color: Colors.ink }]} numberOfLines={2}>
          {post.message || tx('(photo only)', '(फोटो मात्र)')}
        </Text>
        <Text style={[Type.xs, { color: danger ? Colors.danger : Colors.ink2, marginTop: 2 }]} numberOfLines={2}>
          {post.platform === 'facebook' ? 'Facebook' : 'Instagram'} · {sub}
        </Text>
      </View>
      <Text style={[styles.chip, danger ? { backgroundColor: Colors.dangerSoft, color: Colors.danger } : { backgroundColor: Colors.primarySoft, color: Colors.primary }]}>{chip}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  summary: { borderRadius: Radius.xl, padding: Space.lg },
  stat: { flex: 1, borderRadius: Radius.md, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 10, paddingVertical: 8 },
  segmented: { flexDirection: 'row', padding: 4, gap: 4, backgroundColor: Colors.neutralSoft, borderRadius: Radius.md },
  seg: { flex: 1, height: 40, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  segOn: { backgroundColor: Colors.surface, elevation: 1 },
  count: { minWidth: 20, height: 20, lineHeight: 20, paddingHorizontal: 6, borderRadius: 10, fontSize: 11, textAlign: 'center', overflow: 'hidden' },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.line },
  okCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: Colors.successSoft, alignItems: 'center', justifyContent: 'center' },
  thumb: { width: 52, height: 52, borderRadius: 10 },
  chip: { fontSize: 11, fontWeight: '700', paddingHorizontal: 8, height: 22, lineHeight: 22, borderRadius: 11, overflow: 'hidden' },
})
