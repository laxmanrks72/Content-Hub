// Replies (spec §6.8), shown as Home's "Replies" tab. Tabs All · Comments · Messages ·
// Bookings/Orders, "n safe replies — Send all", reply cards (Send / Edit / Skip), booking with
// free slots, order with quantity, and needs-you cards that never get an AI draft.
// SAMPLE data until comment/message sync from Meta is built (lib/demo-data.ts REPLIES).
import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'

import { BizTag, Btn, Card, Chip, EmptyState, Icon, PlatformBadge, useT } from '@/components/kit'
import { Colors, Radius, Type } from '@/constants/theme'
import { TAGS, type Reply } from '@/lib/demo-data'
import { useDemo } from '@/lib/demo'
import { neNum } from '@/lib/phone'

const REASONS = {
  complaint: { icon: 'alert-octagon', en: 'Complaint', ne: 'गुनासो', why: { en: 'Unhappy customer. A real person should answer.', ne: 'असन्तुष्ट ग्राहक। मान्छेले नै जवाफ दिनुपर्छ।' } },
  medical: { icon: 'mc:stethoscope', en: 'Health question', ne: 'स्वास्थ्य प्रश्न', why: { en: 'Health or medicine question. AI never gives a dose or health advice.', ne: 'स्वास्थ्य वा औषधिको प्रश्न। AI ले कहिल्यै मात्रा वा स्वास्थ्य सल्लाह दिँदैन।' } },
  refund: { icon: 'rotate-ccw', en: 'Refund', ne: 'पैसा फिर्ता', why: { en: 'Money back. Only you can promise a refund.', ne: 'पैसा फिर्ता। तपाईंले मात्र वाचा गर्न सक्नुहुन्छ।' } },
  advice: { icon: 'mc:scale-balance', en: 'Investment advice', ne: 'लगानी सल्लाह', why: { en: 'Asks what to buy. AI never gives buy or sell advice.', ne: 'के किन्ने भनेर सोध्यो। AI ले किन्ने-बेच्ने सल्लाह दिँदैन।' } },
}

