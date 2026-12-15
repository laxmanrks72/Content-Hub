// Simple mode (farmer) extras, in big text: crop picker, today's market price for the farmer's own
// crops, order book filled by speaking, sell card, and share / save buttons. SAMPLE prices.
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { Icon, useT } from '@/components/kit'
import { Colors } from '@/constants/theme'

const GREEN = '#2E6B3A'
const card = { borderRadius: 18, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.surface } as const

/** Crops a farmer can pick at the start, with SAMPLE Kalimati-style prices (Rs. per unit, change since yesterday). */
export const CROPS: { id: string; emoji: string; en: string; ne: string; price: number; unit: [string, string]; ch: number }[] = [
  { id: 'tomato', emoji: '🍅', en: 'Tomato', ne: 'गोलभेडा', price: 60, unit: ['kg', 'केजी'], ch: 5 },
  { id: 'cauli', emoji: '🥦', en: 'Cauliflower', ne: 'काउली', price: 45, unit: ['kg', 'केजी'], ch: -3 },
  { id: 'potato', emoji: '🥔', en: 'Potato', ne: 'आलु', price: 38, unit: ['kg', 'केजी'], ch: 0 },
  { id: 'onion', emoji: '🧅', en: 'Onion', ne: 'प्याज', price: 70, unit: ['kg', 'केजी'], ch: 4 },
  { id: 'greens', emoji: '🥬', en: 'Mustard greens', ne: 'रायोको साग', price: 30, unit: ['kg', 'केजी'], ch: 2 },
  { id: 'chilli', emoji: '🌶️', en: 'Green chilli', ne: 'हरियो खुर्सानी', price: 90, unit: ['kg', 'केजी'], ch: -10 },
  { id: 'cucumber', emoji: '🥒', en: 'Cucumber', ne: 'काँक्रो', price: 50, unit: ['kg', 'केजी'], ch: 0 },
  { id: 'carrot', emoji: '🥕', en: 'Carrot', ne: 'गाजर', price: 55, unit: ['kg', 'केजी'], ch: 3 },
  { id: 'maize', emoji: '🌽', en: 'Maize', ne: 'मकै', price: 40, unit: ['kg', 'केजी'], ch: 1 },
  { id: 'banana', emoji: '🍌', en: 'Banana', ne: 'केरा', price: 120, unit: ['dozen', 'दर्जन'], ch: 0 },
  { id: 'milk', emoji: '🥛', en: 'Milk', ne: 'दूध', price: 110, unit: ['litre', 'लिटर'], ch: 0 },
  { id: 'egg', emoji: '🥚', en: 'Eggs', ne: 'अण्डा', price: 450, unit: ['crate', 'क्रेट'], ch: -15 },
]

