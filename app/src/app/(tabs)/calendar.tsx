// पात्रो, as in the prototype (spec §6.6): week strip with status dots, the chosen day's posts
// as cards (time · text · status chip · platform), cancel for posts not yet out, and an
// "add post" slot. Month view, festival markers, content mix and drag-to-move come later.
import { router, useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'

import { HeadLink } from '@/components/kit'
import { ErrorText, Screen } from '@/components/ui'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { useDemo } from '@/lib/demo'
import { useLang } from '@/lib/lang'
import { festivalsOn, nextFestival } from '@/lib/festivals'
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

const FEST = '#E2553A'
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
/** When a post goes (or went) out. */
const postTime = (p: Post) => new Date(p.status === 'scheduled' ? (p.scheduled_for ?? p.created_at) : (p.published_at ?? p.scheduled_for ?? p.created_at))

export default function Calendar() {
  const { tx, lang } = useLang()
  const hasIpo = useDemo().bizList.some((b) => b.id === 'ipo')
  const { business } = useAuth()
  const today = startOfDay(new Date())
  const [weekStart, setWeekStart] = useState(addDays(today, -today.getDay()))
  const [day, setDay] = useState(today)
  const [view, setView] = useState<'week' | 'month'>('week')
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
    if (n === 0) {
      setWeekStart(addDays(today, -today.getDay()))
      setDay(today)
      return
    }
    if (view === 'month') {
      const first = new Date(day.getFullYear(), day.getMonth() + n, 1)
      setDay(first)
      setWeekStart(addDays(first, -first.getDay()))
      return
    }
    const ws = addDays(weekStart, 7 * n)
    setWeekStart(ws)
    setDay(ws)
  }

  const pickDay = (d: Date) => {
    setDay(d)
    setWeekStart(addDays(d, -d.getDay()))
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
  const monthFirst = new Date(day.getFullYear(), day.getMonth(), 1)
  const gridStart = addDays(monthFirst, -monthFirst.getDay())
  const daysInMonth = new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate()
  const cells = Math.ceil((monthFirst.getDay() + daysInMonth) / 7) * 7
  const month = Array.from({ length: cells }, (_, i) => addDays(gridStart, i))
  const dayFest = festivalsOn(day)
  const soon = nextFestival(today)
  const monthName = (view === 'month' ? monthFirst : weekStart).toLocaleDateString(lang === 'ne' ? 'ne-NP' : 'en-GB', { month: 'long', year: 'numeric' })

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
            <Pressable onPress={() => moveWeek(-1)} accessibilityRole="button" accessibilityLabel={view === 'month' ? tx('Previous month', 'अघिल्लो महिना') : tx('Previous week', 'अघिल्लो हप्ता')} style={styles.navBtn}>
              <Text style={styles.navTxt}>‹</Text>
            </Pressable>
            <Pressable onPress={() => moveWeek(0)} accessibilityRole="button" style={[styles.navBtn, { paddingHorizontal: 10, width: undefined }]}>
              <Text style={[Type.sm, { color: Colors.primary, fontWeight: '700' }]}>{tx('Today', 'आज')}</Text>
            </Pressable>
            <Pressable onPress={() => moveWeek(1)} accessibilityRole="button" accessibilityLabel={view === 'month' ? tx('Next month', 'अर्को महिना') : tx('Next week', 'अर्को हप्ता')} style={styles.navBtn}>
              <Text style={styles.navTxt}>›</Text>
            </Pressable>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <HeadLink icon="mc:lightbulb-outline" label={tx('Ideas', 'आइडिया')} onPress={() => router.push('/ideas')} />
          {hasIpo ? <HeadLink icon="trending-up" label={tx('Market', 'बजार')} onPress={() => router.push('/market')} /> : null}
        </View>
        <ErrorText>{error}</ErrorText>

        <View style={styles.segmented}>
          {(['week', 'month'] as const).map((v) => (
            <Pressable key={v} onPress={() => setView(v)} accessibilityRole="tab" accessibilityState={{ selected: view === v }} style={[styles.seg, view === v && styles.segOn]}>
              <Text style={[Type.sm, { fontWeight: '600', color: view === v ? Colors.ink : Colors.ink2 }]}>{v === 'week' ? tx('Week', 'हप्ता') : tx('Month', 'महिना')}</Text>
            </Pressable>
          ))}
        </View>

        {soon ? (
          <Pressable onPress={() => pickDay(new Date(soon.date + 'T00:00:00'))} accessibilityRole="button" style={styles.festNudge}>
            <Text style={{ fontSize: 18 }}>🎉</Text>
            <Text style={[Type.sm, { color: Colors.ink, flex: 1 }]}>
              <Text style={{ fontWeight: '700' }}>{lang === 'ne' ? soon.ne : soon.en}</Text>
              {soon.inDays === 0 ? tx(' is today', ' आज हो') : lang === 'ne' ? ` आउन ${neNum(soon.inDays)} दिन बाँकी` : ` in ${soon.inDays} days`}
              {tx('. Plan a post?', '। पोस्ट तयार गरौँ?')}
            </Text>
          </Pressable>
        ) : null}

        {view === 'month' ? (
          <View style={[styles.card, { padding: Space.sm }]}>
            <View style={{ flexDirection: 'row' }}>
              {DAYS.map((d) => (
                <Text key={d.en} style={{ flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '600', color: Colors.ink2, paddingBottom: 4 }}>
                  {d[lang]}
                </Text>
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {month.map((d) => {
                const inMonth = d.getMonth() === monthFirst.getMonth()
                const ps = all.filter((p) => sameDay(postTime(p), d))
                const sel = sameDay(d, day)
                const fest = festivalsOn(d).length > 0
                return (
                  <Pressable
                    key={d.toISOString()}
                    onPress={() => pickDay(d)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: sel }}
                    accessibilityLabel={`${d.getDate()}, ${ps.length} ${tx('posts', 'पोस्ट')}`}
                    style={[styles.monthCell, sel && { backgroundColor: Colors.primary }, !inMonth && { opacity: 0.35 }]}>
                    <Text style={{ fontSize: 14, fontWeight: sameDay(d, today) ? '800' : '600', color: sel ? '#fff' : sameDay(d, today) ? Colors.primary : Colors.ink }}>{num(d.getDate())}</Text>
                    <View style={{ flexDirection: 'row', gap: 2, height: 5 }}>
                      {ps.slice(0, 3).map((p) => (
                        <View key={p.id} style={[styles.dotSm, { backgroundColor: sel ? '#fff' : STATUS[p.status].dot }]} />
                      ))}
                    </View>
                    {fest ? <View style={[styles.festDot, sel && { borderWidth: 1, borderColor: '#fff' }]} /> : null}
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
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={[styles.dot, { backgroundColor: FEST }]} />
                <Text style={{ fontSize: 11, color: Colors.ink2 }}>{tx('Festival', 'चाड')}</Text>
              </View>
            </View>
          </View>
        ) : (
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
                  {festivalsOn(d).length ? <View style={[styles.festDot, sel && { borderWidth: 1, borderColor: '#fff' }]} /> : null}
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
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <View style={[styles.dot, { backgroundColor: FEST }]} />
              <Text style={{ fontSize: 11, color: Colors.ink2 }}>{tx('Festival', 'चाड')}</Text>
            </View>
          </View>
        </View>
        )}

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

        {dayFest.map((f) => (
          <Text key={f.date + f.en} style={styles.festChip}>
            🎉 {lang === 'ne' ? f.ne : f.en}
          </Text>
        ))}

        {day >= today ? (
          <View style={styles.bestTime}>
            <Text style={{ fontSize: 15 }}>🕕</Text>
            <Text style={[Type.sm, { color: Colors.ink, flex: 1 }]}>
              {tx('Good time to post: ', 'पोस्ट गर्ने राम्रो समय: ')}
              <Text style={{ fontWeight: '700' }}>{tx('6 to 8 PM', 'बेलुका ६ देखि ८')}</Text>
            </Text>
            <Text style={{ fontSize: 10.5, color: Colors.ink2 }}>{tx('general tip', 'सामान्य सुझाव')}</Text>
          </View>
        ) : null}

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
  dotSm: { width: 5, height: 5, borderRadius: 2.5 },
  festDot: { position: 'absolute', top: 5, right: 6, width: 7, height: 7, borderRadius: 4, backgroundColor: FEST },
  monthCell: { width: `${100 / 7}%`, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', gap: 3 },
  segmented: { flexDirection: 'row', padding: 4, gap: 4, backgroundColor: Colors.neutralSoft, borderRadius: Radius.md },
  seg: { flex: 1, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: Colors.surface, elevation: 1 },
  festNudge: { flexDirection: 'row', alignItems: 'center', gap: Space.sm, padding: Space.md, borderRadius: Radius.lg, backgroundColor: '#FFF1EC', borderWidth: 1, borderColor: '#F7D3C7' },
  festChip: { alignSelf: 'flex-start', fontSize: 12, fontWeight: '700', color: '#A8361D', backgroundColor: '#FFF1EC', paddingHorizontal: 10, height: 28, lineHeight: 28, borderRadius: 14, overflow: 'hidden' },
  bestTime: { flexDirection: 'row', alignItems: 'center', gap: Space.sm, paddingHorizontal: Space.md, paddingVertical: Space.sm, borderRadius: Radius.md, backgroundColor: '#F5F7FF', borderWidth: 1, borderColor: Colors.primarySoft },
  todayBar: { position: 'absolute', bottom: 4, width: 16, height: 2, borderRadius: 1, backgroundColor: Colors.primary },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: Space.sm, paddingHorizontal: 4 },
  postCard: { flexDirection: 'row', alignItems: 'center', gap: Space.md, padding: Space.md },
  chip: { fontSize: 11, fontWeight: '700', paddingHorizontal: 8, height: 22, lineHeight: 22, borderRadius: 11, overflow: 'hidden' },
  platform: { fontSize: 10, fontWeight: '800', color: '#fff', paddingHorizontal: 6, height: 18, lineHeight: 18, borderRadius: 5, overflow: 'hidden' },
  cancel: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'center' },
  slot: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: Colors.primary, borderRadius: Radius.lg, padding: Space.lg, alignItems: 'center', backgroundColor: '#F5F7FF' },
})
