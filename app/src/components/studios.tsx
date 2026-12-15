// Create's other ways in (spec §6.3 / §6.5, prototype pages/CreateMore.jsx, Create.jsx VoiceInput,
// VideoStudio.jsx): Carousel, Story, Repurpose, By voice, From video. Each ends in drafts that go
// to Home → Approve; nothing posts without approval. SAMPLE: no real speech-to-text or video
// processing yet; the "heard" words, top posts and clips are placeholders.
import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native'

import { Btn, Card, Chip, Icon, Pill, SampleChip, Segmented, useT } from '@/components/kit'
import { PostCanvas } from '@/components/post-canvas'
import { Colors, Type } from '@/constants/theme'
import type { ApproveItem, Biz, L } from '@/lib/demo-data'
import { VOICE_LINE } from '@/lib/demo-data'

type Done = (drafts: Partial<ApproveItem>[]) => void
type StudioProps = { biz: Biz; blocked: boolean; onDone: Done }

const d = (en: string, ne: string): L => ({ en, ne })
const both = (v: string): L => ({ en: v, ne: v })
const brandOf = (b: Biz) => ({ main: b.color, accent: b.accent, bg: '#FBF7F2' })

/* ---------- small shared parts ---------- */
function Field({ label, value, onChange, max, placeholder }: { label: string; value: string; onChange: (v: string) => void; max?: number; placeholder?: string }) {
  const { num } = useT()
  const over = !!max && value.length > max
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{label}</Text>
        {max ? <Text style={[Type.xs, { color: over ? Colors.danger : Colors.ink2, fontWeight: over ? '700' : '400' }]}>{num(value.length)} / {num(max)}</Text> : null}
      </View>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={Colors.ink2}
        style={{ height: 46, borderRadius: 12, borderWidth: 1, borderColor: over ? Colors.danger : Colors.line, backgroundColor: Colors.surface, paddingHorizontal: 12, fontSize: 15, color: Colors.ink }}
      />
    </View>
  )
}

export function Blocked() {
  const { tx } = useT()
  return (
    <View style={{ flexDirection: 'row', gap: 8, borderRadius: 12, backgroundColor: Colors.warnSoft, padding: 10 }}>
      <Icon name="alert-circle" size={16} color={Colors.warn} />
      <Text style={[Type.xs, { flex: 1, color: Colors.warn }]}>
        {tx('Monthly post limit reached. Upgrade or buy a pack to send new drafts.', 'मासिक पोस्ट सीमा पुग्यो। नयाँ ड्राफ्ट पठाउन अपग्रेड वा प्याक किन्नुहोस्।')}
      </Text>
    </View>
  )
}

function Choice({ on, onPress, icon, label, tall }: { on: boolean; onPress: () => void; icon?: string; label: string; tall?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      style={{
        flex: 1, minHeight: tall ? 70 : 48, borderRadius: 12, borderWidth: 2, borderColor: on ? Colors.primary : Colors.line,
        backgroundColor: on ? Colors.primarySoft : Colors.surface, padding: 8, gap: 4,
        flexDirection: tall ? 'column' : 'row', alignItems: 'center', justifyContent: tall ? 'center' : 'flex-start',
      }}>
      {icon ? <Icon name={icon} size={tall ? 20 : 18} color={on ? Colors.primary : Colors.ink} /> : null}
      <Text style={{ fontSize: tall ? 11 : 13, fontWeight: '700', color: on ? Colors.primary : Colors.ink, textAlign: 'center', flexShrink: 1 }}>{label}</Text>
    </Pressable>
  )
}

