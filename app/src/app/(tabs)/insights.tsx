// Insights (spec §6.9): period 7/30/90 days, KPI tiles with change, reach bars, by platform,
// Reels table (IPO Nepal), top posts, best time, weekly report you can share as an image.
// SAMPLE numbers, deterministic per business and period. Real numbers come from the Meta
// Graph insights API later (swap build() for a query; the shapes stay the same).
import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Switcher } from '@/components/switcher'
import { Avatar, BizTag, Btn, Card, Chip, Divider, Icon, IconTile, PostThumb, Segmented, Sheet, useT } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'
import { useDemo } from '@/lib/demo'
import type { L } from '@/lib/demo-data'
import { neNum } from '@/lib/phone'

const fmtK = (n: number) => {
  const short = (v: number, unit: string) => `${v.toFixed(v < 10 ? 1 : 0).replace(/\.0$/, '')}${unit}`
  if (n >= 999500) return short(n / 1e6, 'M')
  if (n >= 1000) return short(n / 1e3, 'k')
  return String(n)
}
type Base = { followers: number; reach: number; eng: number; posts: number; platforms: Record<string, number> }
const BASE: Record<string, Base> = {
  me: { followers: 2340, reach: 980, eng: 5.4, posts: 0.8, platforms: { FB: 0.6, IG: 0.4 } },
  tara: { followers: 4820, reach: 1900, eng: 6.1, posts: 1.0, platforms: { FB: 0.46, IG: 0.44, TT: 0.1 } },
  ipo: { followers: 38200, reach: 14500, eng: 4.3, posts: 1.6, platforms: { FB: 0.38, TT: 0.42, YT: 0.2 } },
  expense: { followers: 9100, reach: 3600, eng: 3.2, posts: 0.7, platforms: { FB: 0.3, IG: 0.25, TT: 0.45 } },
  hariyali: { followers: 1260, reach: 640, eng: 7.8, posts: 0.5, platforms: { FB: 0.62, Viber: 0.38 } },
}
const baseOf = (id: string) => BASE[id] ?? BASE.me
const rand = (seed: number) => () => {
  seed = (seed * 9301 + 49297) % 233280
  return seed / 233280
}
const PERIODS: Record<number, { bars: number; per: number }> = { 7: { bars: 7, per: 1 }, 30: { bars: 15, per: 2 }, 90: { bars: 13, per: 7 } }
const DAY: L[] = [{ en: 'Sun', ne: 'आइत' }, { en: 'Mon', ne: 'सोम' }, { en: 'Tue', ne: 'मंगल' }, { en: 'Wed', ne: 'बुध' }, { en: 'Thu', ne: 'बिहि' }, { en: 'Fri', ne: 'शुक्र' }, { en: 'Sat', ne: 'शनि' }]

function build(ids: string[], period: number) {
  const P = PERIODS[period]
  const r = rand(ids.join('').length * 31 + period)
  const sum = (k: 'followers' | 'reach' | 'posts') => ids.reduce((a, id) => a + baseOf(id)[k], 0)
  const reachDay = sum('reach')
  const bars = [...Array(P.bars)].map((_, i) => {
    const wave = 0.75 + 0.35 * Math.sin(i * 1.3) + r() * 0.35
    const label: L = period === 7 ? DAY[(i + 1) % 7] : period === 30 ? { en: `${i * 2 + 1}`, ne: neNum(i * 2 + 1) } : { en: `W${i + 1}`, ne: `ह${neNum(i + 1)}` }
    return { v: Math.round(reachDay * P.per * wave), label }
  })
  bars[bars.length - 3].v = Math.round(bars[bars.length - 3].v * 1.45)
  const plat: Record<string, number> = {}
  ids.forEach((id) => Object.entries(baseOf(id).platforms).forEach(([p, s]) => { plat[p] = (plat[p] || 0) + s * baseOf(id).reach * period }))
  const followers = sum('followers')
  const gained = Math.round(followers * 0.004 * period * (0.8 + r() * 0.4))
  return {
    bars,
    platforms: Object.entries(plat).map(([p, v]) => ({ p, v: Math.round(v) })).sort((a, b) => b.v - a.v),
    kpi: {
      followers: { v: followers, d: +((gained / followers) * 100).toFixed(1), extra: gained },
      reach: { v: bars.reduce((a, b) => a + b.v, 0), d: period === 7 ? 18 : period === 30 ? 9 : 22 },
      eng: { v: +(ids.reduce((a, id) => a + baseOf(id).eng, 0) / ids.length).toFixed(1), d: period === 30 ? -0.4 : 0.6 },
      posts: { v: Math.max(1, Math.round(sum('posts') * period)), d: period === 7 ? 2 : -1 },
    },
  }
}

