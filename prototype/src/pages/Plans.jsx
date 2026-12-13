// Plans and payment (spec §6.12). Full screen over Home.
// Billing switch · plan cards (Current / Most chosen) · credit packs · payment method
// (eSewa · Khalti · ConnectIPS) · processing → success / failed · receipt.
// Also exports LimitSheet: the "limit reached" sheet (what is paused, upgrade or buy pack).
import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, Check, CircleCheck, CircleX, Loader2, Receipt, Download, Share2, Wallet, Film, Sparkles, FileText,
  PauseCircle, PlayCircle, Lock, WifiOff, Building2, Phone, ChevronRight,
} from 'lucide-react'
import { Button, Card, Chip, Icon, IconButton, Segmented } from '../components/ui.jsx'

const cx = (...c) => c.filter(Boolean).join(' ')
const NE_DIGITS = '०१२३४५६७८९'
const neNum = (s) => String(s).replace(/\d/g, (x) => NE_DIGITS[x])
const d = (en, ne) => ({ en, ne })

// Sample prices (spec §6.12). Yearly = 10 × monthly (2 months free).
export const PLANS = [
  { id: 'free', name: d('Free', 'निःशुल्क'), price: 0, sub: d('Try it with one business', 'एउटा व्यवसायमा चलाएर हेर्नुहोस्'),
    feats: [d('1 business', '१ व्यवसाय'), d('8 posts a month', 'महिनामा ८ पोस्ट'), d('Share yourself', 'आफैँ सेयर'), d('Nepali + English', 'नेपाली + अंग्रेजी')] },
  { id: 'basic', name: d('Basic', 'बेसिक'), price: 499, sub: d('For one shop or salon', 'एउटा पसल वा सैलुनका लागि'),
    feats: [d('1 business', '१ व्यवसाय'), d('30 posts a month', 'महिनामा ३० पोस्ट'), d('Auto-post on schedule', 'तालिकामा आफैँ पोस्ट'), d('Reply helper', 'जवाफ सहायक'), d('Weekly report', 'हप्ताको रिपोर्ट')] },
  { id: 'creator', name: d('Creator', 'क्रिएटर'), price: 1999, sub: d('Video first, more posts', 'भिडियो पहिला, धेरै पोस्ट'),
    feats: [d('1 business', '१ व्यवसाय'), d('60 posts a month', 'महिनामा ६० पोस्ट'), d('Video Studio · 60 min', 'भिडियो स्टुडियो · ६० मिनेट'), d('Subtitles', 'सबटाइटल'), d('Licensed music', 'लाइसेन्स भएको संगीत')] },
  { id: 'agency', name: d('Agency', 'एजेन्सी'), price: 2999, sub: d('Run up to 5 businesses', '५ वटासम्म व्यवसाय चलाउनुहोस्'),
    feats: [d('Up to 5 businesses', '५ वटासम्म व्यवसाय'), d('150 posts a month', 'महिनामा १५० पोस्ट'), d('Business switcher', 'व्यवसाय छान्ने'), d('Team & client roles', 'टिम र ग्राहक भूमिका'), d('Video Studio · 60 min', 'भिडियो स्टुडियो · ६० मिनेट')] },
  { id: 'enterprise', name: d('Enterprise', 'इन्टरप्राइज'), price: null, sub: d('Banks, brands, many approvers', 'बैंक, ब्रान्ड, धेरै स्वीकृतकर्ता'),
    feats: [d('Approval chains', 'स्वीकृति क्रम'), d('Audit trail', 'अडिट ट्रेल'), d('Single sign-on', 'सिंगल साइन-अन'), d('Own support person', 'आफ्नै सहयोगी')] },
]
const PACKS = [
  { id: 'posts', icon: FileText, name: d('10 extra posts', '१० थप पोस्ट'), price: 199 },
  { id: 'video', icon: Film, name: d('30 video minutes', '३० भिडियो मिनेट'), price: 299 },
  { id: 'credits', icon: Sparkles, name: d('100 AI credits', '१०० AI क्रेडिट'), price: 149 },
]
const packOrder = (k) => ({ kind: 'pack', id: k.id, name: k.name, amount: k.price, period: d('This month', 'यो महिना') })
const METHODS = [
  { id: 'esewa', name: 'eSewa', sub: d('Wallet', 'वालेट'), color: '#41A124' },
  { id: 'khalti', name: 'Khalti', sub: d('Wallet', 'वालेट'), color: '#5C2D91' },
  { id: 'connectips', name: 'ConnectIPS', sub: d('Bank account', 'बैंक खाता'), color: '#1D4F91' },
]

