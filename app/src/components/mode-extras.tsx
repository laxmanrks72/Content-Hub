// Pieces every mode shares: festival countdown (a post plan made 7 days before a festival),
// weekly report sent to Viber / WhatsApp, and the "Hub" tab of a mode's own navbar.
// SAMPLE numbers; festival dates come from lib/festivals.ts (real list).
import { router } from 'expo-router'
import { useState, type ReactNode } from 'react'
import { Pressable, Switch, Text, View } from 'react-native'

import { Btn, Card, Chip, H2, Icon, Pill, useT } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'
import { useDemo } from '@/lib/demo'
import { FESTIVALS } from '@/lib/festivals'

/** Next festivals with days left, and a one-tap post plan (#17). */
export function FestivalCountdown({ what }: { what: [string, string] }) {
  const { tx, num } = useT()
  const { showToast } = useDemo()
  const [planned, setPlanned] = useState<string[]>([])
  const today = new Date()
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  const next = FESTIVALS.map((f) => {
    const [y, m, d] = f.date.split('-').map(Number)
    return { ...f, inDays: Math.round((new Date(y, m - 1, d).getTime() - start) / 86400000) }
  }).filter((f) => f.inDays >= 0).slice(0, 3)
  return (
    <Card style={{ padding: 14, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="mc:party-popper" size={18} color={Colors.primary} />
        <Text style={{ flex: 1, fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Festival countdown', 'चाडपर्व काउन्टडाउन')}</Text>
      </View>
      {next.map((f) => {
        const done = planned.includes(f.date)
        return (
          <View key={f.date} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: f.inDays <= 7 ? Colors.warnSoft : Colors.neutralSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 17, fontWeight: '900', color: f.inDays <= 7 ? Colors.warn : Colors.ink }}>{num(f.inDays)}</Text>
              <Text style={{ fontSize: 9.5, color: Colors.ink2 }}>{tx('days', 'दिन')}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.ink }}>{tx(f.en, f.ne)}</Text>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx(`3 posts: ${what[0]}`, `३ पोस्ट: ${what[1]}`)}</Text>
            </View>
            {done ? <Chip tone="approved" icon="check">{tx('Planned', 'योजना भयो')}</Chip> : (
              <Btn size="compact" variant="secondary" label={tx('Plan', 'योजना')} onPress={() => { setPlanned((p) => [...p, f.date]); showToast({ text: tx('3 festival drafts added to Approve (sample)', '३ चाड ड्राफ्ट स्वीकृतिमा थपियो (नमुना)') }) }} />
            )}
          </View>
        )
      })}
      <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Drafts are made 7 days before, so you have time to check them.', '७ दिनअघि ड्राफ्ट बन्छ, जाँच्ने समय हुन्छ।')}</Text>
    </Card>
  )
}

/** Weekly report as a Viber / WhatsApp message (#16). */
export function WeeklyReport({ lines }: { lines: [string, string][] }) {
  const { tx } = useT()
  const { showToast } = useDemo()
  const [to, setTo] = useState<'Viber' | 'WhatsApp'>('Viber')
  const [on, setOn] = useState(true)
  return (
    <Card style={{ padding: 14, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="mc:message-text-outline" size={18} color={Colors.primary} />
        <Text style={{ flex: 1, fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Weekly report on your phone', 'हप्ताको रिपोर्ट फोनमा')}</Text>
        <Switch value={on} onValueChange={setOn} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {(['Viber', 'WhatsApp'] as const).map((x) => <Pill key={x} label={x} on={to === x} onPress={() => setTo(x)} />)}
      </View>
      <View style={{ alignSelf: 'flex-start', maxWidth: '92%', borderRadius: 14, borderTopLeftRadius: 4, backgroundColor: to === 'Viber' ? '#EFEAFB' : '#E3F6E8', padding: 12, gap: 3 }}>
        <Text style={{ fontSize: 13, fontWeight: '800', color: Colors.ink }}>{tx('This week · Sunday 8 AM', 'यो हप्ता · आइतबार बिहान ८')}</Text>
        {lines.map(([en, ne]) => <Text key={en} style={{ fontSize: 13, color: Colors.ink }}>• {tx(en, ne)}</Text>)}
      </View>
      <Btn size="compact" variant="secondary" icon="send" label={tx(`Send a test to ${to}`, `${to} मा परीक्षण पठाउनुहोस्`)} disabled={!on} onPress={() => showToast({ text: tx(`Test report sent to ${to} (sample)`, `${to} मा परीक्षण रिपोर्ट गयो (नमुना)`) })} />
    </Card>
  )
}

/** The "Hub" tab of a mode's navbar: settings, report, festival plan, and a way out. */
export function ModeHub({ report, festival, children }: { report: [string, string][]; festival: [string, string]; children?: ReactNode }) {
  const { tx } = useT()
  return (
    <>
      {children}
      <WeeklyReport lines={report} />
      <FestivalCountdown what={festival} />
      <H2>{tx('Demo', 'डेमो')}</H2>
      <Card>
        {([['mc:view-grid-outline', tx('See other demos', 'अरू डेमो हेर्नुहोस्'), () => router.replace('/demos')], ['home', tx('Back to my app', 'मेरो एपमा फर्कनुहोस्'), () => router.replace('/home')]] as const).map(([ic, l, go], i) => (
          <Pressable key={l} onPress={go} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, minHeight: 52, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
            <Icon name={ic} size={20} color={Colors.primary} />
            <Text style={{ flex: 1, fontSize: 14, fontWeight: '700', color: Colors.ink }}>{l}</Text>
            <Icon name="chevron-right" size={18} color={Colors.ink2} />
          </Pressable>
        ))}
      </Card>
    </>
  )
}
