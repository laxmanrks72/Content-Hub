// Business mode (Local shop) set — spec §6.14.
// One Home per business type (Salon / Pharmacy / Dairy) with its own KPIs and posts,
// Enquiries with booking / medical-safety / order examples, and Photo → post with the finished 4:5 post
// (consent tick when a person is in the photo). The full Offer builder lives in Home → Create.
import { useState } from 'react'
import {
  CalendarCheck, Repeat, Star, MessageCircle, ShieldAlert, Milk, Truck, Clock, Check, CircleCheck, ImagePlus,
  UserRound, Sparkles, Send, PenLine, BadgePercent, Bell, Search, TriangleAlert,
} from 'lucide-react'
import { Avatar, Button, Card, Chip, Icon, IconButton, PlatformBadge, Segmented } from '../components/ui.jsx'
import { PostCanvas } from '../components/PostCanvas.jsx'

const cx = (...c) => c.filter(Boolean).join(' ')
const NE_DIGITS = '०१२३४५६७८९'
const neNum = (s) => String(s).replace(/\d/g, (x) => NE_DIGITS[x])
const d = (en, ne) => ({ en, ne })

export const SHOPS = {
  salon: {
    biz: { id: 'tara', name: d('Tara Beauty Salon', 'तारा ब्युटी सैलुन'), type: d('Beauty salon', 'ब्युटी सैलुन'), initials: 'TB', color: '#7B2D5B', accent: '#E8B04B' },
    kpis: [[CalendarCheck, d('Bookings this week', 'यो हप्ताको बुकिङ'), '23'], [Repeat, d('Repeat clients', 'दोहोरिने ग्राहक'), '61%'], [Star, d('Reviews', 'रिभ्यु'), '4.8']],
    posts: [
      { title: d('Dashain offer: [X]% off on facial', 'दशैँ अफर: फेसियलमा [X]% छुट'), when: d('Today 5:30 PM', 'आज बेलुका ५:३०'), p: ['FB', 'IG'], chip: 'waiting' },
      { title: d('Bridal makeup bookings open', 'ब्राइडल मेकअप बुकिङ खुला'), when: d('Tomorrow 10:00 AM', 'भोलि बिहान १०:००'), p: ['FB', 'IG'], chip: 'approved' },
    ],
    post: { kind: 'person', headline: d('Glow this Dashain', 'यो दशैँमा चम्किनुहोस्'), sub: d('[X]% off every facial · till [Date]', 'हरेक फेसियलमा [X]% छुट · [Date] सम्म'), badge: d('[X]% off', '[X]% छुट'), cta: d('Book on Messenger', 'Messenger मा बुक') },
  },
  pharmacy: {
    biz: { id: 'pharma', name: d('Sample Pharmacy', 'नमुना फार्मेसी'), type: d('Pharmacy', 'फार्मेसी'), initials: 'SP', color: '#0B5E7E', accent: '#7FD3E8' },
    kpis: [[MessageCircle, d('Questions answered', 'जवाफ दिइएका प्रश्न'), '41'], [ShieldAlert, d('Sent to pharmacist', 'फार्मासिस्टलाई पठाइएको'), '6'], [Clock, d('Open till', 'खुला समय'), '9 PM']],
    posts: [
      { title: d('Open on Saturday 8 AM – 9 PM', 'शनिबार बिहान ८ – बेलुका ९ खुला'), when: d('Today 7:00 PM', 'आज बेलुका ७:००'), p: ['FB'], chip: 'waiting' },
      { title: d('Winter tip: keep children warm and drink water', 'जाडो टिप: बच्चालाई न्यानो राख्नुहोस्, पानी पिउनुहोस्'), when: d('Fri 8:00 AM', 'शुक्रबार बिहान ८:००'), p: ['FB', 'IG'], chip: 'approved' },
    ],
    post: { kind: 'product', headline: d('Open this Saturday', 'यो शनिबार खुला'), sub: d('8 AM – 9 PM · home delivery nearby', 'बिहान ८ – बेलुका ९ · नजिक होम डेलिभरी'), badge: null, cta: d('Call [Phone]', '[Phone] मा फोन') },
  },
  dairy: {
    biz: { id: 'dairy', name: d('Sample Dairy', 'नमुना डेरी'), type: d('Dairy', 'डेरी'), initials: 'SD', color: '#1E5AA8', accent: '#F6E7B4' },
    kpis: [[Truck, d('Orders today', 'आजका अर्डर'), '18'], [Milk, d('Litres booked', 'बुक भएको लिटर'), '64'], [Repeat, d('Daily customers', 'दैनिक ग्राहक'), '37']],
    posts: [
      { title: d('Fresh paneer today — Rs. [X]/kg', 'आज ताजा पनिर — रु. [X]/केजी'), when: d('Today 6:30 AM', 'आज बिहान ६:३०'), p: ['FB', 'Viber'], chip: 'posted' },
      { title: d('Tihar sweets: order curd and ghee early', 'तिहार मिठाई: दही र घ्यू चाँडै अर्डर गर्नुहोस्'), when: d('Sun 7:00 AM', 'आइतबार बिहान ७:००'), p: ['FB', 'Viber'], chip: 'waiting' },
    ],
    post: { kind: 'product', headline: d('Fresh paneer today', 'आज ताजा पनिर'), sub: d('Rs. [X]/kg · delivery before 8 AM', 'रु. [X]/केजी · बिहान ८ अघि डेलिभरी'), badge: d('Fresh', 'ताजा'), cta: d('Order on Viber', 'Viber मा अर्डर') },
  },
}

