// Political figure view. The focus is the Comment guard: hate and abuse are hidden on their own,
// threats go to the team and can be reported, spam/bots are deleted, and repeat offenders are
// blocked. Genuine criticism is never hidden. Also a blocked list, filter settings and a
// public notice with team approval. All SAMPLE; on Facebook this maps to hide / delete
// comment and ban user on the Page.
import { useState } from 'react'
import { Pressable, Switch, Text, TextInput, View } from 'react-native'

import { ModeHub } from '@/components/mode-extras'
import { Complaints, Events, FakeAlert } from '@/components/politician-extras'
import { BottomNav, Btn, Card, Chip, H2, Icon, Page, PlatformBadge, SampleChip, Segmented, useT, type Tone } from '@/components/kit'
import { SpeechClips } from '@/components/speech-clips'
import { Colors, Type } from '@/constants/theme'
import { useDemo } from '@/lib/demo'

const NAVY = '#14365C'
type Kind = 'hate' | 'threat' | 'spam' | 'critic' | 'question'
type Status = 'hidden' | 'deleted' | 'shown' | 'replied' | 'reported'
type Cmt = { id: string; who: string; p: string; text: [string, string]; kind: Kind; strikes: number; status: Status; time: [string, string] }

const START: Cmt[] = [
  { id: 'c1', who: 'fake_id_221', p: 'FB', text: ['[abusive words removed] go back to …', '[गाली शब्द हटाइएको] फर्केर जा …'], kind: 'hate', strikes: 3, status: 'hidden', time: ['2 min', '२ मिनेट'] },
  { id: 'c2', who: 'Ram B.', p: 'FB', text: ['The road in Ward 5 is still broken after 2 years. Why?', 'वडा ५ को सडक २ वर्षदेखि बिग्रेको छ। किन?'], kind: 'critic', strikes: 0, status: 'shown', time: ['5 min', '५ मिनेट'] },
  { id: 'c3', who: 'anon_8890', p: 'FB', text: ['We will see you at the rally. Be careful. [threat]', 'र्‍यालीमा भेटौँला। होस गर्नु। [धम्की]'], kind: 'threat', strikes: 1, status: 'hidden', time: ['9 min', '९ मिनेट'] },
  { id: 'c4', who: 'win_prize_77', p: 'IG', text: ['Earn Rs. 50,000 daily!! click link in bio', 'दिनको रु. ५०,००० कमाउनुहोस्!! बायोमा लिंक'], kind: 'spam', strikes: 2, status: 'hidden', time: ['12 min', '१२ मिनेट'] },
  { id: 'c5', who: 'Sita G.', p: 'FB', text: ['When is the health camp in our ward?', 'हाम्रो वडामा स्वास्थ्य शिविर कहिले हो?'], kind: 'question', strikes: 0, status: 'shown', time: ['15 min', '१५ मिनेट'] },
  { id: 'c6', who: 'troll_army_4', p: 'TT', text: ['[caste slur removed] people like you …', '[जातीय गाली हटाइएको] तँ जस्ता …'], kind: 'hate', strikes: 4, status: 'hidden', time: ['21 min', '२१ मिनेट'] },
]
const KIND: Record<Kind, [Tone, string, string, string]> = {
  hate: ['danger', 'Hate / abuse', 'घृणा / गाली', 'alert-octagon'],
  threat: ['danger', 'Threat', 'धम्की', 'alert-triangle'],
  spam: ['waiting', 'Spam / bot', 'स्प्याम / बोट', 'slash'],
  critic: ['posted', 'Criticism', 'आलोचना', 'message-square'],
  question: ['approved', 'Question', 'प्रश्न', 'help-circle'],
}