/* ================= Carousel, slide by slide ================= */
export function CarouselBuilder({ biz, blocked, onDone }: StudioProps) {
  const { tx, num, t } = useT()
  const start: Record<string, string[]> = {
    tara: [tx('Winter skin care', 'जाडोमा छाला हेरचाह'), tx('1. Drink warm water', '१. मनतातो पानी पिउनुहोस्'), tx('2. Moisturise at night', '२. राति मोइस्चराइज'), tx('Book a facial with us', 'हामीसँग फेसियल बुक गर्नुहोस्')],
    ipo: [tx('How to apply for an IPO', 'IPO कसरी भर्ने'), tx('1. Open Mero Share', '१. मेरो सेयर खोल्नुहोस्'), tx('2. Pick the issue, enter units', '२. इस्यु छानेर कित्ता हाल्नुहोस्'), tx('Not investment advice', 'लगानी सल्लाह होइन')],
  }
  const [slides, setSlides] = useState<string[]>(
    start[biz.id] ?? [tx('Our week in 4 slides', '४ स्लाइडमा हाम्रो हप्ता'), tx('What is new', 'के नयाँ छ'), tx('Price this week: Rs. [X]', 'यो हप्ताको मूल्य: रु. [X]'), tx('Message us to order', 'अर्डरका लागि म्यासेज')],
  )
  const [cur, setCur] = useState(0)
  const n = slides.length
  const set = (v: string) => setSlides((s) => s.map((x, j) => (j === cur ? v : x)))
  const move = (dir: number) => {
    setSlides((s) => {
      const c = [...s]
      ;[c[cur], c[cur + dir]] = [c[cur + dir], c[cur]]
      return c
    })
    setCur(cur + dir)
  }
  const remove = () => {
    setSlides((s) => s.filter((_, j) => j !== cur))
    setCur(Math.max(0, cur - 1))
  }
  const add = () => {
    if (n >= 10) return
    setSlides((s) => [...s, ''])
    setCur(n)
  }
  const label = cur === 0 ? tx('Slide 1 · cover', 'स्लाइड १ · कभर') : cur === n - 1 ? tx(`Slide ${n} · last (call to action)`, `स्लाइड ${num(n)} · अन्तिम (कल टु एक्सन)`) : tx(`Slide ${cur + 1}`, `स्लाइड ${num(cur + 1)}`)

  return (
    <View style={{ gap: 12 }}>
      <View style={{ alignItems: 'center' }}>
        <View style={{ borderRadius: 14, overflow: 'hidden' }}>
          <PostCanvas w={232} h={290} layout={cur === 0 ? 'full' : 'split'} brand={brandOf(biz)} initials={biz.initials} name={t(biz.name)} headline={slides[cur] || '…'} />
        </View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {slides.map((s, i) => (
          <Pressable key={i} onPress={() => setCur(i)} accessibilityLabel={tx(`Slide ${i + 1}`, `स्लाइड ${num(i + 1)}`)} style={{ borderRadius: 10, borderWidth: 2, borderColor: cur === i ? Colors.primary : 'transparent', overflow: 'hidden' }}>
            <PostCanvas w={64} h={80} layout={i === 0 ? 'full' : 'split'} brand={brandOf(biz)} initials={biz.initials} name="" headline={s || '…'} />
            <View style={{ position: 'absolute', left: 3, top: 3, paddingHorizontal: 4, borderRadius: 4, backgroundColor: 'rgba(14,23,38,0.7)' }}>
              <Text style={{ color: '#fff', fontSize: 9, fontWeight: '800' }}>{num(i + 1)}</Text>
            </View>
          </Pressable>
        ))}
        {n < 10 ? (
          <Pressable onPress={add} accessibilityLabel={tx('Add a slide', 'स्लाइड थप्नुहोस्')} style={{ width: 64, height: 84, borderRadius: 10, borderWidth: 2, borderStyle: 'dashed', borderColor: Colors.line, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="plus" color={Colors.primary} />
          </Pressable>
        ) : null}
      </ScrollView>
      <Field label={label} value={slides[cur] ?? ''} onChange={set} max={40} />
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <Btn size="compact" variant="secondary" icon="arrow-left" label={tx('Left', 'बायाँ')} disabled={cur === 0} onPress={() => move(-1)} />
        <Btn size="compact" variant="secondary" icon="arrow-right" label={tx('Right', 'दायाँ')} disabled={cur === n - 1} onPress={() => move(1)} />
        <Btn size="compact" variant="secondary" icon="trash-2" label={tx('Remove', 'हटाउनुहोस्')} disabled={n <= 2} onPress={remove} />
        <Text style={[Type.xs, { marginLeft: 'auto', color: Colors.ink2 }]}>{tx(`${n} of 10 slides`, `१० मध्ये ${num(n)} स्लाइड`)}</Text>
      </View>
      {blocked ? <Blocked /> : null}
      <Btn
        icon="send"
        label={tx('Send for approval', 'स्वीकृतिमा पठाउनुहोस्')}
        disabled={blocked || slides.some((s) => !s.trim() || s.length > 40)}
        onPress={() => onDone([{ biz: biz.id, title: both(slides[0]), headline: both(slides[0]), platforms: ['FB', 'IG'], format: d(`Carousel · ${n} slides`, `क्यारोसेल · ${num(n)} स्लाइड`), caption: both(slides.join(' · ')) }])}
      />
    </View>
  )
}

/* ================= Story, 9:16 quick formats ================= */
const STORY = [
  { id: 'countdown', icon: 'clock', name: d('Offer countdown', 'अफर काउन्टडाउन'), sticker: d('Ends in 2 days', '२ दिनमा सकिन्छ'), head: d('Dashain offer ends soon', 'दशैँ अफर छिट्टै सकिन्छ') },
  { id: 'poll', icon: 'bar-chart-2', name: d('Poll', 'मत सर्वेक्षण'), sticker: d('Yes · No', 'हो · होइन'), head: d('Which one do you like?', 'कुन मन पर्‍यो?') },
  { id: 'question', icon: 'help-circle', name: d('Ask me', 'सोध्नुहोस्'), sticker: d('Ask us anything', 'जे पनि सोध्नुहोस्'), head: d('Your questions, our answers', 'तपाईंको प्रश्न, हाम्रो जवाफ') },
  { id: 'special', icon: 'star', name: d('Today’s special', 'आजको विशेष'), sticker: d('Today only', 'आज मात्र'), head: d('Today’s special is here', 'आजको विशेष आयो') },
]
export function StoryMaker({ biz, blocked, onDone }: StudioProps) {
  const { tx, t } = useT()
  const [kind, setKind] = useState('countdown')
  const [text, setText] = useState('')
  const [link, setLink] = useState(true)
  const s = STORY.find((x) => x.id === kind) ?? STORY[0]
  const head = text || t(s.head)
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 6 }} accessibilityRole="radiogroup">
        {STORY.map((x) => <Choice key={x.id} tall on={kind === x.id} onPress={() => setKind(x.id)} icon={x.icon} label={t(x.name)} />)}
      </View>
      <View style={{ alignSelf: 'center', borderRadius: 18, overflow: 'hidden' }}>
        <PostCanvas w={170} h={302} layout="full" brand={brandOf(biz)} initials={biz.initials} name={t(biz.name)} headline={head} />
        <View style={{ position: 'absolute', bottom: 64, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, backgroundColor: '#fff' }}>
          <Icon name={s.icon} size={13} />
          <Text style={{ fontSize: 12, fontWeight: '800', color: Colors.ink }}>{t(s.sticker)}</Text>
        </View>
        {link ? (
          <View style={{ position: 'absolute', bottom: 24, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.9)' }}>
            <Icon name="link-2" size={12} color={Colors.primary} />
            <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.primary }}>{tx('Book now', 'अहिले बुक')}</Text>
          </View>
        ) : null}
      </View>
      <Field label={tx('Text on the story', 'स्टोरीमा लेख्ने')} value={text} onChange={setText} max={32} placeholder={t(s.head)} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 }}>
        <Text style={{ flex: 1, fontSize: 13, color: Colors.ink }}>{tx('Add a "Book now" link sticker', '"अहिले बुक" लिङ्क स्टिकर थप्नुहोस्')}</Text>
        <Switch value={link} onValueChange={setLink} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
      </View>
      <Text style={{ fontSize: 11, color: Colors.ink2 }}>{tx('Stories last 24 hours on Instagram and Facebook.', 'स्टोरी Instagram र Facebook मा २४ घण्टा रहन्छ।')}</Text>
      {blocked ? <Blocked /> : null}
      <Btn
        icon="send"
        label={tx('Send for approval', 'स्वीकृतिमा पठाउनुहोस्')}
        disabled={blocked || text.length > 32}
        onPress={() => onDone([{ biz: biz.id, title: both(`${head} — ${t(s.name)}`), headline: both(head), platforms: ['IG', 'FB'], format: d('Story · 9:16', 'स्टोरी · ९:१६'), caption: both(`${head} · ${t(s.sticker)}`) }])}
      />
    </View>
  )
}

