// Local shop view (spec §6.14, prototype pages/LocalShop.jsx): one Home per shop type (Salon,
// Pharmacy, Dairy) with its own KPIs and posts, Enquiries with a booking / medical-safety /
// order example, and Photo → post with the consent tick when a person is in the photo.
// SAMPLE shops and numbers; a preview of how the app adapts to other kinds of business.
import { useState, type ReactNode } from 'react'
import { Pressable, Switch, Text, View } from 'react-native'

import { FestivalCountdown, ModeHub } from '@/components/mode-extras'
import { GoogleReviews, Reminders, ViberBroadcast, type ShopType } from '@/components/shop-extras'
import { Avatar, BottomNav, Btn, Card, Chip, Icon, Page, PlatformBadge, SampleChip, Segmented, useT, type Tone } from '@/components/kit'
import { PostCanvas } from '@/components/post-canvas'
import { Colors, Type } from '@/constants/theme'
import type { Biz, L } from '@/lib/demo-data'

const d = (en: string, ne: string): L => ({ en, ne })
type Shop = {
  biz: Biz; kpis: [string, L, string][]
  posts: { title: L; when: L; p: string[]; chip: 'waiting' | 'approved' | 'posted' }[]
  post: { person: boolean; headline: L; sub: L; badge: L | null; cta: L }
}
const SHOPS: Record<ShopType, Shop> = {
  salon: {
    biz: { id: 'tara', name: d('Tara Beauty Salon', 'तारा ब्युटी सैलुन'), type: d('Beauty salon', 'ब्युटी सैलुन'), initials: 'TB', color: '#7B2D5B', accent: '#E8B04B' },
    kpis: [['calendar', d('Bookings this week', 'यो हप्ताको बुकिङ'), '23'], ['repeat', d('Repeat clients', 'दोहोरिने ग्राहक'), '61%'], ['star', d('Reviews', 'रिभ्यु'), '4.8']],
    posts: [
      { title: d('Dashain offer: [X]% off on facial', 'दशैँ अफर: फेसियलमा [X]% छुट'), when: d('Today 5:30 PM', 'आज बेलुका ५:३०'), p: ['FB', 'IG'], chip: 'waiting' },
      { title: d('Bridal makeup bookings open', 'ब्राइडल मेकअप बुकिङ खुला'), when: d('Tomorrow 10:00 AM', 'भोलि बिहान १०:००'), p: ['FB', 'IG'], chip: 'approved' },
    ],
    post: { person: true, headline: d('Glow this Dashain', 'यो दशैँमा चम्किनुहोस्'), sub: d('[X]% off every facial · till [Date]', 'हरेक फेसियलमा [X]% छुट · [Date] सम्म'), badge: d('[X]% off', '[X]% छुट'), cta: d('Book on Messenger', 'Messenger मा बुक') },
  },
  pharmacy: {
    biz: { id: 'pharma', name: d('Sample Pharmacy', 'नमुना फार्मेसी'), type: d('Pharmacy', 'फार्मेसी'), initials: 'SP', color: '#0B5E7E', accent: '#7FD3E8' },
    kpis: [['message-circle', d('Questions answered', 'जवाफ दिइएका प्रश्न'), '41'], ['alert-octagon', d('Sent to pharmacist', 'फार्मासिस्टलाई पठाइएको'), '6'], ['clock', d('Open till', 'खुला समय'), '9 PM']],
    posts: [
      { title: d('Open on Saturday 8 AM – 9 PM', 'शनिबार बिहान ८ – बेलुका ९ खुला'), when: d('Today 7:00 PM', 'आज बेलुका ७:००'), p: ['FB'], chip: 'waiting' },
      { title: d('Winter tip: keep children warm and drink water', 'जाडो टिप: बच्चालाई न्यानो राख्नुहोस्, पानी पिउनुहोस्'), when: d('Fri 8:00 AM', 'शुक्रबार बिहान ८:००'), p: ['FB', 'IG'], chip: 'approved' },
    ],
    post: { person: false, headline: d('Open this Saturday', 'यो शनिबार खुला'), sub: d('8 AM – 9 PM · home delivery nearby', 'बिहान ८ – बेलुका ९ · नजिक होम डेलिभरी'), badge: null, cta: d('Call [Phone]', '[Phone] मा फोन') },
  },
  dairy: {
    biz: { id: 'dairy', name: d('Sample Dairy', 'नमुना डेरी'), type: d('Dairy', 'डेरी'), initials: 'SD', color: '#1E5AA8', accent: '#F6E7B4' },
    kpis: [['truck', d('Orders today', 'आजका अर्डर'), '18'], ['droplet', d('Litres booked', 'बुक भएको लिटर'), '64'], ['repeat', d('Daily customers', 'दैनिक ग्राहक'), '37']],
    posts: [
      { title: d('Fresh paneer today — Rs. [X]/kg', 'आज ताजा पनिर — रु. [X]/केजी'), when: d('Today 6:30 AM', 'आज बिहान ६:३०'), p: ['FB', 'Viber'], chip: 'posted' },
      { title: d('Tihar sweets: order curd and ghee early', 'तिहार मिठाई: दही र घ्यू चाँडै अर्डर गर्नुहोस्'), when: d('Sun 7:00 AM', 'आइतबार बिहान ७:००'), p: ['FB', 'Viber'], chip: 'waiting' },
    ],
    post: { person: false, headline: d('Fresh paneer today', 'आज ताजा पनिर'), sub: d('Rs. [X]/kg · delivery before 8 AM', 'रु. [X]/केजी · बिहान ८ अघि डेलिभरी'), badge: d('Fresh', 'ताजा'), cta: d('Order on Viber', 'Viber मा अर्डर') },
  },
}
const CHIP = { waiting: d('Waiting', 'पर्खँदै'), approved: d('Approved', 'स्वीकृत'), posted: d('Posted', 'पोस्ट भयो') }
const brandOf = (b: Biz) => ({ main: b.color, accent: b.accent, bg: '#FBF7F2' })