export function Politician() {
  const { tx } = useT()
  const [tab, setTab] = useState<'guard' | 'speech' | 'gunaso' | 'events' | 'hub'>('guard')
  const [list, setList] = useState(START)
  const [blocked, setBlocked] = useState<string[]>(['hate_page_01', 'bot_nepal_99'])
  return (
    <Page title={tx('Political figure', 'राजनीतिक व्यक्तित्व')} sub={tx('Sample: Hon. [Name] · Ward 5 page', 'नमुना: माननीय [Name] · वडा ५ पेज')} right={<SampleChip />}
      nav={<BottomNav value={tab} onChange={setTab} accent={NAVY} items={[
        { id: 'guard', icon: 'shield', label: tx('Comments', 'कमेन्ट') }, { id: 'speech', icon: 'mic', label: tx('Speech', 'भाषण') },
        { id: 'gunaso', icon: 'inbox', label: tx('Complaints', 'गुनासो') }, { id: 'events', icon: 'calendar', label: tx('Events', 'कार्यक्रम') },
        { id: 'hub', icon: 'user', label: tx('Hub', 'हब') },
      ]} />}>
      {tab === 'guard' ? <><FakeAlert /><Guard list={list} setList={setList} blocked={blocked} setBlocked={setBlocked} /></>
        : tab === 'speech' ? <SpeechClips />
        : tab === 'gunaso' ? <Complaints />
        : tab === 'events' ? <><Events /><H2>{tx('Notice for approval', 'स्वीकृतिका लागि सूचना')}</H2><Notice /></>
        : <ModeHub report={[['126 hate comments hidden, 3 accounts blocked', '१२६ घृणा कमेन्ट लुकाइयो, ३ खाता ब्लक'], ['4 new complaints, 1 fixed', '४ नयाँ गुनासो, १ सकियो'], ['Speech clips reached 58K people', 'भाषण क्लिप ५८ हजार मानिसमा पुग्यो']]} festival={['greeting, notice, event', 'शुभकामना, सूचना, कार्यक्रम']}>
          <H2>{tx('Comment filters', 'कमेन्ट फिल्टर')}</H2><Rules /><H2>{tx('Blocked accounts', 'ब्लक गरिएका खाता')}</H2><Blocked blocked={blocked} setBlocked={setBlocked} />
        </ModeHub>}
    </Page>
  )
}

