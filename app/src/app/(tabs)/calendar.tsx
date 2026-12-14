// पात्रो, as in the prototype (spec §6.6): week strip with status dots, the chosen day's posts
// as cards (time · text · status chip · platform), cancel for posts not yet out, and an
// "add post" slot. Month view, festival markers, content mix and drag-to-move come later.
import { router, useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'

import { ErrorText, Screen } from '@/components/ui'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { useLang } from '@/lib/lang'
import { neNum } from '@/lib/phone'
import { cancelPost, listPosts, type Post } from '@/lib/publish'

const DAYS = [
  { en: 'Sun', ne: 'आइत' }, { en: 'Mon', ne: 'सोम' }, { en: 'Tue', ne: 'मंगल' }, { en: 'Wed', ne: 'बुध' },
  { en: 'Thu', ne: 'बिहि' }, { en: 'Fri', ne: 'शुक्र' }, { en: 'Sat', ne: 'शनि' },
]

// Status names and colours from the prototype. A scheduled post is already approved by the owner.
const STATUS: Record<Post['status'], { en: string; ne: string; dot: string; bg: string; fg: string }> = {
  scheduled: { en: 'Approved', ne: 'स्वीकृत', dot: Colors.success, bg: Colors.successSoft, fg: Colors.success },
  publishing: { en: 'Posting', ne: 'पोस्ट हुँदैछ', dot: '#8EA2F5', bg: Colors.primarySoft, fg: Colors.primary },
  published: { en: 'Posted', ne: 'पोस्ट भयो', dot: Colors.primary, bg: Colors.primarySoft, fg: Colors.primary },
  failed: { en: 'Failed', ne: 'असफल', dot: Colors.danger, bg: Colors.dangerSoft, fg: Colors.danger },
}
const PLATFORM = { facebook: { label: 'FB', color: '#1877F2' }, instagram: { label: 'IG', color: '#C13584' } } as const

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
/** When a post goes (or went) out. */
const postTime = (p: Post) => new Date(p.status === 'scheduled' ? (p.scheduled_for ?? p.created_at) : (p.published_at ?? p.scheduled_for ?? p.created_at))

export default function Calendar() {
  const { tx, lang } = useLang()
  const { business } = useAuth()
  const today = startOfDay(new Date())
  const [weekStart, setWeekStart] = useState(addDays(today, -today.getDay()))
  const [day, setDay] = useState(today)
  const [posts, setPosts] = useState<Post[] | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const num = (n: number | string) => (lang === 'ne' ? neNum(n) : String(n))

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

  const moveWeek = (n: number) => {
    const ws = addDays(weekStart, 7 * n)
    setWeekStart(ws)
    setDay(n === 0 ? today : ws)
  }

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

  const clock = (d: Date) => {
    if (lang === 'en') return { main: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), part: '' }
    const h = d.getHours()
    const part = h < 12 ? 'बिहान' : h < 16 ? 'दिउँसो' : h < 19 ? 'बेलुका' : 'राति'
    const h12 = h % 12 === 0 ? 12 : h % 12
    return { main: `${neNum(h12)}:${neNum(String(d.getMinutes()).padStart(2, '0'))}`, part }
  }

  const all = posts ?? []
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const dayPosts = all.filter((p) => sameDay(postTime(p), day)).sort((a, b) => postTime(a).getTime() - postTime(b).getTime())
  const monthName = weekStart.toLocaleDateString(lang === 'ne' ? 'ne-NP' : 'en-GB', { month: 'long', year: 'numeric' })

  return (
    <Screen style={{ backgroundColor: Colors.bg }}>
      <ScrollView
        contentContainerStyle={{ gap: Space.md, paddingBottom: Space.xl }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[Colors.primary]} />}>
        <View style={{ paddingTop: Space.lg, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View>
            <Text style={[Type.h1, { color: Colors.ink }]} accessibilityRole="header">
              {tx('Calendar', 'पात्रो')}
            </Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{monthName}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            <Pressable onPress={() => moveWeek(-1)} accessibilityRole="button" accessibilityLabel={tx('Previous week', 'अघिल्लो हप्ता')} style={styles.navBtn}>
              <Text style={styles.navTxt}>‹</Text>
            </Pressable>
            <Pressable onPress={() => moveWeek(0)} accessibilityRole="button" style={[styles.navBtn, { paddingHorizontal: 10, width: undefined }]}>
              <Text style={[Type.sm, { color: Colors.primary, fontWeight: '700' }]}>{tx('Today', 'आज')}</Text>
            </Pressable>
            <Pressable onPress={() => moveWeek(1)} accessibilityRole="button" accessibilityLabel={tx('Next week', 'अर्को हप्ता')} style={styles.navBtn}>
              <Text style={styles.navTxt}>›</Text>
            </Pressable>
          </View>
        </View>
        <ErrorText>{error}</ErrorText>

        {/* Week strip */}
        <View style={[styles.card, { padding: Space.sm }]}>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {week.map((d) => {
              const ps = all.filter((p) => sameDay(postTime(p), d))
              const sel = sameDay(d, day)
              const isToday = sameDay(d, today)
              const name = DAYS[d.getDay()][lang]
              return (
                <Pressable
                  key={d.toISOString()}
                  onPress={() => setDay(d)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: sel }}
                  accessibilityLabel={`${name} ${d.getDate()}, ${ps.length} ${tx('posts', 'पोस्ट')}`}
                  style={[styles.dayCell, sel && { backgroundColor: Colors.primary }]}>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: sel ? 'rgba(255,255,255,0.8)' : Colors.ink2 }}>{name}</Text>
                  <Text style={{ fontSize: 17, fontWeight: '800', color: sel ? '#fff' : Colors.ink }}>{num(d.getDate())}</Text>
                  <View style={{ flexDirection: 'row', gap: 2, height: 6 }}>
                    {ps.slice(0, 3).map((p) => (
                      <View key={p.id} style={[styles.dot, { backgroundColor: STATUS[p.status].dot }, sel && { borderWidth: 1, borderColor: '#fff' }]} />
                    ))}
                  </View>
                  {isToday && !sel ? <View style={styles.todayBar} /> : null}
                </Pressable>
              )
            })}
          </View>
          <View style={styles.legend}>
            {(['published', 'scheduled', 'failed'] as const).map((k) => (
              <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={[styles.dot, { backgroundColor: STATUS[k].dot }]} />
                <Text style={{ fontSize: 11, color: Colors.ink2 }}>{STATUS[k][lang]}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Selected day */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: Colors.ink }}>
            {DAYS[day.getDay()][lang]} {num(day.getDate())}
            {sameDay(day, today) ? <Text style={[Type.xs, { color: Colors.primary, fontWeight: '600' }]}>  {tx('Today', 'आज')}</Text> : null}
          </Text>
          <Text style={[Type.xs, { color: Colors.ink2 }]}>
            {num(dayPosts.length)} {tx(dayPosts.length === 1 ? 'post' : 'posts', 'पोस्ट')}
          </Text>
        </View>

        {posts === null ? (
          <ActivityIndicator color={Colors.primary} style={{ marginTop: Space.lg }} />
        ) : (
          dayPosts.map((p) => {
            const s = STATUS[p.status]
            const c = clock(postTime(p))
            return (
              <View key={p.id} style={[styles.card, styles.postCard]}>
                <View style={{ width: 62 }}>
                  <Text style={{ fontSize: 14, fontWeight: '800', color: Colors.ink }}>{c.main}</Text>
                  {c.part ? <Text style={{ fontSize: 11, color: Colors.ink2 }}>{c.part}</Text> : null}
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[Type.sm, { fontWeight: '600', color: Colors.ink }]} numberOfLines={2}>
                    {p.message || tx('(photo only)', '(फोटो मात्र)')}
                  </Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4, marginTop: 6 }}>
                    <Text style={[styles.chip, { backgroundColor: s.bg, color: s.fg }]}>{s[lang]}</Text>
                    <Text style={[styles.platform, { backgroundColor: PLATFORM[p.platform].color }]}>{PLATFORM[p.platform].label}</Text>
                  </View>
                  {p.status === 'failed' && p.error ? (
                    <Text style={[Type.xs, { color: Colors.danger, marginTop: 4 }]} numberOfLines={2}>
                      {p.error}
                    </Text>
                  ) : null}
                </View>
                {p.status === 'scheduled' ? (
                  <Pressable onPress={() => cancel(p)} accessibilityRole="button" accessibilityLabel={tx('Cancel post', 'पोस्ट रद्द गर्नुहोस्')} style={styles.cancel}>
                    <Text style={[Type.sm, { color: Colors.danger, fontWeight: '600' }]}>{tx('Cancel', 'रद्द')}</Text>
                  </Pressable>
                ) : null}
              </View>
            )
          })
        )}

        {/* Empty slot card */}
        {day >= today ? (
          <Pressable onPress={() => router.navigate('/create')} accessibilityRole="button" style={styles.slot}>
            <Text style={[Type.body, { color: Colors.primary, fontWeight: '700' }]}>+ {tx('Add post', 'पोस्ट थप्नुहोस्')}</Text>
            <Text style={[Type.xs, { color: Colors.ink2, marginTop: 2 }]}>
              {dayPosts.length ? tx('Plan another post for this day', 'यो दिनका लागि अर्को पोस्ट') : tx('Nothing planned for this day yet', 'यो दिन अहिलेसम्म केही छैन')}
            </Text>
          </Pressable>
        ) : dayPosts.length === 0 ? (
          <Text style={[Type.sm, { color: Colors.ink2, textAlign: 'center' }]}>{tx('No posts this day.', 'यो दिन कुनै पोस्ट भएन।')}</Text>
        ) : null}
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.line },
  navBtn: { height: 36, width: 36, borderRadius: 10, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.line, alignItems: 'center', justifyContent: 'center' },
  navTxt: { fontSize: 20, color: Colors.ink, marginTop: -2 },
  dayCell: { flex: 1, height: 74, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', gap: 4 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  todayBar: { position: 'absolute', bottom: 4, width: 16, height: 2, borderRadius: 1, backgroundColor: Colors.primary },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: Space.sm, paddingHorizontal: 4 },
  postCard: { flexDirection: 'row', alignItems: 'center', gap: Space.md, padding: Space.md },
  chip: { fontSize: 11, fontWeight: '700', paddingHorizontal: 8, height: 22, lineHeight: 22, borderRadius: 11, overflow: 'hidden' },
  platform: { fontSize: 10, fontWeight: '800', color: '#fff', paddingHorizontal: 6, height: 18, lineHeight: 18, borderRadius: 5, overflow: 'hidden' },
  cancel: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'center' },
  slot: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: Colors.primary, borderRadius: Radius.lg, padding: Space.lg, alignItems: 'center', backgroundColor: '#F5F7FF' },
})