const CHIP = { waiting: d('Waiting', 'पर्खँदै'), approved: d('Approved', 'स्वीकृत'), posted: d('Posted', 'पोस्ट भयो') }

export default function LocalShop({ lang, type = 'salon', offline }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const num = (n) => (lang === 'en' ? n : neNum(n))
  const s = SHOPS[type]
  const [tab, setTab] = useState('home')

  return (
    <div className="h-full flex flex-col bg-bg">
      <header className="bg-surface border-b border-line px-3 pt-2 pb-2 flex items-center gap-1">
        <div className="flex items-center gap-2.5 min-w-0 flex-1 h-12 pl-1">
          <Avatar biz={s.biz} size={38} />
          <span className="min-w-0">
            <span className="block text-xs2 text-ink-2 leading-tight">{t(s.biz.type)}</span>
            <span className="block font-display font-extrabold text-[16px] leading-tight truncate">{t(s.biz.name)}</span>
          </span>
        </div>
        <IconButton icon={Search} label={tx('Search', 'खोज्नुहोस्')} />
        <IconButton icon={Bell} label={tx('Notifications', 'सूचना')} dot />
      </header>
      <div className="px-4 pt-3 pb-1">
        <Segmented label={tx('Section', 'खण्ड')} value={tab} onChange={setTab} options={[
          { id: 'home', label: tx('Home', 'गृह') },
          { id: 'enq', label: tx('Enquiries', 'सोधपुछ') },
          { id: 'post', label: tx('Photo → post', 'फोटो → पोस्ट') },
        ]} />
      </div>
      <main key={tab} className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-6 flex flex-col gap-4 motion-safe:animate-content-in">
        {tab === 'home' && <ShopHome {...{ s, t, tx, num, type }} onTab={setTab} />}
        {tab === 'enq' && <Enquiries {...{ t, tx, num, type, offline }} />}
        {tab === 'post' && <PhotoToPost {...{ s, t, tx, type, offline }} />}
      </main>
    </div>
  )
}