function Guard({ list, setList, blocked, setBlocked }: { list: Cmt[]; setList: (f: (l: Cmt[]) => Cmt[]) => void; blocked: string[]; setBlocked: (f: (b: string[]) => string[]) => void }) {
  const { tx, t, num } = useT()
  const { showToast } = useDemo()
  const [filter, setFilter] = useState<'all' | 'hidden' | 'needs'>('all')
  const set = (id: string, status: Status) => setList((l) => l.map((c) => (c.id === id ? { ...c, status } : c)))
  const block = (c: Cmt) => {
    setBlocked((b) => (b.includes(c.who) ? b : [...b, c.who]))
    setList((l) => l.map((x) => (x.who === c.who ? { ...x, status: 'deleted' } : x)))
    showToast({ text: tx(`${c.who} blocked. Their comments are removed.`, `${c.who} ब्लक भयो। उनका कमेन्ट हटाइए।`) })
  }
  const shown = list.filter((c) => c.status !== 'deleted' && !blocked.includes(c.who)).filter((c) =>
    filter === 'all' ? true : filter === 'hidden' ? c.status === 'hidden' : c.kind === 'critic' || c.kind === 'question' || c.kind === 'threat')
  const hiddenCount = list.filter((c) => c.status === 'hidden').length
  return (
    <>
      <View style={{ borderRadius: 18, padding: 16, backgroundColor: NAVY }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="shield" size={20} color="#9FD3FF" />
          <Text style={{ flex: 1, color: '#fff', fontSize: 16, fontWeight: '800' }}>{tx('Comment guard is on', 'कमेन्ट गार्ड चालु छ')}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          {([[tx('Hidden today', 'आज लुकाइयो'), String(126 + hiddenCount)], [tx('Blocked', 'ब्लक'), String(blocked.length + 38)], [tx('Threats reported', 'धम्की रिपोर्ट'), '2']] as const).map(([l, v]) => (
            <View key={l} style={{ flex: 1, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', padding: 10 }}>
              <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900' }}>{num(v)}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 11 }}>{l}</Text>
            </View>
          ))}
        </View>
        <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 10 }}>{tx('Hate is hidden in seconds, before most people see it. Genuine criticism stays visible.', 'घृणा केही सेकेन्डमै लुकाइन्छ, धेरैले देख्नुअघि। साँचो आलोचना देखिइरहन्छ।')}</Text>
      </View>
      <Segmented value={filter} onChange={setFilter} options={[{ id: 'all', label: tx('All', 'सबै') }, { id: 'hidden', label: tx('Auto-hidden', 'लुकाइएको') }, { id: 'needs', label: tx('Needs you', 'तपाईं चाहिन्छ') }]} />
      {shown.map((c) => {
        const [tone, en, ne, ic] = KIND[c.kind]
        const bad = c.kind === 'hate' || c.kind === 'spam' || c.kind === 'threat'
        return (
          <Card key={c.id} style={{ padding: 14, gap: 8, opacity: c.status === 'hidden' ? 0.92 : 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <PlatformBadge p={c.p} />
              <Text style={{ flex: 1, fontSize: 14, fontWeight: '800', color: Colors.ink }} numberOfLines={1}>{c.who}</Text>
              <Chip tone={tone} icon={ic}>{tx(en, ne)}</Chip>
            </View>
            <Text style={{ fontSize: 14, color: c.status === 'hidden' ? Colors.ink2 : Colors.ink, fontStyle: c.status === 'hidden' ? 'italic' : 'normal' }}>{tx(c.text[0], c.text[1])}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{t({ en: c.time[0], ne: c.time[1] })}</Text>
              {c.status === 'hidden' ? <Chip tone="neutral" icon="eye-off">{tx('Hidden from public', 'सार्वजनिकबाट लुकाइयो')}</Chip> : null}
              {c.status === 'reported' ? <Chip tone="danger" icon="flag">{tx('Reported + team told', 'रिपोर्ट + टिमलाई खबर')}</Chip> : null}
              {c.status === 'replied' ? <Chip tone="approved" icon="check">{tx('Replied', 'जवाफ गयो')}</Chip> : null}
              {c.strikes >= 3 ? <Chip tone="danger">{tx(`${c.strikes} strikes`, `${num(c.strikes)} पटक`)}</Chip> : null}
            </View>
            {c.kind === 'critic' ? (
              <View style={{ borderRadius: 12, backgroundColor: Colors.primarySoft, padding: 10 }}>
                <Text style={[Type.xs, { color: Colors.primary, fontWeight: '700' }]}>{tx('Criticism is kept public. A respectful reply builds trust.', 'आलोचना सार्वजनिक रहन्छ। सम्मानजनक जवाफले विश्वास बढाउँछ।')}</Text>
                <Text style={{ fontSize: 13.5, color: Colors.ink, marginTop: 4 }}>{tx('Thank you Ram ji. Ward 5 road repair starts on [Date]. We will share progress here.', 'धन्यवाद राम जी। वडा ५ को सडक मर्मत [Date] देखि सुरु हुन्छ। प्रगति यहीँ राख्छौँ।')}</Text>
              </View>
            ) : null}
            {c.kind === 'question' && c.status !== 'replied' ? (
              <View style={{ borderRadius: 12, borderWidth: 1, borderColor: Colors.line, padding: 10 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.primary }}>✦ {tx('Reply draft', 'जवाफ ड्राफ्ट')}</Text>
                <Text style={{ fontSize: 13.5, color: Colors.ink }}>{tx('The health camp is on [Date] at the ward office, 10 AM to 4 PM.', 'स्वास्थ्य शिविर [Date] मा वडा कार्यालयमा, बिहान १० देखि ४ बजेसम्म।')}</Text>
              </View>
            ) : null}
            {c.kind === 'threat' && c.status === 'hidden' ? (
              <Text style={[Type.xs, { color: Colors.danger }]}>{tx('Threats are kept as evidence (screenshot + link) for police and the platform.', 'धम्कीलाई प्रहरी र प्लेटफर्मका लागि प्रमाण (स्क्रिनसट + लिंक) राखिन्छ।')}</Text>
            ) : null}
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
              {bad ? (
                <>
                  {c.status === 'hidden' ? <Act icon="eye" label={tx('Show', 'देखाउनुहोस्')} onPress={() => set(c.id, 'shown')} /> : <Act icon="eye-off" label={tx('Hide', 'लुकाउनुहोस्')} onPress={() => set(c.id, 'hidden')} />}
                  <Act icon="trash-2" label={tx('Delete', 'मेटाउनुहोस्')} onPress={() => { set(c.id, 'deleted'); showToast({ text: tx('Comment deleted', 'कमेन्ट मेटाइयो') }) }} />
                  <Act icon="user-x" label={tx('Block', 'ब्लक')} danger onPress={() => block(c)} />
                  {c.kind === 'threat' && c.status !== 'reported' ? <Act icon="flag" label={tx('Report', 'रिपोर्ट')} danger onPress={() => set(c.id, 'reported')} /> : null}
                </>
              ) : c.status !== 'replied' ? (
                <>
                  <Btn size="compact" icon="send" label={tx('Send reply', 'जवाफ पठाउनुहोस्')} onPress={() => set(c.id, 'replied')} />
                  <Act icon="eye-off" label={tx('Hide', 'लुकाउनुहोस्')} onPress={() => showToast({ text: tx('Criticism is not hidden. Only hate, threats and spam are.', 'आलोचना लुकाइँदैन। घृणा, धम्की र स्प्याम मात्र।') })} />
                </>
              ) : null}
            </View>
          </Card>
        )
      })}
      {shown.length === 0 ? <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'center' }]}>{tx('Nothing here.', 'यहाँ केही छैन।')}</Text> : null}
    </>
  )
}

