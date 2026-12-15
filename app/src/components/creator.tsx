// Content creator view (Reels / TikTok / Shorts). Home with reach per platform and trends,
// Reel maker (idea → hook → scenes → caption → post to TikTok, Reels, Shorts at once),
// Brand deals inbox with a rate card, and fan comments. All SAMPLE.
import { useState } from 'react'
import { Pressable, Switch, Text, View } from 'react-native'

import { Collabs, Earnings, ThumbnailTest } from '@/components/creator-extras'
import { ModeHub } from '@/components/mode-extras'
import { BottomNav, Btn, Card, Chip, H2, Icon, Page, PlatformBadge, Pill, SampleChip, Segmented, useT } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'
import { useDemo } from '@/lib/demo'

const C = Colors.creator
type Tab = 'home' | 'reel' | 'deals' | 'fans' | 'hub'

export function Creator() {
  const { tx } = useT()
  const [tab, setTab] = useState<Tab>('home')
  return (
    <Page title={tx('Content creator', 'कन्टेन्ट क्रिएटर')} sub={tx('Sample: Asha Travels · Reels, TikTok, Shorts', 'नमुना: आशा ट्राभल्स · रिल, टिकटक, सर्ट्स')} right={<SampleChip />}
      nav={<BottomNav value={tab} onChange={setTab} accent={C} items={[
        { id: 'home', icon: 'home', label: tx('Home', 'गृह') }, { id: 'reel', icon: 'film', label: tx('Reel', 'रिल') },
        { id: 'deals', icon: 'briefcase', label: tx('Deals', 'डिल') }, { id: 'fans', icon: 'heart', label: tx('Fans', 'फ्यान') },
        { id: 'hub', icon: 'user', label: tx('Hub', 'हब') },
      ]} />}>
      {tab === 'home' ? <Home onMake={() => setTab('reel')} /> : tab === 'reel' ? <ReelMaker /> : tab === 'deals' ? <><Deals /><Earnings /><Collabs /></> : tab === 'fans' ? <Fans />
        : <ModeHub report={[['+3,240 followers, 1.2M views', '+३,२४० फलोअर, १२ लाख भ्यु'], ['Top: Pokhara in Rs. 5,000 (TikTok)', 'उत्कृष्ट: रु. ५,००० मा पोखरा (TikTok)'], ['Rs. 47.4K earned · 1 new brand offer', 'रु. ४७.४ हजार कमाइ · १ नयाँ ब्रान्ड अफर']]} festival={['reel idea, trend, greeting', 'रिल आइडिया, ट्रेन्ड, शुभकामना']} />}
    </Page>
  )
}

function Home({ onMake }: { onMake: () => void }) {
  const { tx, num } = useT()
  const reach: [string, string, string, string][] = [['TT', 'TikTok', '48.2K', '+12%'], ['IG', 'Instagram', '21.5K', '+6%'], ['YT', 'YouTube', '9.8K', '+3%'], ['FB', 'Facebook', '15.1K', '+2%']]
  const trends: [string, string][] = [[tx('Winter trek in Mardi', 'जाडोमा मार्डी ट्रेक'), '🔥'], [tx('Rs. 5,000 Pokhara weekend', 'रु. ५,००० मा पोखरा'), '📈'], [tx('Trending sound: "Resham" remix', 'ट्रेन्डिङ साउन्ड: "रेशम" रिमिक्स'), '🎵']]
  return (
    <>
      <View style={{ borderRadius: 18, padding: 16, backgroundColor: C }}>
        <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>{tx('Followers · all platforms', 'फलोअर · सबै प्लेटफर्म')}</Text>
        <Text style={{ color: '#fff', fontSize: 30, fontWeight: '900' }}>{num('94.6')}K</Text>
        <Text style={{ color: '#fff', fontSize: 13 }}>{tx('+3,240 this week · 1.2M views', 'यो हप्ता +३,२४० · १२ लाख भ्यु')}</Text>
      </View>
      <Card>
        {reach.map(([p, name, v, g], i) => (
          <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
            <PlatformBadge p={p} />
            <Text style={{ flex: 1, fontSize: 14, fontWeight: '700', color: Colors.ink }}>{name}</Text>
            <Text style={{ fontSize: 14, fontWeight: '800', color: Colors.ink }}>{v}</Text>
            <Chip tone="approved">{g}</Chip>
          </View>
        ))}
      </Card>
      <H2>{tx('Trending for you', 'तपाईंका लागि ट्रेन्ड')}</H2>
      <Card>
        {trends.map(([l, e], i) => (
          <Pressable key={l} onPress={onMake} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, minHeight: 52, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
            <Text style={{ fontSize: 18 }}>{e}</Text>
            <Text style={{ flex: 1, fontSize: 14, color: Colors.ink }}>{l}</Text>
            <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.primary }}>{tx('Make reel', 'रिल बनाउनुहोस्')}</Text>
          </Pressable>
        ))}
      </Card>
      <Card style={{ padding: 14, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
        <Icon name="clock" size={20} color={C} />
        <Text style={{ flex: 1, fontSize: 13.5, color: Colors.ink }}>{tx('Best time today: 8:30 PM (your fans are most active).', 'आजको राम्रो समय: बेलुका ८:३० (फ्यान सबैभन्दा सक्रिय)।')}</Text>
      </Card>
    </>
  )
}

