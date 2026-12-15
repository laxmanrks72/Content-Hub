// Political figure → Speech: add a full speech video, AI finds the best moments and cuts short
// vertical clips with Nepali subtitles, then the media team approves before posting. SAMPLE.
// Words are never changed: clips are cut only (no fake voice or face).
import { useState } from 'react'
import { Pressable, Switch, Text, View } from 'react-native'

import { Btn, Card, Chip, H2, Icon, useT } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'
import { useDemo } from '@/lib/demo'

const NAVY = '#14365C'
type Clip = { id: string; at: string; len: string; en: string; ne: string; whyEn: string; whyNe: string; score: number }
const CLIPS: Clip[] = [
  { id: 'k1', at: '04:12', len: '0:42', en: 'Ward 5 road: work starts on [Date]', ne: 'वडा ५ को सडक: [Date] देखि काम सुरु', whyEn: 'Clear promise · big applause', whyNe: 'स्पष्ट वाचा · ठूलो ताली', score: 96 },
  { id: 'k2', at: '11:30', len: '0:28', en: '"Every child in school" line', ne: '"हरेक बच्चा विद्यालयमा" भनाइ', whyEn: 'Short quotable line', whyNe: 'छोटो, सम्झिने भनाइ', score: 91 },
  { id: 'k3', at: '18:05', len: '0:55', en: 'Answer to a youth question on jobs', ne: 'रोजगारीबारे युवाको प्रश्नको जवाफ', whyEn: 'Q&A · youth topic', whyNe: 'प्रश्नोत्तर · युवा विषय', score: 88 },
  { id: 'k4', at: '26:40', len: '0:35', en: 'Health camp and clinic plan', ne: 'स्वास्थ्य शिविर र क्लिनिक योजना', whyEn: 'Local service · facts', whyNe: 'स्थानीय सेवा · तथ्य', score: 84 },
  { id: 'k5', at: '37:18', len: '0:24', en: 'Thank you to volunteers', ne: 'स्वयंसेवकलाई धन्यवाद', whyEn: 'Warm closing', whyNe: 'न्यानो अन्त्य', score: 79 },
]