function Act({ icon, label, onPress, danger }: { icon: string; label: string; onPress: () => void; danger?: boolean }) {
  const c = danger ? Colors.danger : Colors.ink
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ height: 38, paddingHorizontal: 12, borderRadius: 19, borderWidth: 1, borderColor: danger ? '#F3C5C8' : Colors.line, backgroundColor: danger ? Colors.dangerSoft : Colors.surface, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Icon name={icon} size={15} color={c} />
      <Text style={{ fontSize: 13, fontWeight: '700', color: c, includeFontPadding: false }}>{label}</Text>
    </Pressable>
  )
}

function Blocked({ blocked, setBlocked }: { blocked: string[]; setBlocked: (f: (b: string[]) => string[]) => void }) {
  const { tx, num } = useT()
  return (
    <>
      <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx(`${blocked.length + 38} accounts blocked on all your pages. Blocked people cannot comment or message.`, `तपाईंका सबै पेजमा ${num(blocked.length + 38)} खाता ब्लक। ब्लक भएकाले कमेन्ट वा म्यासेज गर्न सक्दैनन्।`)}</Text>
      <Card>
        {blocked.map((b, i) => (
          <View key={b} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="user-x" size={17} color={Colors.danger} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.ink }}>{b}</Text>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Hate / abuse · 3+ strikes', 'घृणा / गाली · ३+ पटक')}</Text>
            </View>
            <Btn variant="ghost" size="compact" label={tx('Unblock', 'अनब्लक')} onPress={() => setBlocked((l) => l.filter((x) => x !== b))} />
          </View>
        ))}
        <Text style={[Type.xs, { color: Colors.ink2, padding: 14, borderTopWidth: blocked.length ? 1 : 0, borderColor: Colors.line }]}>{tx('+38 older blocks (sample)', '+३८ पुराना ब्लक (नमुना)')}</Text>
      </Card>
    </>
  )
}