export default function Plans({ lang, current, offline, start = 'plans', onClose, onPaid, onToast }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const num = (n) => (lang === 'en' ? n.toLocaleString('en-IN') : neNum(n.toLocaleString('en-IN')))
  const rs = (n) => `${tx('Rs.', 'रु.')} ${num(n)}`

  const [billing, setBilling] = useState('yearly')
  // start: 'plans' | 'packs' (scrolls to packs) | 'pack-posts' (straight to paying for 10 posts)
  const [step, setStep] = useState(start === 'pack-posts' ? 'pay' : 'plans') // plans | pay | processing | success | failed | receipt
  const [order, setOrder] = useState(() => (start === 'pack-posts' ? packOrder(PACKS[0]) : null)) // { kind, id, name, amount, period }
  const [method, setMethod] = useState('esewa')
  const [failNext, setFailNext] = useState(false)
  const [receiptNo] = useState(() => `CH-${String(Date.now()).slice(-6)}`)
  const timer = useRef()
  const packsRef = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => { if (start === 'packs') packsRef.current?.scrollIntoView({ block: 'start' }) }, [start])

  const choosePlan = (p) => {
    if (p.price == null) { onToast({ text: tx('Our team will call you within 1 working day', 'हाम्रो टिमले १ कार्य दिनभित्र फोन गर्छ') }); return }
    const yearly = billing === 'yearly'
    setOrder({ kind: 'plan', id: p.id, name: p.name, amount: yearly ? p.price * 10 : p.price, period: yearly ? d('1 year', '१ वर्ष') : d('1 month', '१ महिना') })
    setStep('pay')
  }
  const choosePack = (k) => { setOrder(packOrder(k)); setStep('pay') }

  const pay = () => {
    setStep('processing')
    timer.current = setTimeout(() => setStep(failNext ? 'failed' : 'success'), 1600)
  }
  const m = METHODS.find((x) => x.id === method)

  const back = () => {
    if (step === 'pay' || step === 'failed') setStep('plans')
    else if (step === 'receipt') setStep('success')
    else if (step === 'success') { onPaid(order) } else onClose()
  }
  const title = { plans: tx('Plans', 'प्लान'), pay: tx('Payment', 'भुक्तानी'), processing: tx('Payment', 'भुक्तानी'), success: tx('Payment', 'भुक्तानी'), failed: tx('Payment', 'भुक्तानी'), receipt: tx('Receipt', 'रसिद') }[step]

  return (
    <div className="h-full flex flex-col bg-bg">
      <header className="bg-surface border-b border-line px-2 pt-2 pb-2 flex items-center gap-1">
        {step !== 'processing' && <IconButton icon={ArrowLeft} label={tx('Back', 'पछाडि')} onClick={back} />}
        <h1 className={cx('flex-1 font-display font-extrabold text-[19px] leading-tight', step === 'processing' && 'pl-3')}>{title}</h1>
        {step === 'plans' && <Chip tone="neutral" className="mr-2">{tx('Sample prices', 'नमुना मूल्य')}</Chip>}
      </header>

      {offline && step !== 'success' && step !== 'receipt' && (
        <div role="status" className="flex items-center gap-2 px-4 py-2 bg-ink text-white text-sm2">
          <Icon as={WifiOff} size={16} />
          <span className="flex-1">{tx('Offline. You can look at plans, but paying needs internet.', 'अफलाइन। प्लान हेर्न सकिन्छ, तर भुक्तानीका लागि इन्टरनेट चाहिन्छ।')}</span>
        </div>
      )}

      <main key={step} className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-6 flex flex-col gap-4 motion-safe:animate-content-in">
        {step === 'plans' && (
          <>
            <Segmented label={tx('Billing', 'बिलिङ')} value={billing} onChange={setBilling} options={[
              { id: 'yearly', label: <>{tx('Yearly', 'वार्षिक')}<span className="text-[11px] font-semibold text-success">{tx('2 months free', '२ महिना निःशुल्क')}</span></> },
              { id: 'monthly', label: tx('Monthly', 'मासिक') },
            ]} />

            <ul className="flex flex-col gap-3" aria-label={tx('Plans', 'प्लान')}>
              {PLANS.map((p) => {
                const isCur = p.id === current
                const chosen = p.id === 'basic'
                const shown = p.price == null ? null : billing === 'yearly' ? Math.round(p.price * 10 / 12) : p.price
                return (
                  <li key={p.id}>
                    <Card className={cx('p-4', isCur && 'border-primary ring-1 ring-primary', chosen && !isCur && 'border-[#C9D3FA]')}>
                      <div className="flex items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h2 className="font-display font-extrabold text-[17px]">{t(p.name)}</h2>
                            {isCur && <Chip tone="posted" icon={Check}>{tx('Current', 'हालको')}</Chip>}
                            {chosen && !isCur && <Chip tone="approved">{tx('Most chosen', 'धेरैले रोजेको')}</Chip>}
                          </div>
                          <p className="text-xs2 text-ink-2 mt-0.5">{t(p.sub)}</p>
                        </div>
                        <div className="text-right shrink-0">
                          {p.price == null ? <p className="font-display font-extrabold text-[17px]">{tx('Contact us', 'सम्पर्क गर्नुहोस्')}</p> : (
                            <>
                              <p className="font-display font-extrabold text-[19px] leading-none">{rs(shown)}</p>
                              <p className="text-[11px] text-ink-2 mt-1">{tx('a month', 'प्रति महिना')}{billing === 'yearly' && p.price > 0 ? tx(`, ${rs(p.price * 10)} a year`, `, वर्षमा ${rs(p.price * 10)}`) : ''}</p>
                            </>
                          )}
                        </div>
                      </div>
                      <ul className="flex flex-wrap gap-1.5 mt-3" aria-label={tx(`${p.name.en} features`, `${p.name.ne} सुविधा`)}>
                        {p.feats.map((f) => <li key={f.en}><Chip tone="neutral" icon={Check}>{t(f)}</Chip></li>)}
                      </ul>
                      {!isCur && p.id !== 'free' && (
                        <Button full className="mt-3" variant={chosen ? 'primary' : 'secondary'} icon={p.price == null ? Phone : undefined} onClick={() => choosePlan(p)}>
                          {p.price == null ? tx('Talk to us', 'हामीसँग कुरा गर्नुहोस्') : tx(`Choose ${p.name.en}`, `${p.name.ne} रोज्नुहोस्`)}
                        </Button>
                      )}
                    </Card>
                  </li>
                )
              })}
            </ul>

            <section ref={packsRef} aria-labelledby="packs-h" className="scroll-mt-2">
              <h2 id="packs-h" className="font-display font-extrabold text-[15px] mb-1">{tx('Need a little more this month?', 'यो महिना अलि बढी चाहियो?')}</h2>
              <p className="text-xs2 text-ink-2 mb-2">{tx('Credit packs add to your plan. Unused packs end with the month.', 'प्याक प्लानमा थपिन्छ। नचलेको प्याक महिना सकिँदा सकिन्छ।')}</p>
              <Card as="ul" className="divide-y divide-line">
                {PACKS.map((k) => (
                  <li key={k.id}>
                    <button type="button" onClick={() => choosePack(k)} className="w-full flex items-center gap-3 px-3.5 min-h-[60px] text-left hover:bg-[#F8F9FB]">
                      <span className="h-10 w-10 rounded-xl bg-primary-soft text-primary grid place-items-center"><Icon as={k.icon} size={20} /></span>
                      <span className="flex-1 font-semibold text-body">{t(k.name)}</span>
                      <span className="font-semibold text-body">{rs(k.price)}</span>
                      <Icon as={ChevronRight} size={18} className="text-ink-2" />
                    </button>
                  </li>
                ))}
              </Card>
            </section>
            <p className="text-[11px] text-ink-2 text-center">{tx('All prices are samples. Cancel any time in Hub → Plan.', 'सबै मूल्य नमुना हुन्। हब → प्लानबाट जुनसुकै बेला रद्द गर्न सकिन्छ।')}</p>
          </>
        )}

        {step === 'pay' && order && (
          <>
            <Card className="p-4">
              <p className="text-xs2 text-ink-2">{order.kind === 'plan' ? tx('New plan', 'नयाँ प्लान') : tx('Credit pack', 'क्रेडिट प्याक')}</p>
              <div className="flex items-baseline justify-between mt-0.5">
                <h2 className="font-display font-extrabold text-[19px]">{t(order.name)}</h2>
                <p className="font-display font-extrabold text-[19px]">{rs(order.amount)}</p>
              </div>
              <p className="text-xs2 text-ink-2 mt-1">{t(order.period)} · {tx('Sample price', 'नमुना मूल्य')}</p>
              {order.kind === 'plan' && <p className="text-xs2 text-ink mt-3 rounded-xl bg-success-soft text-success px-3 py-2">{tx('Starts today. Paused drafts start again right away.', 'आजैदेखि सुरु। रोकिएका ड्राफ्ट तुरुन्तै फेरि चल्छन्।')}</p>}
            </Card>

            <fieldset>
              <legend className="font-display font-extrabold text-[15px] mb-2">{tx('Pay with', 'भुक्तानी माध्यम')}</legend>
              <div className="flex flex-col gap-2" role="radiogroup">
                {METHODS.map((x) => {
                  const on = x.id === method
                  return (
                    <label key={x.id} className={cx('flex items-center gap-3 px-3.5 min-h-[60px] rounded-2xl border bg-surface cursor-pointer transition-colors', on ? 'border-primary ring-1 ring-primary' : 'border-line hover:border-ink-2/40')}>
                      <input type="radio" name="method" value={x.id} checked={on} onChange={() => setMethod(x.id)} className="sr-only" />
                      <span className="h-10 w-10 rounded-xl grid place-items-center text-white font-display font-extrabold text-[13px]" style={{ background: x.color }} aria-hidden="true">
                        {x.id === 'connectips' ? <Icon as={Building2} size={20} /> : <Icon as={Wallet} size={20} />}
                      </span>
                      <span className="flex-1">
                        <span className="block font-semibold text-body">{x.name}</span>
                        <span className="block text-xs2 text-ink-2">{t(x.sub)}</span>
                      </span>
                      <span className={cx('h-5 w-5 rounded-full border-2 grid place-items-center', on ? 'border-primary' : 'border-line')} aria-hidden="true">
                        {on && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <p className="flex gap-2 text-xs2 text-ink-2"><Icon as={Lock} size={15} className="shrink-0 mt-0.5" />
              {tx(`You finish in ${m.name}. We never see your PIN or password.`, `${m.name} मै भुक्तानी पूरा गर्नुहुन्छ। हामी तपाईंको PIN वा पासवर्ड देख्दैनौँ।`)}</p>

            <label className="flex items-center gap-2 text-[11px] text-ink-2 rounded-xl border border-dashed border-line px-3 py-2 cursor-pointer">
              <input type="checkbox" checked={failNext} onChange={(e) => setFailNext(e.target.checked)} />
              {tx('Prototype only: make this payment fail', 'प्रोटोटाइप मात्र: यो भुक्तानी असफल बनाउनुहोस्')}
            </label>

            <Button full size="md" className="h-[52px] text-[16px]" disabled={offline} onClick={pay}>
              {tx(`Pay ${rs(order.amount)} with ${m.name}`, `${m.name} बाट ${rs(order.amount)} तिर्नुहोस्`)}
            </Button>
          </>
        )}

        {step === 'processing' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-16" role="status" aria-live="polite">
            <Icon as={Loader2} size={40} className="text-primary motion-safe:animate-spin" />
            <h2 className="font-display text-h2 font-bold">{tx(`Waiting for ${m.name}…`, `${m.name} को प्रतीक्षा…`)}</h2>
            <p className="text-sm2 text-ink-2 max-w-[260px]">{tx('Finish the payment there. Do not close this screen.', 'त्यहाँ भुक्तानी पूरा गर्नुहोस्। यो स्क्रिन बन्द नगर्नुहोस्।')}</p>
          </div>
        )}

        {step === 'success' && order && (
          <div className="flex flex-col items-center text-center gap-3 pt-8">
            <span className="h-20 w-20 rounded-full bg-success-soft text-success grid place-items-center motion-safe:animate-pop"><Icon as={CircleCheck} size={40} /></span>
            <h2 className="font-display text-[22px] font-extrabold">{order.kind === 'plan' ? tx(`You are on ${order.name.en}`, `तपाईं अब ${order.name.ne} मा हुनुहुन्छ`) : tx(`${order.name.en} added`, `${order.name.ne} थपियो`)}</h2>
            <p className="text-sm2 text-ink-2">{tx(`${rs(order.amount)} paid with ${m.name}.`, `${m.name} बाट ${rs(order.amount)} तिरियो।`)}</p>
            <Card className="w-full p-3.5 text-left flex flex-col gap-2 mt-2">
              <p className="flex items-center gap-2 text-sm2"><Icon as={PlayCircle} size={18} className="text-success" />{tx('Paused drafts are running again', 'रोकिएका ड्राफ्ट फेरि चल्दै छन्')}</p>
              <p className="flex items-center gap-2 text-sm2"><Icon as={PlayCircle} size={18} className="text-success" />{tx('Planner runs tonight as usual', 'प्लानर आज राति सधैँझैँ चल्छ')}</p>
            </Card>
            <div className="w-full flex flex-col gap-2 mt-2">
              <Button full onClick={() => onPaid(order)}>{tx('Back to Home', 'गृहमा फर्कनुहोस्')}</Button>
              <Button full variant="secondary" icon={Receipt} onClick={() => setStep('receipt')}>{tx('See receipt', 'रसिद हेर्नुहोस्')}</Button>
            </div>
          </div>
        )}

        {step === 'failed' && order && (
          <div className="flex flex-col items-center text-center gap-3 pt-8">
            <span className="h-20 w-20 rounded-full bg-danger-soft text-danger grid place-items-center"><Icon as={CircleX} size={40} /></span>
            <h2 className="font-display text-[22px] font-extrabold">{tx('Payment not finished', 'भुक्तानी पूरा भएन')}</h2>
            <p className="text-sm2 text-ink-2 max-w-[280px]">{tx(`${m.name} did not confirm it. No money was taken. If it was, it comes back in 1–3 days.`, `${m.name} ले पुष्टि गरेन। पैसा काटिएको छैन। काटिएको भए १–३ दिनमा फिर्ता आउँछ।`)}</p>
            <div className="w-full flex flex-col gap-2 mt-3">
              <Button full onClick={() => { setFailNext(false); pay() }}>{tx('Try again', 'फेरि प्रयास')}</Button>
              <Button full variant="secondary" onClick={() => setStep('pay')}>{tx('Use another method', 'अर्को माध्यम रोज्नुहोस्')}</Button>
            </div>
          </div>
        )}

        {step === 'receipt' && order && (
          <>
            <Card className="p-4">
              <div className="flex items-center gap-2 pb-3 border-b border-dashed border-line">
                <span className="h-10 w-10 rounded-xl bg-success-soft text-success grid place-items-center"><Icon as={Receipt} size={20} /></span>
                <div className="flex-1">
                  <p className="font-display font-extrabold text-[17px]">{tx('Paid', 'तिरियो')} {rs(order.amount)}</p>
                  <p className="text-xs2 text-ink-2">{tx('Sample receipt', 'नमुना रसिद')}</p>
                </div>
                <Chip tone="approved" icon={Check}>{tx('Paid', 'तिरियो')}</Chip>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 pt-3 text-sm2">
                {[
                  [tx('Receipt no.', 'रसिद नं.'), receiptNo],
                  [tx('Date', 'मिति'), '[Date]'],
                  [tx('Item', 'विवरण'), `${t(order.name)}${order.kind === 'plan' ? tx(' plan', ' प्लान') : ''}`],
                  [tx('Period', 'अवधि'), t(order.period)],
                  [tx('Paid with', 'माध्यम'), m.name],
                  [tx('Amount', 'रकम'), rs(order.amount)],
                ].map(([k, v]) => (
                  <div key={k} className="contents"><dt className="text-ink-2">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
                ))}
              </dl>
            </Card>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" icon={Download} onClick={() => onToast({ text: tx('Receipt saved as PDF', 'रसिद PDF मा सेभ भयो') })}>{tx('Download', 'डाउनलोड')}</Button>
              <Button variant="secondary" icon={Share2} onClick={() => onToast({ text: tx('Share sheet opens', 'सेयर खुल्छ') })}>{tx('Share', 'सेयर')}</Button>
            </div>
            <p className="text-[11px] text-ink-2 text-center">{tx('All receipts are in Hub → Plan & usage.', 'सबै रसिद हब → प्लान र प्रयोगमा छन्।')}</p>
          </>
        )}
      </main>
    </div>
  )
}

/* ---------- Limit reached sheet body (inside <Sheet>) ---------- */
export function LimitSheet({ lang, onUpgrade, onPack }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const paused = [tx('New drafts from Planner and Create', 'प्लानर र सिर्जनाबाट नयाँ ड्राफ्ट'), tx('AI image and caption changes', 'AI फोटो र क्याप्सन परिवर्तन')]
  const still = [tx('Posts you already approved still go out', 'स्वीकृत गरिसकेका पोस्ट अझै जान्छन्'), tx('Replies and Insights keep working', 'जवाफ र इनसाइट चलिरहन्छ')]
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm2 text-ink-2">{tx('You used 30 of 30 posts this month (sample). It resets on [Date].', 'यो महिना ३० मध्ये ३० पोस्ट प्रयोग भयो (नमुना)। [Date] मा रिसेट हुन्छ।')}</p>
      <div className="rounded-2xl bg-warn-soft p-3.5">
        <p className="font-semibold text-warn text-sm2 mb-1.5">{tx('Paused for now', 'अहिलेलाई रोकिएको')}</p>
        {paused.map((x) => <p key={x} className="flex gap-2 text-sm2 text-[#6B4300] py-0.5"><Icon as={PauseCircle} size={17} className="shrink-0 mt-0.5" />{x}</p>)}
      </div>
      <div className="rounded-2xl bg-success-soft p-3.5">
        <p className="font-semibold text-success text-sm2 mb-1.5">{tx('Still working', 'चलिरहेको')}</p>
        {still.map((x) => <p key={x} className="flex gap-2 text-sm2 text-success py-0.5"><Icon as={PlayCircle} size={17} className="shrink-0 mt-0.5" />{x}</p>)}
      </div>
      <Button full onClick={onUpgrade}>{tx('See plans and upgrade', 'प्लान हेरेर अपग्रेड')}</Button>
      <Button full variant="secondary" onClick={onPack}>{tx('Buy 10 posts for Rs. 199 (sample)', '१० पोस्ट रु. १९९ मा किन्नुहोस् (नमुना)')}</Button>
    </div>
  )
}
