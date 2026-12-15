// Small business extras: Google Maps review replies (#3), Viber "new stock" broadcast (#4)
// and booking / order reminders (#5). SAMPLE data.
import { useState } from 'react'
import { Switch, Text, TextInput, View } from 'react-native'

import { Btn, Card, Chip, Icon, PlatformBadge, useT } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'
import { useDemo } from '@/lib/demo'

export type ShopType = 'salon' | 'pharmacy' | 'dairy'

const REVIEWS: Record<ShopType, { who: string; stars: number; en: string; ne: string; rEn: string; rNe: string }[]> = {
  salon: [
    { who: 'Nisha T.', stars: 5, en: 'Best facial in town, very clean.', ne: 'सहरकै राम्रो फेसियल, धेरै सफा।', rEn: 'Thank you Nisha! See you again soon 💛', rNe: 'धन्यवाद निशा! फेरि भेटौँला 💛' },
    { who: 'Kiran S.', stars: 2, en: 'Had to wait 40 minutes even with a booking.', ne: 'बुकिङ गर्दा पनि ४० मिनेट पर्खनुपर्‍यो।', rEn: 'Sorry Kiran, that should not happen. Please call [Phone], your next visit is 20% off.', rNe: 'माफ गर्नुहोस् किरण जी। [Phone] मा फोन गर्नुहोस्, अर्को पटक २०% छुट।' },
  ],
  pharmacy: [
    { who: 'Bikash R.', stars: 5, en: 'Open late and very helpful staff.', ne: 'राति सम्म खुला, सहयोगी स्टाफ।', rEn: 'Thank you Bikash! We are open till 9 PM every day.', rNe: 'धन्यवाद बिकास जी! हामी हरेक दिन बेलुका ९ सम्म खुला।' },
    { who: 'Laxmi K.', stars: 3, en: 'Medicine was out of stock.', ne: 'औषधि सकिएको थियो।', rEn: 'Sorry Laxmi ji. Call [Phone] and we will keep it ready for you.', rNe: 'माफ गर्नुहोस् लक्ष्मी जी। [Phone] मा फोन गर्नुहोस्, तयार राखिदिन्छौँ।' },
  ],
  dairy: [
    { who: 'Prakash D.', stars: 5, en: 'Fresh milk every morning, on time.', ne: 'हरेक बिहान समयमै ताजा दूध।', rEn: 'Thank you Prakash ji! 🥛', rNe: 'धन्यवाद प्रकाश जी! 🥛' },
    { who: 'Sabina M.', stars: 2, en: 'Paneer was not fresh once.', ne: 'एक पटक पनिर ताजा थिएन।', rEn: 'Sorry Sabina ji. Please tell us the date, we will replace it free.', rNe: 'माफ गर्नुहोस् सबिना जी। मिति भन्नुहोस्, निःशुल्क फेरिदिन्छौँ।' },
  ],
}

export function GoogleReviews({ type }: { type: ShopType }) {
  const { tx, num } = useT()
  const [sent, setSent] = useState<string[]>([])
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="map-pin" size={18} color={Colors.danger} />
        <Text style={{ flex: 1, fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Google Maps reviews', 'Google Maps रिभ्यु')}</Text>
        <Text style={{ fontSize: 14, fontWeight: '800', color: Colors.ink }}>★ {num('4.6')}</Text>
      </View>
      {REVIEWS[type].map((r) => (
        <Card key={r.who} style={{ padding: 14, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ flex: 1, fontSize: 14, fontWeight: '800', color: Colors.ink }}>{r.who}</Text>
            <Text style={{ fontSize: 13, color: r.stars >= 4 ? Colors.warn : Colors.danger }}>{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</Text>
          </View>
          <Text style={{ fontSize: 14, color: Colors.ink }}>{tx(r.en, r.ne)}</Text>
          <View style={{ borderRadius: 12, borderWidth: 1, borderColor: Colors.line, padding: 10 }}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.primary }}>✦ {r.stars <= 3 ? tx('Calm reply draft (owner checks first)', 'शान्त जवाफ ड्राफ्ट (मालिकले पहिले हेर्ने)') : tx('Reply draft', 'जवाफ ड्राफ्ट')}</Text>
            <Text style={{ fontSize: 13.5, color: Colors.ink }}>{tx(r.rEn, r.rNe)}</Text>
          </View>
          {sent.includes(r.who) ? <Chip tone="approved" icon="check">{tx('Replied on Google', 'Google मा जवाफ गयो')}</Chip> : <Btn size="compact" icon="send" label={tx('Reply on Google', 'Google मा जवाफ')} onPress={() => setSent((s) => [...s, r.who])} />}
        </Card>
      ))}
    </>
  )
}

