// Simple mode (spec §6.13, prototype pages/SimpleMode.jsx): for farmers and first-time phone
// users on the Free plan. Bigger text and buttons, 3 tabs (गृह · पोस्ट बनाउने · पात्रो),
// a mic one tap away, photo + what you sell + price → post, share to Facebook / Viber / WhatsApp.
// SAMPLE: the photo, voice and questions are pretend until the real flows are joined up.
import { router } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { MandiPrices, OrderBook, SellCard } from '@/components/farmer-extras'
import { Icon, IconBtn, SampleChip, Sheet, useT } from '@/components/kit'
import { Colors } from '@/constants/theme'
import { useDemo } from '@/lib/demo'
import type { L } from '@/lib/demo-data'

const GREEN = Colors.simple
const d = (en: string, ne: string): L => ({ en, ne })
const CHANNELS = [
  { id: 'fb', name: 'Facebook', color: '#1877F2' },
  { id: 'viber', name: 'Viber', color: '#7360F2' },
  { id: 'wa', name: 'WhatsApp', color: '#1FA855' },
]
type Post = { item: L; price: string; unit: L; photo: 'tomato' | 'cauli'; channels: string[] }
const FIRST: Post = { item: d('Fresh tomatoes', 'ताजा गोलभेडा'), price: '80', unit: d('kg', 'केजी'), photo: 'tomato', channels: ['fb', 'viber'] }
type Day = { id: string; icon: string; day: L; title: L; sub: L; voice?: boolean }
const DAYS: Day[] = [
  { id: 'd1', icon: 'mc:storefront-outline', day: d('Sun', 'आइतबार'), title: d('Haat bazaar day', 'हाटबजार'), sub: d('Post at 6 AM: what you bring today', 'बिहान ६ बजे: आज के ल्याउँदै हुनुहुन्छ') },
  { id: 'd2', icon: 'mc:leaf', day: d('Tue', 'मंगलबार'), title: d('Fresh vegetables', 'ताजा तरकारी'), sub: d('Photo of today’s harvest + price', 'आजको टिपेको तरकारीको फोटो + मूल्य') },
  { id: 'd3', icon: 'mc:sprout-outline', day: d('Fri', 'शुक्रबार'), title: d('Farming tip', 'खेती टिप्स'), sub: d('One short tip people can save', 'मानिसले सेभ गर्ने छोटो टिप') },
]

/** A crate of produce drawn with plain views (no stock photos). */
function Produce({ kind, h }: { kind: 'tomato' | 'cauli'; h: number }) {
  const fill = kind === 'tomato' ? '#D9412E' : '#F1EEDC'
  const k = h / 150
  const spots: [number, number][] = [[48, 74], [78, 66], [110, 72], [140, 66], [62, 52], [96, 48], [128, 50], [160, 76]]
  return (
    <View style={{ height: h, backgroundColor: '#E9E1CF', overflow: 'hidden' }}>
      <View style={{ position: 'absolute', left: '10%', right: '10%', top: 78 * k, height: 56 * k, borderRadius: 6, backgroundColor: '#B9874C' }} />
      {spots.map(([x, y], i) => (
        <View key={i} style={{ position: 'absolute', left: `${((x - 17) / 200) * 100}%`, top: (y - 17) * k, width: 34 * k, height: 34 * k, borderRadius: 17 * k, backgroundColor: fill, borderWidth: kind === 'cauli' ? 1 : 0, borderColor: '#D8D2B4' }}>
          <View style={{ alignSelf: 'center', marginTop: -3 * k, width: 12 * k, height: 5 * k, borderRadius: 3, backgroundColor: '#3E8A3A' }} />
        </View>
      ))}
    </View>
  )
}

