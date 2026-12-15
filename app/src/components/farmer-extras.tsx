// Simple mode (farmer) extras, in big text: today's market price (Kalimati style) with a
// one-tap "today's price" post (#1), and an order book filled by speaking (#2). SAMPLE prices.
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { Icon, useT } from '@/components/kit'
import { Colors } from '@/constants/theme'

const GREEN = '#2E6B3A'
const card = { borderRadius: 18, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.surface } as const

const PRICES: [string, string, number, number][] = [
  ['Tomato', 'गोलभेडा', 60, 5], ['Cauliflower', 'काउली', 45, -3], ['Potato', 'आलु', 38, 0], ['Mustard greens', 'रायोको साग', 30, 2],
]

export function MandiPrices({ onPost }: { onPost: (text: string) => void }) {
  const { tx, num } = useT()
  const [made, setMade] = useState(false)
  return (
    <View style={[card, { padding: 16, gap: 10 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="mc:scale-balance" size={24} color={GREEN} />
        <Text style={{ flex: 1, fontSize: 23, fontWeight: '900', color: Colors.ink }}>{tx('Market price today', 'आजको बजार भाउ')}</Text>
      </View>
      <Text style={{ fontSize: 15, color: Colors.ink2 }}>{tx('Kalimati, per kg (sample)', 'कालीमाटी, प्रति केजी (नमुना)')}</Text>
      {PRICES.map(([en, ne, p, ch]) => (
        <View key={en} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderColor: Colors.line, paddingTop: 10 }}>
          <Text style={{ flex: 1, fontSize: 20, fontWeight: '700', color: Colors.ink }}>{tx(en, ne)}</Text>
          <Text style={{ fontSize: 22, fontWeight: '900', color: Colors.ink }}>{tx(`Rs. ${p}`, `रु. ${num(p)}`)}</Text>
          <Text style={{ width: 52, textAlign: 'right', fontSize: 16, fontWeight: '800', color: ch > 0 ? Colors.success : ch < 0 ? Colors.danger : Colors.ink2 }}>{ch > 0 ? '▲' : ch < 0 ? '▼' : '='}{ch ? num(Math.abs(ch)) : ''}</Text>
        </View>
      ))}
      <Pressable onPress={() => { setMade(true); onPost(tx('Fresh tomato today, Rs. 55/kg. Cheaper than market!', 'आज ताजा गोलभेडा, रु. ५५/केजी। बजारभन्दा सस्तो!')) }} accessibilityRole="button"
        style={{ minHeight: 58, borderRadius: 14, backgroundColor: made ? Colors.successSoft : GREEN, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 12 }}>
        <Icon name={made ? 'check' : 'edit-3'} size={22} color={made ? Colors.success : '#fff'} />
        <Text style={{ fontSize: 19, fontWeight: '800', color: made ? Colors.success : '#fff' }}>{made ? tx('Price post made', 'भाउ पोस्ट बन्यो') : tx('Make "today’s price" post', '"आजको भाउ" पोस्ट बनाउने')}</Text>
      </Pressable>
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