/* ================= Repurpose an old post ================= */
type Top = [L, string, string]
const TOP: Record<string, Top[]> = {
  me: [[d('Teej special offer', 'तीज विशेष अफर'), '4.2k', 'Single image'], [d('Thank you, 500 happy clients', '५०० खुसी ग्राहक, धन्यवाद'), '3.1k', 'Carousel']],
  tara: [[d('Bridal look, before and after', 'ब्राइडल लुक, अघि र पछि'), '12.4k', 'Carousel'], [d('3 winter hair tips', 'जाडोमा कपालका ३ टिप'), '8.1k', 'Reel']],
  ipo: [[d('Result day: did you get it?', 'नतिजा: पर्‍यो कि परेन?'), '53k', 'Carousel'], [d('How to apply on Mero Share', 'मेरो सेयरबाट कसरी भर्ने'), '31k', 'Reel']],
  expense: [[d('Dashain budget planner', 'दशैँ बजेट योजना'), '9.8k', 'Carousel'], [d('Track tea money for a month', 'एक महिना चियाको खर्च'), '6.2k', 'Reel']],
  hariyali: [[d('Harvest day photo story', 'बाली टिप्ने दिनको फोटो कथा'), '2.1k', 'Single image'], [d('Fresh tomato price list', 'ताजा गोलभेडाको मूल्य सूची'), '1.4k', 'Single image']],
}
const INTO = [
  { id: 'reel', icon: 'film', name: d('Short Reel', 'छोटो रिल'), fmt: d('Reel · 0:20', 'रिल · ०:२०'), what: d('Slides become a 20-second Reel with music and Nepali subtitles.', 'स्लाइडहरू संगीत र नेपाली सबटाइटलसहित २० सेकेन्डको रिल बन्छ।') },
  { id: 'carousel', icon: 'layers', name: d('Carousel', 'क्यारोसेल'), fmt: d('Carousel · 5 slides', 'क्यारोसेल · ५ स्लाइड'), what: d('Main points split into 5 slides, cover and last slide added.', 'मुख्य कुरा ५ स्लाइडमा, कभर र अन्तिम स्लाइड थपिन्छ।') },
  { id: 'story', icon: 'smartphone', name: d('Story', 'स्टोरी'), fmt: d('Story · 9:16', 'स्टोरी · ९:१६'), what: d('One 9:16 frame with a poll sticker to bring people back.', 'मानिसलाई फर्काउन पोल स्टिकरसहित एउटा ९:१६ फ्रेम।') },
  { id: 'lang', icon: 'globe', name: d('Other language', 'अर्को भाषामा'), fmt: d('Same format', 'उही ढाँचा'), what: d('Same post, caption and text rewritten in the other language.', 'उही पोस्ट, क्याप्सन र लेख अर्को भाषामा।') },
]
export function Repurpose({ biz, blocked, onDone }: StudioProps) {
  const { tx, t } = useT()
  const list = TOP[biz.id] ?? TOP.me
  const [pick, setPick] = useState(0)
  const [into, setInto] = useState('reel')
  const src = list[pick]
  const target = INTO.find((x) => x.id === into) ?? INTO[0]
  return (
    <View style={{ gap: 12 }}>
      <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{tx('Your top posts · last 90 days', 'तपाईंका राम्रा पोस्ट · पछिल्लो ९० दिन')}</Text>
      {list.map(([title, reach, fmt], i) => (
        <Pressable key={title.en} onPress={() => setPick(i)} accessibilityRole="radio" accessibilityState={{ checked: pick === i }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, borderWidth: 2, borderColor: pick === i ? Colors.primary : Colors.line, backgroundColor: pick === i ? Colors.primarySoft : Colors.surface, padding: 10 }}>
          <View style={{ borderRadius: 8, overflow: 'hidden' }}>
            <PostCanvas w={48} h={60} layout="full" brand={brandOf(biz)} initials={biz.initials} name="" headline="" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '800', color: Colors.ink }}>{t(title)}</Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{fmt} · {tx(`${reach} reach`, `${reach} पहुँच`)}</Text>
          </View>
          {pick === i ? <Icon name="check" size={18} color={Colors.primary} /> : null}
        </Pressable>
      ))}
      <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{tx('Make it into', 'यसलाई बनाउनुहोस्')}</Text>
      <View style={{ gap: 8 }}>
        {[INTO.slice(0, 2), INTO.slice(2)].map((row, r) => (
          <View key={r} style={{ flexDirection: 'row', gap: 8 }}>
            {row.map((x) => <Choice key={x.id} on={into === x.id} onPress={() => setInto(x.id)} icon={x.icon} label={t(x.name)} />)}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8, borderRadius: 12, backgroundColor: Colors.neutralSoft, padding: 12 }}>
        <Icon name="star" size={15} color={Colors.primary} />
        <Text style={[Type.xs, { flex: 1, color: Colors.ink }]}>{t(target.what)} {tx('Old numbers and dates are checked again.', 'पुराना अंक र मिति फेरि जाँचिन्छ।')}</Text>
      </View>
      {blocked ? <Blocked /> : null}
      <Btn
        icon="refresh-cw"
        label={tx('Make it and send for approval', 'बनाएर स्वीकृतिमा पठाउनुहोस्')}
        disabled={blocked}
        onPress={() => onDone([{
          biz: biz.id, title: d(`${src[0].en} — new ${target.name.en.toLowerCase()}`, `${src[0].ne} — नयाँ ${target.name.ne}`), headline: src[0],
          platforms: into === 'reel' ? ['IG', 'TT', 'FB'] : ['FB', 'IG'], format: into === 'lang' ? both(src[2]) : target.fmt,
          caption: both(`${t(src[0])} · ${t(target.what)}`),
        }])}
      />
      <View style={{ alignItems: 'center' }}>
        <Chip tone="neutral">{tx('Reach numbers are samples', 'पहुँचका अंक नमुना हुन्')}</Chip>
      </View>
    </View>
  )
}