export function LocalShop() {
  const { tx } = useT()
  const [type, setType] = useState<ShopType>('salon')
  const [tab, setTab] = useState<'home' | 'enq' | 'post' | 'cal' | 'hub'>('home')
  const s = SHOPS[type]
  return (
    <Page title={tx('Local shop view', 'स्थानीय पसल रूप')} sub={tx('How the app looks for other shops', 'अरू पसलका लागि एप कस्तो देखिन्छ')} right={<SampleChip />}
      nav={<BottomNav value={tab} onChange={setTab} items={[
        { id: 'home', icon: 'home', label: tx('Home', 'गृह') }, { id: 'enq', icon: 'message-circle', label: tx('Enquiries', 'सोधपुछ') },
        { id: 'post', icon: 'camera', label: tx('Photo→Post', 'फोटो→पोस्ट') }, { id: 'cal', icon: 'calendar', label: tx('Calendar', 'पात्रो') },
        { id: 'hub', icon: 'user', label: tx('Hub', 'हब') },
      ]} />}>
      <Segmented value={type} onChange={(v) => { setType(v); setTab('home') }} options={[{ id: 'salon', label: tx('Salon', 'सैलुन') }, { id: 'pharmacy', label: tx('Pharmacy', 'फार्मेसी') }, { id: 'dairy', label: tx('Dairy', 'डेरी') }]} />
      <ShopHeader biz={s.biz} />
      {tab === 'home' ? <><ShopHome key={type} s={s} type={type} onTab={setTab} /><ViberBroadcast key={'v' + type} type={type} /></>
        : tab === 'enq' ? <><Enquiries key={type} type={type} /><GoogleReviews key={'g' + type} type={type} /></>
        : tab === 'post' ? <PhotoToPost key={type} s={s} type={type} />
        : tab === 'cal' ? <><Reminders key={'r' + type} type={type} /><FestivalCountdown what={type === 'salon' ? ['offer, look, booking', 'अफर, लुक, बुकिङ'] : type === 'pharmacy' ? ['opening hours, health tip, greeting', 'खुल्ने समय, स्वास्थ्य टिप, शुभकामना'] : ['sweets order, price, greeting', 'मिठाई अर्डर, मूल्य, शुभकामना']} /></>
        : <ModeHub report={[['142 people saw your posts (+18%)', '१४२ जनाले पोस्ट हेरे (+१८%)'], ['23 enquiries, 21 answered', '२३ सोधपुछ, २१ को जवाफ'], ['Best post: weekend offer', 'उत्कृष्ट पोस्ट: शनिबारको अफर']]} festival={['offer, greeting, reminder', 'अफर, शुभकामना, सम्झना']} />}
    </Page>
  )
}