function Big({ label, onPress, icon, variant = 'primary', disabled }: { label: string; onPress?: () => void; icon?: string; variant?: 'primary' | 'secondary'; disabled?: boolean }) {
  const primary = variant === 'primary'
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
      style={({ pressed }) => ({ height: 58, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: primary ? GREEN : Colors.surface, borderWidth: primary ? 0 : 2, borderColor: Colors.line, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 })}>
      {icon ? <Icon name={icon} size={22} color={primary ? '#fff' : Colors.ink} /> : null}
      <Text style={{ fontSize: 19, fontWeight: '700', color: primary ? '#fff' : Colors.ink }}>{label}</Text>
    </Pressable>
  )
}

function PostPreview({ post }: { post: Post }) {
  const { tx, t, num } = useT()
  return (
    <View>
      <View>
        <Produce kind={post.photo} h={220} />
        <View style={{ position: 'absolute', left: 12, bottom: 12, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: GREEN }}>
          <Text style={{ color: '#fff', fontWeight: '900', fontSize: 22 }}>{tx('Rs.', 'रु.')} {num(post.price)}/{t(post.unit)}</Text>
        </View>
        <View style={{ position: 'absolute', right: 12, top: 12, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2, backgroundColor: 'rgba(255,255,255,0.9)' }}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.ink2 }}>{tx('AI caption', 'AI ले लेखेको')}</Text>
        </View>
      </View>
      <Text style={{ paddingHorizontal: 16, paddingTop: 12, fontSize: 19, lineHeight: 26, color: Colors.ink }}>
        {tx(`${t(post.item)} from our farm, Rs. ${post.price} per ${t(post.unit)}. Call or message to order.`, `हाम्रो खेतको ${t(post.item)}, रु. ${num(post.price)} प्रति ${t(post.unit)}। अर्डरका लागि फोन वा म्यासेज गर्नुहोस्।`)}
      </Text>
      <Text style={{ paddingHorizontal: 16, paddingTop: 4, fontSize: 15.5, color: Colors.ink2 }}>{CHANNELS.filter((c) => post.channels.includes(c.id)).map((c) => c.name).join(' · ')}</Text>
    </View>
  )
}

const card = { backgroundColor: Colors.surface, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, overflow: 'hidden' as const }