/* ================= By voice ================= */
export function VoiceInput({ biz, blocked, onUse }: { biz: Biz; blocked: boolean; onUse: (text: string) => void }) {
  const { tx } = useT()
  const words = (VOICE_LINE[biz.id] ?? VOICE_LINE.me).split(' ')
  const [state, setState] = useState<'idle' | 'listening' | 'done'>('idle')
  const [n, setN] = useState(0)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(() => () => { if (timer.current) clearInterval(timer.current) }, [])

  const start = () => {
    setState('listening')
    setN(0)
    if (timer.current) clearInterval(timer.current)
    timer.current = setInterval(() => {
      setN((k) => {
        if (k + 1 >= words.length) {
          if (timer.current) clearInterval(timer.current)
          setState('done')
        }
        return k + 1
      })
    }, 380)
  }
  const stop = () => {
    if (timer.current) clearInterval(timer.current)
    setState('done')
  }
  const transcript = words.slice(0, n).join(' ')
  const listening = state === 'listening'

  return (
    <View style={{ gap: 14 }}>
      <View style={{ alignItems: 'center', gap: 12, paddingVertical: 8 }}>
        <Pressable
          onPress={listening ? stop : start}
          accessibilityLabel={listening ? tx('Stop recording', 'रोक्नुहोस्') : tx('Start speaking', 'बोल्न सुरु गर्नुहोस्')}
          style={({ pressed }) => ({ width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', backgroundColor: listening ? Colors.danger : biz.color, transform: [{ scale: pressed ? 0.95 : 1 }] })}>
          <Icon name={listening ? 'square' : 'mic'} size={36} color="#fff" />
        </Pressable>
        <Text style={{ fontSize: 13, color: Colors.ink2 }} accessibilityLiveRegion="polite">
          {state === 'idle' ? tx('Tap and speak in Nepali', 'थिच्नुहोस् र नेपालीमा बोल्नुहोस्') : listening ? tx('Listening… tap to stop', 'सुन्दैछ… रोक्न थिच्नुहोस्') : tx('Check what we heard', 'हामीले सुनेको जाँच्नुहोस्')}
        </Text>
      </View>
      <View style={{ minHeight: 76, borderRadius: 12, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.neutralSoft, padding: 12 }}>
        <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.ink2, marginBottom: 4 }}>{tx('Live transcript', 'लाइभ लेखाइ')}</Text>
        <Text style={[Type.body, { color: Colors.ink }]}>{transcript}{listening ? '▍' : ''}</Text>
      </View>
      {state === 'done' ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn variant="secondary" icon="mic" label={tx('Again', 'फेरि')} onPress={start} style={{ flex: 1 }} />
          <Btn icon="edit-3" label={tx('Write the post', 'पोस्ट लेख्नुहोस्')} disabled={blocked || !transcript} onPress={() => onUse(transcript)} style={{ flex: 1.5 }} />
        </View>
      ) : null}
      <View style={{ alignItems: 'center', gap: 4 }}>
        <SampleChip />
        <Text style={{ fontSize: 11, color: Colors.ink2, textAlign: 'center' }}>{tx('Speech-to-text is a sample for now: it always "hears" the same line.', 'बोलीबाट लेख्ने अहिले नमुना हो: सधैँ उही लाइन "सुन्छ"।')}</Text>
      </View>
    </View>
  )
}

