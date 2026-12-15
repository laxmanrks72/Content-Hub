// Big business extras: hotel rooms linked to offers (#9), branch photos approved by HQ (#10),
// crisis mode that pauses every scheduled post (#11), and per-branch insights. SAMPLE.
import { useState } from 'react'
import { Switch, Text, View } from 'react-native'

import { Btn, Card, Chip, H2, Icon, useT } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'
import { useDemo } from '@/lib/demo'

export function HotelRooms() {
  const { tx, num } = useT()
  const [link, setLink] = useState(true)
  const rooms: [string, string, number, number][] = [['Kathmandu', 'काठमाडौँ', 14, 80], ['Pokhara Lakeside', 'पोखरा लेकसाइड', 0, 60], ['Chitwan', 'चितवन', 9, 40], ['Nagarkot', 'नगरकोट', 3, 24], ['Lumbini', 'लुम्बिनी', 21, 36]]
  return (
    <Card style={{ padding: 14, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="mc:bed-outline" size={18} color={Colors.primary} />
        <Text style={{ flex: 1, fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Free rooms tonight', 'आज राति खाली कोठा')}</Text>
      </View>
      {rooms.map(([en, ne, free, all]) => (
        <View key={en} style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ flex: 1, fontSize: 13.5, fontWeight: '700', color: Colors.ink }}>{tx(en, ne)}</Text>
            {free === 0 ? <Chip tone="danger">{tx('Full · offer paused', 'भरिएको · अफर रोकियो')}</Chip> : <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx(`${free} of ${all} free`, `${num(all)} मध्ये ${num(free)} खाली`)}</Text>}
          </View>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: Colors.neutralSoft, overflow: 'hidden' }}>
            <View style={{ width: `${Math.round(((all - free) / all) * 100)}%`, height: 6, backgroundColor: free === 0 ? Colors.danger : Colors.primary }} />
          </View>
        </View>
      ))}
      <View style={{ flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: Colors.line, paddingTop: 10 }}>
        <Text style={{ flex: 1, fontSize: 13.5, color: Colors.ink }}>{tx('Post offers only where rooms are free', 'कोठा खाली भएको होटलमा मात्र अफर पोस्ट')}</Text>
        <Switch value={link} onValueChange={setLink} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
      </View>
      <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Linked to your booking system (sample).', 'तपाईंको बुकिङ प्रणालीसँग जोडिएको (नमुना)।')}</Text>
    </Card>
  )
}