function ShopHeader({ biz }: { biz: Biz }) {
  const { t } = useT()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Avatar biz={biz} size={40} />
      <View>
        <Text style={[Type.xs, { color: Colors.ink2 }]}>{t(biz.type)}</Text>
        <Text style={{ fontSize: 16, fontWeight: '800', color: Colors.ink }}>{t(biz.name)}</Text>
      </View>
    </View>
  )
}

function ShopHome({ s, type, onTab }: { s: Shop; type: ShopType; onTab: (t: 'enq' | 'post') => void }) {
  const { tx, t, num } = useT()
  return (
    <>
      <View style={{ borderRadius: 18, padding: 16, backgroundColor: s.biz.color }}>
        <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>{tx('This week · sample numbers', 'यो हप्ता · नमुना अंक')}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
          {s.kpis.map(([ic, label, v]) => (
            <View key={label.en} style={{ flex: 1, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', padding: 10 }}>
              <Icon name={ic} size={18} color={s.biz.accent} />
              <Text style={{ color: '#fff', fontSize: 22, fontWeight: '900', marginTop: 4 }}>{num(v)}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 11 }}>{t(label)}</Text>
            </View>
          ))}
        </View>
      </View>
      <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Posts this week', 'यो हप्ताका पोस्ट')}</Text>
      {s.posts.map((p) => (
        <Card key={p.title.en} style={{ padding: 12, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <View style={{ width: 56, height: 56, borderRadius: 12, backgroundColor: s.biz.color, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: s.biz.accent, fontWeight: '900', fontSize: 12 }}>{s.biz.initials}</Text>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.ink }}>{t(p.title)}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <Chip tone={p.chip as Tone}>{t(CHIP[p.chip])}</Chip>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{t(p.when)}</Text>
              {p.p.map((x) => <PlatformBadge key={x} p={x} />)}
            </View>
          </View>
        </Card>
      ))}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Tile icon="image" label={tx('Photo → post', 'फोटो → पोस्ट')} onPress={() => onTab('post')} />
        <Tile icon={type === 'pharmacy' ? 'alert-octagon' : type === 'dairy' ? 'truck' : 'calendar'} label={type === 'salon' ? tx('Bookings', 'बुकिङ') : type === 'dairy' ? tx('Orders', 'अर्डर') : tx('Questions', 'प्रश्न')} onPress={() => onTab('enq')} />
      </View>
    </>
  )
}

function Tile({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ flex: 1, minHeight: 76, borderRadius: 16, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.surface, padding: 12, gap: 4 }}>
      <Icon name={icon} size={22} color={Colors.primary} />
      <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{label}</Text>
    </Pressable>
  )
}

function Head({ who, p, tag, time }: { who: string; p: string; tag: ReactNode; time: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.neutralSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="user" size={18} color={Colors.ink2} />
      </View>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{who}</Text>
        <PlatformBadge p={p} />
      </View>
      {tag}
      <Text style={[Type.xs, { color: Colors.ink2 }]}>{time}</Text>
    </View>
  )
}
const Quote = ({ children }: { children: ReactNode }) => <Text style={{ marginTop: 8, borderRadius: 12, backgroundColor: Colors.neutralSoft, paddingHorizontal: 12, paddingVertical: 8, fontSize: 15, color: Colors.ink, overflow: 'hidden' }}>{children}</Text>
function Draft({ children }: { children: ReactNode }) {
  const { tx } = useT()
  return (
    <View style={{ marginTop: 12, borderRadius: 12, borderWidth: 1, borderColor: Colors.line, paddingHorizontal: 12, paddingVertical: 8 }}>
      <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.primary }}>✦ {tx('Draft reply', 'जवाफको ड्राफ्ट')}</Text>
      <Text style={{ fontSize: 13.5, color: Colors.ink, marginTop: 2 }}>{children}</Text>
    </View>
  )
}

