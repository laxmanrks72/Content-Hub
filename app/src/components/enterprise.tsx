// Enterprise view (spec §6.15, prototype pages/Enterprise.jsx): Sample Bank Ltd. with branch
// pages. Overview (branches, compliance, sentiment), Approval chain (locked bilingual template,
// Draft → Marketing → Compliance → Head, send back, v2, audit trail), Urgent notice (2-approver
// fast-track) and Admin (roles, SSO, export). All SAMPLE.
import { useState } from 'react'
import { Pressable, Switch, Text, View } from 'react-native'

import { BranchInsights, BranchPhotos, CrisisMode, HotelRooms } from '@/components/enterprise-extras'
import { ModeHub } from '@/components/mode-extras'
import { BottomNav, Btn, Card, Chip, Icon, Page, Pill, SampleChip, Segmented, useT, type Tone } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'
import { useDemo } from '@/lib/demo'

const NAVY = Colors.enterprise
const BRANCHES: [string, string, number, number, 'ok' | 'waiting' | 'blocked'][] = [
  ['Kathmandu Main', 'काठमाडौँ मुख्य', 9, 0, 'ok'], ['Pokhara', 'पोखरा', 6, 2, 'waiting'], ['Biratnagar', 'विराटनगर', 5, 1, 'waiting'],
  ['Butwal', 'बुटवल', 4, 0, 'ok'], ['Nepalgunj', 'नेपालगन्ज', 2, 1, 'blocked'],
]
const STAGES = [
  { en: 'Draft', ne: 'ड्राफ्ट', who: 'Writer agent' }, { en: 'Marketing', ne: 'मार्केटिङ', who: 'Priya S.' },
  { en: 'Compliance', ne: 'कम्प्लायन्स', who: 'Rajan K.' }, { en: 'Head', ne: 'प्रमुख', who: 'Sunita M.' },
]
type Nav = 'overview' | 'approvals' | 'notices' | 'insights' | 'admin'
type Org = 'bank' | 'hotel'
const HOTELS: typeof BRANCHES = [
  ['Kathmandu', 'काठमाडौँ', 11, 1, 'ok'], ['Pokhara Lakeside', 'पोखरा लेकसाइड', 8, 2, 'waiting'], ['Chitwan', 'चितवन', 6, 0, 'ok'],
  ['Nagarkot', 'नगरकोट', 3, 1, 'waiting'], ['Lumbini', 'लुम्बिनी', 2, 1, 'blocked'],
]
const HOTEL_NOTICES = [
  { id: 'weather', icon: 'cloud-rain', en: 'Road / weather', ne: 'सडक / मौसम', dEn: 'The road to [Hotel] is blocked by landslide. Guests: call [Phone] for pickup.', dNe: 'पहिरोले [Hotel] जाने सडक अवरुद्ध छ। पाहुनाहरू पिकअपका लागि [Phone] मा फोन गर्नुहोस्।' },
  { id: 'fraud', icon: 'alert-octagon', en: 'Fake booking page', ne: 'नक्कली बुकिङ पेज', dEn: 'A fake page is taking advance payments in our name. Book only on our official page or [Phone].', dNe: 'हाम्रो नाममा नक्कली पेजले अग्रिम पैसा लिँदैछ। आधिकारिक पेज वा [Phone] बाट मात्र बुक गर्नुहोस्।' },
  { id: 'power', icon: 'zap-off', en: 'Power / water cut', ne: 'बिजुली / पानी कटौती', dEn: 'Backup power is on at [Hotel]. Hot water may be slow from [Time] to [Time].', dNe: '[Hotel] मा ब्याकअप बिजुली छ। [Time] देखि [Time] सम्म तातो पानी ढिलो हुन सक्छ।' },
  { id: 'holiday', icon: 'calendar', en: 'Festival offer pause', ne: 'चाड अफर रोक', dEn: 'Our Dashain offer is fully booked at all 5 hotels. Thank you!', dNe: 'हाम्रो दशैँ अफर ५ वटै होटलमा पूरा बुक भयो। धन्यवाद!' },
]
const ORG = {
  bank: { name: 'Sample Bank Ltd.', sub: ['Enterprise · 5 branch pages', 'इन्टरप्राइज · ५ शाखा पेज'], short: 'SAMPLE BANK LTD.', unit: ['Branches', 'शाखाहरू'], unitOne: ['Branch', 'शाखा'], kpi: ['Branch pages', 'शाखा पेज'],
    post: ['Fixed deposit rate post', 'मुद्दती निक्षेप दर पोस्ट'], head: ['New fixed deposit rate', 'नयाँ मुद्दती निक्षेप दर'], v1: '[X]', v2: '[X]% p.a.', neLine: 'नयाँ मुद्दती निक्षेप दर', neg: ['Most negative comments: ATM queue at Nepalgunj (sample).', 'धेरै नकारात्मक: नेपालगन्जको ATM लाइन (नमुना)।'], check: 'Compliance' },
  hotel: { name: 'Sample Hotels Group', sub: ['Hotel chain · 5 hotel pages', 'होटल चेन · ५ होटल पेज'], short: 'SAMPLE HOTELS', unit: ['Hotels', 'होटलहरू'], unitOne: ['Hotel', 'होटल'], kpi: ['Hotel pages', 'होटल पेज'],
    post: ['Winter stay offer post', 'जाडो बसाइ अफर पोस्ट'], head: ['Winter stay offer', 'जाडो बसाइ अफर'], v1: '[X]% off', v2: '[X]% off · 2 nights+', neLine: 'जाडो बसाइ अफर', neg: ['Most negative comments: slow check-in at Lumbini (sample).', 'धेरै नकारात्मक: लुम्बिनीमा ढिलो चेक-इन (नमुना)।'], check: 'Brand' },
}

