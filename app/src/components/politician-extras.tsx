// Political figure extras: public complaint tracker by ward (#12) with a "before / after"
// work report post when a complaint is fixed (#15), events calendar with "meet us here today"
// posts (#13), and fake page / fake news alerts (#14). SAMPLE.
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { Btn, Card, Chip, H2, Icon, PlatformBadge, Segmented, useT, type Tone } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'
import { useDemo } from '@/lib/demo'

type St = 'new' | 'working' | 'done'
type Complaint = { id: string; ward: number; en: string; ne: string; from: string; p: string; count: number; st: St }
const START: Complaint[] = [
  { id: 'g1', ward: 5, en: 'Road broken near the school', ne: 'विद्यालय नजिक सडक बिग्रेको', from: 'Ram B. + 11', p: 'FB', count: 12, st: 'working' },
  { id: 'g2', ward: 3, en: 'No drinking water for 4 days', ne: '४ दिनदेखि खानेपानी छैन', from: 'Sita G. + 7', p: 'FB', count: 8, st: 'new' },
  { id: 'g3', ward: 5, en: 'Street light off on main chowk', ne: 'मुख्य चोकको बत्ती बन्द', from: 'Hari P. + 4', p: 'IG', count: 5, st: 'new' },
  { id: 'g4', ward: 2, en: 'Garbage not collected this week', ne: 'यो हप्ता फोहोर उठेन', from: 'Mina T. + 2', p: 'TT', count: 3, st: 'done' },
]
const ST: Record<St, [Tone, string, string]> = { new: ['needsYou', 'New', 'नयाँ'], working: ['waiting', 'Working', 'काम हुँदै'], done: ['approved', 'Fixed', 'सकियो'] }

export function Complaints() {
  const { tx, num } = useT()
  const { showToast } = useDemo()
  const [list, setList] = useState(START)
  const [ward, setWard] = useState<'all' | '2' | '3' | '5'>('all')
  const [report, setReport] = useState<Complaint | null>(null)
  const set = (id: string, st: St) => setList((l) => l.map((c) => (c.id === id ? { ...c, st } : c)))
  const shown = list.filter((c) => ward === 'all' || String(c.ward) === ward)
  if (report) {
    return (
      <>
        <H2>{tx('Work report post', 'कामको रिपोर्ट पोस्ट')}</H2>
        <Card>
          <View style={{ flexDirection: 'row' }}>
            {([[tx('BEFORE', 'पहिले'), '#8D99AE'], [tx('AFTER', 'पछि'), '#2A9D8F']] as const).map(([l, bg]) => (
              <View key={l} style={{ flex: 1, height: 130, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="image" size={26} color="#fff" />
                <Text style={{ color: '#fff', fontWeight: '900', marginTop: 4 }}>{l}</Text>
              </View>
            ))}
          </View>
          <View style={{ padding: 12, gap: 4 }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx(`Done: ${report.en} (Ward ${report.ward})`, `सकियो: ${report.ne} (वडा ${num(report.ward)})`)}</Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx(`Thank you to the ${report.count} people who told us. Keep sending your complaints here.`, `खबर गर्ने ${num(report.count)} जनालाई धन्यवाद। गुनासो यहीँ पठाइरहनुहोस्।`)}</Text>
          </View>
        </Card>
        <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Use real photos taken by the team. The people who complained also get a reply.', 'टिमले खिचेका साँचो फोटो राख्नुहोस्। गुनासो गर्नेलाई पनि जवाफ जान्छ।')}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn variant="secondary" label={tx('Back', 'पछाडि')} onPress={() => setReport(null)} style={{ flex: 1 }} />
          <Btn icon="send" label={tx('Send for approval', 'स्वीकृतिमा पठाउनुहोस्')} onPress={() => { setReport(null); showToast({ text: tx('Report post sent for approval (sample)', 'रिपोर्ट पोस्ट स्वीकृतिमा गयो (नमुना)') }) }} style={{ flex: 1 }} />
        </View>
      </>
    )
  }
  return (
    <>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {(['new', 'working', 'done'] as const).map((k) => (
          <Card key={k} style={{ flex: 1, padding: 12 }}>
            <Text style={{ fontSize: 22, fontWeight: '900', color: Colors.ink }}>{num(list.filter((c) => c.st === k).length)}</Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx(ST[k][1], ST[k][2])}</Text>
          </Card>
        ))}
      </View>
      <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Complaints are picked up from comments and messages on their own, and grouped when many people say the same thing.', 'कमेन्ट र म्यासेजबाट गुनासो आफैँ टिपिन्छ, धेरैले एउटै कुरा भने एकै ठाउँमा।')}</Text>
      <Segmented value={ward} onChange={setWard} options={[{ id: 'all', label: tx('All wards', 'सबै वडा') }, { id: '2', label: tx('Ward 2', 'वडा २') }, { id: '3', label: tx('Ward 3', 'वडा ३') }, { id: '5', label: tx('Ward 5', 'वडा ५') }]} />
      {shown.map((c) => (
        <Card key={c.id} style={{ padding: 14, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Chip tone="neutral">{tx(`Ward ${c.ward}`, `वडा ${num(c.ward)}`)}</Chip>
            <View style={{ flex: 1 }} />
            <Chip tone={ST[c.st][0]}>{tx(ST[c.st][1], ST[c.st][2])}</Chip>
          </View>
          <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx(c.en, c.ne)}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <PlatformBadge p={c.p} />
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{c.from} · {tx(`${c.count} people`, `${num(c.count)} जना`)}</Text>
          </View>
          {c.st === 'new' ? <Btn size="compact" variant="secondary" icon="tool" label={tx('Start work · tell them', 'काम सुरु · उनीहरूलाई खबर')} onPress={() => set(c.id, 'working')} />
            : c.st === 'working' ? <Btn size="compact" icon="check" label={tx('Mark fixed', 'सकियो भनेर राख्ने')} onPress={() => set(c.id, 'done')} />
            : <Btn size="compact" variant="secondary" icon="image" label={tx('Make before / after post', 'पहिले / पछि पोस्ट बनाउने')} onPress={() => setReport(c)} />}
        </Card>
      ))}
    </>
  )
}

const EVENTS: { id: string; day: [string, string]; time: string; en: string; ne: string; place: [string, string] }[] = [
  { id: 'e1', day: ['Today', 'आज'], time: '3:00 PM', en: 'Meet the people', ne: 'जनतासँग भेटघाट', place: ['Ward 5 office', 'वडा ५ कार्यालय'] },
  { id: 'e2', day: ['Fri 20 Dec', 'शुक्रबार'], time: '10:00 AM', en: 'Health camp', ne: 'स्वास्थ्य शिविर', place: ['Ward 3 school', 'वडा ३ विद्यालय'] },
  { id: 'e3', day: ['Sun 22 Dec', 'आइतबार'], time: '1:00 PM', en: 'Public meeting', ne: 'जनसभा', place: ['Main chowk', 'मुख्य चोक'] },
]
export function Events() {
  const { tx } = useT()
  const { showToast } = useDemo()
  const [posted, setPosted] = useState<string[]>([])
  return (
    <>
      <H2>{tx('Events', 'कार्यक्रम')}</H2>
      {EVENTS.map((e) => (
        <Card key={e.id} style={{ padding: 14, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <View style={{ width: 58, alignItems: 'center' }}>
            <Text style={{ fontSize: 12.5, fontWeight: '800', color: e.id === 'e1' ? Colors.danger : Colors.primary, textAlign: 'center' }}>{tx(e.day[0], e.day[1])}</Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{e.time}</Text>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ fontSize: 14.5, fontWeight: '800', color: Colors.ink }}>{tx(e.en, e.ne)}</Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>📍 {tx(e.place[0], e.place[1])}</Text>
            {posted.includes(e.id) ? <Chip tone="approved" icon="check">{tx('Posted with map', 'नक्सासहित पोस्ट भयो')}</Chip>
              : <Pressable onPress={() => { setPosted((p) => [...p, e.id]); showToast({ text: tx('"Meet us here" post made (sample)', '"यहाँ भेटौँ" पोस्ट बन्यो (नमुना)') }) }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.primary, marginTop: 2 }}>{e.id === 'e1' ? tx('Post "Meet us here today"', '"आज यहाँ भेटौँ" पोस्ट') : tx('Post a reminder', 'सम्झना पोस्ट')}</Text>
              </Pressable>}
          </View>
        </Card>
      ))}
      <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('A reminder goes out the day before and a "we are here now" post when the event starts.', 'अघिल्लो दिन सम्झना र कार्यक्रम सुरु हुँदा "हामी यहाँ छौँ" पोस्ट जान्छ।')}</Text>
    </>
  )
}