export function RepliesList({ replies, scope }: { replies: Reply[]; scope: string }) {
  const { tx, num } = useT()
  const { sendAllSafe } = useDemo()
  const [tab, setTab] = useState('all')
  const isOrder = (r: Reply) => r.tag === 'booking' || r.tag === 'order'
  const TABS = [
    { id: 'all', label: tx('All', 'सबै'), f: () => true },
    { id: 'comment', label: tx('Comments', 'कमेन्ट'), f: (r: Reply) => r.kind === 'comment' },
    { id: 'message', label: tx('Messages', 'म्यासेज'), f: (r: Reply) => r.kind === 'message' && !isOrder(r) },
    { id: 'orders', label: scope === 'hariyali' ? tx('Orders', 'अर्डर') : scope === 'tara' ? tx('Bookings', 'बुकिङ') : tx('Bookings/Orders', 'बुकिङ/अर्डर'), f: isOrder },
  ]
  const list = replies.filter(TABS.find((x) => x.id === tab)!.f)
  const safe = list.filter((r) => r.safe)

  if (replies.length === 0)
    return (
      <Card>
        <EmptyState icon="check-circle" title={tx('No replies waiting', 'कुनै जवाफ बाँकी छैन')} body={tx('New comments and messages will appear here with a draft answer.', 'नयाँ कमेन्ट र म्यासेज ड्राफ्ट जवाफसहित यहाँ आउँछन्।')} />
      </Card>
    )

  return (
    <View style={{ gap: 12 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {TABS.map((x) => {
          const n = replies.filter(x.f).length
          const on = tab === x.id
          return (
            <Pressable key={x.id} onPress={() => setTab(x.id)} accessibilityRole="tab" accessibilityState={{ selected: on }}
              style={{ height: 38, paddingHorizontal: 11, borderRadius: 19, borderWidth: 1, borderColor: on ? Colors.ink : Colors.line, backgroundColor: on ? Colors.ink : Colors.surface, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: on ? '#fff' : Colors.ink }}>{x.label}</Text>
              <Text style={{ minWidth: 20, height: 20, lineHeight: 20, borderRadius: 10, textAlign: 'center', fontSize: 11, overflow: 'hidden', backgroundColor: on ? 'rgba(255,255,255,0.2)' : Colors.neutralSoft, color: on ? '#fff' : Colors.ink2 }}>{num(n)}</Text>
            </Pressable>
          )
        })}
      </ScrollView>

      {safe.length > 0 ? (
        <View style={{ borderRadius: 16, backgroundColor: Colors.successSoft, borderWidth: 1, borderColor: '#BFE3D3', padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Icon name="shield" color={Colors.success} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.success }}>
              {num(safe.length)} {tx('safe replies ready', 'सुरक्षित जवाफ तयार')}
            </Text>
            <Text style={{ fontSize: 11, color: Colors.success }}>{tx('Checked: no prices changed, no promises', 'जाँचियो: मूल्य फेरिएको छैन, वाचा छैन')}</Text>
          </View>
          <Btn size="compact" variant="success" icon="send" label={tx('Send all', 'सबै पठाउनुहोस्')} onPress={() => sendAllSafe(safe)} />
        </View>
      ) : null}

      {list.length === 0 ? <Text style={[Type.sm, { color: Colors.ink2, textAlign: 'center', paddingVertical: 20 }]}>{tx('Nothing here right now.', 'अहिले यहाँ केही छैन।')}</Text> : null}

      {list.map((r) => (
        <ReplyCard key={r.id} r={r} showBiz={scope === 'all'} />
      ))}
    </View>
  )
}

function ReplyCard({ r, showBiz }: { r: Reply; showBiz: boolean }) {
  const { tx, t, num, lang } = useT()
  const { sendReply, skipReply, bizById, offline } = useDemo()
  const [slot, setSlot] = useState(r.booking?.asked ?? 0)
  const [qty, setQty] = useState(r.order?.qty ?? 1)
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState<string | null>(null)
  const needs = !r.safe
  const reason = needs ? REASONS[r.reason ?? 'complaint'] : null

  let draft = r.draft ? t(r.draft) : ''
  if (r.booking) {
    const b = r.booking
    draft =
      slot === b.asked
        ? tx(`Yes! ${b.day.en} ${b.slots[slot].en} is free. Shall we book your ${b.service.en}?`, `छ! ${b.day.ne} ${b.slots[slot].ne} खाली छ। तपाईंको ${b.service.ne} बुक गरौँ?`)
        : tx(`Sorry, ${b.slots[b.asked].en} is taken. ${b.day.en} ${b.slots[slot].en} is free. Shall we book it?`, `माफ गर्नुहोस्, ${b.slots[b.asked].ne} भरिइसक्यो। ${b.day.ne} ${b.slots[slot].ne} खाली छ। बुक गरौँ?`)
  }
  if (r.order) {
    const o = r.order
    draft = tx(`Confirmed: ${qty} ${o.unit.en} ${o.item.en}, Rs. ${qty * o.price}. Pick up tomorrow at the haat bazaar.`, `पक्का: ${neNum(qty)} ${o.unit.ne} ${o.item.ne}, रु. ${neNum(qty * o.price)}। भोलि हाटबजारमा लिनुहोस्।`)
  }
  const finalText = text ?? draft
  const startEdit = (seed?: string) => {
    setText(seed ?? finalText)
    setEditing(true)
  }

  return (
    <Card style={[{ padding: 14 }, needs && { borderColor: '#F3D9A6' }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <PlatformBadge p={r.platform} />
        <Text style={{ fontWeight: '700', fontSize: 13, color: Colors.ink }}>{r.who}</Text>
        <Text style={{ fontSize: 11.5, color: Colors.ink2 }}>
          · {r.kind === 'comment' ? tx('comment', 'कमेन्ट') : tx('message', 'म्यासेज')} · {t(r.time)}
        </Text>
        <View style={{ marginLeft: 'auto' }}>
          <Chip tone={needs ? 'needsYou' : r.tag === 'question' ? 'neutral' : 'brand'}>{needs ? t(TAGS.complaint) : t(TAGS[r.tag])}</Chip>
        </View>
      </View>
      {showBiz ? (
        <View style={{ marginTop: 8 }}>
          <BizTag biz={bizById(r.biz)} />
        </View>
      ) : null}
      <Text style={[Type.body, { color: Colors.ink, marginTop: 8 }]}>“{t(r.msg)}”</Text>

      {r.booking ? (
        <View style={{ marginTop: 10 }}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.ink2 }}>
            📅 {tx(`Free on ${r.booking.day.en} (from your calendar)`, `${r.booking.day.ne} खाली समय (पात्रो अनुसार)`)}
          </Text>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
            {r.booking.slots.map((sl, i) => (
              <Pressable key={sl.en} onPress={() => { setSlot(i); setText(null) }} accessibilityRole="radio" accessibilityState={{ checked: slot === i }}
                style={{ flex: 1, height: 40, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: slot === i ? Colors.primary : Colors.line, backgroundColor: slot === i ? Colors.primary : Colors.surface }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: slot === i ? '#fff' : Colors.ink }}>{t(sl).replace(/^(बिहान|दिउँसो|बेलुका) /, '')}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {r.order ? (
        <View style={{ marginTop: 10, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, backgroundColor: Colors.neutralSoft, paddingHorizontal: 10, paddingVertical: 6 }}>
          <Text style={{ fontSize: 13, flex: 1, color: Colors.ink }}>
            {tx('Quantity', 'परिमाण')} · {t(r.order.item)}
          </Text>
          <Pressable disabled={qty <= 1} onPress={() => { setQty(qty - 1); setText(null) }} accessibilityLabel={tx('Less', 'घटाउनुहोस्')} style={[stepBtn, qty <= 1 && { opacity: 0.4 }]}>
            <Icon name="minus" size={16} />
          </Pressable>
          <Text style={{ width: 60, textAlign: 'center', fontWeight: '800', color: Colors.ink }}>
            {num(qty)} {t(r.order.unit)}
          </Text>
          <Pressable onPress={() => { setQty(qty + 1); setText(null) }} accessibilityLabel={tx('More', 'बढाउनुहोस्')} style={stepBtn}>
            <Icon name="plus" size={16} />
          </Pressable>
        </View>
      ) : null}

      {needs && !editing && reason ? (
        <View style={{ marginTop: 8, borderRadius: 12, backgroundColor: Colors.warnSoft, padding: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name={reason.icon} size={15} color={Colors.warn} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.warn, flex: 1 }}>
              {lang === 'en' ? reason.en : reason.ne} · {tx('please answer yourself', 'आफैँ जवाफ दिनुहोस्')}
            </Text>
          </View>
          <Text style={{ fontSize: 11.5, color: '#6B4300', marginTop: 4 }}>
            {t(reason.why)} {tx('No draft was written.', 'ड्राफ्ट लेखिएको छैन।')}
          </Text>
          {r.safeLine ? (
            <View style={{ marginTop: 8, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.7)', padding: 10 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.ink2 }}>{tx('Suggested safe line', 'सुझाव गरिएको सुरक्षित वाक्य')}</Text>
              <Text style={{ fontSize: 13, color: Colors.ink, marginTop: 2 }}>“{t(r.safeLine)}”</Text>
              <Pressable onPress={() => startEdit(t(r.safeLine!))} style={{ height: 36, justifyContent: 'center' }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.primary }}>{tx('Use this line', 'यही प्रयोग गर्नुहोस्')}</Text>
              </Pressable>
            </View>
          ) : null}
          <Btn size="compact" variant="secondary" icon="edit-2" label={tx('Write my own answer', 'आफ्नै जवाफ लेख्छु')} onPress={() => startEdit('')} style={{ marginTop: 8 }} />
        </View>
      ) : null}

      {!needs && !editing ? (
        <View style={{ marginTop: 8, borderRadius: 12, backgroundColor: '#F5F7FF', borderWidth: 1, borderColor: Colors.primarySoft, padding: 10 }}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.primary }}>{text != null ? `✎ ${tx('Your edit', 'तपाईंको सम्पादन')}` : `✨ ${tx('AI draft', 'AI ड्राफ्ट')}`}</Text>
          <Text style={{ fontSize: 13.5, color: Colors.ink, marginTop: 2 }}>{finalText}</Text>
        </View>
      ) : null}

      {editing ? (
        <View style={{ marginTop: 8 }}>
          <TextInput
            value={text ?? ''}
            onChangeText={setText}
            multiline
            autoFocus
            placeholder={tx('Write your reply…', 'जवाफ लेख्नुहोस्…')}
            placeholderTextColor={Colors.ink2}
            style={{ minHeight: 80, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.primary, padding: 10, fontSize: 14, color: Colors.ink, textAlignVertical: 'top' }}
          />
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <Btn size="compact" variant="secondary" icon="x" label={tx('Cancel', 'रद्द')} style={{ flex: 1 }} onPress={() => { setEditing(false); if (needs || !text) setText(null) }} />
            {needs ? (
              <Btn size="compact" icon="send" label={tx('Send', 'पठाउनुहोस्')} disabled={!text?.trim()} style={{ flex: 1 }} onPress={() => sendReply(r)} />
            ) : (
              <Btn size="compact" icon="check-circle" label={tx('Done', 'भयो')} disabled={!text?.trim()} style={{ flex: 1 }} onPress={() => setEditing(false)} />
            )}
          </View>
        </View>
      ) : null}

      {!needs && !editing ? (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <Btn size="compact" variant="ghost" label={tx('Skip', 'छोड्नुहोस्')} style={{ flex: 1 }} onPress={() => skipReply(r)} />
          <Btn size="compact" variant="secondary" icon="edit-2" label={tx('Edit', 'बदल्नुहोस्')} style={{ flex: 1 }} onPress={() => startEdit()} />
          <Btn size="compact" icon="send" label={offline ? tx('Queue', 'लाइनमा') : tx('Send', 'पठाउनुहोस्')} style={{ flex: 1 }} onPress={() => sendReply(r)} />
        </View>
      ) : null}
      {needs && !editing ? (
        <Pressable onPress={() => skipReply(r)} style={{ height: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 4 }}>
          <Icon name="alert-circle" size={13} color={Colors.ink2} />
          <Text style={{ fontSize: 11.5, color: Colors.ink2 }}>{tx('Answered somewhere else? Mark done', 'अन्त जवाफ दिनुभयो? सकियो भन्नुहोस्')}</Text>
        </Pressable>
      ) : null}
    </Card>
  )
}

const stepBtn = { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.line, alignItems: 'center' as const, justifyContent: 'center' as const }