const STOCK: Record<ShopType, [string, string]> = {
  salon: ['New: keratin treatment is here! Book this week for [X]% off.', 'नयाँ: केराटिन ट्रिटमेन्ट आयो! यो हप्ता बुक गर्दा [X]% छुट।'],
  pharmacy: ['Winter stock in: thermometers, vaporizers, ORS. Home delivery nearby.', 'जाडोको सामान आयो: थर्मोमिटर, भेपोराइजर, ORS। नजिक होम डेलिभरी।'],
  dairy: ['Fresh ghee and paneer today. Reply with how much you need.', 'आज ताजा घ्यू र पनिर। कति चाहिन्छ जवाफ दिनुहोस्।'],
}
export function ViberBroadcast({ type }: { type: ShopType }) {
  const { tx, num } = useT()
  const { showToast } = useDemo()
  const [text, setText] = useState(tx(STOCK[type][0], STOCK[type][1]))
  const [photo, setPhoto] = useState(true)
  const [sent, setSent] = useState(false)
  return (
    <Card style={{ padding: 14, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <PlatformBadge p="Viber" />
        <Text style={{ flex: 1, fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Tell customers: new stock', 'ग्राहकलाई भन्नुहोस्: नयाँ सामान')}</Text>
      </View>
      <TextInput value={text} onChangeText={setText} multiline
        style={{ minHeight: 70, borderRadius: 12, borderWidth: 1, borderColor: Colors.line, padding: 10, fontSize: 14, color: Colors.ink, textAlignVertical: 'top' }} />
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ flex: 1, fontSize: 13.5, color: Colors.ink }}>{tx('Add photo of the product', 'सामानको फोटो थप्ने')}</Text>
        <Switch value={photo} onValueChange={setPhoto} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
      </View>
      <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Goes to 312 customers who joined your Viber community. They can leave any time.', 'तपाईंको Viber कम्युनिटीका ३१२ ग्राहकलाई जान्छ। उनीहरू जुनसुकै बेला छोड्न सक्छन्।')}</Text>
      {sent ? <Chip tone="approved" icon="check">{tx(`Sent to ${312} customers`, `${num(312)} ग्राहकलाई पठाइयो`)}</Chip> : (
        <Btn icon="send" label={tx('Send on Viber', 'Viber मा पठाउनुहोस्')} disabled={!text.trim()} onPress={() => { setSent(true); showToast({ text: tx('Broadcast sent (sample)', 'ब्रोडकास्ट गयो (नमुना)') }) }} />
      )}
    </Card>
  )
}

const REMIND: Record<ShopType, { when: [string, string]; who: string; what: [string, string] }[]> = {
  salon: [
    { when: ['Tomorrow 11:00 AM', 'भोलि बिहान ११:००'], who: 'Sita K.', what: ['Facial', 'फेसियल'] },
    { when: ['Tomorrow 2:00 PM', 'भोलि दिउँसो २:००'], who: 'Puja M.', what: ['Hair colour', 'हेयर कलर'] },
    { when: ['Sat 4:30 PM', 'शनिबार ४:३०'], who: 'Anita R.', what: ['Bridal trial', 'ब्राइडल ट्रायल'] },
  ],
  pharmacy: [
    { when: ['Tomorrow', 'भोलि'], who: 'Hari K.', what: ['Monthly BP medicine refill', 'मासिक प्रेसर औषधि'] },
    { when: ['Fri', 'शुक्रबार'], who: 'Bina S.', what: ['Diabetes strips refill', 'सुगर स्ट्रिप'] },
  ],
  dairy: [
    { when: ['Tomorrow 6:30 AM', 'भोलि बिहान ६:३०'], who: 'Rita M.', what: ['2 L milk', '२ लिटर दूध'] },
    { when: ['Tomorrow 7:00 AM', 'भोलि बिहान ७:००'], who: 'Sunil T.', what: ['1 kg paneer', '१ केजी पनिर'] },
  ],
}
export function Reminders({ type }: { type: ShopType }) {
  const { tx } = useT()
  const [auto, setAuto] = useState(true)
  const [sent, setSent] = useState<string[]>([])
  const label = type === 'salon' ? tx('Booking reminders', 'बुकिङ रिमाइन्डर') : type === 'pharmacy' ? tx('Medicine refill reminders', 'औषधि रिफिल रिमाइन्डर') : tx('Delivery reminders', 'डेलिभरी रिमाइन्डर')
  return (
    <Card style={{ padding: 14, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon name="bell" size={18} color={Colors.primary} />
        <Text style={{ flex: 1, fontSize: 15, fontWeight: '800', color: Colors.ink }}>{label}</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ flex: 1, fontSize: 13.5, color: Colors.ink }}>{tx('Send a message the day before, by itself', 'अघिल्लो दिन आफैँ म्यासेज पठाउने')}</Text>
        <Switch value={auto} onValueChange={setAuto} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
      </View>
      {REMIND[type].map((r) => (
        <View key={r.who} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderColor: Colors.line, paddingTop: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.ink }}>{r.who} · {tx(r.what[0], r.what[1])}</Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx(r.when[0], r.when[1])}</Text>
          </View>
          {auto || sent.includes(r.who) ? <Chip tone="approved" icon="check">{auto ? tx('Auto', 'आफैँ') : tx('Sent', 'पठाइयो')}</Chip> : <Btn size="compact" variant="secondary" label={tx('Remind', 'सम्झाउने')} onPress={() => setSent((s) => [...s, r.who])} />}
        </View>
      ))}
    </Card>
  )
}
