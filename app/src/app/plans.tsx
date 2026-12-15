// Plans and payment (spec §6.12): billing switch, plan cards, credit packs, pay with eSewa /
// Khalti / ConnectIPS, processing → success or failed, receipt. Also the "limit reached" sheet.
// DEMO: no money moves. The pay step only waits 1.6 s; a real wallet hand-off comes later.
import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Pressable, Switch, Text, View } from 'react-native'

import { Btn, Card, Chip, Divider, Icon, IconTile, Page, Segmented, Sheet, useT } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'
import { PACKS, PAY_METHODS, PLANS, type L } from '@/lib/demo-data'
import { useDemo } from '@/lib/demo'
import { neNum } from '@/lib/phone'

type Order = { kind: 'plan' | 'pack'; id: string; name: L; amount: number; period: L }
type Step = 'plans' | 'pay' | 'processing' | 'success' | 'failed' | 'receipt'
const packOrder = (k: (typeof PACKS)[number]): Order => ({ kind: 'pack', id: k.id, name: k.name, amount: k.price, period: { en: 'This month', ne: 'यो महिना' } })

export default function Plans() {
  const { tx, t, lang } = useT()
  const params = useLocalSearchParams<{ start?: string; limit?: string }>()
  const { planId, setPlanId, limitHit, setLimitHit, showToast, offline } = useDemo()
  const num = (n: number) => (lang === 'en' ? n.toLocaleString('en-IN') : neNum(n.toLocaleString('en-IN')))
  const rs = (n: number) => `${tx('Rs.', 'रु.')} ${num(n)}`
  const startPack = params.start === 'pack-posts'
  const [billing, setBilling] = useState<'yearly' | 'monthly'>('yearly')
  const [step, setStep] = useState<Step>(startPack ? 'pay' : 'plans')
  const [order, setOrder] = useState<Order | null>(startPack ? packOrder(PACKS[0]) : null)
  const [method, setMethod] = useState('esewa')
  const [failNext, setFailNext] = useState(false)
  const [limitSheet, setLimitSheet] = useState(params.limit === '1')
  const [receiptNo] = useState(() => `CH-${String(Date.now()).slice(-6)}`)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const m = PAY_METHODS.find((x) => x.id === method)!

  const choosePlan = (p: (typeof PLANS)[number]) => {
    if (p.price == null) {
      showToast({ text: tx('Our team will call you within 1 working day', 'हाम्रो टिमले १ कार्य दिनभित्र फोन गर्छ') })
      return
    }
    const yearly = billing === 'yearly'
    setOrder({ kind: 'plan', id: p.id, name: p.name, amount: yearly ? p.price * 10 : p.price, period: yearly ? { en: '1 year', ne: '१ वर्ष' } : { en: '1 month', ne: '१ महिना' } })
    setStep('pay')
  }
  const pay = () => {
    setStep('processing')
    timer.current = setTimeout(() => setStep(failNext ? 'failed' : 'success'), 1600)
  }
  const finish = () => {
    if (!order) return router.back()
    if (order.kind === 'plan') setPlanId(order.id)
    if (limitHit) setLimitHit(false)
    showToast({
      text:
        order.kind === 'plan'
          ? tx(`${order.name.en} plan is on. Drafts are running again.`, `${order.name.ne} प्लान चालु। ड्राफ्ट फेरि चल्दै।`)
          : tx(`${order.name.en} added`, `${order.name.ne} थपियो`),
    })
    router.back()
  }
  const back = () => {
    if (step === 'pay' || step === 'failed') setStep('plans')
    else if (step === 'receipt') setStep('success')
    else if (step === 'success') finish()
    else router.back()
  }
  const title = step === 'plans' ? tx('Plans', 'प्लान') : step === 'receipt' ? tx('Receipt', 'रसिद') : tx('Payment', 'भुक्तानी')

  return (
    <Page title={title} onBack={step === 'processing' ? () => {} : back} right={step === 'plans' ? <Chip style={{ marginRight: 8 }}>{tx('Sample prices', 'नमुना मूल्य')}</Chip> : null}>
      {step === 'plans' ? (
        <>
          <Segmented
            value={billing}
            onChange={setBilling}
            options={[
              { id: 'yearly', label: tx('Yearly', 'वार्षिक'), sub: tx('2 months free', '२ महिना निःशुल्क') },
              { id: 'monthly', label: tx('Monthly', 'मासिक') },
            ]}
          />
          {PLANS.map((p) => {
            const isCur = p.id === planId
            const chosen = p.id === 'basic'
            const shown = p.price == null ? null : billing === 'yearly' ? Math.round((p.price * 10) / 12) : p.price
            return (
              <Card key={p.id} style={[{ padding: 16 }, isCur && { borderColor: Colors.primary, borderWidth: 2 }, chosen && !isCur && { borderColor: '#C9D3FA' }]}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <Text style={{ fontSize: 17, fontWeight: '800', color: Colors.ink }}>{t(p.name)}</Text>
                      {isCur ? <Chip tone="posted" icon="check">{tx('Current', 'हालको')}</Chip> : null}
                      {chosen && !isCur ? <Chip tone="approved">{tx('Most chosen', 'धेरैले रोजेको')}</Chip> : null}
                    </View>
                    <Text style={[Type.xs, { color: Colors.ink2, marginTop: 2 }]}>{t(p.sub)}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    {shown == null ? (
                      <Text style={{ fontSize: 16, fontWeight: '800', color: Colors.ink }}>{tx('Contact us', 'सम्पर्क गर्नुहोस्')}</Text>
                    ) : (
                      <>
                        <Text style={{ fontSize: 19, fontWeight: '800', color: Colors.ink }}>{rs(shown)}</Text>
                        <Text style={{ fontSize: 11, color: Colors.ink2, marginTop: 2 }}>
                          {tx('a month', 'प्रति महिना')}
                          {billing === 'yearly' && p.price ? tx(`, ${rs(p.price * 10)} a year`, `, वर्षमा ${rs(p.price * 10)}`) : ''}
                        </Text>
                      </>
                    )}
                  </View>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                  {p.feats.map((f) => (
                    <Chip key={f.en} icon="check">
                      {t(f)}
                    </Chip>
                  ))}
                </View>
                {!isCur && p.id !== 'free' ? (
                  <Btn
                    variant={chosen ? 'primary' : 'secondary'}
                    icon={p.price == null ? 'phone' : undefined}
                    label={p.price == null ? tx('Talk to us', 'हामीसँग कुरा गर्नुहोस्') : tx(`Choose ${p.name.en}`, `${p.name.ne} रोज्नुहोस्`)}
                    onPress={() => choosePlan(p)}
                    style={{ marginTop: 12 }}
                  />
                ) : null}
              </Card>
            )
          })}
          <View>
            <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Need a little more this month?', 'यो महिना अलि बढी चाहियो?')}</Text>
            <Text style={[Type.xs, { color: Colors.ink2, marginTop: 2, marginBottom: 8 }]}>{tx('Credit packs add to your plan. Unused packs end with the month.', 'प्याक प्लानमा थपिन्छ। नचलेको प्याक महिना सकिँदा सकिन्छ।')}</Text>
            <Card>
              {PACKS.map((k, i) => (
                <View key={k.id}>
                  {i > 0 ? <Divider /> : null}
                  <Pressable onPress={() => { setOrder(packOrder(k)); setStep('pay') }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, minHeight: 60 }}>
                    <IconTile name={k.icon} />
                    <Text style={{ flex: 1, fontWeight: '700', fontSize: 15, color: Colors.ink }}>{t(k.name)}</Text>
                    <Text style={{ fontWeight: '700', fontSize: 15, color: Colors.ink }}>{rs(k.price)}</Text>
                    <Icon name="chevron-right" size={18} color={Colors.ink2} />
                  </Pressable>
                </View>
              ))}
            </Card>
          </View>
          <Text style={{ fontSize: 11, color: Colors.ink2, textAlign: 'center' }}>{tx('All prices are samples. Cancel any time in Hub → Plan.', 'सबै मूल्य नमुना हुन्। हब → प्लानबाट जुनसुकै बेला रद्द गर्न सकिन्छ।')}</Text>
        </>
      ) : null}

      {step === 'pay' && order ? (
        <>
          <Card style={{ padding: 16 }}>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{order.kind === 'plan' ? tx('New plan', 'नयाँ प्लान') : tx('Credit pack', 'क्रेडिट प्याक')}</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 2 }}>
              <Text style={{ fontSize: 19, fontWeight: '800', color: Colors.ink }}>{t(order.name)}</Text>
              <Text style={{ fontSize: 19, fontWeight: '800', color: Colors.ink }}>{rs(order.amount)}</Text>
            </View>
            <Text style={[Type.xs, { color: Colors.ink2, marginTop: 4 }]}>
              {t(order.period)} · {tx('Sample price', 'नमुना मूल्य')}
            </Text>
            {order.kind === 'plan' ? (
              <Text style={{ fontSize: 12, color: Colors.success, backgroundColor: Colors.successSoft, borderRadius: 12, padding: 10, marginTop: 12, overflow: 'hidden' }}>
                {tx('Starts today. Paused drafts start again right away.', 'आजैदेखि सुरु। रोकिएका ड्राफ्ट तुरुन्तै फेरि चल्छन्।')}
              </Text>
            ) : null}
          </Card>
          <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Pay with', 'भुक्तानी माध्यम')}</Text>
          <View style={{ gap: 8 }} accessibilityRole="radiogroup">
            {PAY_METHODS.map((x) => {
              const on = x.id === method
              return (
                <Pressable key={x.id} onPress={() => setMethod(x.id)} accessibilityRole="radio" accessibilityState={{ checked: on }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, minHeight: 60, borderRadius: 16, borderWidth: on ? 2 : 1, borderColor: on ? Colors.primary : Colors.line, backgroundColor: Colors.surface }}>
                  <IconTile name={x.icon} bg={x.color} fg="#fff" />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', fontSize: 15, color: Colors.ink }}>{x.name}</Text>
                    <Text style={[Type.xs, { color: Colors.ink2 }]}>{t(x.sub)}</Text>
                  </View>
                  <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: on ? Colors.primary : Colors.line, alignItems: 'center', justifyContent: 'center' }}>
                    {on ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary }} /> : null}
                  </View>
                </Pressable>
              )
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Icon name="lock" size={15} color={Colors.ink2} />
            <Text style={[Type.xs, { color: Colors.ink2, flex: 1 }]}>{tx(`You finish in ${m.name}. We never see your PIN or password.`, `${m.name} मै भुक्तानी पूरा गर्नुहुन्छ। हामी तपाईंको PIN वा पासवर्ड देख्दैनौँ।`)}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: Colors.line, paddingHorizontal: 12, paddingVertical: 6 }}>
            <Switch value={failNext} onValueChange={setFailNext} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
            <Text style={{ fontSize: 11.5, color: Colors.ink2, flex: 1 }}>{tx('Demo only: make this payment fail', 'डेमो मात्र: यो भुक्तानी असफल बनाउनुहोस्')}</Text>
          </View>
          <Btn label={tx(`Pay ${rs(order.amount)} with ${m.name}`, `${m.name} बाट ${rs(order.amount)} तिर्नुहोस्`)} disabled={offline} onPress={pay} style={{ height: 52 }} />
          <Text style={{ fontSize: 11, color: Colors.ink2, textAlign: 'center' }}>{tx('Demo: no real money is taken.', 'डेमो: साँच्चिकै पैसा काटिँदैन।')}</Text>
        </>
      ) : null}

      {step === 'processing' ? (
        <View style={{ alignItems: 'center', gap: 12, paddingVertical: 64 }} accessibilityLiveRegion="polite">
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={[Type.h2, { color: Colors.ink }]}>{tx(`Waiting for ${m.name}…`, `${m.name} को प्रतीक्षा…`)}</Text>
          <Text style={[Type.sm, { color: Colors.ink2, textAlign: 'center', maxWidth: 260 }]}>{tx('Finish the payment there. Do not close this screen.', 'त्यहाँ भुक्तानी पूरा गर्नुहोस्। यो स्क्रिन बन्द नगर्नुहोस्।')}</Text>
        </View>
      ) : null}

      {step === 'success' && order ? (
        <View style={{ alignItems: 'center', gap: 12, paddingTop: 24 }}>
          <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.successSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="check-circle" size={40} color={Colors.success} />
          </View>
          <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.ink, textAlign: 'center' }}>
            {order.kind === 'plan' ? tx(`You are on ${order.name.en}`, `तपाईं अब ${order.name.ne} मा हुनुहुन्छ`) : tx(`${order.name.en} added`, `${order.name.ne} थपियो`)}
          </Text>
          <Text style={[Type.sm, { color: Colors.ink2 }]}>{tx(`${rs(order.amount)} paid with ${m.name}.`, `${m.name} बाट ${rs(order.amount)} तिरियो।`)}</Text>
          <Card style={{ alignSelf: 'stretch', padding: 14, gap: 8 }}>
            {[tx('Paused drafts are running again', 'रोकिएका ड्राफ्ट फेरि चल्दै छन्'), tx('Planner runs tonight as usual', 'प्लानर आज राति सधैँझैँ चल्छ')].map((x) => (
              <View key={x} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <Icon name="play-circle" size={18} color={Colors.success} />
                <Text style={{ fontSize: 13.5, color: Colors.ink }}>{x}</Text>
              </View>
            ))}
          </Card>
          <Btn label={tx('Back to Home', 'गृहमा फर्कनुहोस्')} onPress={finish} style={{ alignSelf: 'stretch' }} />
          <Btn variant="secondary" icon="file-text" label={tx('See receipt', 'रसिद हेर्नुहोस्')} onPress={() => setStep('receipt')} style={{ alignSelf: 'stretch' }} />
        </View>
      ) : null}

      {step === 'failed' && order ? (
        <View style={{ alignItems: 'center', gap: 12, paddingTop: 24 }}>
          <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="x-circle" size={40} color={Colors.danger} />
          </View>
          <Text style={{ fontSize: 22, fontWeight: '800', color: Colors.ink }}>{tx('Payment not finished', 'भुक्तानी पूरा भएन')}</Text>
          <Text style={[Type.sm, { color: Colors.ink2, textAlign: 'center', maxWidth: 290 }]}>
            {tx(`${m.name} did not confirm it. No money was taken. If it was, it comes back in 1–3 days.`, `${m.name} ले पुष्टि गरेन। पैसा काटिएको छैन। काटिएको भए १–३ दिनमा फिर्ता आउँछ।`)}
          </Text>
          <Btn label={tx('Try again', 'फेरि प्रयास')} onPress={() => { setFailNext(false); setStep('processing'); timer.current = setTimeout(() => setStep('success'), 1600) }} style={{ alignSelf: 'stretch' }} />
          <Btn variant="secondary" label={tx('Use another method', 'अर्को माध्यम रोज्नुहोस्')} onPress={() => setStep('pay')} style={{ alignSelf: 'stretch' }} />
        </View>
      ) : null}

      {step === 'receipt' && order ? (
        <>
          <Card style={{ padding: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 12, borderBottomWidth: 1, borderStyle: 'dashed', borderColor: Colors.line }}>
              <IconTile name="file-text" bg={Colors.successSoft} fg={Colors.success} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 17, fontWeight: '800', color: Colors.ink }}>
                  {tx('Paid', 'तिरियो')} {rs(order.amount)}
                </Text>
                <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Sample receipt', 'नमुना रसिद')}</Text>
              </View>
              <Chip tone="approved" icon="check">
                {tx('Paid', 'तिरियो')}
              </Chip>
            </View>
            <View style={{ gap: 8, paddingTop: 12 }}>
              {[
                [tx('Receipt no.', 'रसिद नं.'), receiptNo],
                [tx('Date', 'मिति'), new Date().toLocaleDateString(lang === 'ne' ? 'ne-NP' : 'en-GB')],
                [tx('Item', 'विवरण'), `${t(order.name)}${order.kind === 'plan' ? tx(' plan', ' प्लान') : ''}`],
                [tx('Period', 'अवधि'), t(order.period)],
                [tx('Paid with', 'माध्यम'), m.name],
                [tx('Amount', 'रकम'), rs(order.amount)],
              ].map(([k, v]) => (
                <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 13.5, color: Colors.ink2 }}>{k}</Text>
                  <Text style={{ fontSize: 13.5, fontWeight: '700', color: Colors.ink }}>{v}</Text>
                </View>
              ))}
            </View>
          </Card>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn variant="secondary" icon="download" label={tx('Download', 'डाउनलोड')} onPress={() => showToast({ text: tx('Receipt saved as PDF', 'रसिद PDF मा सेभ भयो') })} style={{ flex: 1 }} />
            <Btn variant="secondary" icon="share-2" label={tx('Share', 'सेयर')} onPress={() => showToast({ text: tx('Share sheet opens', 'सेयर खुल्छ') })} style={{ flex: 1 }} />
          </View>
        </>
      ) : null}

      <Sheet open={limitSheet} onClose={() => setLimitSheet(false)} title={tx('Monthly post limit reached', 'यो महिनाको पोस्ट सीमा पुग्यो')}>
        <View style={{ gap: 12, paddingBottom: 8 }}>
          <Text style={[Type.sm, { color: Colors.ink2 }]}>{tx('You used 30 of 30 posts this month (sample). It resets on [Date].', 'यो महिना ३० मध्ये ३० पोस्ट प्रयोग भयो (नमुना)। [Date] मा रिसेट हुन्छ।')}</Text>
          <View style={{ borderRadius: 16, backgroundColor: Colors.warnSoft, padding: 14, gap: 4 }}>
            <Text style={{ fontWeight: '700', color: Colors.warn, fontSize: 13 }}>{tx('Paused for now', 'अहिलेलाई रोकिएको')}</Text>
            {[tx('New drafts from Planner and Create', 'प्लानर र सिर्जनाबाट नयाँ ड्राफ्ट'), tx('AI image and caption changes', 'AI फोटो र क्याप्सन परिवर्तन')].map((x) => (
              <View key={x} style={{ flexDirection: 'row', gap: 8 }}>
                <Icon name="pause-circle" size={17} color="#6B4300" />
                <Text style={{ fontSize: 13, color: '#6B4300', flex: 1 }}>{x}</Text>
              </View>
            ))}
          </View>
          <View style={{ borderRadius: 16, backgroundColor: Colors.successSoft, padding: 14, gap: 4 }}>
            <Text style={{ fontWeight: '700', color: Colors.success, fontSize: 13 }}>{tx('Still working', 'चलिरहेको')}</Text>
            {[tx('Posts you already approved still go out', 'स्वीकृत गरिसकेका पोस्ट अझै जान्छन्'), tx('Replies and Insights keep working', 'जवाफ र इनसाइट चलिरहन्छ')].map((x) => (
              <View key={x} style={{ flexDirection: 'row', gap: 8 }}>
                <Icon name="play-circle" size={17} color={Colors.success} />
                <Text style={{ fontSize: 13, color: Colors.success, flex: 1 }}>{x}</Text>
              </View>
            ))}
          </View>
          <Btn label={tx('See plans and upgrade', 'प्लान हेरेर अपग्रेड')} onPress={() => setLimitSheet(false)} />
          <Btn variant="secondary" label={tx('Buy 10 posts for Rs. 199 (sample)', '१० पोस्ट रु. १९९ मा किन्नुहोस् (नमुना)')} onPress={() => { setLimitSheet(false); setOrder(packOrder(PACKS[0])); setStep('pay') }} />
        </View>
      </Sheet>
    </Page>
  )
}