/** First-time setup: "What do you grow?" with big pictures, no typing. */
export function CropPicker({ start, onDone }: { start: string[]; onDone: (ids: string[]) => void }) {
  const { tx } = useT()
  const [pick, setPick] = useState(start)
  return (
    <View style={{ gap: 14 }}>
      <Text style={{ fontSize: 28, fontWeight: '900', color: Colors.ink }}>{tx('What do you grow?', 'तपाईं के के उत्पादन गर्नुहुन्छ?')}</Text>
      <Text style={{ fontSize: 17, color: Colors.ink2 }}>{tx('Tap the pictures. You can change this later.', 'चित्र थिच्नुहोस्। पछि बदल्न मिल्छ।')}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {CROPS.map((c) => {
          const on = pick.includes(c.id)
          return (
            <Pressable key={c.id} onPress={() => setPick((p) => (on ? p.filter((x) => x !== c.id) : [...p, c.id]))} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={tx(c.en, c.ne)}
              style={{ width: '31%', aspectRatio: 0.9, borderRadius: 18, borderWidth: 3, borderColor: on ? GREEN : Colors.line, backgroundColor: on ? Colors.successSoft : Colors.surface, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
              <Text style={{ fontSize: 40 }}>{c.emoji}</Text>
              <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink, textAlign: 'center' }} numberOfLines={2}>{tx(c.en, c.ne)}</Text>
              {on ? <View style={{ position: 'absolute', top: 6, right: 6 }}><Icon name="check-circle" size={22} color={GREEN} /></View> : null}
            </Pressable>
          )
        })}
      </View>
      <Pressable onPress={() => onDone(pick)} disabled={!pick.length} accessibilityRole="button"
        style={{ height: 62, borderRadius: 16, backgroundColor: GREEN, opacity: pick.length ? 1 : 0.45, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        <Icon name="check" size={26} color="#fff" />
        <Text style={{ fontSize: 21, fontWeight: '800', color: '#fff' }}>{tx('Done', 'भयो')}</Text>
      </Pressable>
    </View>
  )
}

/** Today's market price, only for the crops this farmer grows. */
export function MandiPrices({ crops, onChange }: { crops: string[]; onChange: () => void }) {
  const { tx, num } = useT()
  return (
    <View style={[card, { padding: 16, gap: 10 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="mc:scale-balance" size={24} color={GREEN} />
        <Text style={{ flex: 1, fontSize: 23, fontWeight: '900', color: Colors.ink }}>{tx('Market price today', 'आजको बजार भाउ')}</Text>
      </View>
      <Text style={{ fontSize: 15, color: Colors.ink2 }}>{tx('Kalimati (sample)', 'कालीमाटी (नमुना)')}</Text>
      {CROPS.filter((c) => crops.includes(c.id)).map((c) => (
        <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderColor: Colors.line, paddingTop: 10 }}>
          <Text style={{ fontSize: 26 }}>{c.emoji}</Text>
          <Text style={{ flex: 1, fontSize: 20, fontWeight: '700', color: Colors.ink }}>{tx(c.en, c.ne)}</Text>
          <Text style={{ fontSize: 20, fontWeight: '900', color: Colors.ink }}>{tx(`Rs. ${c.price}/${c.unit[0]}`, `रु. ${num(c.price)}/${c.unit[1]}`)}</Text>
          <Text style={{ width: 44, textAlign: 'right', fontSize: 16, fontWeight: '800', color: c.ch > 0 ? Colors.success : c.ch < 0 ? Colors.danger : Colors.ink2 }}>{c.ch > 0 ? '▲' : c.ch < 0 ? '▼' : '='}{c.ch ? num(Math.abs(c.ch)) : ''}</Text>
        </View>
      ))}
      <Pressable onPress={onChange} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text style={{ fontSize: 17, fontWeight: '700', color: GREEN }}>{tx('Change my crops', 'मेरो उत्पादन बदल्नुहोस्')}</Text>
      </Pressable>
    </View>
  )
}

/** The farmer sends the post by hand: share to any chat / group, or save the photo. */
export function ShareRow({ onShare }: { onShare: (how: 'share' | 'download') => void }) {
  const { tx } = useT()
  return (
    <View style={{ gap: 10 }}>
      <Pressable onPress={() => onShare('share')} accessibilityRole="button" style={{ minHeight: 62, borderRadius: 16, backgroundColor: GREEN, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 12 }}>
        <Icon name="share-2" size={24} color="#fff" />
        <Text style={{ fontSize: 19, fontWeight: '800', color: '#fff', flexShrink: 1 }}>{tx('Send to a chat or group', 'च्याट वा ग्रुपमा पठाउनुहोस्')}</Text>
      </Pressable>
      <Pressable onPress={() => onShare('download')} accessibilityRole="button" style={{ minHeight: 62, borderRadius: 16, borderWidth: 2, borderColor: GREEN, backgroundColor: Colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 12 }}>
        <Icon name="download" size={24} color={GREEN} />
        <Text style={{ fontSize: 19, fontWeight: '800', color: GREEN, flexShrink: 1 }}>{tx('Save photo to phone', 'फोटो फोनमा सेभ गर्नुहोस्')}</Text>
      </Pressable>
      <Text style={{ fontSize: 14, color: Colors.ink2 }}>{tx('Saved photos can be posted from your own Facebook, TikTok or Status.', 'सेभ गरेको फोटो आफ्नै Facebook, TikTok वा Status बाट पोस्ट गर्न मिल्छ।')}</Text>
    </View>
  )
}

type Order = { id: string; who: string; en: string; ne: string; done: boolean }
const HEARD: Omit<Order, 'done'>[] = [
  { id: 'o3', who: 'Ram', en: '5 kg tomato, tomorrow morning', ne: '५ केजी गोलभेडा, भोलि बिहान' },
  { id: 'o4', who: 'Gita', en: '2 cauliflowers, Friday', ne: '२ वटा काउली, शुक्रबार' },
]
export function OrderBook() {
  const { tx, num } = useT()
  const [list, setList] = useState<Order[]>([
    { id: 'o1', who: 'Shyam', en: '10 kg potato', ne: '१० केजी आलु', done: false },
    { id: 'o2', who: 'Kamala', en: '3 kg tomato', ne: '३ केजी गोलभेडा', done: true },
  ])
  const [listening, setListening] = useState(false)
  const speak = () => {
    const next = HEARD.find((h) => !list.some((o) => o.id === h.id))
    if (!next) return
    setListening(true)
    setTimeout(() => {
      setListening(false)
      setList((l) => [{ ...next, done: false }, ...l])
    }, 1500)
  }
  return (
    <View style={[card, { padding: 16, gap: 10 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="clipboard" size={24} color={GREEN} />
        <Text style={{ flex: 1, fontSize: 23, fontWeight: '900', color: Colors.ink }}>{tx('Orders', 'अर्डर')}</Text>
        <Text style={{ fontSize: 17, color: Colors.ink2 }}>{tx(`${list.filter((o) => !o.done).length} left`, `${num(list.filter((o) => !o.done).length)} बाँकी`)}</Text>
      </View>
      <Pressable onPress={speak} accessibilityRole="button"
        style={{ minHeight: 64, borderRadius: 14, borderWidth: 2, borderColor: GREEN, backgroundColor: listening ? Colors.successSoft : Colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 12 }}>
        <Icon name="mic" size={26} color={GREEN} />
        <Text style={{ fontSize: 19, fontWeight: '800', color: GREEN, flexShrink: 1 }}>{listening ? tx('Listening…', 'सुन्दैछ…') : tx('Say the order: "Ram, 5 kg tomato"', 'बोल्नुहोस्: "राम, ५ केजी गोलभेडा"')}</Text>
      </Pressable>
      {list.map((o) => (
        <Pressable key={o.id} onPress={() => setList((l) => l.map((x) => (x.id === o.id ? { ...x, done: !x.done } : x)))} accessibilityRole="checkbox" accessibilityState={{ checked: o.done }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderColor: Colors.line, paddingTop: 10 }}>
          <Icon name={o.done ? 'check-square' : 'square'} size={28} color={o.done ? Colors.success : Colors.ink2} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 20, fontWeight: '800', color: o.done ? Colors.ink2 : Colors.ink, textDecorationLine: o.done ? 'line-through' : 'none' }}>{o.who}</Text>
            <Text style={{ fontSize: 17, color: Colors.ink2 }}>{tx(o.en, o.ne)}</Text>
          </View>
        </Pressable>
      ))}
    </View>
  )
}

/* ---------- Sell card: speak → full ad card with distance + direction from a known place ---------- */
// Straight-line distance and compass direction from the nearest well-known place. Real version:
// phone GPS + a landmark list (e.g. OpenStreetMap places). Coordinates here are SAMPLE / approximate.
const PLACES: { en: string; ne: string; lat: number; lon: number }[] = [
  { en: 'Prithvi Chowk, Pokhara', ne: 'पृथ्वी चोक, पोखरा', lat: 28.2105, lon: 83.9856 },
  { en: 'Lakeside, Pokhara', ne: 'लेकसाइड, पोखरा', lat: 28.2096, lon: 83.9596 },
  { en: 'Talchowk, Lekhnath', ne: 'तालचोक, लेखनाथ', lat: 28.1997, lon: 84.0453 },
]
const FARM = { lat: 28.2265, lon: 84.0702 } // sample farm location (from phone GPS in the real app)
const DIRS: [string, string][] = [['north', 'उत्तर'], ['north-east', 'उत्तर-पूर्व'], ['east', 'पूर्व'], ['south-east', 'दक्षिण-पूर्व'], ['south', 'दक्षिण'], ['south-west', 'दक्षिण-पश्चिम'], ['west', 'पश्चिम'], ['north-west', 'उत्तर-पश्चिम']]
const rad = (d: number) => (d * Math.PI) / 180
export function fromNearest(lat: number, lon: number) {
  const dist = (a: { lat: number; lon: number }) => {
    const dLat = rad(lat - a.lat), dLon = rad(lon - a.lon)
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(lat)) * Math.sin(dLon / 2) ** 2
    return 6371 * 2 * Math.asin(Math.sqrt(h))
  }
  const place = PLACES.reduce((b, p) => (dist(p) < dist(b) ? p : b))
  const y = Math.sin(rad(lon - place.lon)) * Math.cos(rad(lat))
  const x = Math.cos(rad(place.lat)) * Math.sin(rad(lat)) - Math.sin(rad(place.lat)) * Math.cos(rad(lat)) * Math.cos(rad(lon - place.lon))
  const bearing = (Math.atan2(y, x) * 180) / Math.PI
  return { place, km: Math.round(dist(place) * 10) / 10, dir: DIRS[Math.round(((bearing + 360) % 360) / 45) % 8] }
}

export function SellCard({ onShare }: { onShare: (how: 'share' | 'download') => void }) {
  const { tx, num } = useT()
  const [step, setStep] = useState<'idle' | 'listening' | 'ready' | 'ok'>('idle')
  const [voice, setVoice] = useState(true)
  const [pin, setPin] = useState(false)
  const [playing, setPlaying] = useState(false)
  const loc = fromNearest(FARM.lat, FARM.lon)
  const locText = tx(`${loc.km} km ${loc.dir[0]} of ${loc.place.en}`, `${loc.place.ne} बाट ${num(loc.km)} कि.मि. ${loc.dir[1]}`)
  const speak = () => { setStep('listening'); setTimeout(() => setStep('ready'), 1600) }
  const play = () => { setPlaying(true); setTimeout(() => setPlaying(false), 2500) }

  if (step === 'idle' || step === 'listening') {
    return (
      <View style={[card, { padding: 16, gap: 10 }]}>
        <Text style={{ fontSize: 23, fontWeight: '900', color: Colors.ink }}>{tx('Sell your crop', 'आफ्नो उत्पादन बेच्नुहोस्')}</Text>
        <Text style={{ fontSize: 17, color: Colors.ink2 }}>{tx('Take a photo and say what, how much and the price.', 'फोटो खिच्नुहोस् र के, कति र भाउ बोल्नुहोस्।')}</Text>
        <Pressable onPress={speak} accessibilityRole="button"
          style={{ minHeight: 76, borderRadius: 18, backgroundColor: step === 'listening' ? Colors.successSoft : GREEN, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 14 }}>
          <Icon name="mic" size={30} color={step === 'listening' ? GREEN : '#fff'} />
          <Text style={{ fontSize: 20, fontWeight: '800', color: step === 'listening' ? GREEN : '#fff', flexShrink: 1 }}>
            {step === 'listening' ? tx('Listening… "300 kg tomato, 55 a kilo"', 'सुन्दैछ… "३०० केजी गोलभेडा, किलोको ५५"') : tx('Press and speak', 'थिचेर बोल्नुहोस्')}
          </Text>
        </Pressable>
      </View>
    )
  }
  return (
    <View style={[card, { padding: 16, gap: 12 }]}>
      <Text style={{ fontSize: 23, fontWeight: '900', color: Colors.ink }}>{tx('Your ad', 'तपाईंको विज्ञापन')}</Text>
      {/* The post itself carries everything: no need to open a link. */}
      <View style={{ borderRadius: 16, overflow: 'hidden', backgroundColor: '#FFF6E9', borderWidth: 1, borderColor: '#F1D9B5' }}>
        <View style={{ height: 150, backgroundColor: '#C8442F', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 72 }}>🍅</Text>
          <View style={{ position: 'absolute', top: 10, right: 10, borderRadius: 10, backgroundColor: '#F4D35E', paddingHorizontal: 10, paddingVertical: 4 }}>
            <Text style={{ fontWeight: '900', color: '#5B3A00' }}>{tx('FRESH', 'ताजा')}</Text>
          </View>
        </View>
        <View style={{ padding: 14, gap: 6 }}>
          <Text style={{ fontSize: 26, fontWeight: '900', color: '#3B2A1A' }}>{tx('Tomato for sale', 'गोलभेडा बिक्रीमा')}</Text>
          <Text style={{ fontSize: 22, fontWeight: '800', color: '#3B2A1A' }}>{tx('300 kg · Rs. 55/kg', '३०० केजी · रु. ५५/केजी')}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="map-pin" size={18} color="#C8442F" />
            <Text style={{ flex: 1, fontSize: 16, fontWeight: '700', color: '#3B2A1A' }}>{locText}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 12, backgroundColor: GREEN, padding: 10 }}>
            <Icon name="phone" size={20} color="#fff" />
            <Text style={{ fontSize: 22, fontWeight: '900', color: '#fff' }}>98XXXXXXXX</Text>
          </View>
          <Text style={{ fontSize: 13, color: '#6B5B4B' }}>{tx('Basanta Krishi Farm · ready from tomorrow', 'बसन्त कृषि फर्म · भोलिदेखि तयार')}</Text>
        </View>
      </View>

      <Pressable onPress={play} accessibilityRole="button" style={{ minHeight: 58, borderRadius: 14, borderWidth: 2, borderColor: GREEN, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 12 }}>
        <Icon name={playing ? 'volume-2' : 'play-circle'} size={26} color={GREEN} />
        <Text style={{ fontSize: 19, fontWeight: '800', color: GREEN, flexShrink: 1 }}>{playing ? tx('"300 kilo tomato, 55 rupees. Is it right?"', '"३०० किलो गोलभेडा, ५५ रुपैयाँ। ठिक छ?"') : tx('Listen to check', 'सुनेर जाँच्नुहोस्')}</Text>
      </Pressable>

      {step === 'ready' ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable onPress={() => setStep('idle')} accessibilityLabel={tx('Wrong, speak again', 'गलत, फेरि बोल्ने')} style={{ flex: 1, height: 64, borderRadius: 16, backgroundColor: Colors.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="x" size={34} color={Colors.danger} />
          </Pressable>
          <Pressable onPress={() => setStep('ok')} accessibilityLabel={tx('Right', 'ठिक छ')} style={{ flex: 1, height: 64, borderRadius: 16, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="check" size={34} color="#fff" />
          </Pressable>
        </View>
      ) : (
        <>
          {([[tx('Add my voice message', 'मेरो आवाज पनि पठाउने'), voice, setVoice], [tx('Show exact farm on the map', 'खेतको ठ्याक्कै ठाउँ नक्सामा देखाउने'), pin, setPin]] as const).map(([l, v, set]) => (
            <Pressable key={l} onPress={() => set(!v)} accessibilityRole="switch" accessibilityState={{ checked: v }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}>
              <Icon name={v ? 'check-square' : 'square'} size={28} color={v ? GREEN : Colors.ink2} />
              <Text style={{ flex: 1, fontSize: 18, color: Colors.ink }}>{l}</Text>
            </Pressable>
          ))}
          {!pin ? <Text style={{ fontSize: 14, color: Colors.ink2 }}>{tx('Only the distance from a known place is shown, not your exact home.', 'चिनेको ठाउँबाटको दूरी मात्र देखिन्छ, घरको ठ्याक्कै ठाउँ होइन।')}</Text> : null}
          <ShareRow onShare={onShare} />
        </>
      )}
    </View>
  )
}