export function SimpleMode() {
  const { tx, t, num } = useT()
  const insets = useSafeAreaInsets()
  const { offline, bizById } = useDemo()
  const me = bizById('me')
  const [nav, setNav] = useState<'home' | 'create' | 'calendar'>('home')
  const [today, setToday] = useState<Post | null>(FIRST)
  const [sent, setSent] = useState(false)
  const [share, setShare] = useState(false)
  const [voice, setVoice] = useState<null | 'listening' | 'heard'>(null)
  const [voiceFor, setVoiceFor] = useState<'post' | 'calendar'>('post')
  const [days, setDays] = useState(DAYS)
  const [answered, setAnswered] = useState<string[]>([])
  const [toast, setToast] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  const say = (text: string) => {
    if (timer.current) clearTimeout(timer.current)
    setToast(text)
    timer.current = setTimeout(() => setToast(null), 3000)
  }
  useEffect(() => {
    if (voice !== 'listening') return
    const id = setTimeout(() => setVoice('heard'), 2000)
    return () => clearTimeout(id)
  }, [voice])

  const startVoice = (f: 'post' | 'calendar') => { setVoiceFor(f); setVoice('listening') }
  const applyVoice = () => {
    setVoice(null)
    if (voiceFor === 'calendar') {
      setDays((ds) => [...ds, { id: 'v' + ds.length, icon: 'mc:storefront-outline', day: d('Sat', 'शनिबार'), title: d('Cauliflower at haat bazaar', 'हाटबजारमा काउली'), sub: d('Added by voice', 'बोलेर थपियो'), voice: true }])
      say(tx('Added to calendar', 'पात्रोमा थपियो'))
    } else {
      setToday({ item: d('Cauliflower', 'काउली'), price: '60', unit: d('kg', 'केजी'), photo: 'cauli', channels: ['fb', 'viber', 'wa'] })
      setSent(false)
      setNav('home')
      say(tx('Post is ready. Check it and send.', 'पोस्ट तयार भयो। हेरेर पठाउनुहोस्।'))
    }
  }
  const qs = [
    { id: 'q1', who: 'Ram B.', msg: d('Need 3 kg tomatoes tomorrow.', 'भोलिको लागि ३ केजी गोलभेडा चाहियो।'), reply: d('Yes, ready', 'हुन्छ, तयार छ') },
    { id: 'q2', who: 'Gita S.', msg: d('Where is the shop?', 'पसल कहाँ छ?'), reply: d('Send location', 'ठेगाना पठाउनुहोस्') },
  ].filter((q) => !answered.includes(q.id))

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg, paddingTop: insets.top }}>
      <View style={{ height: 62, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, backgroundColor: Colors.surface, borderBottomWidth: 1, borderColor: Colors.line }}>
        <IconBtn icon="arrow-left" label={tx('Leave Simple mode', 'सजिलो मोडबाट निस्कनुहोस्')} onPress={() => router.back()} />
        <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#F4D35E', fontWeight: '900', fontSize: 16 }}>{me.initials}</Text>
        </View>
        <Text style={{ flex: 1, fontSize: 19, fontWeight: '800', color: Colors.ink }} numberOfLines={1}>{t(me.name)}</Text>
        <SampleChip />
      </View>
      {offline ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: Colors.ink }}>
          <Icon name="wifi-off" size={20} color="#fff" />
          <Text style={{ flex: 1, color: '#fff', fontSize: 16 }}>{tx('No internet. We will send when it comes back.', 'इन्टरनेट छैन। आएपछि पठाउँछौँ।')}</Text>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 120 }} keyboardShouldPersistTaps="handled">
        {nav === 'home' ? (
          <>
            <View>
              <Text style={{ fontSize: 17, color: Colors.ink2 }}>{tx('Good morning', 'शुभ बिहान')}</Text>
              <Text style={{ fontSize: 30, fontWeight: '900', color: Colors.ink }}>{tx('Namaste!', 'नमस्ते!')}</Text>
            </View>
            <Pressable onPress={() => setNav('create')} accessibilityRole="button" style={{ minHeight: 76, borderRadius: 18, backgroundColor: GREEN, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18 }}>
              <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="camera" size={28} color="#fff" />
              </View>
              <Text style={{ flex: 1, color: '#fff', fontSize: 21, fontWeight: '800' }}>{tx('Take a photo and make a post', 'फोटो खिचेर पोस्ट बनाउनुहोस्')}</Text>
            </Pressable>
            <SellCard onShare={(n) => say(n === 'Facebook' ? tx('Posted on your Facebook Page (sample)', 'फेसबुक पेजमा पोस्ट भयो (नमुना)') : tx(`${n} opened with the photo and message. Pick a group and press Send. (sample)`, `फोटो र सन्देशसहित ${n} खुल्यो। समूह छानेर Send थिच्नुहोस्। (नमुना)`))} />
            <MandiPrices onPost={() => say(tx('Price post is ready in Make post (sample).', 'भाउ पोस्ट तयार भयो (नमुना)।'))} />

            <Text style={{ fontSize: 23, fontWeight: '900', color: Colors.ink }}>{tx('Today’s post', 'आजको पोस्ट')}</Text>
            {today ? (
              <View style={card}>
                <PostPreview post={today} />
                <View style={{ padding: 16, gap: 10 }}>
                  {sent ? (
                    <View style={{ height: 58, borderRadius: 14, backgroundColor: Colors.successSoft, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                      <Icon name="check" size={24} color={Colors.success} />
                      <Text style={{ fontSize: 19, fontWeight: '700', color: Colors.success }}>{offline ? tx('Waiting for internet', 'इन्टरनेट पर्खँदै') : tx('Shared', 'पठाइयो')}</Text>
                    </View>
                  ) : (
                    <Big icon="send" label={tx('OK, send it', 'ठिक छ, पठाउनुहोस्')} onPress={() => (offline ? (setSent(true), say(tx('Saved. Will share when internet comes.', 'सेभ भयो। इन्टरनेट आएपछि सेयर हुन्छ।'))) : setShare(true))} />
                  )}
                  <Big variant="secondary" icon="edit-3" label={tx('Change', 'बदल्नुहोस्')} onPress={() => setNav('create')} />
                </View>
              </View>
            ) : null}

            {qs.length ? (
              <View style={[card, { padding: 16 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <Icon name="message-circle" size={24} color={GREEN} />
                  <Text style={{ fontSize: 23, fontWeight: '900', color: Colors.ink }}>{tx(`${qs.length} people asked`, `${num(qs.length)} जनाले सोधे`)}</Text>
                </View>
                {qs.map((q) => (
                  <View key={q.id} style={{ paddingVertical: 12, gap: 8, borderTopWidth: 1, borderColor: Colors.line }}>
                    <Text style={{ fontSize: 19, color: Colors.ink }}><Text style={{ fontWeight: '800' }}>{q.who}:</Text> {t(q.msg)}</Text>
                    <Big variant="secondary" label={t(q.reply)} onPress={() => { setAnswered((a) => [...a, q.id]); say(tx(`Reply sent to ${q.who}`, `${q.who} लाई जवाफ गयो`)) }} />
                  </View>
                ))}
              </View>
            ) : null}
            <OrderBook />
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingHorizontal: 4 }}>
              <Icon name="eye" size={22} color={GREEN} />
              <Text style={{ flex: 1, fontSize: 17, color: Colors.ink2 }}>{tx(`This week ${num('1,240')} people saw your posts (sample)`, `यो हप्ता ${num('1,240')} जनाले तपाईंको पोस्ट हेरे (नमुना)`)}</Text>
            </View>
          </>
        ) : nav === 'create' ? (
          <SimpleCreate start={today} offline={offline} onVoice={() => startVoice('post')} onDone={(p) => { setToday(p); setSent(false); setNav('home'); say(tx('Post is ready. Check it and send.', 'पोस्ट तयार भयो। हेरेर पठाउनुहोस्।')) }} />
        ) : (
          <>
            <Text style={{ fontSize: 30, fontWeight: '900', color: Colors.ink }}>{tx('Calendar', 'पात्रो')}</Text>
            <View style={{ borderRadius: 18, backgroundColor: Colors.warnSoft, padding: 16, flexDirection: 'row', gap: 12 }}>
              <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="sun" size={28} color={Colors.warn} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 19, fontWeight: '800', color: Colors.warn }}>{tx('Season tip · Mangsir', 'मौसम टिप · मंसिर')}</Text>
                <Text style={{ fontSize: 17, color: '#6B4300' }}>{tx('Mustard and cauliflower sell well now. Post them on haat days.', 'अहिले तोरी र काउली राम्रो बिक्छ। हाटको दिन पोस्ट गर्नुहोस्।')}</Text>
              </View>
            </View>
            {days.map((dd) => (
              <View key={dd.id} style={[card, { padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
                <View style={{ width: 56, height: 56, borderRadius: 12, backgroundColor: Colors.successSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={dd.icon} size={28} color={GREEN} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: GREEN }}>{t(dd.day)}</Text>
                  <Text style={{ fontSize: 21, fontWeight: '900', color: Colors.ink }}>{t(dd.title)}</Text>
                  <Text style={{ fontSize: 16, color: Colors.ink2 }}>{t(dd.sub)}</Text>
                </View>
              </View>
            ))}
            <Big variant="secondary" icon="mic" label={tx('Add by speaking', 'बोलेर थप्नुहोस्')} onPress={() => startVoice('calendar')} />
          </>
        )}
      </ScrollView>

      {nav !== 'calendar' ? (
        <Pressable onPress={() => startVoice('post')} accessibilityLabel={tx('Speak to make a post', 'बोलेर पोस्ट बनाउनुहोस्')}
          style={{ position: 'absolute', right: 16, bottom: insets.bottom + 96, width: 64, height: 64, borderRadius: 32, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center', elevation: 6 }}>
          <Icon name="mic" size={30} color="#fff" />
        </Pressable>
      ) : null}
      {toast ? (
        <View style={{ position: 'absolute', left: 12, right: 12, bottom: insets.bottom + 96, borderRadius: 14, backgroundColor: Colors.ink, padding: 14, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Icon name="check-circle" size={20} color="#fff" />
          <Text style={{ flex: 1, color: '#fff', fontSize: 16 }}>{toast}</Text>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', backgroundColor: Colors.surface, borderTopWidth: 1, borderColor: Colors.line, paddingBottom: insets.bottom }}>
        {([['home', 'home', tx('Home', 'गृह')], ['create', 'camera', tx('Make post', 'पोस्ट बनाउने')], ['calendar', 'calendar', tx('Calendar', 'पात्रो')]] as const).map(([id, ic, l]) => (
          <Pressable key={id} onPress={() => setNav(id)} accessibilityRole="tab" accessibilityState={{ selected: nav === id }} style={{ flex: 1, height: 76, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <View style={{ paddingHorizontal: 18, paddingVertical: 4, borderRadius: 16, backgroundColor: nav === id ? Colors.successSoft : 'transparent' }}>
              <Icon name={ic} size={26} color={nav === id ? GREEN : Colors.ink2} />
            </View>
            <Text style={{ fontSize: 15, fontWeight: '700', color: nav === id ? GREEN : Colors.ink2 }}>{l}</Text>
          </Pressable>
        ))}
      </View>

      <Sheet open={share} onClose={() => setShare(false)} title={tx('Share to', 'कहाँ पठाउने?')}>
        <Text style={{ fontSize: 17, color: Colors.ink2, marginBottom: 12 }}>{tx('The post and caption are copied. Pick an app and press post there.', 'फोटो र लेख कपी भयो। एप छानेर त्यहाँ पोस्ट थिच्नुहोस्।')}</Text>
        <View style={{ gap: 10 }}>
          {CHANNELS.filter((c) => today?.channels.includes(c.id)).map((c) => (
            <Pressable key={c.id} onPress={() => { setShare(false); setSent(true); say(tx(`Opened ${c.name} (sample)`, `${c.name} खुल्यो (नमुना)`)) }}
              style={{ height: 58, borderRadius: 14, backgroundColor: c.color, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              <Icon name="share-2" size={22} color="#fff" />
              <Text style={{ color: '#fff', fontSize: 19, fontWeight: '700' }}>{c.name}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={{ fontSize: 15.5, color: Colors.ink2, marginTop: 12 }}>{tx('With Basic plan, posts go out on their own at the best time.', 'बेसिक प्लानमा पोस्ट राम्रो समयमा आफैँ जान्छ।')}</Text>
      </Sheet>

      <Modal visible={!!voice} transparent animationType="fade" onRequestClose={() => setVoice(null)} statusBarTranslucent>
        <View style={{ flex: 1, backgroundColor: 'rgba(14,23,38,0.93)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, gap: 20 }}>
          <View style={{ position: 'absolute', top: insets.top + 12, right: 12 }}>
            <IconBtn icon="x" color="#fff" label={tx('Close', 'बन्द गर्नुहोस्')} onPress={() => setVoice(null)} />
          </View>
          <View style={{ width: 112, height: 112, borderRadius: 56, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="mic" size={52} color="#fff" />
          </View>
          {voice === 'listening' ? (
            <>
              <Text style={{ color: '#fff', fontSize: 26, fontWeight: '900' }}>{tx('Listening… speak now', 'सुन्दैछ… बोल्नुहोस्')}</Text>
              <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 17, textAlign: 'center' }}>{voiceFor === 'calendar' ? tx('Say the day and what to post', 'दिन र के पोस्ट गर्ने भन्नुहोस्') : tx('Say what you sell and the price', 'के बेच्ने र मूल्य भन्नुहोस्')}</Text>
            </>
          ) : (
            <>
              <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 17 }}>{tx('We heard', 'हामीले सुन्यौँ')}</Text>
              <Text style={{ color: '#fff', fontSize: 24, fontWeight: '900', textAlign: 'center' }}>
                {voiceFor === 'calendar' ? tx('"Saturday, cauliflower at the haat bazaar"', '"शनिबार हाटबजारमा काउली"') : tx('"Fresh cauliflower, sixty rupees a kilo"', '"ताजा काउली, साठी रुपैयाँ किलो"')}
              </Text>
              <View style={{ alignSelf: 'stretch', gap: 10 }}>
                <Pressable onPress={applyVoice} style={{ height: 58, borderRadius: 14, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <Icon name="check" size={22} />
                  <Text style={{ fontSize: 19, fontWeight: '700', color: Colors.ink }}>{tx('Yes, that’s right', 'हो, ठिक छ')}</Text>
                </Pressable>
                <Pressable onPress={() => setVoice('listening')} style={{ height: 58, borderRadius: 14, borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 19, fontWeight: '700', color: '#fff' }}>{tx('Say again', 'फेरि बोल्नुहोस्')}</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </Modal>
    </View>
  )
}

function SimpleCreate({ start, offline, onVoice, onDone }: { start: Post | null; offline: boolean; onVoice: () => void; onDone: (p: Post) => void }) {
  const { tx, t } = useT()
  const [photo, setPhoto] = useState<Post['photo'] | null>(start ? start.photo : null)
  const [item, setItem] = useState(start ? t(start.item) : '')
  const [price, setPrice] = useState(start ? start.price : '')
  const [channels, setChannels] = useState(start ? start.channels : ['fb', 'viber', 'wa'])
  const [busy, setBusy] = useState(false)
  const ready = !!photo && !!item.trim() && !!price.trim() && channels.length > 0
  const post: Post = { item: { en: item, ne: item }, price: price || '[X]', unit: d('kg', 'केजी'), photo: photo ?? 'tomato', channels }
  const input = { flex: 1, fontSize: 21, color: Colors.ink, paddingVertical: 0 }
  const box = { height: 58, borderRadius: 14, borderWidth: 2, borderColor: Colors.line, backgroundColor: Colors.surface, paddingHorizontal: 12, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 8 }

  return (
    <>
      <Text style={{ fontSize: 30, fontWeight: '900', color: Colors.ink }}>{tx('Make a post', 'पोस्ट बनाउनुहोस्')}</Text>
      <Pressable onPress={() => setPhoto(photo === 'tomato' ? 'cauli' : 'tomato')} accessibilityLabel={photo ? tx('Change photo', 'फोटो फेर्नुहोस्') : tx('Take a photo', 'फोटो खिच्नुहोस्')}
        style={{ height: 240, borderRadius: 18, overflow: 'hidden', borderWidth: photo ? 0 : 2, borderStyle: 'dashed', borderColor: GREEN, backgroundColor: Colors.successSoft, justifyContent: 'center', alignItems: 'center' }}>
        {photo ? (
          <View style={{ alignSelf: 'stretch' }}>
            <Produce kind={photo} h={240} />
            <View style={{ position: 'absolute', right: 12, bottom: 12, height: 44, paddingHorizontal: 12, borderRadius: 12, backgroundColor: 'rgba(14,23,38,0.75)', flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="refresh-cw" size={18} color="#fff" />
              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>{tx('Change photo', 'फोटो फेर्नुहोस्')}</Text>
            </View>
          </View>
        ) : (
          <>
            <Icon name="camera" size={48} color={GREEN} />
            <Text style={{ fontSize: 21, fontWeight: '800', color: GREEN }}>{tx('Take a photo', 'फोटो खिच्नुहोस्')}</Text>
            <Text style={{ fontSize: 16, color: Colors.ink2 }}>{tx('or pick from gallery', 'वा ग्यालरीबाट छान्नुहोस्')}</Text>
          </>
        )}
      </Pressable>
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 19, fontWeight: '700', color: Colors.ink }}>{tx('What are you selling?', 'के बेच्दै हुनुहुन्छ?')}</Text>
        <View style={box}>
          <TextInput value={item} onChangeText={setItem} placeholder={tx('e.g. tomatoes', 'जस्तै: गोलभेडा')} placeholderTextColor="#A0A7B4" style={input} />
          <IconBtn icon="mic" color={GREEN} label={tx('Say it', 'बोल्नुहोस्')} onPress={onVoice} />
        </View>
      </View>
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 19, fontWeight: '700', color: Colors.ink }}>{tx('Price', 'मूल्य')}</Text>
        <View style={box}>
          <Text style={{ fontSize: 19, fontWeight: '700', color: Colors.ink2 }}>{tx('Rs.', 'रु.')}</Text>
          <TextInput value={price} onChangeText={(v) => setPrice(v.replace(/[^\d०-९]/g, ''))} keyboardType="number-pad" placeholder="80" placeholderTextColor="#A0A7B4" style={input} />
          <Text style={{ fontSize: 17, color: Colors.ink2 }}>{tx('/ kg', '/ केजी')}</Text>
        </View>
      </View>
      <Text style={{ fontSize: 19, fontWeight: '700', color: Colors.ink }}>{tx('Where to share?', 'कहाँ पठाउने?')}</Text>
      {CHANNELS.map((c) => {
        const on = channels.includes(c.id)
        return (
          <Pressable key={c.id} onPress={() => setChannels((cs) => (cs.includes(c.id) ? cs.filter((x) => x !== c.id) : [...cs, c.id]))} accessibilityRole="switch" accessibilityState={{ checked: on }}
            style={{ height: 58, borderRadius: 14, borderWidth: 2, borderColor: on ? GREEN : Colors.line, backgroundColor: Colors.surface, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: c.color }} />
            <Text style={{ flex: 1, fontSize: 19, fontWeight: '700', color: on ? Colors.ink : Colors.ink2 }}>{c.name}</Text>
            <View style={{ width: 56, height: 32, borderRadius: 16, padding: 4, backgroundColor: on ? GREEN : Colors.line }}>
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff', marginLeft: on ? 24 : 0 }} />
            </View>
          </Pressable>
        )
      })}
      {photo && item.trim() ? (
        <>
          <Text style={{ fontSize: 19, fontWeight: '700', color: Colors.ink }}>{tx('Preview', 'यस्तो देखिन्छ')}</Text>
          <View style={[card, { paddingBottom: 12 }]}><PostPreview post={post} /></View>
        </>
      ) : null}
      <Big label={busy ? tx('Making…', 'बनाउँदैछ…') : tx('Make the post', 'पोस्ट तयार गर्नुहोस्')} disabled={!ready || busy} onPress={() => { setBusy(true); setTimeout(() => onDone(post), 900) }} />
      {!ready ? <Text style={{ fontSize: 16, color: Colors.ink2, textAlign: 'center' }}>{tx('Add a photo, what you sell and the price.', 'फोटो, के बेच्ने र मूल्य राख्नुहोस्।')}</Text> : null}
      {offline ? <Text style={{ fontSize: 16, color: Colors.ink2, textAlign: 'center' }}>{tx('You can make it now. It goes when internet comes.', 'अहिले बनाउन सकिन्छ। इन्टरनेट आएपछि जान्छ।')}</Text> : null}
    </>
  )
}
