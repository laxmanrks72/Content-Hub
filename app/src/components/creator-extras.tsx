// Creator extras: earnings per video (#6), collab finder (#7) and thumbnail A/B test (#8). SAMPLE.
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { Btn, Card, Chip, H2, Icon, PlatformBadge, useT } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'

const C = Colors.creator

export function Earnings() {
  const { tx, num } = useT()
  const rows: [string, string, string, string, string][] = [
    ['Pokhara in Rs. 5,000', 'TT', '412K', 'Rs. 25,000', 'Rs. 3,100'],
    ['Mardi trek day 1', 'YT', '88K', '—', 'Rs. 6,400'],
    ['Street food Thamel', 'IG', '156K', 'Rs. 12,000', 'Rs. 900'],
  ]
  return (
    <>
      <H2>{tx('Earnings this month', 'यो महिनाको कमाइ')}</H2>
      <View style={{ borderRadius: 18, padding: 16, backgroundColor: C, flexDirection: 'row', gap: 8 }}>
        {([[tx('Brand deals', 'ब्रान्ड डिल'), 'Rs. 37K'], [tx('Platform pay', 'प्लेटफर्मबाट'), 'Rs. 10.4K'], [tx('Total', 'जम्मा'), 'Rs. 47.4K']] as const).map(([l, v]) => (
          <View key={l} style={{ flex: 1 }}>
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: '900' }}>{v}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 11.5 }}>{l}</Text>
          </View>
        ))}
      </View>
      <Card>
        {rows.map(([t, p, views, deal, ads], i) => (
          <View key={t} style={{ paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderColor: Colors.line, gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <PlatformBadge p={p} />
              <Text style={{ flex: 1, fontSize: 14, fontWeight: '700', color: Colors.ink }} numberOfLines={1}>{t}</Text>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{views} {tx('views', 'भ्यु')}</Text>
            </View>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx(`Deal ${deal} · Platform ${ads}`, `डिल ${deal} · प्लेटफर्म ${ads}`)}</Text>
          </View>
        ))}
      </Card>
      <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx(`Sample numbers. ${num(3)} invoices waiting to be paid.`, `नमुना अंक। ${num(3)} बिल भुक्तानी बाँकी।`)}</Text>
    </>
  )
}

export function Collabs() {
  const { tx } = useT()
  const [asked, setAsked] = useState<string[]>([])
  const list: [string, string, string, string][] = [
    ['Sample Foodie Nepal', '62K', tx('Food · Kathmandu', 'खाना · काठमाडौँ'), '87%'],
    ['Sample Trek Diaries', '35K', tx('Trekking · Pokhara', 'ट्रेकिङ · पोखरा'), '93%'],
    ['Sample Vlogs Biratnagar', '28K', tx('Travel · East Nepal', 'यात्रा · पूर्वी नेपाल'), '81%'],
  ]
  return (
    <>
      <H2>{tx('Find a collab', 'सहकार्य खोज्नुहोस्')}</H2>
      <Card>
        {list.map(([n, f, topic, match], i) => (
          <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#FDEDE9', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="user" size={18} color={C} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.ink }}>{n}</Text>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{f} · {topic} · {tx(`${match} audience match`, `${match} दर्शक मेल`)}</Text>
            </View>
            {asked.includes(n) ? <Chip tone="approved">{tx('Asked', 'सोधियो')}</Chip> : <Btn size="compact" variant="secondary" label={tx('Ask', 'सोध्ने')} onPress={() => setAsked((a) => [...a, n])} />}
          </View>
        ))}
      </Card>
    </>
  )
}

export function ThumbnailTest({ hook }: { hook: string }) {
  const { tx } = useT()
  const [pick, setPick] = useState(0)
  const [testing, setTesting] = useState(false)
  const opts: [string, string, string][] = [['#E2553A', '#FFF', 'A'], ['#1D3557', '#F4D35E', 'B'], ['#2A9D8F', '#FFF', 'C']]
  return (
    <>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {opts.map(([bg, fg, id], i) => (
          <Pressable key={id} onPress={() => setPick(i)} accessibilityRole="radio" accessibilityState={{ checked: pick === i }}
            style={{ flex: 1, aspectRatio: 9 / 14, borderRadius: 12, backgroundColor: bg, padding: 8, justifyContent: 'flex-end', borderWidth: 3, borderColor: pick === i ? Colors.ink : 'transparent' }}>
            <Text style={{ color: fg, fontWeight: '900', fontSize: 12 }} numberOfLines={4}>{hook}</Text>
            <Text style={{ position: 'absolute', top: 6, left: 8, color: fg, fontWeight: '900', fontSize: 13 }}>{id}</Text>
          </Pressable>
        ))}
      </View>
      {testing ? (
        <Card style={{ padding: 12, gap: 4 }}>
          <Text style={{ fontSize: 13.5, fontWeight: '700', color: Colors.ink }}>{tx('Test result after 2 hours (sample)', '२ घण्टापछिको नतिजा (नमुना)')}</Text>
          <Text style={[Type.xs, { color: Colors.ink2 }]}>A 4.1% · <Text style={{ color: Colors.success, fontWeight: '800' }}>B 6.8% ✓</Text> · C 3.9% {tx('click rate. B is kept for everyone.', 'क्लिक दर। B सबैलाई राखियो।')}</Text>
        </Card>
      ) : (
        <Btn size="compact" variant="secondary" icon="bar-chart-2" label={tx('Test all 3 (2 hours)', '३ वटै परीक्षण (२ घण्टा)')} onPress={() => setTesting(true)} />
      )}
    </>
  )
}