const HOOKS = [
  ['I did Pokhara in Rs. 5,000. Here is how.', 'रु. ५,००० मा पोखरा घुमेँ। यसरी।'],
  ['3 mistakes everyone makes in Pokhara', 'पोखरामा सबैले गर्ने ३ गल्ती'],
  ['POV: your first sunrise at Sarangkot', 'POV: सराङकोटमा पहिलो सूर्योदय'],
]
function ReelMaker() {
  const { tx } = useT()
  const { showToast } = useDemo()
  const [hook, setHook] = useState(0)
  const [len, setLen] = useState<'15' | '30' | '60'>('30')
  const [subs, setSubs] = useState(true)
  const [to, setTo] = useState({ TT: true, IG: true, YT: true, FB: false })
  const [step, setStep] = useState<'edit' | 'done'>('edit')
  const scenes: [string, string, string][] = [
    ['0–3s', tx('Hook on screen + you talking to camera', 'हुक लेखेर, क्यामेरामा बोल्दै'), 'mc:account-voice'],
    ['3–12s', tx('Bus ticket Rs. 800 · lakeside room Rs. 1,500', 'बस टिकट रु. ८०० · लेकसाइड कोठा रु. १,५००'), 'mc:bus'],
    ['12–22s', tx('Boating + Sarangkot sunrise clips', 'बोटिङ + सराङकोट सूर्योदय क्लिप'), 'mc:weather-sunset-up'],
    ['22–30s', tx('Total cost card + "Follow for part 2"', 'जम्मा खर्च कार्ड + "भाग २ का लागि फलो"'), 'mc:cash'],
  ]
  if (step === 'done') {
    return (
      <Card style={{ padding: 20, alignItems: 'center', gap: 10 }}>
        <Icon name="check-circle" size={40} color={Colors.success} />
        <Text style={{ fontSize: 16, fontWeight: '800', color: Colors.ink, textAlign: 'center' }}>{tx('Scheduled for 8:30 PM', 'बेलुका ८:३० मा तालिका भयो')}</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>{Object.entries(to).filter(([, v]) => v).map(([p]) => <PlatformBadge key={p} p={p} />)}</View>
        <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'center' }]}>{tx('Each platform gets its own caption and hashtags.', 'हरेक प्लेटफर्मलाई आफ्नै क्याप्सन र ह्यासट्याग।')}</Text>
        <Btn variant="ghost" size="compact" label={tx('Make another', 'अर्को बनाउनुहोस्')} onPress={() => setStep('edit')} />
      </Card>
    )
  }
  return (
    <>
      <H2>{tx('1. Pick a hook', '१. हुक छान्नुहोस्')}</H2>
      {HOOKS.map(([en, ne], i) => (
        <Pressable key={en} onPress={() => setHook(i)} accessibilityRole="radio" accessibilityState={{ checked: hook === i }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, borderWidth: 1.5, borderColor: hook === i ? C : Colors.line, backgroundColor: hook === i ? '#FDEDE9' : Colors.surface }}>
          <Icon name={hook === i ? 'check-circle' : 'circle'} size={18} color={hook === i ? C : Colors.ink2} />
          <Text style={{ flex: 1, fontSize: 14, fontWeight: '700', color: Colors.ink }}>{tx(en, ne)}</Text>
        </Pressable>
      ))}
      <H2>{tx('2. Length', '२. लम्बाइ')}</H2>
      <Segmented value={len} onChange={setLen} options={[{ id: '15', label: '15s' }, { id: '30', label: '30s' }, { id: '60', label: '60s' }]} />
      <H2>{tx('3. Scenes (AI script)', '३. दृश्य (AI स्क्रिप्ट)')}</H2>
      <Card>
        {scenes.map(([t, l, ic], i) => (
          <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
            <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: '#FDEDE9', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={ic} size={18} color={C} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontWeight: '800', color: C }}>{t}</Text>
              <Text style={{ fontSize: 13.5, color: Colors.ink }}>{l}</Text>
            </View>
          </View>
        ))}
      </Card>
      <H2>{tx('Thumbnail: pick or test', 'थम्बनेल: छान्नुहोस् वा परीक्षण')}</H2>
      <ThumbnailTest hook={tx(HOOKS[hook][0], HOOKS[hook][1])} />
      <Card style={{ padding: 14, gap: 6 }}>
        <Text style={{ fontSize: 11, fontWeight: '800', color: Colors.primary }}>✦ {tx('Caption', 'क्याप्सन')}</Text>
        <Text style={{ fontSize: 13.5, color: Colors.ink }}>{tx(HOOKS[hook][0], HOOKS[hook][1])} {tx('Save this for your next trip!', 'अर्को यात्राका लागि सेभ गर्नुहोस्!')}</Text>
        <Text style={{ fontSize: 13, color: Colors.primary }}>#pokhara #nepaltravel #budgettravel #visitnepal</Text>
      </Card>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, minHeight: 52 }}>
          <Text style={{ flex: 1, fontSize: 13.5, fontWeight: '700', color: Colors.ink }}>{tx('Auto subtitles (Nepali + English)', 'आफैँ सबटाइटल (नेपाली + अंग्रेजी)')}</Text>
          <Switch value={subs} onValueChange={setSubs} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
        </View>
      </Card>
      <H2>{tx('4. Post to', '४. कहाँ पोस्ट')}</H2>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {(['TT', 'IG', 'YT', 'FB'] as const).map((p) => (
          <Pill key={p} label={{ TT: 'TikTok', IG: 'IG Reels', YT: 'YT Shorts', FB: 'FB Reels' }[p]} on={to[p]} onPress={() => setTo((v) => ({ ...v, [p]: !v[p] }))} />
        ))}
      </View>
      <Btn icon="send" label={tx('Schedule 8:30 PM', 'बेलुका ८:३० मा तालिका')} disabled={!Object.values(to).some(Boolean)}
        onPress={() => { setStep('done'); showToast({ text: tx('Reel scheduled (sample)', 'रिल तालिका भयो (नमुना)') }) }} />
    </>
  )
}