const TOP = [
  { biz: 'me', title: { en: 'Weekend offer', ne: 'सप्ताहान्त अफर' }, headline: 'Weekend offer', format: 'Single image', reach: 3200, saves: 140, why: { en: 'Price in the photo', ne: 'फोटोमै मूल्य' } },
  { biz: 'tara', title: { en: 'Thank you, 500 happy clients', ne: '५०० खुसी ग्राहक, धन्यवाद' }, headline: 'Thank you', format: 'Single image', reach: 6400, saves: 212, why: { en: 'Faces + thank-you posts do well', ne: 'अनुहार र धन्यवाद पोस्ट राम्रो चल्छ' } },
  { biz: 'tara', title: { en: 'Before / after: keratin', ne: 'अघि / पछि: केराटिन' }, headline: 'Before / after', format: 'Reel', reach: 5100, saves: 340, why: { en: 'Reels got 2× reach', ne: 'रिलको पहुँच दोब्बर' } },
  { biz: 'ipo', title: { en: 'Result day: did you get it?', ne: 'नतिजा: पर्‍यो कि परेन?' }, headline: 'Result day', format: 'Single image', reach: 41200, saves: 980, why: { en: 'Posted 2 min after result', ne: 'नतिजा आएको २ मिनेटमा पोस्ट' } },
  { biz: 'ipo', title: { en: 'ASBA: 3 common mistakes', ne: 'ASBA: ३ सामान्य गल्ती' }, headline: 'ASBA mistakes', format: 'Reel', reach: 28700, saves: 1430, why: { en: 'How-to Reels are saved most', ne: 'कसरी-गर्ने रिल धेरै सेभ हुन्छ' } },
  { biz: 'expense', title: { en: 'Dashain budget planner', ne: 'दशैँ बजेट योजना' }, headline: 'Dashain budget', format: 'Carousel', reach: 9800, saves: 760, why: { en: 'Festival + money tip', ne: 'चाड र पैसाको टिप' } },
  { biz: 'hariyali', title: { en: 'Fresh tomatoes — Rs. [X]/kg', ne: 'ताजा गोलभेडा — रु. [X]/केजी' }, headline: 'Fresh tomatoes', format: 'Single image', reach: 1900, saves: 48, why: { en: 'Price in the photo', ne: 'फोटोमै मूल्य' } },
]
const REELS = [
  { title: { en: 'ASBA: 3 common mistakes', ne: 'ASBA: ३ सामान्य गल्ती' }, views: 28700, watch: '0:31', len: '0:45', gained: 410 },
  { title: { en: 'How to check result', ne: 'नतिजा कसरी हेर्ने' }, views: 19300, watch: '0:22', len: '0:30', gained: 260 },
  { title: { en: 'IPO vs FPO in 30 sec', ne: '३० सेकेन्डमा IPO र FPO' }, views: 11800, watch: '0:17', len: '0:30', gained: 95 },
]
const BEST: Record<string, [L, L]> = {
  me: [{ en: 'Fri', ne: 'शुक्र' }, { en: '7:00 PM', ne: 'बेलुका ७:००' }],
  tara: [{ en: 'Fri', ne: 'शुक्र' }, { en: '6:15 PM', ne: 'बेलुका ६:१५' }],
  ipo: [{ en: 'Weekdays', ne: 'हप्ताको दिन' }, { en: '8:00 AM', ne: 'बिहान ८:००' }],
  expense: [{ en: 'Sun', ne: 'आइत' }, { en: '8:00 PM', ne: 'बेलुका ८:००' }],
  hariyali: [{ en: 'Tue', ne: 'मंगल' }, { en: '7:00 PM', ne: 'बेलुका ७:००' }],
}
const HOURS = [0.2, 0.35, 0.5, 0.4, 0.3, 0.32, 0.38, 0.35, 0.3, 0.34, 0.45, 0.62, 0.86, 1, 0.9, 0.7, 0.45, 0.25]