export function FakeAlert() {
  const { tx } = useT()
  const [st, setSt] = useState<'open' | 'reported' | 'clarified'>('open')
  return (
    <View style={{ borderRadius: 16, borderWidth: 1, borderColor: st === 'open' ? '#F3C5C8' : Colors.line, backgroundColor: st === 'open' ? Colors.dangerSoft : Colors.surface, padding: 14, gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="alert-triangle" size={18} color={Colors.danger} />
        <Text style={{ flex: 1, fontSize: 14.5, fontWeight: '800', color: Colors.danger }}>{tx('Fake page found using your name', 'तपाईंको नाममा नक्कली पेज भेटियो')}</Text>
      </View>
      <Text style={[Type.xs, { color: '#7A1F24' }]}>{tx('"Hon. [Name] Official 2" on Facebook, 2,300 followers, sharing a fake quote about the budget.', 'Facebook मा "माननीय [Name] Official 2", २,३०० फलोअर, बजेटबारे नक्कली भनाइ फैलाउँदै।')}</Text>
      {st === 'open' ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn size="compact" variant="secondary" icon="flag" label={tx('Report page', 'पेज रिपोर्ट')} onPress={() => setSt('reported')} style={{ flex: 1 }} />
          <Btn size="compact" icon="edit-3" label={tx('Post "This is fake"', '"यो नक्कली हो" पोस्ट')} onPress={() => setSt('clarified')} style={{ flex: 1 }} />
        </View>
      ) : <Chip tone="approved" icon="check">{st === 'reported' ? tx('Reported to Facebook · we keep checking', 'Facebook लाई रिपोर्ट · जाँच जारी') : tx('Clarification draft sent for approval', 'स्पष्टीकरण ड्राफ्ट स्वीकृतिमा')}</Chip>}
    </View>
  )
}