export function SpeechClips() {
  const { tx, num } = useT()
  const { showToast } = useDemo()
  const [step, setStep] = useState<'add' | 'working' | 'clips' | 'done'>('add')
  const [pick, setPick] = useState<string[]>(['k1', 'k2', 'k3'])
  const [subs, setSubs] = useState(true)
  const [full, setFull] = useState(true)
  const start = () => {
    setStep('working')
    setTimeout(() => setStep('clips'), 1800)
  }

  if (step === 'add') {
    const points: [string, string][] = [
      ['scissors', tx('AI finds the best moments and cuts short clips', 'AI ले राम्रा पल भेटेर छोटा क्लिप काट्छ')],
      ['type', tx('Nepali subtitles on every clip', 'हरेक क्लिपमा नेपाली सबटाइटल')],
      ['maximize', tx('Vertical 9:16 for Reels, TikTok, Shorts', 'रिल, टिकटक, सर्ट्सका लागि ठाडो ९:१६')],
      ['shield', tx('Your words are never changed. Clips are cut only, no fake voice or face.', 'तपाईंका शब्द कहिल्यै बदलिँदैन। क्लिप काटिन्छ मात्र, नक्कली आवाज वा अनुहार छैन।')],
    ]
    return (
      <>
        <Pressable onPress={start} accessibilityRole="button"
          style={{ height: 200, borderRadius: 18, borderWidth: 2, borderStyle: 'dashed', borderColor: Colors.line, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 16 }}>
          <Icon name="video" size={36} color={Colors.primary} />
          <Text style={{ fontSize: 16, fontWeight: '800', color: Colors.ink }}>{tx('Add your speech video', 'आफ्नो भाषणको भिडियो हाल्नुहोस्')}</Text>
          <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'center' }]}>{tx('From phone, or paste a Facebook Live / YouTube link. Up to 2 hours.', 'फोनबाट, वा Facebook Live / YouTube लिंक। २ घण्टासम्म।')}</Text>
        </Pressable>
        <Card style={{ padding: 14, gap: 10 }}>
          {points.map(([ic, l]) => (
            <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Icon name={ic} size={18} color={Colors.primary} />
              <Text style={{ flex: 1, fontSize: 13.5, color: Colors.ink }}>{l}</Text>
            </View>
          ))}
        </Card>
      </>
    )
  }
  if (step === 'working') {
    return (
      <Card style={{ padding: 24, alignItems: 'center', gap: 10 }}>
        <Icon name="loader" size={32} color={Colors.primary} />
        <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Listening to the speech…', 'भाषण सुन्दैछ…')}</Text>
        <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'center' }]}>{tx('Writing subtitles and finding the best moments', 'सबटाइटल लेख्दै, राम्रा पल खोज्दै')}</Text>
      </Card>
    )
  }
  if (step === 'done') {
    return (
      <Card style={{ padding: 20, alignItems: 'center', gap: 10 }}>
        <Icon name="check-circle" size={40} color={Colors.success} />
        <Text style={{ fontSize: 16, fontWeight: '800', color: Colors.ink, textAlign: 'center' }}>
          {tx(`${pick.length} clips sent to the media team for approval`, `${num(pick.length)} क्लिप मिडिया टिमलाई स्वीकृतिका लागि पठाइयो`)}
        </Text>
        <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'center' }]}>
          {tx('After approval: 1 clip a day at 7 PM on FB, IG, TikTok, YouTube Shorts.', 'स्वीकृतिपछि: दिनको १ क्लिप बेलुका ७ बजे FB, IG, TikTok, YouTube Shorts मा।')}
          {full ? tx(' Full speech goes on YouTube with chapters.', ' पूरा भाषण च्याप्टरसहित YouTube मा।') : ''}
        </Text>
        <Btn variant="ghost" size="compact" label={tx('Add another speech', 'अर्को भाषण')} onPress={() => setStep('add')} />
      </Card>
    )
  }
  const toggles: [string, boolean, (v: boolean) => void][] = [
    [tx('Nepali subtitles on clips', 'क्लिपमा नेपाली सबटाइटल'), subs, setSubs],
    [tx('Also post the full speech (YouTube, with chapters)', 'पूरा भाषण पनि (YouTube, च्याप्टरसहित)'), full, setFull],
  ]
  return (
    <>
      <Card>
        <View style={{ height: 150, backgroundColor: NAVY, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="play-circle" size={44} color="#fff" />
          <Text style={{ position: 'absolute', bottom: 8, right: 10, color: '#fff', fontSize: 12, fontWeight: '700' }}>42:10</Text>
        </View>
        <View style={{ padding: 12 }}>
          <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Ward 5 public meeting · full speech', 'वडा ५ जनसभा · पूरा भाषण')}</Text>
          <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Subtitles ready · 5 good moments found', 'सबटाइटल तयार · ५ राम्रा पल भेटियो')}</Text>
        </View>
      </Card>
      <H2>{tx('Clips AI picked', 'AI ले छानेका क्लिप')}</H2>
      {CLIPS.map((k) => {
        const on = pick.includes(k.id)
        return (
          <Pressable key={k.id} onPress={() => setPick((p) => (on ? p.filter((x) => x !== k.id) : [...p, k.id]))} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, borderWidth: 1.5, borderColor: on ? Colors.primary : Colors.line, backgroundColor: on ? Colors.primarySoft : Colors.surface }}>
            <View style={{ width: 54, height: 80, borderRadius: 10, backgroundColor: NAVY, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="play" size={18} color="#fff" />
              <Text style={{ position: 'absolute', bottom: 4, color: '#fff', fontSize: 10, fontWeight: '700' }}>{k.len}</Text>
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: Colors.ink }}>{tx(k.en, k.ne)}</Text>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx(`From ${k.at} · ${k.whyEn}`, `${k.at} बाट · ${k.whyNe}`)}</Text>
              <Chip tone="approved">{tx(`Score ${k.score}`, `अंक ${num(k.score)}`)}</Chip>
            </View>
            <Icon name={on ? 'check-square' : 'square'} size={22} color={on ? Colors.primary : Colors.ink2} />
          </Pressable>
        )
      })}
      <Card>
        {toggles.map(([l, v, set], i) => (
          <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, minHeight: 52, borderTopWidth: i ? 1 : 0, borderColor: Colors.line }}>
            <Text style={{ flex: 1, fontSize: 13.5, fontWeight: '700', color: Colors.ink }}>{l}</Text>
            <Switch value={v} onValueChange={set} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
          </View>
        ))}
      </Card>
      <Btn icon="send" label={tx(`Send ${pick.length} clips for approval`, `${num(pick.length)} क्लिप स्वीकृतिमा पठाउनुहोस्`)} disabled={!pick.length}
        onPress={() => { setStep('done'); showToast({ text: tx('Clips sent for approval (sample)', 'क्लिप स्वीकृतिमा पठाइयो (नमुना)') }) }} />
    </>
  )
}