export default function Insights() {
  const { tx, t, lang } = useT()
  const insets = useSafeAreaInsets()
  const { selected, bizList, bizById, showToast } = useDemo()
  const num = (n: number | string) => (lang === 'en' ? String(n) : neNum(n))
  const k = (n: number) => num(fmtK(n))
  const [period, setPeriod] = useState(7)
  const [hover, setHover] = useState<number | null>(null)
  const [share, setShare] = useState(false)
  const [switcher, setSwitcher] = useState(false)
  const ids = selected === 'all' ? bizList.map((b) => b.id) : [selected]
  const data = build(ids, period)
  const max = Math.max(...data.bars.map((b) => b.v))
  const platMax = data.platforms[0]?.v || 1
  const top = TOP.filter((p) => ids.includes(p.biz)).sort((a, b) => b.reach - a.reach).slice(0, 3)
  const best = BEST[selected === 'all' ? 'tara' : selected] ?? BEST.me
  const periodLabel = tx(`Last ${period} days`, `पछिल्लो ${neNum(period)} दिन`)
  const biz = selected === 'all' ? null : bizById(selected)
  const KPIS = [
    { id: 'followers', icon: 'users', label: tx('Followers', 'फलोअर'), value: k(data.kpi.followers.v), d: data.kpi.followers.d, unit: '%', note: `+${k(data.kpi.followers.extra)}` },
    { id: 'reach', icon: 'eye', label: tx('Reach', 'पहुँच'), value: k(data.kpi.reach.v), d: data.kpi.reach.d, unit: '%' },
    { id: 'eng', icon: 'heart', label: tx('Engagement', 'अन्तरक्रिया'), value: `${num(data.kpi.eng.v)}%`, d: data.kpi.eng.d, unit: tx(' pts', ' अंक') },
    { id: 'posts', icon: 'file-text', label: tx('Posts', 'पोस्ट'), value: num(data.kpi.posts.v), d: data.kpi.posts.d, unit: '' },
  ]
  const hl = data.bars.find((b) => b.v === max)!

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg, paddingTop: insets.top }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <Text style={[Type.h1, { color: Colors.ink }]} accessibilityRole="header">
              {tx('Insights', 'नतिजा')}
            </Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>
              {periodLabel} · {tx('vs the period before', 'अघिल्लो अवधिसँग तुलना')}
            </Text>
          </View>
          <Chip>{tx('Sample data', 'नमुना डाटा')}</Chip>
        </View>
        <Pressable onPress={() => setSwitcher(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', paddingVertical: 4 }}>
          {biz ? <Avatar biz={biz} size={28} /> : <Avatar all size={28} />}
          <Text style={{ fontWeight: '700', color: Colors.ink }}>{biz ? t(biz.name) : tx('All businesses', 'सबै व्यवसाय')}</Text>
          <Icon name="chevron-down" size={16} color={Colors.ink2} />
        </Pressable>

        <Segmented value={period} onChange={(v) => { setPeriod(v); setHover(null) }} options={[7, 30, 90].map((p) => ({ id: p, label: tx(`${p} days`, `${neNum(p)} दिन`) }))} />

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {KPIS.map((x) => {
            const up = x.d >= 0
            return (
              <Card key={x.id} style={{ width: '48.4%', padding: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name={x.icon} size={14} color={Colors.ink2} />
                  <Text style={[Type.xs, { color: Colors.ink2 }]}>{x.label}</Text>
                </View>
                <Text style={{ fontSize: 24, fontWeight: '800', color: Colors.ink, marginTop: 4 }}>{x.value}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                  <Icon name={up ? 'trending-up' : 'trending-down'} size={14} color={up ? Colors.success : Colors.danger} />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: up ? Colors.success : Colors.danger }}>
                    {up ? '+' : '−'}
                    {num(Math.abs(x.d))}
                    {x.unit}
                  </Text>
                  {x.note ? <Text style={{ fontSize: 12, color: Colors.ink2 }}>· {x.note}</Text> : null}
                </View>
              </Card>
            )
          })}
        </View>

        <Card style={{ padding: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Reach', 'पहुँच')}</Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{period === 90 ? tx('per week', 'प्रति हप्ता') : period === 30 ? tx('per 2 days', 'प्रति २ दिन') : tx('per day', 'प्रति दिन')}</Text>
          </View>
          <View style={{ height: 150, marginTop: 12, flexDirection: 'row', alignItems: 'flex-end', gap: 3, borderBottomWidth: 1, borderBottomColor: 'rgba(90,100,120,0.4)' }}>
            {data.bars.map((b, i) => (
              <Pressable key={i} onPress={() => setHover(i)} style={{ flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center' }}>
                {hover === i ? (
                  <Text style={{ position: 'absolute', bottom: `${(b.v / max) * 100}%`, fontSize: 10, color: '#fff', backgroundColor: Colors.ink, paddingHorizontal: 4, borderRadius: 4, overflow: 'hidden', marginBottom: 2 }} numberOfLines={1}>
                    {k(b.v)}
                  </Text>
                ) : null}
                <View style={{ width: '100%', maxWidth: 22, height: `${(b.v / max) * 82}%`, borderTopLeftRadius: 4, borderTopRightRadius: 4, backgroundColor: hover === i ? '#1E3BB8' : Colors.primary }} />
              </Pressable>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 3, marginTop: 4 }}>
            {data.bars.map((b, i) => (
              <Text key={i} style={{ flex: 1, textAlign: 'center', fontSize: 9.5, color: Colors.ink2 }} numberOfLines={1}>
                {period === 30 && i % 2 ? '' : t(b.label)}
              </Text>
            ))}
          </View>
          <Text style={[Type.xs, { color: Colors.ink2, marginTop: 8 }]}>
            ✨ {tx(`Best: ${hl.label.en}. Festival posts lift reach.`, `सबैभन्दा राम्रो: ${hl.label.ne}। चाडका पोस्टले पहुँच बढाउँछ।`)}
          </Text>
        </Card>

        <Card style={{ padding: 14 }}>
          <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('By platform', 'प्लेटफर्म अनुसार')}</Text>
          <View style={{ gap: 8, marginTop: 10 }}>
            {data.platforms.map((p) => (
              <View key={p.p} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ width: 48, fontWeight: '700', fontSize: 13, color: Colors.ink }}>{p.p}</Text>
                <View style={{ flex: 1, height: 12, backgroundColor: Colors.neutralSoft, borderTopRightRadius: 4, borderBottomRightRadius: 4, overflow: 'hidden' }}>
                  <View style={{ height: 12, width: `${(p.v / platMax) * 100}%`, backgroundColor: Colors.primary, borderTopRightRadius: 4, borderBottomRightRadius: 4 }} />
                </View>
                <Text style={{ width: 44, textAlign: 'right', fontSize: 12, fontWeight: '700', color: Colors.ink }}>{k(p.v)}</Text>
              </View>
            ))}
          </View>
        </Card>

        {selected === 'ipo' ? (
          <Card style={{ padding: 14 }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>🎞 {tx('Reels', 'रिल')}</Text>
            <View style={{ flexDirection: 'row', marginTop: 8, paddingBottom: 4 }}>
              {[tx('Reel', 'रिल'), tx('Views', 'हेराइ'), tx('Watched', 'हेरेको'), tx('New', 'नयाँ')].map((h, i) => (
                <Text key={h} style={{ flex: i === 0 ? 2.2 : 1, fontSize: 11, fontWeight: '700', color: Colors.ink2, textAlign: i ? 'right' : 'left' }}>{h}</Text>
              ))}
            </View>
            {REELS.map((r) => (
              <View key={r.title.en}>
                <Divider />
                <View style={{ flexDirection: 'row', paddingVertical: 8 }}>
                  <Text style={{ flex: 2.2, fontSize: 13, fontWeight: '700', color: Colors.ink }}>{t(r.title)}</Text>
                  <Text style={{ flex: 1, fontSize: 13, textAlign: 'right', color: Colors.ink }}>{k(r.views)}</Text>
                  <Text style={{ flex: 1, fontSize: 13, textAlign: 'right', color: Colors.ink }}>{num(r.watch)}</Text>
                  <Text style={{ flex: 1, fontSize: 13, textAlign: 'right', color: Colors.success, fontWeight: '700' }}>+{num(r.gained)}</Text>
                </View>
              </View>
            ))}
            <Text style={{ fontSize: 11, color: Colors.ink2, marginTop: 4 }}>{tx('Watched = average watch time. New = followers gained from the clip.', 'हेरेको = औसत हेरेको समय। नयाँ = क्लिपबाट थपिएका फलोअर।')}</Text>
          </Card>
        ) : null}

        {top.length ? (
          <View>
            <Text style={{ fontSize: 16, fontWeight: '800', color: Colors.ink, marginBottom: 8 }}>{tx('Top posts', 'राम्रा पोस्ट')}</Text>
            <Card>
              {top.map((p, i) => (
                <View key={p.title.en}>
                  {i > 0 ? <Divider /> : null}
                  <View style={{ flexDirection: 'row', gap: 12, padding: 12, alignItems: 'center' }}>
                    <Text style={{ width: 16, textAlign: 'center', fontWeight: '800', color: Colors.ink2 }}>{num(i + 1)}</Text>
                    <PostThumb biz={bizById(p.biz)} headline={p.headline} format={p.format} size={48} />
                    <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                      {selected === 'all' ? <BizTag biz={bizById(p.biz)} /> : null}
                      <Text style={{ fontSize: 13.5, fontWeight: '700', color: Colors.ink }} numberOfLines={1}>
                        {t(p.title)}
                      </Text>
                      <Text style={[Type.xs, { color: Colors.ink2 }]}>
                        👁 {k(p.reach)} · 🔖 {k(p.saves)}
                      </Text>
                      <Text style={{ fontSize: 11, color: Colors.primary }} numberOfLines={1}>
                        {t(p.why)}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </Card>
          </View>
        ) : null}

        <Card style={{ padding: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <IconTile name="clock" />
            <View style={{ flex: 1 }}>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Best time to post', 'पोस्ट गर्ने राम्रो समय')}</Text>
              <Text style={{ fontSize: 17, fontWeight: '800', color: Colors.ink }}>
                {t(best[0])} · {t(best[1])}
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 40, marginTop: 12 }}>
            {HOURS.map((h, i) => (
              <View key={i} style={{ flex: 1, height: `${h * 100}%`, borderTopLeftRadius: 3, borderTopRightRadius: 3, backgroundColor: h >= 0.86 ? Colors.primary : Colors.primarySoft }} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
            {[tx('6 AM', 'बिहान ६'), tx('12 PM', 'दिउँसो १२'), tx('6 PM', 'बेलुका ६'), tx('11 PM', 'राति ११')].map((x) => (
              <Text key={x} style={{ fontSize: 10, color: Colors.ink2 }}>{x}</Text>
            ))}
          </View>
        </Card>

        <Card style={{ padding: 14, backgroundColor: '#F5F7FF' }}>
          <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Weekly report', 'साप्ताहिक रिपोर्ट')}</Text>
          {[
            tx(`Reach went up ${data.kpi.reach.d}%. Festival posts helped most.`, `पहुँच ${neNum(data.kpi.reach.d)}% बढ्यो। चाडका पोस्टले धेरै मद्दत गरे।`),
            tx(`${fmtK(data.kpi.followers.extra)} new followers.`, `${neNum(fmtK(data.kpi.followers.extra))} नयाँ फलोअर।`),
            tx('Next week: post one more tips Reel.', 'अर्को हप्ता: एउटा टिप्स रिल थप्नुहोस्।'),
          ].map((x) => (
            <Text key={x} style={{ fontSize: 13.5, color: Colors.ink, marginTop: 6 }}>
              <Text style={{ color: Colors.primary }}>• </Text>
              {x}
            </Text>
          ))}
          <Btn variant="secondary" size="compact" icon="share-2" label={tx('Share as image', 'फोटोको रूपमा सेयर')} onPress={() => setShare(true)} style={{ marginTop: 12 }} />
        </Card>
      </ScrollView>

      <Sheet open={share} onClose={() => setShare(false)} title={tx('Share weekly report', 'साप्ताहिक रिपोर्ट सेयर')}>
        <View style={{ gap: 12, paddingBottom: 8 }}>
          <View style={{ alignSelf: 'center', width: 240, aspectRatio: 0.8, borderRadius: 16, padding: 16, backgroundColor: biz ? biz.color : Colors.primary }}>
            <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.8)' }}>{biz ? t(biz.name) : tx('All businesses', 'सबै व्यवसाय')}</Text>
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#fff', marginTop: 2 }}>{periodLabel}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, flex: 1, alignContent: 'flex-start' }}>
              {KPIS.map((x) => (
                <View key={x.id} style={{ width: '47%', borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', padding: 8 }}>
                  <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.8)' }}>{x.label}</Text>
                  <Text style={{ fontSize: 17, fontWeight: '800', color: '#fff' }}>{x.value}</Text>
                  <Text style={{ fontSize: 10, color: '#fff' }}>
                    {x.d >= 0 ? '▲' : '▼'} {num(Math.abs(x.d))}
                    {x.unit}
                  </Text>
                </View>
              ))}
            </View>
            <Text style={{ fontSize: 10, color: 'rgba(255,255,255,0.7)' }}>Content Hub · {tx('Sample data', 'नमुना डाटा')}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn variant="secondary" icon="download" label={tx('Save image', 'फोटो सेभ')} style={{ flex: 1 }} onPress={() => { setShare(false); showToast({ text: tx('Report image saved', 'रिपोर्ट फोटो सेभ भयो') }) }} />
            <Btn icon="share-2" label={tx('Share', 'सेयर')} style={{ flex: 1 }} onPress={() => { setShare(false); showToast({ text: tx('Shared', 'सेयर भयो') }) }} />
          </View>
        </View>
      </Sheet>
      <Switcher open={switcher} onClose={() => setSwitcher(false)} />
    </View>
  )
}