/* ================= From video (Video Studio, condensed) ================= */
type Clip = { title: L; start: number; end: number; hook: number; platforms: string[]; slot: number }
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
const V_STEPS = [d('Upload', 'अपलोड'), d('What AI found', 'AI ले के भेट्यो'), d('Edit clips', 'क्लिप मिलाउनुहोस्'), d('Subtitles', 'सबटाइटल'), d('Music & extras', 'संगीत र अरू'), d('Review', 'जाँच')]
const V_LINES = [
  { t: 3, ne: 'नमस्ते! आज हाम्रो पसलबाट', en: 'Hello! Today from our shop' },
  { t: 40, ne: 'यो हप्ताको नयाँ कुरा', en: 'What’s new this week', mark: 'key' },
  { t: 95, ne: 'हेर्नुहोस् त! (हाँसो)', en: 'Just look at this! (laughs)', mark: 'fun' },
  { t: 150, ne: 'अर्डरका लागि फोन गर्नुहोस्', en: 'Call us to order', mark: 'key' },
  { t: 200, ne: 'उम्... अँ...', en: 'Umm... uh...', filler: true },
]
const V_CLIPS = [
  { title: d('What’s new', 'नयाँ के छ'), start: 36, end: 80 },
  { title: d('Fun moment', 'रमाइलो पल'), start: 88, end: 126 },
  { title: d('How to order', 'कसरी अर्डर गर्ने'), start: 140, end: 182 },
]
const HOOKS = [d('Start with the result', 'नतिजाबाट सुरु'), d('Start with a question', 'प्रश्नबाट सुरु'), d('Start with the laugh', 'हाँसोबाट सुरु')]
const SLOTS = [d('Today 6:15 PM', 'आज बेलुका ६:१५'), d('Tomorrow 12:30 PM', 'भोलि दिउँसो १२:३०'), d('Sat 7:00 PM', 'शनिबार बेलुका ७:००')]
const MOODS = [d('Happy', 'खुसी'), d('Festive', 'चाड'), d('Calm', 'शान्त'), d('Upbeat', 'जोसिलो')]
const TRACKS = [['Sunny Steps', 'Little Wins', 'Tea Time'], ['Madal Morning', 'Tika Day', 'Lights of Tihar'], ['Soft Hills', 'Slow River', 'Evening Fog'], ['City Run', 'Quick Beat', 'Go Go Go']]
const OUT_PLATFORMS: [string, string][] = [['TT', 'TikTok'], ['IG', 'Reels'], ['YT', 'Shorts'], ['FB', 'Facebook']]