function Enquiries({ type }: { type: ShopType }) {
  const { tx, num } = useT()
  const [done, setDone] = useState<string | null>(null)
  const [slot, setSlot] = useState(1)
  const [qty, setQty] = useState(2)
  const slots = [tx('11:00 AM', 'बिहान ११:००'), tx('2:00 PM', 'दिउँसो २:००'), tx('4:30 PM', 'बेलुका ४:३०')]

  const body =
    type === 'salon' ? (
      <>
        <Head who="Sita K." p="IG" tag={<Chip tone="posted" icon="calendar">{tx('Booking', 'बुकिङ')}</Chip>} time={tx('12 min', '१२ मिनेट')} />
        <Quote>{tx('Is there a facial slot on Saturday at 2?', 'फेसियलको लागि शनिबार २ बजे स्लट छ?')}</Quote>
        <Text style={[Type.xs, { color: Colors.ink2, marginTop: 12, marginBottom: 6 }]}>{tx('Free slots on Saturday', 'शनिबारका खाली स्लट')}</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {slots.map((x, i) => (
            <Pressable key={x} onPress={() => setSlot(i)} accessibilityRole="radio" accessibilityState={{ checked: slot === i }} style={{ flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: slot === i ? Colors.primary : Colors.line, backgroundColor: slot === i ? Colors.primarySoft : Colors.surface, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: slot === i ? Colors.primary : Colors.ink }}>{x}</Text>
            </Pressable>
          ))}
        </View>
        <Draft>{tx(`Yes! Saturday ${slots[slot]} is free. Shall we book it for you?`, `छ! शनिबार ${slots[slot]} खाली छ। बुक गरौँ?`)}</Draft>
        <Btn icon="send" label={tx('Book and reply', 'बुक गरेर जवाफ')} onPress={() => setDone(tx('Booked and replied to Sita K.', 'बुक भयो, सीता के. लाई जवाफ गयो'))} style={{ marginTop: 12 }} />
      </>
    ) : type === 'pharmacy' ? (
      <>
        <Head who="Kamal P." p="FB" tag={<Chip tone="danger" icon="alert-octagon">{tx('Medical', 'औषधि सल्लाह')}</Chip>} time={tx('8 min', '८ मिनेट')} />
        <Quote>{tx('My child has fever, how many paracetamol can I give?', 'बच्चालाई ज्वरो आयो, कति वटा पारासिटामोल दिने?')}</Quote>
        <View style={{ marginTop: 12, borderRadius: 12, backgroundColor: Colors.dangerSoft, padding: 12, flexDirection: 'row', gap: 8 }}>
          <Icon name="alert-triangle" size={18} color={Colors.danger} />
          <Text style={[Type.xs, { flex: 1, color: '#7A1F24' }]}>
            <Text style={{ fontWeight: '800' }}>{tx('We do not write doses. ', 'हामी मात्रा लेख्दैनौँ। ')}</Text>
            {tx('Dose questions go to your pharmacist. Only a safe line is sent.', 'मात्राको प्रश्न फार्मासिस्टलाई जान्छ। सुरक्षित लाइन मात्र पठाइन्छ।')}
          </Text>
        </View>
        <Draft>{tx('Please call us at [Phone] so our pharmacist can help. If the fever is high, see a doctor.', 'फार्मासिस्टले सहयोग गर्न [Phone] मा फोन गर्नुहोस्। ज्वरो धेरै छ भने डाक्टरलाई देखाउनुहोस्।')}</Draft>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <Btn variant="secondary" icon="user" label={tx('To pharmacist', 'फार्मासिस्टलाई')} onPress={() => setDone(tx('Sent to the pharmacist', 'फार्मासिस्टलाई पठाइयो'))} style={{ flex: 1 }} />
          <Btn icon="send" label={tx('Send safe line', 'सुरक्षित लाइन')} onPress={() => setDone(tx('Safe line sent', 'सुरक्षित लाइन पठाइयो'))} style={{ flex: 1 }} />
        </View>
      </>
    ) : (
      <>
        <Head who="Rita M." p="Viber" tag={<Chip tone="approved" icon="truck">{tx('Order', 'अर्डर')}</Chip>} time={tx('5 min', '५ मिनेट')} />
        <Quote>{tx('Please send milk tomorrow morning.', 'भोलि बिहान दूध पठाइदिनुस्।')}</Quote>
        <View style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ flex: 1, fontSize: 14, color: Colors.ink }}>{tx('Milk, litres', 'दूध, लिटर')}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: Colors.line }}>
            <Pressable onPress={() => setQty((q) => Math.max(1, q - 1))} accessibilityLabel={tx('Less', 'घटाउनुहोस्')} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 20, fontWeight: '700' }}>−</Text></Pressable>
            <Text style={{ width: 32, textAlign: 'center', fontWeight: '700', color: Colors.ink }}>{num(qty)}</Text>
            <Pressable onPress={() => setQty((q) => q + 1)} accessibilityLabel={tx('More', 'बढाउनुहोस्')} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 20, fontWeight: '700' }}>+</Text></Pressable>
          </View>
        </View>
        <Text style={[Type.xs, { color: Colors.ink2, marginTop: 4 }]}>{tx(`Rs. ${qty * 110} at Rs. 110/litre (sample)`, `रु. ${num(qty * 110)}, लिटरको रु. ११० (नमुना)`)}</Text>
        <Draft>{tx(`Confirmed: ${qty} litres of milk, Rs. ${qty * 110}. Delivery before 7 AM tomorrow.`, `पक्का: ${num(qty)} लिटर दूध, रु. ${num(qty * 110)}। भोलि बिहान ७ अघि डेलिभरी।`)}</Draft>
        <Btn icon="check" label={tx('Confirm order', 'अर्डर पक्का गर्नुहोस्')} onPress={() => setDone(tx('Order confirmed and replied', 'अर्डर पक्का, जवाफ गयो'))} style={{ marginTop: 12 }} />
      </>
    )

  const more: [string, string, boolean][] = {
    salon: [['Puja M.', tx('Keratin price?', 'केराटिनको मूल्य?'), true], ['Anita R.', tx('Hair colour was not good.', 'हेयर कलर राम्रो भएन।'), false]] as [string, string, boolean][],
    pharmacy: [['Bina S.', tx('Is it open on Saturday?', 'शनिबार खुला छ?'), true], ['Hari K.', tx('Can I take this with blood-pressure medicine?', 'प्रेसरको औषधिसँग खान मिल्छ?'), false]] as [string, string, boolean][],
    dairy: [['Sunil T.', tx('Is paneer fresh today?', 'आज पनिर ताजा छ?'), true], ['Mina G.', tx('Milk was sour yesterday.', 'हिजोको दूध अमिलो थियो।'), false]] as [string, string, boolean][],
  }[type]

  return (
    <>
      <Card style={{ padding: 14 }}>
        {done ? (
          <View style={{ alignItems: 'center', gap: 8, paddingVertical: 24 }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.successSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="check-circle" size={28} color={Colors.success} />
            </View>
            <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.ink, textAlign: 'center' }}>{done}</Text>
            <Btn variant="ghost" size="compact" label={tx('Show again', 'फेरि देखाउनुहोस्')} onPress={() => setDone(null)} />
          </View>
        ) : body}
      </Card>
      <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Also waiting', 'अरू पनि पर्खँदै')}</Text>
      <Card>
        {more.map(([who, msg, safe], i) => (
          <View key={who} style={{ paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '800', color: Colors.ink }}>{who}</Text>
              <Text style={{ fontSize: 13, color: Colors.ink2 }} numberOfLines={1}>{msg}</Text>
            </View>
            {safe ? <Chip tone="approved" icon="check">{tx('Safe reply ready', 'जवाफ तयार')}</Chip> : <Chip tone="needsYou">{tx('Needs you', 'तपाईं चाहिन्छ')}</Chip>}
          </View>
        ))}
      </Card>
    </>
  )
}