export function Enterprise() {
  const { tx } = useT()
  const [nav, setNav] = useState<Nav>('overview')
  const [org, setOrg] = useState<Org>('bank')
  const o = ORG[org]
  const hotel = org === 'hotel'
  return (
    <Page title={o.name} sub={tx(o.sub[0], o.sub[1])} right={<SampleChip />}
      nav={<BottomNav value={nav} onChange={setNav} accent={NAVY} items={[
        { id: 'overview', icon: 'grid', label: tx('Overview', 'सारांश') }, { id: 'approvals', icon: 'check-square', label: tx('Approvals', 'स्वीकृति') },
        { id: 'notices', icon: 'volume-2', label: tx('Notices', 'सूचना') }, { id: 'insights', icon: 'bar-chart-2', label: tx('Insights', 'इनसाइट') },
        { id: 'admin', icon: 'shield', label: tx('Admin', 'एडमिन') },
      ]} />}>
      <Segmented value={org} onChange={(v) => { setOrg(v); setNav('overview') }} options={[{ id: 'bank', label: tx('Bank', 'बैंक') }, { id: 'hotel', label: tx('Hotel chain', 'होटल चेन') }]} />
      {nav === 'overview' ? <><Overview key={org} org={org} onOpen={() => setNav('approvals')} />{hotel ? <HotelRooms /> : null}</>
        : nav === 'approvals' ? <><ApprovalChain key={org} org={org} /><BranchPhotos key={'p' + org} hotel={hotel} /></>
        : nav === 'notices' ? <><CrisisMode /><UrgentNotice key={org} org={org} /></>
        : nav === 'insights' ? <BranchInsights hotel={hotel} />
        : <><Admin /><ModeHub report={hotel ? [['5 hotels reached 172K people', '५ होटलले १,७२,००० मानिसमा पुग्यो'], ['48 booking enquiries from posts', 'पोस्टबाट ४८ बुकिङ सोधपुछ'], ['Lumbini needs more posts', 'लुम्बिनीमा थप पोस्ट चाहिन्छ']] : [['5 branches reached 151K people', '५ शाखाले १,५१,००० मानिसमा पुग्यो'], ['96% posts in compliance', '९६% पोस्ट नियम अनुसार'], ['Nepalgunj: ATM complaints rising', 'नेपालगन्ज: ATM गुनासो बढ्दै']]} festival={hotel ? ['package, greeting, photo', 'प्याकेज, शुभकामना, फोटो'] : ['greeting, holiday notice, offer', 'शुभकामना, बिदा सूचना, अफर']} /></>}
    </Page>
  )
}