export function VideoStudio({ biz, blocked, offline, onDone }: StudioProps & { offline: boolean }) {
  const { tx, t, num } = useT()
  const [step, setStep] = useState(0)
  const [pct, setPct] = useState(-1) // -1 not picked, 0–100 uploading, 101 AI watching, 102 done
  const [clips, setClips] = useState<Clip[]>(V_CLIPS.map((c, i) => ({ ...c, hook: i === 1 ? 2 : 0, platforms: ['TT', 'IG', 'YT', 'FB'], slot: i })))
  const [active, setActive] = useState(0)
  const [subLang, setSubLang] = useState<'ne' | 'en' | 'both'>('ne')
  const [subStyle, setSubStyle] = useState('pop')
  const [mood, setMood] = useState(0)
  const [track, setTrack] = useState(0)
  const [duck, setDuck] = useState(true)
  const [trimFillers, setTrimFillers] = useState(true)

  useEffect(() => {
    if (pct < 0 || pct >= 102) return
    if (offline && pct >= 40 && pct <= 100) return
    const id = setTimeout(() => setPct((p) => (p < 100 ? Math.min(100, p + 9) : p + 1)), pct >= 100 ? 1500 : 120)
    return () => clearTimeout(id)
  }, [pct, offline])

  const clip = clips[active]
  const setClip = (patch: Partial<Clip>) => setClips((cs) => cs.map((c, i) => (i === active ? { ...c, ...patch } : c)))
  const line = V_LINES.find((l) => l.t >= clip.start && l.t <= clip.end && !l.filler)
  const subText = line ? (subLang === 'both' ? `${line.ne}\n${line.en}` : subLang === 'en' ? line.en : line.ne) : t(clip.title)
  const last = step === V_STEPS.length - 1

  const approveAll = () =>
    onDone(clips.map((c) => ({
      biz: biz.id, title: c.title, headline: c.title, format: d(`Reel · ${mmss(c.end - c.start)}`, `रिल · ${mmss(c.end - c.start)}`),
      platforms: c.platforms, due: SLOTS[c.slot], out: SLOTS[c.slot], caption: c.title,
    })))

  const preview = (
    <View style={{ alignSelf: 'center', width: 150, height: 266, borderRadius: 16, overflow: 'hidden', backgroundColor: '#111' }}>
      <PostCanvas w={150} h={266} layout="full" brand={brandOf(biz)} initials={biz.initials} name={t(biz.name)} headline="" />
      <View style={{ position: 'absolute', left: 8, right: 8, bottom: 40, alignItems: 'center' }}>
        <Text style={{ color: subStyle === 'clean' ? '#fff' : '#FFE14D', fontWeight: '900', fontSize: 13, textAlign: 'center', backgroundColor: subStyle === 'karaoke' ? 'rgba(0,0,0,0.6)' : 'transparent', paddingHorizontal: 4 }}>{subText}</Text>
      </View>
      <View style={{ position: 'absolute', top: 8, right: 8, paddingHorizontal: 6, borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.55)' }}>
        <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{mmss(clip.end - clip.start)}</Text>
      </View>
    </View>
  )
  const clipTabs = (
    <Segmented value={active} onChange={setActive} options={clips.map((c, i) => ({ id: i, label: tx(`Reel ${i + 1}`, `रिल ${num(i + 1)}`) }))} />
  )

  return (
    <View style={{ gap: 14 }}>
      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {V_STEPS.map((_, i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= step ? Colors.primary : Colors.line }} />)}
        </View>
        <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx(`Step ${step + 1} of ${V_STEPS.length}`, `${num(V_STEPS.length)} मध्ये चरण ${num(step + 1)}`)} · <Text style={{ fontWeight: '800', color: Colors.ink }}>{t(V_STEPS[step])}</Text></Text>
      </View>

      {step === 0 ? (
        pct < 0 ? (
          <Pressable onPress={() => setPct(0)} accessibilityRole="button" style={{ height: 180, borderRadius: 18, borderWidth: 2, borderStyle: 'dashed', borderColor: Colors.line, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Icon name="upload" size={30} color={Colors.primary} />
            <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Pick a video', 'भिडियो छान्नुहोस्')}</Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Up to 30 min · MP4 or MOV', '३० मिनेटसम्म · MP4 वा MOV')}</Text>
          </Pressable>
        ) : (
          <Card style={{ padding: 14, gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Icon name="film" size={22} color={Colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '800', color: Colors.ink }}>shop_video.mp4</Text>
                <Text style={[Type.xs, { color: Colors.ink2 }]}>4:05 · 120 MB</Text>
              </View>
              {pct >= 102 ? <Chip tone="approved" icon="check">{tx('Ready', 'तयार')}</Chip> : null}
            </View>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: Colors.neutralSoft, overflow: 'hidden' }}>
              <View style={{ height: 8, width: `${Math.min(100, Math.max(0, pct))}%`, backgroundColor: pct >= 100 ? Colors.success : Colors.primary }} />
            </View>
            <Text style={[Type.xs, { color: offline && pct >= 40 && pct < 100 ? Colors.warn : Colors.ink2 }]}>
              {pct >= 102 ? tx('AI watched it and found 3 good Reels.', 'AI ले हेर्‍यो र ३ राम्रा रिल भेट्यो।')
                : pct >= 100 ? tx('Uploaded. AI is watching the video…', 'अपलोड भयो। AI ले भिडियो हेर्दैछ…')
                  : offline && pct >= 40 ? tx('Paused: no internet. It continues when you are back.', 'रोकियो: इन्टरनेट छैन। इन्टरनेट आएपछि चल्छ।')
                    : tx(`Uploading… ${pct}%`, `अपलोड हुँदैछ… ${num(pct)}%`)}
            </Text>
          </Card>
        )
      ) : null}

      {step === 1 ? (
        <Card style={{ padding: 14, gap: 10 }}>
          <Text style={{ fontSize: 14, fontWeight: '800', color: Colors.ink }}>{tx('What the video says', 'भिडियोमा के भनियो')}</Text>
          {V_LINES.map((l) => (
            <View key={l.t} style={{ flexDirection: 'row', gap: 10, opacity: l.filler ? 0.5 : 1 }}>
              <Text style={[Type.xs, { width: 34, color: Colors.ink2 }]}>{mmss(l.t)}</Text>
              <Text style={[Type.sm, { flex: 1, color: Colors.ink, textDecorationLine: l.filler && trimFillers ? 'line-through' : 'none' }]}>{t(l)}</Text>
              {l.mark === 'key' ? <Chip tone="brand">{tx('Key', 'मुख्य')}</Chip> : l.mark === 'fun' ? <Chip tone="approved">{tx('Fun', 'रमाइलो')}</Chip> : null}
            </View>
          ))}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ flex: 1, fontSize: 13, color: Colors.ink }}>{tx('Cut “umm” and long pauses', '“उम्” र लामो रोकाइ काट्नुहोस्')}</Text>
            <Switch value={trimFillers} onValueChange={setTrimFillers} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
          </View>
          <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('AI never changes a face or a voice.', 'AI ले अनुहार वा आवाज कहिल्यै बदल्दैन।')}</Text>
        </Card>
      ) : null}

      {step === 2 ? (
        <>
          {clipTabs}
          {preview}
          <Field label={tx('Reel title', 'रिलको शीर्षक')} value={t(clip.title)} onChange={(v) => setClip({ title: both(v) })} max={40} />
          <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{tx('First 3 seconds', 'पहिलो ३ सेकेन्ड')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {HOOKS.map((h, i) => <Pill key={h.en} label={t(h)} on={clip.hook === i} onPress={() => setClip({ hook: i })} />)}
          </View>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <Btn size="compact" variant="secondary" icon="minus" label={tx('Shorter', 'छोटो')} onPress={() => setClip({ end: Math.max(clip.start + 15, clip.end - 5) })} />
            <Btn size="compact" variant="secondary" icon="plus" label={tx('Longer', 'लामो')} onPress={() => setClip({ end: Math.min(clip.start + 60, clip.end + 5) })} />
            <Text style={[Type.xs, { marginLeft: 'auto', color: Colors.ink2 }]}>{mmss(clip.start)} – {mmss(clip.end)}</Text>
          </View>
        </>
      ) : null}

      {step === 3 ? (
        <>
          {clipTabs}
          {preview}
          <Segmented value={subLang} onChange={setSubLang} options={[{ id: 'ne', label: 'नेपाली' }, { id: 'en', label: 'English' }, { id: 'both', label: tx('Both', 'दुवै') }]} />
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {[['pop', d('Bold pop', 'बोल्ड पप')], ['clean', d('Clean', 'सफा')], ['karaoke', d('Karaoke', 'काराओके')]].map(([id, l]) => (
              <Choice key={id as string} on={subStyle === id} onPress={() => setSubStyle(id as string)} label={t(l as L)} />
            ))}
          </View>
          <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Fixed 2 words AI heard wrong (Messenger, अर्डर).', 'AI ले गलत सुनेका २ शब्द सुधारियो (Messenger, अर्डर)।')}</Text>
        </>
      ) : null}

      {step === 4 ? (
        <Card style={{ padding: 14, gap: 12 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{tx('Mood', 'मुड')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {MOODS.map((m, i) => <Pill key={m.en} label={t(m)} on={mood === i} onPress={() => { setMood(i); setTrack(0) }} />)}
          </View>
          {TRACKS[mood].map((name, i) => (
            <Pressable key={name} onPress={() => setTrack(i)} accessibilityRole="radio" accessibilityState={{ checked: track === i }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}>
              <Icon name={track === i ? 'check-circle' : 'circle'} size={18} color={track === i ? Colors.primary : Colors.ink2} />
              <Text style={{ flex: 1, fontSize: 14, color: Colors.ink }}>{name}</Text>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Licensed', 'लाइसेन्स भएको')}</Text>
            </Pressable>
          ))}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ flex: 1, fontSize: 13, color: Colors.ink }}>{tx('Lower music when someone speaks', 'बोल्दा संगीत सानो')}</Text>
            <Switch value={duck} onValueChange={setDuck} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
          </View>
        </Card>
      ) : null}

      {step === 5 ? (
        <>
          {clips.map((c, i) => (
            <Card key={i} style={{ padding: 12, gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ borderRadius: 8, overflow: 'hidden' }}>
                  <PostCanvas w={44} h={78} layout="full" brand={brandOf(biz)} initials={biz.initials} name="" headline="" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '800', color: Colors.ink }}>{t(c.title)}</Text>
                  <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Reel', 'रिल')} · {mmss(c.end - c.start)} · {t(SLOTS[c.slot])}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {OUT_PLATFORMS.map(([id, name]) => (
                  <Pill key={id} label={name} on={c.platforms.includes(id)} onPress={() => setClips((cs) => cs.map((x, j) => (j === i ? { ...x, platforms: x.platforms.includes(id) ? x.platforms.filter((p) => p !== id) : [...x.platforms, id] } : x)))} />
                ))}
              </View>
            </Card>
          ))}
          {blocked ? <Blocked /> : null}
        </>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {step > 0 ? <Btn variant="secondary" icon="arrow-left" label={tx('Back', 'पछाडि')} onPress={() => setStep(step - 1)} style={{ flex: 1 }} /> : null}
        <Btn
          icon={last ? 'check' : 'arrow-right'}
          label={last ? tx(`Send all ${clips.length} Reels for approval`, `${num(clips.length)} वटै रिल स्वीकृतिमा`) : `${tx('Next', 'अर्को')}: ${t(V_STEPS[step + 1])}`}
          disabled={(step === 0 && pct < 102) || (last && (blocked || clips.some((c) => !c.platforms.length)))}
          onPress={last ? approveAll : () => setStep(step + 1)}
          style={{ flex: 2 }}
        />
      </View>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <SampleChip />
        <Text style={{ fontSize: 11, color: Colors.ink2, textAlign: 'center' }}>{tx('Video upload and AI clips are a sample for now.', 'भिडियो अपलोड र AI क्लिप अहिले नमुना हुन्।')}</Text>
      </View>
    </View>
  )
}