function Deals() {
  const { tx } = useT()
  const [state, setState] = useState<Record<string, 'new' | 'yes' | 'no'>>({ a: 'new', b: 'new', c: 'yes' })
  const deals: [string, string, string, string, string][] = [
    ['a', 'Sample Trekking Gear', tx('1 Reel + 2 stories', '१ रिल + २ स्टोरी'), 'Rs. 25,000', tx('Fits your audience 92%', 'तपाईंको दर्शकसँग ९२% मेल')],
    ['b', 'Sample Noodles Co.', tx('3 TikToks in December', 'डिसेम्बरमा ३ टिकटक'), 'Rs. 40,000', tx('Food content does well for you', 'खानाको भिडियो तपाईंको राम्रो चल्छ')],
    ['c', 'Sample Hotel Pokhara', tx('Stay + 1 YouTube vlog', 'बसाइ + १ युट्युब भ्लग'), 'Rs. 30,000', tx('Accepted · shoot on 20 Dec', 'स्वीकृत · २० डिसेम्बरमा सुट')],
  ]
  return (
    <>
      <Card style={{ padding: 14, flexDirection: 'row', gap: 8 }}>
        {[[tx('Reel', 'रिल'), 'Rs. 15K'], [tx('Story', 'स्टोरी'), 'Rs. 5K'], ['TikTok', 'Rs. 12K'], ['Vlog', 'Rs. 30K']].map(([l, v]) => (
          <View key={l} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ fontSize: 15, fontWeight: '900', color: Colors.ink }}>{v}</Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{l}</Text>
          </View>
        ))}
      </Card>
      <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Your rate card (sample). Brands see it when they message you.', 'तपाईंको रेट कार्ड (नमुना)। ब्रान्डले म्यासेज गर्दा देख्छन्।')}</Text>
      <H2>{tx('Brand offers', 'ब्रान्ड अफर')}</H2>
      {deals.map(([id, brand, what, price, note]) => (
        <Card key={id} style={{ padding: 14, gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ flex: 1, fontSize: 15, fontWeight: '800', color: Colors.ink }}>{brand}</Text>
            <Text style={{ fontSize: 15, fontWeight: '900', color: Colors.success }}>{price}</Text>
          </View>
          <Text style={{ fontSize: 13.5, color: Colors.ink }}>{what}</Text>
          <Text style={[Type.xs, { color: Colors.ink2 }]}>{note}</Text>
          {state[id] === 'new' ? (
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
              <Btn variant="secondary" size="compact" label={tx('Say no', 'नाइँ')} onPress={() => setState((s) => ({ ...s, [id]: 'no' }))} style={{ flex: 1 }} />
              <Btn size="compact" icon="check" label={tx('Accept', 'स्वीकार')} onPress={() => setState((s) => ({ ...s, [id]: 'yes' }))} style={{ flex: 1 }} />
            </View>
          ) : (
            <Chip tone={state[id] === 'yes' ? 'approved' : 'neutral'}>{state[id] === 'yes' ? tx('Accepted', 'स्वीकार गरियो') : tx('Declined politely', 'नम्र रूपमा अस्वीकार')}</Chip>
          )}
        </Card>
      ))}
    </>
  )
}