function ShopHome({ s, t, tx, num, type, onTab }) {
  return (
    <>
      <div className="rounded-2xl p-4 text-white" style={{ background: s.biz.color }}>
        <p className="text-sm2 opacity-80">{tx('This week · sample numbers', 'यो हप्ता · नमुना अंक')}</p>
        <div className="grid grid-cols-3 gap-2 mt-2">
          {s.kpis.map(([ic, label, v]) => (
            <div key={label.en} className="rounded-xl bg-white/10 p-2.5">
              <Icon as={ic} size={18} style={{ color: s.biz.accent }} />
              <p className="font-display font-extrabold text-[22px] leading-tight mt-1">{num(v)}</p>
              <p className="text-[11px] leading-tight opacity-85">{t(label)}</p>
            </div>
          ))}
        </div>
      </div>

      <section aria-labelledby={`p-${type}`}>
        <h2 id={`p-${type}`} className="font-display font-extrabold text-[15px] mb-2">{tx('Posts this week', 'यो हप्ताका पोस्ट')}</h2>
        <ul className="flex flex-col gap-2.5">
          {s.posts.map((p) => (
            <li key={p.title.en}>
              <Card className="p-3 flex gap-3 items-center">
                <span className="h-14 w-14 rounded-xl grid place-items-center shrink-0 font-display font-extrabold text-[11px] text-center leading-tight px-1" style={{ background: s.biz.color, color: s.biz.accent }} aria-hidden="true">{s.biz.initials}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-body leading-snug">{t(p.title)}</p>
                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                    <Chip tone={p.chip}>{t(CHIP[p.chip])}</Chip>
                    <span className="text-xs2 text-ink-2">{t(p.when)}</span>
                    {p.p.map((x) => <PlatformBadge key={x} p={x} />)}
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => onTab('post')} className="rounded-2xl bg-surface border border-line p-3 text-left min-h-[76px] hover:border-primary">
          <Icon as={ImagePlus} size={22} className="text-primary" />
          <span className="block font-semibold text-sm2 mt-1">{tx('Photo → post', 'फोटो → पोस्ट')}</span>
        </button>
        <button type="button" onClick={() => onTab('enq')} className="rounded-2xl bg-surface border border-line p-3 text-left min-h-[76px] hover:border-primary">
          <Icon as={type === 'pharmacy' ? ShieldAlert : type === 'dairy' ? Truck : CalendarCheck} size={22} className="text-primary" />
          <span className="block font-semibold text-sm2 mt-1">{type === 'salon' ? tx('Bookings', 'बुकिङ') : type === 'dairy' ? tx('Orders', 'अर्डर') : tx('Questions', 'प्रश्न')}</span>
        </button>
      </div>
      {type === 'salon' && (
        <p className="flex gap-2 text-xs2 text-ink-2"><Icon as={BadgePercent} size={16} className="shrink-0" />{tx('Offer builder (Dashain, Tihar, sale) is in Home → Create.', 'अफर बनाउने (दशैँ, तिहार, सेल) गृह → सिर्जनामा छ।')}</p>
      )}
    </>
  )
}

/* ---------- Enquiries: one worked example per type, plus a short list ---------- */
function Enquiries({ t, tx, num, type, offline }) {
  const [done, setDone] = useState(null)
  const [slot, setSlot] = useState(1)
  const [qty, setQty] = useState(2)
  const send = (msg) => setDone(offline ? tx('Saved. Goes when you are online.', 'सेभ भयो। इन्टरनेट आएपछि जान्छ।') : msg)

  const card = {
    salon: (
      <>
        <Head who="Sita K." p="IG" tag={<Chip tone="posted" icon={CalendarCheck}>{tx('Booking', 'बुकिङ')}</Chip>} time={tx('12 min', '१२ मिनेट')} />
        <Quote>{tx('Is there a facial slot on Saturday at 2?', 'फेसियलको लागि शनिबार २ बजे स्लट छ?')}</Quote>
        <p className="text-xs2 text-ink-2 mt-3 mb-1.5">{tx('Free slots on Saturday', 'शनिबारका खाली स्लट')}</p>
        <div className="flex gap-1.5" role="radiogroup" aria-label={tx('Slot', 'स्लट')}>
          {[tx('11:00 AM', 'बिहान ११:००'), tx('2:00 PM', 'दिउँसो २:००'), tx('4:30 PM', 'बेलुका ४:३०')].map((x, i) => (
            <button key={x} type="button" role="radio" aria-checked={slot === i} onClick={() => setSlot(i)}
              className={cx('flex-1 h-11 rounded-xl border text-sm2 font-semibold', slot === i ? 'border-primary bg-primary-soft text-primary' : 'border-line')}>{x}</button>
          ))}
        </div>
        <Draft>{tx(`Yes! Saturday ${['11:00 AM', '2:00 PM', '4:30 PM'][slot]} is free. Shall we book it for you?`, `छ! शनिबार ${['बिहान ११:००', 'दिउँसो २:००', 'बेलुका ४:३०'][slot]} खाली छ। बुक गरौँ?`)}</Draft>
        <Button full className="mt-3" icon={Send} onClick={() => send(tx('Booked and replied to Sita K.', 'बुक भयो, सीता के. लाई जवाफ गयो'))}>{tx('Book and reply', 'बुक गरेर जवाफ')}</Button>
      </>
    ),
    pharmacy: (
      <>
        <Head who="Kamal P." p="FB" tag={<Chip tone="danger" icon={ShieldAlert}>{tx('Medical', 'औषधि सल्लाह')}</Chip>} time={tx('8 min', '८ मिनेट')} />
        <Quote>{tx('My child has fever, how many paracetamol can I give?', 'बच्चालाई ज्वरो आयो, कति वटा पारासिटामोल दिने?')}</Quote>
        <div className="mt-3 rounded-xl bg-danger-soft p-3 flex gap-2" role="note">
          <Icon as={TriangleAlert} size={18} className="text-danger shrink-0 mt-0.5" />
          <p className="text-xs2 text-[#7A1F24]"><b>{tx('We do not write doses.', 'हामी मात्रा लेख्दैनौँ।')}</b> {tx('Dose questions go to your pharmacist. Only a safe line is sent.', 'मात्राको प्रश्न फार्मासिस्टलाई जान्छ। सुरक्षित लाइन मात्र पठाइन्छ।')}</p>
        </div>
        <Draft>{tx('Please call us at [Phone] so our pharmacist can help. If the fever is high, see a doctor.', 'फार्मासिस्टले सहयोग गर्न [Phone] मा फोन गर्नुहोस्। ज्वरो धेरै छ भने डाक्टरलाई देखाउनुहोस्।')}</Draft>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <Button variant="secondary" icon={UserRound} onClick={() => send(tx('Sent to the pharmacist', 'फार्मासिस्टलाई पठाइयो'))}>{tx('To pharmacist', 'फार्मासिस्टलाई')}</Button>
          <Button icon={Send} onClick={() => send(tx('Safe line sent', 'सुरक्षित लाइन पठाइयो'))}>{tx('Send safe line', 'सुरक्षित लाइन')}</Button>
        </div>
      </>
    ),
    dairy: (
      <>
        <Head who="Rita M." p="Viber" tag={<Chip tone="approved" icon={Truck}>{tx('Order', 'अर्डर')}</Chip>} time={tx('5 min', '५ मिनेट')} />
        <Quote>{tx('Please send milk tomorrow morning.', 'भोलि बिहान दूध पठाइदिनुस्।')}</Quote>
        <div className="mt-3 flex items-center gap-2">
          <span className="flex-1 text-sm2">{tx('Milk, litres', 'दूध, लिटर')}</span>
          <div className="flex items-center gap-1 rounded-xl border border-line">
            <button type="button" aria-label={tx('Less', 'घटाउनुहोस्')} onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-11 w-11 text-[20px] font-semibold">−</button>
            <span className="w-8 text-center font-semibold" aria-live="polite">{num(String(qty))}</span>
            <button type="button" aria-label={tx('More', 'बढाउनुहोस्')} onClick={() => setQty((q) => q + 1)} className="h-11 w-11 text-[20px] font-semibold">+</button>
          </div>
        </div>
        <p className="text-xs2 text-ink-2 mt-1">{tx(`Rs. ${num(String(qty * 110))} at Rs. 110/litre (sample)`, `रु. ${num(String(qty * 110))}, लिटरको रु. ११० (नमुना)`)}</p>
        <Draft>{tx(`Confirmed: ${qty} litres of milk, Rs. ${qty * 110}. Delivery before 7 AM tomorrow.`, `पक्का: ${num(String(qty))} लिटर दूध, रु. ${num(String(qty * 110))}। भोलि बिहान ७ अघि डेलिभरी।`)}</Draft>
        <Button full className="mt-3" icon={Check} onClick={() => send(tx('Order confirmed and replied', 'अर्डर पक्का, जवाफ गयो'))}>{tx('Confirm order', 'अर्डर पक्का गर्नुहोस्')}</Button>
      </>
    ),
  }[type]

  const more = {
    salon: [['Puja M.', tx('Keratin price?', 'केराटिनको मूल्य?'), true], ['Anita R.', tx('Hair colour was not good.', 'हेयर कलर राम्रो भएन।'), false]],
    pharmacy: [['Bina S.', tx('Is it open on Saturday?', 'शनिबार खुला छ?'), true], ['Hari K.', tx('Can I take this with blood-pressure medicine?', 'प्रेसरको औषधिसँग खान मिल्छ?'), false]],
    dairy: [['Sunil T.', tx('Is paneer fresh today?', 'आज पनिर ताजा छ?'), true], ['Mina G.', tx('Milk was sour yesterday.', 'हिजोको दूध अमिलो थियो।'), false]],
  }[type]

  return (
    <>
      <Card className="p-3.5">
        {done ? (
          <div className="flex flex-col items-center text-center gap-2 py-6" role="status">
            <span className="h-14 w-14 rounded-full bg-success-soft text-success grid place-items-center"><Icon as={CircleCheck} size={28} /></span>
            <p className="font-semibold text-body">{done}</p>
            <button type="button" className="text-sm2 font-semibold text-primary h-10" onClick={() => setDone(null)}>{tx('Show again', 'फेरि देखाउनुहोस्')}</button>
          </div>
        ) : card}
      </Card>
      <section aria-label={tx('More enquiries', 'अरू सोधपुछ')}>
        <h2 className="font-display font-extrabold text-[15px] mb-2">{tx('Also waiting', 'अरू पनि पर्खँदै')}</h2>
        <Card as="ul" className="divide-y divide-line">
          {more.map(([who, msg, safe]) => (
            <li key={who} className="px-3.5 py-3 flex items-center gap-2">
              <span className="flex-1 min-w-0"><b className="text-sm2">{who}</b><span className="block text-sm2 text-ink-2 truncate">{msg}</span></span>
              {safe ? <Chip tone="approved" icon={Check}>{tx('Safe reply ready', 'जवाफ तयार')}</Chip> : <Chip tone="needsYou">{tx('Needs you', 'तपाईं चाहिन्छ')}</Chip>}
            </li>
          ))}
        </Card>
      </section>
    </>
  )
}
const Head = ({ who, p, tag, time }) => (
  <div className="flex items-center gap-2">
    <span className="h-9 w-9 rounded-full bg-neutral-soft grid place-items-center text-ink-2"><Icon as={UserRound} size={18} /></span>
    <span className="flex-1 min-w-0"><b className="text-body">{who}</b> <PlatformBadge p={p} /></span>
    {tag}<span className="text-xs2 text-ink-2">{time}</span>
  </div>
)
const Quote = ({ children }) => <p className="mt-2 rounded-xl bg-neutral-soft px-3 py-2 text-body">{children}</p>
const Draft = ({ children }) => (
  <div className="mt-3 rounded-xl border border-line px-3 py-2">
    <p className="text-[11px] font-semibold text-primary flex items-center gap-1"><Icon as={Sparkles} size={13} />Draft reply</p>
    <p className="text-sm2 mt-0.5">{children}</p>
  </div>
)

/* ---------- Photo → post with consent tick, then the finished 4:5 post ---------- */
function PhotoToPost({ s, t, tx, type, offline }) {
  const [photo, setPhoto] = useState(false)
  const [consent, setConsent] = useState(false)
  const [made, setMade] = useState(false)
  const [approved, setApproved] = useState(false)
  const person = s.post.kind === 'person'
  const canMake = photo && (!person || consent)
  const P = s.post

  if (made) {
    return (
      <>
        <div className="flex items-center justify-between">
          <h2 className="font-display font-extrabold text-[15px]">{tx('Finished post · 4:5', 'तयार पोस्ट · ४:५')}</h2>
          <Chip tone="neutral" icon={Sparkles}>{tx('AI-made design', 'AI ले बनाएको डिजाइन')}</Chip>
        </div>
        <div className="rounded-2xl overflow-hidden border border-line shadow-soft mx-auto" style={{ width: 300, height: 375 }}>
          <PostCanvas biz={s.biz} w={300} h={375} layout="frame" kind={P.kind} headline={t(P.headline)} sub={t(P.sub)} badge={P.badge ? t(P.badge) : null} cta={t(P.cta)} aiLabel />
        </div>
        {person && <p className="flex items-center gap-2 text-xs2 text-success"><Icon as={Check} size={15} />{tx('Consent recorded. The person in the photo was not edited by AI.', 'अनुमति राखियो। फोटोको व्यक्तिलाई AI ले सम्पादन गरेन।')}</p>}
        <p className="text-sm2">{t(P.sub)}. {t(P.cta)}.</p>
        {approved ? (
          <p className="h-12 rounded-xl bg-success-soft text-success font-semibold flex items-center justify-center gap-2" role="status"><Icon as={CircleCheck} size={18} />{offline ? tx('Approved. Goes when online.', 'स्वीकृत। इन्टरनेट आएपछि जान्छ।') : tx('Approved · goes out 6:00 PM', 'स्वीकृत · बेलुका ६:०० जान्छ')}</p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" icon={PenLine} onClick={() => setMade(false)}>{tx('Change', 'बदल्नुहोस्')}</Button>
            <Button icon={Check} onClick={() => setApproved(true)}>{tx('Approve', 'स्वीकृत')}</Button>
          </div>
        )}
      </>
    )
  }

  return (
    <>
      <button type="button" onClick={() => setPhoto(true)} aria-label={photo ? tx('Photo added', 'फोटो थपियो') : tx('Add a photo', 'फोटो थप्नुहोस्')}
        className={cx('w-full aspect-[4/5] max-h-[300px] rounded-2xl overflow-hidden relative grid place-items-center', !photo && 'border-2 border-dashed border-line bg-surface')}>
        {photo ? (
          <div className="absolute inset-0"><PostCanvas biz={s.biz} w={300} h={375} layout="full" kind={P.kind} headline="" /></div>
        ) : (
          <span className="flex flex-col items-center gap-1.5 text-ink-2"><Icon as={ImagePlus} size={36} className="text-primary" /><span className="font-semibold text-body text-ink">{tx('Add a photo', 'फोटो थप्नुहोस्')}</span><span className="text-xs2">{type === 'salon' ? tx('e.g. a client after a facial', 'जस्तै: फेसियलपछिको ग्राहक') : tx('e.g. your shelf or product', 'जस्तै: तपाईंको र्‍याक वा सामान')}</span></span>
        )}
      </button>

      {photo && person && (
        <label className={cx('flex gap-3 rounded-2xl border p-3.5 cursor-pointer', consent ? 'border-success bg-success-soft' : 'border-[#F3D9A8] bg-warn-soft')}>
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-5 w-5 accent-[#0E7A55]" />
          <span>
            <span className="block font-semibold text-sm2">{tx('This person agreed to be in our post', 'यो व्यक्तिले पोस्टमा आउन अनुमति दिनुभयो')}</span>
            <span className="block text-xs2 text-ink-2 mt-0.5">{tx('A person is in this photo. AI never edits people.', 'फोटोमा व्यक्ति हुनुहुन्छ। AI ले मानिसलाई कहिल्यै सम्पादन गर्दैन।')}</span>
          </span>
        </label>
      )}
      {photo && !person && <p className="flex items-center gap-2 text-xs2 text-ink-2"><Icon as={Check} size={15} className="text-success" />{tx('No people found in the photo.', 'फोटोमा मानिस भेटिएन।')}</p>}

      <Button full icon={Sparkles} disabled={!canMake} onClick={() => setMade(true)}>{tx('Make the post', 'पोस्ट बनाउनुहोस्')}</Button>
      {photo && person && !consent && <p className="text-xs2 text-ink-2 text-center -mt-2">{tx('Tick consent first.', 'पहिले अनुमतिमा टिक लगाउनुहोस्।')}</p>}
    </>
  )
}