function PhotoToPost({ s, type }: { s: Shop; type: ShopType }) {
  const { tx, t } = useT()
  const [photo, setPhoto] = useState(false)
  const [consent, setConsent] = useState(false)
  const [made, setMade] = useState(false)
  const [approved, setApproved] = useState(false)
  const P = s.post
  const canMake = photo && (!P.person || consent)

  if (made) {
    return (
      <>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Finished post · 4:5', 'तयार पोस्ट · ४:५')}</Text>
          <Chip tone="neutral" icon="star">{tx('AI-made design', 'AI ले बनाएको डिजाइन')}</Chip>
        </View>
        <View style={{ alignSelf: 'center', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: Colors.line }}>
          <PostCanvas w={290} h={362} layout="frame" brand={brandOf(s.biz)} initials={s.biz.initials} name={t(s.biz.name)} headline={t(P.headline)} sub={t(P.sub)} badge={P.badge ? t(P.badge) : undefined} cta={t(P.cta)} />
        </View>
        {P.person ? <Text style={[Type.xs, { color: Colors.success }]}>✓ {tx('Consent recorded. The person in the photo was not edited by AI.', 'अनुमति राखियो। फोटोको व्यक्तिलाई AI ले सम्पादन गरेन।')}</Text> : null}
        <Text style={{ fontSize: 13.5, color: Colors.ink }}>{t(P.sub)}. {t(P.cta)}.</Text>
        {approved ? (
          <View style={{ height: 48, borderRadius: 12, backgroundColor: Colors.successSoft, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Icon name="check-circle" size={18} color={Colors.success} />
            <Text style={{ fontWeight: '700', color: Colors.success }}>{tx('Approved · goes out 6:00 PM', 'स्वीकृत · बेलुका ६:०० जान्छ')}</Text>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn variant="secondary" icon="edit-3" label={tx('Change', 'बदल्नुहोस्')} onPress={() => setMade(false)} style={{ flex: 1 }} />
            <Btn icon="check" label={tx('Approve', 'स्वीकृत')} onPress={() => setApproved(true)} style={{ flex: 1 }} />
          </View>
        )}
      </>
    )
  }
  return (
    <>
      <Pressable onPress={() => setPhoto(true)} accessibilityLabel={photo ? tx('Photo added', 'फोटो थपियो') : tx('Add a photo', 'फोटो थप्नुहोस्')}
        style={{ height: 300, borderRadius: 18, overflow: 'hidden', borderWidth: photo ? 0 : 2, borderStyle: 'dashed', borderColor: Colors.line, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        {photo ? (
          <PostCanvas w={360} h={300} layout="full" brand={brandOf(s.biz)} initials={s.biz.initials} name="" headline="" />
        ) : (
          <>
            <Icon name="image" size={36} color={Colors.primary} />
            <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.ink }}>{tx('Add a photo', 'फोटो थप्नुहोस्')}</Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{type === 'salon' ? tx('e.g. a client after a facial', 'जस्तै: फेसियलपछिको ग्राहक') : tx('e.g. your shelf or product', 'जस्तै: तपाईंको र्‍याक वा सामान')}</Text>
          </>
        )}
      </Pressable>
      {photo && P.person ? (
        <View style={{ flexDirection: 'row', gap: 12, borderRadius: 16, borderWidth: 1, borderColor: consent ? Colors.success : '#F3D9A8', backgroundColor: consent ? Colors.successSoft : Colors.warnSoft, padding: 14, alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13.5, fontWeight: '700', color: Colors.ink }}>{tx('This person agreed to be in our post', 'यो व्यक्तिले पोस्टमा आउन अनुमति दिनुभयो')}</Text>
            <Text style={[Type.xs, { color: Colors.ink2, marginTop: 2 }]}>{tx('A person is in this photo. AI never edits people.', 'फोटोमा व्यक्ति हुनुहुन्छ। AI ले मानिसलाई कहिल्यै सम्पादन गर्दैन।')}</Text>
          </View>
          <Switch value={consent} onValueChange={setConsent} trackColor={{ true: Colors.success }} thumbColor="#FFFFFF" />
        </View>
      ) : null}
      {photo && !P.person ? <Text style={[Type.xs, { color: Colors.ink2 }]}>✓ {tx('No people found in the photo.', 'फोटोमा मानिस भेटिएन।')}</Text> : null}
      <Btn icon="star" label={tx('Make the post', 'पोस्ट बनाउनुहोस्')} disabled={!canMake} onPress={() => setMade(true)} />
      {photo && P.person && !consent ? <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'center' }]}>{tx('Tick consent first.', 'पहिले अनुमतिमा टिक लगाउनुहोस्।')}</Text> : null}
    </>
  )
}