function Fans() {
  const { tx } = useT()
  const [sent, setSent] = useState<string[]>([])
  const comments: [string, string, string, string][] = [
    ['p1', 'TT', tx('Which bus did you take?? 😍', 'कुन बस चढ्नुभयो?? 😍'), tx('Greenline from Kantipath, Rs. 800! Details in part 2 🚌', 'कान्तिपथबाट ग्रिनलाइन, रु. ८००! भाग २ मा विस्तार 🚌')],
    ['p2', 'IG', tx('Do a Mustang budget video please', 'मुस्ताङ बजेट भिडियो बनाउनुस् न'), tx('Noted! Mustang is on my list for January 🙏', 'नोट गरेँ! जनवरीमा मुस्ताङ 🙏')],
    ['p3', 'YT', tx('Is boating safe in winter?', 'जाडोमा बोटिङ सुरक्षित छ?'), tx('Yes, with a life jacket. Go before 4 PM when it is calm.', 'हो, लाइफ ज्याकेट लगाएर। ४ बजेअघि शान्त हुन्छ।')],
  ]
  return (
    <>
      <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Top fan questions from all platforms, with reply drafts in your style.', 'सबै प्लेटफर्मका फ्यान प्रश्न, तपाईंकै शैलीमा जवाफ ड्राफ्ट।')}</Text>
      {comments.map(([id, p, q, a]) => (
        <Card key={id} style={{ padding: 14, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <PlatformBadge p={p} />
            <Text style={{ flex: 1, fontSize: 14, fontWeight: '700', color: Colors.ink }}>{q}</Text>
          </View>
          <View style={{ borderRadius: 12, borderWidth: 1, borderColor: Colors.line, padding: 10 }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.primary }}>✦ {tx('Reply draft', 'जवाफ ड्राफ्ट')}</Text>
            <Text style={{ fontSize: 13.5, color: Colors.ink }}>{a}</Text>
          </View>
          {sent.includes(id) ? <Chip tone="approved" icon="check">{tx('Replied', 'जवाफ गयो')}</Chip> : <Btn size="compact" icon="send" label={tx('Send reply', 'जवाफ पठाउनुहोस्')} onPress={() => setSent((s) => [...s, id])} />}
        </Card>
      ))}
    </>
  )
}