function Overview({ onOpen, org }: { onOpen: () => void; org: Org }) {
  const { tx, num, lang } = useT()
  const o = ORG[org]
  const kpis: [string, string, string][] = [['briefcase', tx(o.kpi[0], o.kpi[1]), '5'], ['shield', tx('In compliance', 'नियम अनुसार'), '96%'], ['lock', tx('Off-brand blocked', 'ब्रान्ड बाहिर रोकिएको'), '3']]
  const tone: Record<string, [Tone, string]> = { ok: ['approved', tx('On track', 'ठिक छ')], waiting: ['waiting', tx('Waiting', 'पर्खँदै')], blocked: ['danger', tx('Blocked', 'रोकिएको')] }
  return (
    <>
      <View style={{ borderRadius: 18, padding: 16, backgroundColor: NAVY }}>
        <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>{tx('This month · sample numbers', 'यो महिना · नमुना अंक')}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          {kpis.map(([ic, l, v]) => (
            <View key={l} style={{ flex: 1, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', padding: 10 }}>
              <Icon name={ic} size={18} color="#9FB4E8" />
              <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900', marginTop: 4 }}>{num(v)}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 11 }}>{l}</Text>
            </View>
          ))}
        </View>
        <Pressable onPress={onOpen} style={{ marginTop: 12, height: 44, borderRadius: 12, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Text style={{ fontWeight: '700', color: Colors.ink }}>{tx('4 posts wait for approval', '४ पोस्ट स्वीकृति पर्खँदै')}</Text>
          <Icon name="chevron-right" size={16} />
        </Pressable>
      </View>
      <Card>
        <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink, padding: 14, paddingBottom: 8 }}>{tx(o.unit[0], o.unit[1])}</Text>
        <View style={{ flexDirection: 'row', paddingHorizontal: 14, paddingVertical: 6, backgroundColor: '#F8F9FB', borderTopWidth: 1, borderBottomWidth: 1, borderColor: Colors.line }}>
          {[tx(o.unitOne[0], o.unitOne[1]), tx('Posts', 'पोस्ट'), tx('Waiting', 'बाँकी'), tx('Status', 'स्थिति')].map((h, i) => (
            <Text key={h} style={{ flex: i === 0 ? 2 : i === 3 ? 1.6 : 1, fontSize: 11, fontWeight: '700', color: Colors.ink2, textAlign: i === 0 ? 'left' : 'right' }}>{h}</Text>
          ))}
        </View>
        {(org === 'hotel' ? HOTELS : BRANCHES).map(([en, ne, posts, wait, st], i) => (
          <View key={en} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
            <Text style={{ flex: 2, fontSize: 13, fontWeight: '700', color: Colors.ink }}>{lang === 'en' ? en : ne}</Text>
            <Text style={{ flex: 1, fontSize: 13, textAlign: 'right', color: Colors.ink }}>{num(posts)}</Text>
            <Text style={{ flex: 1, fontSize: 13, textAlign: 'right', color: Colors.ink }}>{num(wait)}</Text>
            <View style={{ flex: 1.6, alignItems: 'flex-end' }}><Chip tone={tone[st][0]}>{tone[st][1]}</Chip></View>
          </View>
        ))}
      </Card>
      <Card style={{ padding: 14 }}>
        <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink, marginBottom: 8 }}>{tx('Comment sentiment · 7 days', 'कमेन्टको भाव · ७ दिन')}</Text>
        <View style={{ flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden' }}>
          <View style={{ width: '64%', backgroundColor: Colors.success }} />
          <View style={{ width: '24%', backgroundColor: Colors.line }} />
          <View style={{ width: '12%', backgroundColor: Colors.danger }} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
          {([['smile', Colors.success, tx('Positive', 'सकारात्मक'), '64'], ['meh', Colors.ink2, tx('Neutral', 'सामान्य'), '24'], ['frown', Colors.danger, tx('Negative', 'नकारात्मक'), '12']] as const).map(([ic, c, l, v]) => (
            <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Icon name={ic} size={15} color={c} />
              <Text style={[Type.xs, { color: Colors.ink }]}>{l} {num(v)}%</Text>
            </View>
          ))}
        </View>
        <Text style={[Type.xs, { color: Colors.ink2, marginTop: 8 }]}>{tx(o.neg[0], o.neg[1])}</Text>
      </Card>
    </>
  )
}

function ApprovalChain({ org }: { org: Org }) {
  const { tx, lang } = useT()
  const o = ORG[org]
  const { showToast } = useDemo()
  const [stage, setStage] = useState(1)
  const [version, setVersion] = useState(1)
  const [sentBack, setSentBack] = useState(false)
  const [log, setLog] = useState([{ who: 'Writer agent', what: tx('Draft v1 from the locked template', 'लक गरिएको टेम्प्लेटबाट ड्राफ्ट v1'), when: '9:02 AM' }])
  const rate = version > 1 ? o.v2 : o.v1
  const role = STAGES[Math.min(stage, 3)]
  const time = ['9:40 AM', '10:15 AM', '10:32 AM', '11:05 AM', '11:20 AM', '11:48 AM'][log.length] ?? '12:00 PM'
  const add = (who: string, what: string) => setLog((l) => [...l, { who, what, when: time }])
  const approve = () => {
    add(`${role.who} · ${role.en}`, tx(`Approved v${version}`, `v${version} स्वीकृत`))
    setSentBack(false)
    setStage((s) => s + 1)
    showToast({ text: stage === 3 ? tx('Approved by all 4. Goes out at 2:00 PM.', '४ जनाबाट स्वीकृत। दिउँसो २:०० मा जान्छ।') : tx(`Approved as ${role.en}. Sent to ${STAGES[stage + 1].en}.`, `${role.ne} भई स्वीकृत। ${STAGES[stage + 1].ne} लाई पठाइयो।`) })
  }
  const sendBack = () => {
    add(`${role.who} · ${role.en}`, tx('Sent back: add "Terms apply" and the rate date', 'फिर्ता: "सर्तहरू लागू" र दरको मिति थप्नुहोस्'))
    setSentBack(true)
    setStage(0)
  }
  const makeV2 = () => {
    setVersion(2)
    setSentBack(false)
    add('Writer agent', tx('Draft v2: added "Terms apply" and rate date', 'ड्राफ्ट v2: "सर्तहरू लागू" र दरको मिति थपियो'))
    setStage(2)
  }
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 19, fontWeight: '800', color: Colors.ink }}>{tx(o.post[0], o.post[1])}</Text>
        <Chip tone="neutral">v{version}</Chip>
      </View>
      <Card>
        <View style={{ padding: 16, backgroundColor: NAVY }}>
          <View style={{ position: 'absolute', top: 8, right: 8, height: 24, paddingHorizontal: 8, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icon name="lock" size={12} color="#fff" />
            <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{tx('Locked template', 'लक टेम्प्लेट')}</Text>
          </View>
          <Text style={{ fontSize: 11, fontWeight: '700', color: '#9FB4E8' }}>{o.short}</Text>
          <Text style={{ fontSize: 20, fontWeight: '900', color: '#fff', marginTop: 8 }}>{tx(o.head[0], o.head[1])}</Text>
          <Text style={{ fontSize: 30, fontWeight: '900', color: '#F2C14E' }}>{rate}</Text>
          <Text style={{ fontSize: 13, color: '#fff', marginTop: 4 }}>{o.neLine} · {rate}</Text>
          {version > 1 ? <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.85)', marginTop: 8 }}>From [Date] · Terms apply · [Date] देखि · सर्तहरू लागू</Text> : null}
        </View>
        <Text style={{ paddingHorizontal: 14, paddingVertical: 8, fontSize: 11, color: Colors.ink2 }}>🔒 {tx('Logo, colours and layout are locked. Only the rate and date can change.', 'लोगो, रङ र लेआउट लक छ। दर र मिति मात्र बदलिन्छ।')}</Text>
      </Card>
      <View style={{ flexDirection: 'row' }}>
        {STAGES.map((s, i) => {
          const done = i < stage || stage >= 4
          const now = i === stage && stage < 4
          const back = sentBack && i === 2
          const bg = back ? Colors.dangerSoft : done ? Colors.success : Colors.surface
          const bc = back ? Colors.danger : done ? Colors.success : now ? Colors.primary : Colors.line
          return (
            <View key={s.en} style={{ flex: 1, alignItems: 'center' }}>
              {i > 0 ? <View style={{ position: 'absolute', top: 15, right: '50%', width: '100%', height: 2, backgroundColor: i <= stage || stage >= 4 ? Colors.success : Colors.line }} /> : null}
              <View style={{ width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: bc, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
                {back ? <Icon name="corner-up-left" size={15} color={Colors.danger} /> : done ? <Icon name="check" size={15} color="#fff" /> : <Text style={{ fontSize: 12, fontWeight: '800', color: now ? Colors.primary : Colors.ink2 }}>{i + 1}</Text>}
              </View>
              <Text style={{ fontSize: 11.5, fontWeight: '700', color: Colors.ink, marginTop: 4 }}>{lang === 'en' ? s.en : s.ne}</Text>
              <Text style={{ fontSize: 10.5, color: Colors.ink2 }}>{s.who}</Text>
            </View>
          )
        })}
      </View>
      {stage >= 4 ? (
        <View style={{ height: 48, borderRadius: 12, backgroundColor: Colors.successSoft, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Icon name="check-circle" size={18} color={Colors.success} />
          <Text style={{ fontWeight: '700', color: Colors.success }}>{tx('Approved · goes out 2:00 PM on all 5 pages', 'स्वीकृत · दिउँसो २:०० मा ५ वटै पेजमा')}</Text>
        </View>
      ) : stage === 0 ? (
        <View style={{ borderRadius: 16, borderWidth: 1, borderColor: '#F3C5C8', backgroundColor: Colors.dangerSoft, padding: 14, gap: 6 }}>
          <Text style={{ fontWeight: '800', color: Colors.danger }}>{tx('Compliance sent it back', 'कम्प्लायन्सले फिर्ता पठायो')}</Text>
          <Text style={[Type.xs, { color: '#7A1F24' }]}>{tx('Add "Terms apply" and the date the rate starts.', '"सर्तहरू लागू" र दर सुरु हुने मिति थप्नुहोस्।')}</Text>
          <Btn icon="send" label={tx('Make v2 with these fixes', 'यी सुधारसहित v2 बनाउनुहोस्')} onPress={makeV2} />
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn variant="secondary" icon="corner-up-left" label={tx('Send back', 'फिर्ता पठाउनुहोस्')} disabled={stage !== 2 || version > 1} onPress={sendBack} style={{ flex: 1 }} />
          <Btn icon="check" label={tx(`Approve as ${role.en}`, `${role.ne} भई स्वीकृत`)} onPress={approve} style={{ flex: 1 }} />
        </View>
      )}
      {stage === 2 && version === 1 ? <Text style={{ fontSize: 11, color: Colors.ink2 }}>{tx('Try "Send back" as Compliance.', 'कम्प्लायन्सको रूपमा "फिर्ता" थिचेर हेर्नुहोस्।')}</Text> : null}
      <Card style={{ padding: 14, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Icon name="clock" size={17} color={Colors.primary} />
          <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Audit trail', 'अडिट ट्रेल')}</Text>
        </View>
        {log.map((e, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
            <Text style={[Type.xs, { width: 60, color: Colors.ink2 }]}>{e.when}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[Type.xs, { fontWeight: '800', color: Colors.ink }]}>{e.who}</Text>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{e.what}</Text>
            </View>
          </View>
        ))}
      </Card>
    </>
  )
}

const NOTICE_TYPES = [
  { id: 'maint', icon: 'tool', en: 'System maintenance', ne: 'प्रणाली मर्मत', dEn: 'Online banking will be down on [Date] from [Time] to [Time] for maintenance. ATMs keep working.', dNe: '[Date] मा [Time] देखि [Time] सम्म मर्मतका कारण अनलाइन बैंकिङ बन्द हुनेछ। ATM चलिरहन्छ।' },
  { id: 'holiday', icon: 'calendar', en: 'Public holiday', ne: 'सार्वजनिक बिदा', dEn: 'All branches are closed on [Date] for [Holiday]. Mobile banking works as usual.', dNe: '[Holiday] को अवसरमा [Date] मा सबै शाखा बन्द रहनेछन्। मोबाइल बैंकिङ सधैँझैँ चल्छ।' },
  { id: 'fraud', icon: 'alert-octagon', en: 'Fraud alert', ne: 'ठगी सावधानी', dEn: 'We never ask for your PIN or OTP by phone or message. Do not share it with anyone.', dNe: 'हामी फोन वा म्यासेजबाट कहिल्यै PIN वा OTP माग्दैनौँ। कसैलाई नदिनुहोस्।' },
  { id: 'weather', icon: 'cloud-rain', en: 'Weather closure', ne: 'मौसमका कारण बन्द', dEn: '[Branch] is closed today because of heavy rain. Please use the nearest branch or mobile banking.', dNe: 'भारी वर्षाका कारण [Branch] आज बन्द छ। नजिकको शाखा वा मोबाइल बैंकिङ प्रयोग गर्नुहोस्।' },
]
function UrgentNotice({ org }: { org: Org }) {
  const { tx } = useT()
  const { showToast } = useDemo()
  const [type, setType] = useState('fraud')
  const [allPages, setAllPages] = useState(true)
  const [pin, setPin] = useState(true)
  const [approvals, setApprovals] = useState(0)
  const types = org === 'hotel' ? HOTEL_NOTICES : NOTICE_TYPES
  const n = types.find((x) => x.id === type) ?? types[0]
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="zap" size={20} color={Colors.danger} />
        <Text style={{ flex: 1, fontSize: 19, fontWeight: '800', color: Colors.ink }}>{tx('Urgent notice', 'तत्काल सूचना')}</Text>
        <Chip tone="danger">{tx('Fast-track', 'छिटो बाटो')}</Chip>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {types.map((x) => <Pill key={x.id} icon={x.icon} label={tx(x.en, x.ne)} on={type === x.id} onPress={() => { setType(x.id); setApprovals(0) }} />)}
      </View>
      <Card style={{ padding: 14, gap: 12 }}>
        <View>
          <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.ink2, letterSpacing: 0.5 }}>ENGLISH</Text>
          <Text style={{ fontSize: 13.5, color: Colors.ink, marginTop: 2 }}>{n.dEn}</Text>
        </View>
        <View style={{ borderTopWidth: 1, borderColor: Colors.line, paddingTop: 12 }}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.ink2 }}>नेपाली</Text>
          <Text style={{ fontSize: 13.5, color: Colors.ink, marginTop: 2 }}>{n.dNe}</Text>
        </View>
      </Card>
      <Card>
        {([['briefcase', org === 'hotel' ? tx('Post on all 5 hotel pages', '५ वटै होटल पेजमा') : tx('Post on all 5 branch pages', '५ वटै शाखा पेजमा'), allPages, setAllPages], ['map-pin', tx('Pin to the top for 3 days', '३ दिन माथि पिन गर्नुहोस्'), pin, setPin]] as const).map(([ic, l, v, set], i) => (
          <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, minHeight: 52, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
            <Icon name={ic} size={18} color={Colors.ink2} />
            <Text style={{ flex: 1, fontSize: 13.5, fontWeight: '700', color: Colors.ink }}>{l}</Text>
            <Switch value={v} onValueChange={set} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
          </View>
        ))}
      </Card>
      <View style={{ borderRadius: 16, backgroundColor: Colors.warnSoft, padding: 14 }}>
        <Text style={{ fontWeight: '800', color: Colors.warn }}>{tx(`2 approvers needed · ${approvals} of 2`, `२ जना स्वीकृतकर्ता चाहिन्छ · २ मध्ये ${approvals === 0 ? '०' : approvals === 1 ? '१' : '२'}`)}</Text>
        <Text style={[Type.xs, { color: '#6B4300', marginTop: 2 }]}>{tx('Fast-track skips the normal 4 stages. Compliance Head and Branch Ops Head can approve.', 'छिटो बाटोले ४ चरण छोड्छ। कम्प्लायन्स प्रमुख र शाखा सञ्चालन प्रमुखले स्वीकृत गर्छन्।')}</Text>
      </View>
      {approvals >= 2 ? (
        <View style={{ height: 48, borderRadius: 12, backgroundColor: Colors.successSoft, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Icon name="check-circle" size={18} color={Colors.success} />
          <Text style={{ fontWeight: '700', color: Colors.success }}>{tx('Posted now', 'अहिले पोस्ट भयो')}{allPages ? tx(' on all pages', ' सबै पेजमा') : ''}{pin ? tx(' · pinned', ' · पिन') : ''}</Text>
        </View>
      ) : (
        <Btn icon="check" label={approvals === 0 ? tx('Approve as Compliance Head', 'कम्प्लायन्स प्रमुख भई स्वीकृत') : tx('Approve as Branch Ops Head', 'शाखा सञ्चालन प्रमुख भई स्वीकृत')}
          onPress={() => { setApprovals((a) => a + 1); showToast({ text: approvals === 0 ? tx('Approved by Compliance Head. 1 more.', 'कम्प्लायन्स प्रमुखबाट स्वीकृत। १ जना बाँकी।') : tx('Approved by Branch Ops Head. Posting now.', 'शाखा सञ्चालन प्रमुखबाट स्वीकृत। पोस्ट हुँदैछ।') }) }} />
      )}
    </>
  )
}

function Admin() {
  const { tx, num } = useT()
  const { showToast } = useDemo()
  const [tab, setTab] = useState<'roles' | 'sso' | 'export'>('roles')
  const [sso, setSso] = useState(true)
  const [force, setForce] = useState(true)
  const roles: [string, string, number, string][] = [
    ['Marketing', 'मार्केटिङ', 4, tx('Write, edit, first approval', 'लेख्ने, सम्पादन, पहिलो स्वीकृति')],
    ['Compliance', 'कम्प्लायन्स', 2, tx('Approve or send back, fast-track', 'स्वीकृत वा फिर्ता, छिटो बाटो')],
    ['Head', 'प्रमुख', 1, tx('Final approval', 'अन्तिम स्वीकृति')],
    ['Branch manager', 'शाखा प्रबन्धक', 5, tx('Own branch page, replies', 'आफ्नो शाखा पेज, जवाफ')],
    ['Viewer', 'हेर्ने मात्र', 8, tx('See posts and reports', 'पोस्ट र रिपोर्ट हेर्ने')],
  ]
  return (
    <>
      <Segmented value={tab} onChange={setTab} options={[{ id: 'roles', label: tx('Roles', 'भूमिका') }, { id: 'sso', label: 'SSO' }, { id: 'export', label: tx('Export', 'निर्यात') }]} />
      {tab === 'roles' ? (
        <Card>
          {roles.map(([en, ne, n, can], i) => (
            <View key={en} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="users" size={18} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx(en, ne)}</Text>
                <Text style={[Type.xs, { color: Colors.ink2 }]}>{can}</Text>
              </View>
              <Chip tone="neutral">{num(n)}</Chip>
            </View>
          ))}
        </Card>
      ) : tab === 'sso' ? (
        <Card>
          {([['key', tx('Single sign-on', 'सिंगल साइन-अन'), tx('Staff sign in with the bank’s own account', 'कर्मचारी बैंककै खाताबाट साइन इन'), sso, setSso], ['lock', tx('Only SSO, no passwords', 'SSO मात्र, पासवर्ड छैन'), tx('Turn off phone OTP for staff', 'कर्मचारीको फोन OTP बन्द'), force, setForce]] as const).map(([ic, l, sub, v, set], i) => (
            <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
              <Icon name={ic} size={18} color={Colors.ink2} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13.5, fontWeight: '800', color: Colors.ink }}>{l}</Text>
                <Text style={[Type.xs, { color: Colors.ink2 }]}>{sub}</Text>
              </View>
              <Switch value={v} onValueChange={set} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
            </View>
          ))}
          <Text style={[Type.xs, { color: Colors.ink2, padding: 14, borderTopWidth: 1, borderColor: Colors.line }]}>{tx('Domain: [bank-domain] · 20 staff signed in this week (sample)', 'डोमेन: [bank-domain] · यो हप्ता २० कर्मचारी साइन इन (नमुना)')}</Text>
        </Card>
      ) : (
        <Card style={{ padding: 14, gap: 10 }}>
          <Text style={{ fontSize: 13.5, color: Colors.ink }}>{tx('Download all posts, approvals and the audit trail for any date range.', 'जुनसुकै मितिको सबै पोस्ट, स्वीकृति र अडिट ट्रेल डाउनलोड गर्नुहोस्।')}</Text>
          {[tx('Audit trail (CSV)', 'अडिट ट्रेल (CSV)'), tx('Posts and captions (CSV)', 'पोस्ट र क्याप्सन (CSV)'), tx('Monthly report (PDF)', 'मासिक रिपोर्ट (PDF)')].map((l) => (
            <Btn key={l} variant="secondary" icon="download" label={l} onPress={() => showToast({ text: tx(`${l} is being prepared. We will email it to admins.`, `${l} तयार हुँदैछ। एडमिनलाई इमेल गरिन्छ।`) })} />
          ))}
          <Text style={{ fontSize: 11, color: Colors.ink2 }}>{tx('Exports are logged in the audit trail.', 'निर्यात अडिट ट्रेलमा राखिन्छ।')}</Text>
        </Card>
      )}
    </>
  )
}