export function BranchPhotos({ hotel }: { hotel: boolean }) {
  const { tx } = useT()
  const [st, setSt] = useState<Record<string, 'wait' | 'ok' | 'no'>>({ p1: 'wait', p2: 'wait', p3: 'ok' })
  const list: [string, string, string, string][] = hotel
    ? [['p1', 'Pokhara Lakeside', tx('New rooftop breakfast', 'नयाँ छतमा ब्रेकफास्ट'), '#2A9D8F'], ['p2', 'Chitwan', tx('Jungle safari group', 'जङ्गल सफारी समूह'), '#6A994E'], ['p3', 'Nagarkot', tx('Sunrise from room 204', 'कोठा २०४ बाट सूर्योदय'), '#E76F51']]
    : [['p1', 'Pokhara', tx('Branch staff at the financial literacy camp', 'वित्तीय साक्षरता शिविरमा शाखा कर्मचारी'), '#2A9D8F'], ['p2', 'Biratnagar', tx('New ATM opened', 'नयाँ ATM सुरु'), '#457B9D'], ['p3', 'Butwal', tx('Blood donation program', 'रक्तदान कार्यक्रम'), '#E76F51']]
  return (
    <>
      <H2>{tx('Photos from branches', 'शाखाबाट आएका फोटो')}</H2>
      {list.map(([id, br, cap, color]) => (
        <Card key={id} style={{ padding: 12, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <View style={{ width: 64, height: 64, borderRadius: 12, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="image" size={24} color="#fff" />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{br}</Text>
            <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.ink }}>{cap}</Text>
            {st[id] === 'wait' ? (
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <Btn size="compact" variant="secondary" label={tx('Reject', 'अस्वीकार')} onPress={() => setSt((s) => ({ ...s, [id]: 'no' }))} />
                <Btn size="compact" icon="check" label={tx('Approve', 'स्वीकृत')} onPress={() => setSt((s) => ({ ...s, [id]: 'ok' }))} />
              </View>
            ) : <Chip tone={st[id] === 'ok' ? 'approved' : 'neutral'}>{st[id] === 'ok' ? tx('Approved · branded frame added', 'स्वीकृत · ब्रान्ड फ्रेम थपियो') : tx('Sent back with a note', 'नोटसहित फिर्ता')}</Chip>}
          </View>
        </Card>
      ))}
    </>
  )
}

export function CrisisMode() {
  const { tx, num } = useT()
  const { showToast } = useDemo()
  const [on, setOn] = useState(false)
  return (
    <View style={{ borderRadius: 16, borderWidth: 1, borderColor: on ? Colors.danger : Colors.line, backgroundColor: on ? Colors.dangerSoft : Colors.surface, padding: 14, gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="pause-circle" size={20} color={on ? Colors.danger : Colors.ink} />
        <Text style={{ flex: 1, fontSize: 15, fontWeight: '800', color: on ? Colors.danger : Colors.ink }}>{tx('Crisis mode', 'संकट मोड')}</Text>
        <Switch value={on} onValueChange={(v) => { setOn(v); showToast({ text: v ? tx('All 17 scheduled posts paused', 'तालिकामा रहेका सबै १७ पोस्ट रोकिए') : tx('Posts resumed', 'पोस्ट फेरि सुरु') }) }} trackColor={{ true: Colors.danger }} thumbColor="#FFFFFF" />
      </View>
      <Text style={[Type.xs, { color: on ? '#7A1F24' : Colors.ink2 }]}>
        {on ? tx(`${17} scheduled posts paused on all pages. Only approved notices go out. Agents stop replying on their own.`, `सबै पेजमा ${num(17)} पोस्ट रोकियो। स्वीकृत सूचना मात्र जान्छ। एजेन्टले आफैँ जवाफ दिन रोक्छ।`)
          : tx('Bad news going viral? One switch pauses every scheduled post on all pages.', 'नराम्रो खबर भाइरल भयो? एउटै स्विचले सबै पेजको तालिका रोक्छ।')}
      </Text>
    </View>
  )
}

export function BranchInsights({ hotel }: { hotel: boolean }) {
  const { tx, num } = useT()
  const rows: [string, number][] = hotel
    ? [['Kathmandu', 48], ['Pokhara Lakeside', 61], ['Chitwan', 33], ['Nagarkot', 18], ['Lumbini', 12]]
    : [['Kathmandu Main', 54], ['Pokhara', 37], ['Biratnagar', 29], ['Butwal', 22], ['Nepalgunj', 9]]
  const max = Math.max(...rows.map((r) => r[1]))
  return (
    <Card style={{ padding: 14, gap: 10 }}>
      <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('People reached · thousands · 30 days', 'पुगेका मानिस · हजार · ३० दिन')}</Text>
      {rows.map(([n, v]) => (
        <View key={n} style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row' }}>
            <Text style={{ flex: 1, fontSize: 13, color: Colors.ink }}>{n}</Text>
            <Text style={{ fontSize: 13, fontWeight: '800', color: Colors.ink }}>{num(v)}K</Text>
          </View>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: Colors.neutralSoft }}>
            <View style={{ width: `${Math.round((v / max) * 100)}%`, height: 8, borderRadius: 4, backgroundColor: Colors.enterprise }} />
          </View>
        </View>
      ))}
      <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Sample numbers.', 'नमुना अंक।')}</Text>
    </Card>
  )
}