function Rules() {
  const { tx } = useT()
  const [on, setOn] = useState({ hate: true, threat: true, spam: true, strikes: true, slow: false, critic: true })
  const [words, setWords] = useState(['[slur 1]', '[slur 2]', '[abuse word]', 'click link'])
  const [w, setW] = useState('')
  const rows: [keyof typeof on, string, string][] = [
    ['hate', tx('Auto-hide hate and abuse', 'घृणा र गाली आफैँ लुकाउने'), tx('Nepali, English and Romanized Nepali', 'नेपाली, अंग्रेजी र रोमन नेपाली')],
    ['threat', tx('Threats: hide, keep evidence, alert team', 'धम्की: लुकाउने, प्रमाण राख्ने, टिमलाई खबर'), tx('Push alert to you and the security contact', 'तपाईं र सुरक्षा सम्पर्कलाई सूचना')],
    ['spam', tx('Delete spam and bot links', 'स्प्याम र बोट लिंक मेटाउने'), tx('New accounts with links are checked first', 'लिंक भएका नयाँ खाता पहिले जाँचिन्छ')],
    ['strikes', tx('Block after 3 strikes', '३ पटकपछि ब्लक'), tx('Same person, hateful 3 times', 'एउटै व्यक्ति, ३ पटक घृणा')],
    ['slow', tx('Slow mode during rallies / results', 'र्‍याली / नतिजाको बेला ढिलो मोड'), tx('1 comment per person per 5 minutes', 'प्रति व्यक्ति ५ मिनेटमा १ कमेन्ट')],
    ['critic', tx('Never hide genuine criticism', 'साँचो आलोचना कहिल्यै नलुकाउने'), tx('Recommended. Hiding criticism looks bad and can break platform rules.', 'सिफारिस। आलोचना लुकाउँदा नराम्रो देखिन्छ र प्लेटफर्म नियम तोडिन सक्छ।')],
  ]
  return (
    <>
      <Card>
        {rows.map(([k, l, sub], i) => (
          <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13.5, fontWeight: '700', color: Colors.ink }}>{l}</Text>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{sub}</Text>
            </View>
            <Switch value={on[k]} onValueChange={(v) => setOn((o) => ({ ...o, [k]: v }))} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
          </View>
        ))}
      </Card>
      <H2>{tx('Blocked words', 'ब्लक गरिएका शब्द')}</H2>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {words.map((x) => (
          <Pressable key={x} onPress={() => setWords((l) => l.filter((y) => y !== x))} accessibilityLabel={tx(`Remove ${x}`, `${x} हटाउनुहोस्`)}
            style={{ height: 34, paddingHorizontal: 12, borderRadius: 17, backgroundColor: Colors.dangerSoft, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.danger }}>{x}</Text>
            <Icon name="x" size={13} color={Colors.danger} />
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput value={w} onChangeText={setW} placeholder={tx('Add a word', 'शब्द थप्नुहोस्')} placeholderTextColor={Colors.ink2}
          style={{ flex: 1, height: 48, borderRadius: 12, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.surface, paddingHorizontal: 12, fontSize: 15, color: Colors.ink }} />
        <Btn icon="plus" label={tx('Add', 'थप्नुहोस्')} disabled={!w.trim()} onPress={() => { setWords((l) => [...l, w.trim()]); setW('') }} />
      </View>
    </>
  )
}

function Notice() {
  const { tx } = useT()
  const [step, setStep] = useState(0)
  const people = [tx('Writer agent', 'लेखक एजेन्ट'), tx('Media team', 'मिडिया टिम'), tx('Hon. [Name]', 'माननीय [Name]')]
  return (
    <>
      <Card>
        <View style={{ padding: 16, backgroundColor: NAVY }}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: '#9FD3FF' }}>{tx('PUBLIC NOTICE · WARD 5', 'सार्वजनिक सूचना · वडा ५')}</Text>
          <Text style={{ fontSize: 20, fontWeight: '900', color: '#fff', marginTop: 6 }}>{tx('Free health camp', 'निःशुल्क स्वास्थ्य शिविर')}</Text>
          <Text style={{ fontSize: 14, color: '#fff', marginTop: 4 }}>{tx('[Date] · Ward office · 10 AM – 4 PM', '[Date] · वडा कार्यालय · बिहान १० – ४')}</Text>
        </View>
        <Text style={[Type.xs, { color: Colors.ink2, padding: 12 }]}>{tx('Facts only. No attack on other parties. Election code of conduct checked.', 'तथ्य मात्र। अरू दलमाथि आक्रमण छैन। निर्वाचन आचारसंहिता जाँचियो।')}</Text>
      </Card>
      <Card>
        {people.map((p, i) => (
          <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, minHeight: 48, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
            <Icon name={i < step + 1 ? 'check-circle' : 'circle'} size={18} color={i < step + 1 ? Colors.success : Colors.ink2} />
            <Text style={{ flex: 1, fontSize: 14, color: Colors.ink }}>{p}</Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{i < step + 1 ? tx('Approved', 'स्वीकृत') : tx('Waiting', 'पर्खँदै')}</Text>
          </View>
        ))}
      </Card>
      {step >= 2 ? (
        <Chip tone="approved" icon="check">{tx('Approved · posts at 7:00 AM on FB, IG, TikTok', 'स्वीकृत · बिहान ७:०० मा FB, IG, TikTok')}</Chip>
      ) : (
        <Btn icon="check" label={step === 0 ? tx('Approve as Media team', 'मिडिया टिम भई स्वीकृत') : tx('Approve as Hon. [Name]', 'माननीय [Name] भई स्वीकृत')} onPress={() => setStep((s) => s + 1)} />
      )}
    </>
  )
}
