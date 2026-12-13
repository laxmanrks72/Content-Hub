// Create (spec §6.3) — the other four ways in: From a template · Carousel · Story · Repurpose old post.
// Each one ends in drafts that go to Home → Approve (nothing posts without approval).
import { useState } from 'react'
import {
  Check, Plus, Trash2, ArrowUp, ArrowDown, Send, Timer, BarChart3, MessageCircleQuestion, Star, Link2, Eye,
  Film, GalleryHorizontal, Smartphone, Languages, RefreshCw, Sparkles, CircleAlert,
} from 'lucide-react'
import { Button, Chip, Icon } from '../components/ui.jsx'
import { PostCanvas } from '../components/PostCanvas.jsx'

const cx = (...c) => c.filter(Boolean).join(' ')
const d = (en, ne) => ({ en, ne })
const NE_DIGITS = '०१२३४५६७८९'
const neNum = (s) => String(s).replace(/\d/g, (x) => NE_DIGITS[x])
const kindFor = (biz) => (biz.id === 'tara' ? 'person' : biz.id === 'expense' ? 'app' : biz.id === 'hariyali' ? 'product' : 'graphic')
const both = (s) => ({ en: s, ne: s })

function Blocked({ lang }) {
  return (
    <p className="flex gap-2 rounded-xl bg-warn-soft text-warn text-xs2 p-2.5"><Icon as={CircleAlert} size={16} className="shrink-0" />
      {lang === 'en' ? 'Monthly post limit reached. Upgrade or buy a pack to send new drafts.' : 'मासिक पोस्ट सीमा पुग्यो। नयाँ ड्राफ्ट पठाउन अपग्रेड वा प्याक किन्नुहोस्।'}</p>
  )
}
function Field({ id, label, value, onChange, max, lang }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-sm2"><label htmlFor={id} className="font-semibold">{label}</label>
        {max && <span className={cx('text-xs2', value.length > max ? 'text-danger font-semibold' : 'text-ink-2')}>{lang === 'en' ? value.length : neNum(value.length)} / {lang === 'en' ? max : neNum(max)}</span>}</div>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)}
        className={cx('h-11 rounded-xl border bg-surface px-3 text-body outline-none focus:border-primary', max && value.length > max ? 'border-danger' : 'border-line')} />
    </div>
  )
}
function Chips({ options, value, onChange, label, lang }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)}
          className={cx('h-9 px-3 rounded-full border text-xs2 font-semibold', value === o.id ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface')}>{o[lang] || o.label}</button>
      ))}
    </div>
  )
}

/* ---------------- From a template ---------------- */
const TPLS = [
  { id: 'offer', occ: 'offer', layout: 'frame', name: d('Offer frame', 'अफर फ्रेम'), head: d('[X]% off this week', 'यो हप्ता [X]% छुट'), badge: d('[X]% off', '[X]% छुट') },
  { id: 'fest', occ: 'festival', layout: 'full', name: d('Festival greeting', 'चाडको शुभकामना'), head: d('Happy Tihar', 'शुभ तिहार'), badge: null },
  { id: 'prod', occ: 'product', layout: 'split', name: d('New arrival', 'नयाँ आगमन'), head: d('Now available', 'अब उपलब्ध'), badge: d('New', 'नयाँ') },
  { id: 'tip', occ: 'tip', layout: 'split', name: d('Quick tip', 'छोटो टिप'), head: d('3 quick tips', '३ छोटा टिप'), badge: null },
]
const SIZES = { '1:1': [1, 1], '4:5': [4, 5], '9:16': [9, 16] }
export function TemplatePicker({ lang, biz, blocked, onDone }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const [occ, setOcc] = useState('all')
  const [size, setSize] = useState('4:5')
  const [pick, setPick] = useState(null)
  const [head, setHead] = useState('')
  const list = TPLS.filter((x) => occ === 'all' || x.occ === occ)
  const tpl = TPLS.find((x) => x.id === pick)
  const [rw, rh] = SIZES[size]
  const H = 150, W = Math.round((H * rw) / rh)

  if (tpl) {
    const bigH = size === '9:16' ? 300 : 260, bigW = Math.round((bigH * rw) / rh)
    return (
      <div className="flex flex-col gap-3">
        <div className="mx-auto rounded-xl overflow-hidden shadow-soft" style={{ width: bigW, height: bigH }}>
          <PostCanvas biz={biz} w={bigW} h={bigH} layout={tpl.layout} kind={kindFor(biz)} headline={head || t(tpl.head)} sub={tx('[Sub line]', '[उप-लाइन]')} badge={tpl.badge ? t(tpl.badge) : null} cta={tx('[Call to action]', '[कल टु एक्सन]')} />
        </div>
        <p className="text-xs2 text-ink-2 text-center">{t(tpl.name)} · {size} · {tx('your brand colours and logo', 'तपाईंको ब्रान्ड रङ र लोगो')}</p>
        <Field id="tpl-head" label={tx('Headline', 'शीर्षक')} value={head} onChange={setHead} max={28} lang={lang} />
        {blocked && <Blocked lang={lang} />}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => setPick(null)}>{tx('Other template', 'अर्को टेम्प्लेट')}</Button>
          <Button icon={Send} disabled={blocked || head.length > 28} onClick={() => {
            const h = head || t(tpl.head)
            onDone([{ biz: biz.id, title: both(h), headline: both(h), platforms: ['FB', 'IG'],
              format: size === '9:16' ? d('Story · 9:16', 'स्टोरी · ९:१६') : d(`Single image · ${size}`, `एक फोटो · ${neNum(size)}`),
              caption: d(`${h}. (Made from the "${tpl.name.en}" template)`, `${h}। ("${tpl.name.ne}" टेम्प्लेटबाट)`) }])
          }}>{tx('Send for approval', 'स्वीकृतिमा पठाउनुहोस्')}</Button>
        </div>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-3">
      <Chips label={tx('Occasion', 'अवसर')} lang={lang} value={occ} onChange={setOcc} options={[
        { id: 'all', en: 'All', ne: 'सबै' }, { id: 'offer', en: 'Offer', ne: 'अफर' }, { id: 'festival', en: 'Festival', ne: 'चाड' },
        { id: 'product', en: 'Product', ne: 'सामान' }, { id: 'tip', en: 'Tip', ne: 'टिप' }]} />
      <Chips label={tx('Size', 'साइज')} lang={lang} value={size} onChange={setSize} options={Object.keys(SIZES).map((s) => ({ id: s, label: s }))} />
      <p className="text-[11px] text-ink-2">{tx('Dashain and Tihar templates open 3 weeks before the festival.', 'दशैँ र तिहारका टेम्प्लेट चाडभन्दा ३ हप्ता अघि खुल्छन्।')}</p>
      <ul className="grid grid-cols-2 gap-2.5">
        {list.map((x) => (
          <li key={x.id}>
            <button type="button" onClick={() => { setPick(x.id); setHead('') }} className="w-full rounded-2xl bg-neutral-soft p-2 flex flex-col items-center gap-1.5 border-2 border-transparent hover:border-primary">
              <span className="rounded-lg overflow-hidden" style={{ width: W, height: H }}>
                <PostCanvas biz={biz} w={W} h={H} layout={x.layout} kind={kindFor(biz)} headline={t(x.head)} sub="" badge={x.badge ? t(x.badge) : null} />
              </span>
              <span className="text-xs2 font-semibold">{t(x.name)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------------- Carousel, slide by slide ---------------- */
export function CarouselBuilder({ lang, biz, blocked, onDone }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const start = {
    tara: [tx('Winter skin care', 'जाडोमा छाला हेरचाह'), tx('1. Drink warm water', '१. मनतातो पानी पिउनुहोस्'), tx('2. Moisturise at night', '२. राति मोइस्चराइज'), tx('Book a facial with us', 'हामीसँग फेसियल बुक गर्नुहोस्')],
    ipo: [tx('How to apply for an IPO', 'IPO कसरी भर्ने'), tx('1. Open Mero Share', '१. मेरो सेयर खोल्नुहोस्'), tx('2. Pick the issue, enter units', '२. इस्यु छानेर कित्ता हाल्नुहोस्'), tx('Not investment advice', 'लगानी सल्लाह होइन')],
  }[biz.id] || [tx('Our week in 4 slides', '४ स्लाइडमा हाम्रो हप्ता'), tx('What is new', 'के नयाँ छ'), tx('Price this week: Rs. [X]', 'यो हप्ताको मूल्य: रु. [X]'), tx('Message us to order', 'अर्डरका लागि म्यासेज')]
  const [slides, setSlides] = useState(start)
  const [cur, setCur] = useState(0)
  const set = (i, v) => setSlides((s) => s.map((x, j) => (j === i ? v : x)))
  const move = (i, dir) => setSlides((s) => { const n = [...s]; [n[i], n[i + dir]] = [n[i + dir], n[i]]; setCur(i + dir); return n })
  const remove = (i) => { setSlides((s) => s.filter((_, j) => j !== i)); setCur(Math.max(0, i - 1)) }
  const add = () => { if (slides.length >= 10) return; setSlides((s) => [...s, '']); setCur(slides.length) }
  const n = slides.length

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label={tx('Slides', 'स्लाइड')}>
        {slides.map((s, i) => (
          <button key={i} type="button" role="tab" aria-selected={cur === i} onClick={() => setCur(i)}
            className={cx('shrink-0 rounded-lg overflow-hidden border-2', cur === i ? 'border-primary' : 'border-transparent')} aria-label={tx(`Slide ${i + 1}`, `स्लाइड ${neNum(i + 1)}`)}>
            <span className="block relative" style={{ width: 72, height: 90 }}>
              <PostCanvas biz={biz} w={72} h={90} layout={i === 0 ? 'full' : 'split'} kind={kindFor(biz)} headline={s || '…'} sub="" />
              <span className="absolute left-1 top-1 h-4 min-w-4 px-1 rounded bg-ink/70 text-white text-[9px] font-bold grid place-items-center">{i + 1}</span>
            </span>
          </button>
        ))}
        {n < 10 && (
          <button type="button" onClick={add} aria-label={tx('Add a slide', 'स्लाइड थप्नुहोस्')} className="shrink-0 rounded-lg border-2 border-dashed border-line grid place-items-center text-primary" style={{ width: 72, height: 90 }}><Icon as={Plus} /></button>
        )}
      </div>
      <Field id="car-slide" label={cur === 0 ? tx('Slide 1 · cover', 'स्लाइड १ · कभर') : cur === n - 1 ? tx(`Slide ${n} · last (call to action)`, `स्लाइड ${neNum(n)} · अन्तिम (कल टु एक्सन)`) : tx(`Slide ${cur + 1}`, `स्लाइड ${neNum(cur + 1)}`)}
        value={slides[cur] ?? ''} onChange={(v) => set(cur, v)} max={40} lang={lang} />
      <div className="flex gap-2">
        <Button size="compact" variant="secondary" icon={ArrowUp} disabled={cur === 0} onClick={() => move(cur, -1)} aria-label={tx('Move left', 'बायाँ सार्नुहोस्')} />
        <Button size="compact" variant="secondary" icon={ArrowDown} disabled={cur === n - 1} onClick={() => move(cur, 1)} aria-label={tx('Move right', 'दायाँ सार्नुहोस्')} />
        <Button size="compact" variant="secondary" icon={Trash2} disabled={n <= 2} onClick={() => remove(cur)}>{tx('Remove', 'हटाउनुहोस्')}</Button>
        <span className="ml-auto self-center text-xs2 text-ink-2">{tx(`${n} of 10 slides`, `१० मध्ये ${neNum(n)} स्लाइड`)}</span>
      </div>
      {blocked && <Blocked lang={lang} />}
      <Button icon={Send} disabled={blocked || slides.some((s) => !s.trim() || s.length > 40)} onClick={() => onDone([{
        biz: biz.id, title: both(slides[0]), headline: both(slides[0]), platforms: ['FB', 'IG'],
        format: d(`Carousel · ${n} slides`, `क्यारोसेल · ${neNum(n)} स्लाइड`),
        caption: both(slides.join(' · ')),
      }])}>{tx('Send for approval', 'स्वीकृतिमा पठाउनुहोस्')}</Button>
    </div>
  )
}

/* ---------------- Story, 9:16 quick formats ---------------- */
const STORY = [
  { id: 'countdown', icon: Timer, name: d('Offer countdown', 'अफर काउन्टडाउन'), sticker: d('Ends in 2 days', '२ दिनमा सकिन्छ') },
  { id: 'poll', icon: BarChart3, name: d('Poll', 'मत सर्वेक्षण'), sticker: d('Yes · No', 'हो · होइन') },
  { id: 'question', icon: MessageCircleQuestion, name: d('Ask me', 'सोध्नुहोस्'), sticker: d('Ask us anything', 'जे पनि सोध्नुहोस्') },
  { id: 'special', icon: Star, name: d('Today’s special', 'आजको विशेष'), sticker: d('Today only', 'आज मात्र') },
]
export function StoryMaker({ lang, biz, blocked, onDone }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const [kind, setKind] = useState('countdown')
  const [text, setText] = useState('')
  const [link, setLink] = useState(true)
  const s = STORY.find((x) => x.id === kind)
  const head = text || { countdown: tx('Dashain offer ends soon', 'दशैँ अफर छिट्टै सकिन्छ'), poll: tx('Which one do you like?', 'कुन मन पर्‍यो?'), question: tx('Your questions, our answers', 'तपाईंको प्रश्न, हाम्रो जवाफ'), special: tx('Today’s special is here', 'आजको विशेष आयो') }[kind]
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label={tx('Story format', 'स्टोरी ढाँचा')}>
        {STORY.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={kind === x.id} onClick={() => setKind(x.id)}
            className={cx('rounded-xl border-2 p-2 flex flex-col items-center gap-1 min-h-[68px] text-[11px] font-semibold text-center leading-tight', kind === x.id ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface')}>
            <Icon as={x.icon} size={20} />{t(x.name)}
          </button>
        ))}
      </div>
      <div className="mx-auto relative rounded-2xl overflow-hidden shadow-soft" style={{ width: 160, height: 284 }}>
        <PostCanvas biz={biz} w={160} h={284} layout="full" kind={kindFor(biz)} headline={head} sub="" />
        <span className="absolute left-1/2 -translate-x-1/2 bottom-16 px-3 py-1.5 rounded-xl bg-white text-ink text-[12px] font-bold shadow-soft flex items-center gap-1 whitespace-nowrap">
          <Icon as={s.icon} size={13} />{t(s.sticker)}
        </span>
        {link && <span className="absolute left-1/2 -translate-x-1/2 bottom-6 px-2.5 py-1 rounded-full bg-white/90 text-primary text-[11px] font-semibold flex items-center gap-1"><Icon as={Link2} size={12} />{tx('Book now', 'अहिले बुक')}</span>}
      </div>
      <Field id="story-text" label={tx('Text on the story', 'स्टोरीमा लेख्ने')} value={text} onChange={setText} max={32} lang={lang} />
      <label className="flex items-center gap-2 text-sm2 min-h-11 cursor-pointer">
        <input type="checkbox" checked={link} onChange={(e) => setLink(e.target.checked)} className="h-5 w-5 accent-[#2F4FD8]" />
        {tx('Add a "Book now" link sticker', '"अहिले बुक" लिङ्क स्टिकर थप्नुहोस्')}
      </label>
      <p className="text-[11px] text-ink-2 flex items-center gap-1"><Icon as={Eye} size={12} />{tx('Stories last 24 hours on Instagram and Facebook.', 'स्टोरी Instagram र Facebook मा २४ घण्टा रहन्छ।')}</p>
      {blocked && <Blocked lang={lang} />}
      <Button icon={Send} disabled={blocked || text.length > 32} onClick={() => onDone([{
        biz: biz.id, title: both(`${head} — ${t(s.name)}`), headline: both(head), platforms: ['IG', 'FB'],
        format: d('Story · 9:16', 'स्टोरी · ९:१६'), caption: both(`${head} · ${t(s.sticker)}`),
      }])}>{tx('Send for approval', 'स्वीकृतिमा पठाउनुहोस्')}</Button>
    </div>
  )
}

/* ---------------- Repurpose old post ---------------- */
const TOP = {
  tara: [[d('Bridal look, before and after', 'ब्राइडल लुक, अघि र पछि'), '12.4k', 'Carousel'], [d('3 winter hair tips', 'जाडोमा कपालका ३ टिप'), '8.1k', 'Reel']],
  ipo: [[d('Result day: did you get it?', 'नतिजा: पर्‍यो कि परेन?'), '53k', 'Carousel'], [d('How to apply on Mero Share', 'मेरो सेयरबाट कसरी भर्ने'), '31k', 'Reel']],
  expense: [[d('Dashain budget planner', 'दशैँ बजेट योजना'), '9.8k', 'Carousel'], [d('Track tea money for a month', 'एक महिना चियाको खर्च'), '6.2k', 'Reel']],
  hariyali: [[d('Harvest day photo story', 'बाली टिप्ने दिनको फोटो कथा'), '2.1k', 'Single image'], [d('Fresh tomato price list', 'ताजा गोलभेडाको मूल्य सूची'), '1.4k', 'Single image']],
}
const INTO = [
  { id: 'reel', icon: Film, name: d('Short Reel', 'छोटो रिल'), fmt: d('Reel · 0:20', 'रिल · ०:२०'), what: d('Slides become a 20-second Reel with music and Nepali subtitles.', 'स्लाइडहरू संगीत र नेपाली सबटाइटलसहित २० सेकेन्डको रिल बन्छ।') },
  { id: 'carousel', icon: GalleryHorizontal, name: d('Carousel', 'क्यारोसेल'), fmt: d('Carousel · 5 slides', 'क्यारोसेल · ५ स्लाइड'), what: d('Main points split into 5 slides, cover and last slide added.', 'मुख्य कुरा ५ स्लाइडमा, कभर र अन्तिम स्लाइड थपिन्छ।') },
  { id: 'story', icon: Smartphone, name: d('Story', 'स्टोरी'), fmt: d('Story · 9:16', 'स्टोरी · ९:१६'), what: d('One 9:16 frame with a poll sticker to bring people back.', 'मानिसलाई फर्काउन पोल स्टिकरसहित एउटा ९:१६ फ्रेम।') },
  { id: 'lang', icon: Languages, name: d('Other language', 'अर्को भाषामा'), fmt: d('Same format', 'उही ढाँचा'), what: d('Same post, caption and text rewritten in the other language.', 'उही पोस्ट, क्याप्सन र लेख अर्को भाषामा।') },
]
export function Repurpose({ lang, biz, blocked, onDone }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const list = TOP[biz.id] || TOP.tara
  const [pick, setPick] = useState(0)
  const [into, setInto] = useState('reel')
  const src = list[pick]
  const target = INTO.find((x) => x.id === into)
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm2 font-semibold">{tx('Your top posts · last 90 days', 'तपाईंका राम्रा पोस्ट · पछिल्लो ९० दिन')}</p>
      <ul className="flex flex-col gap-2" role="radiogroup" aria-label={tx('Post to reuse', 'दोहोर्‍याउने पोस्ट')}>
        {list.map(([title, reach, fmt], i) => (
          <li key={title.en}>
            <button type="button" role="radio" aria-checked={pick === i} onClick={() => setPick(i)}
              className={cx('w-full flex items-center gap-3 rounded-2xl border-2 p-2.5 text-left', pick === i ? 'border-primary bg-primary-soft' : 'border-line bg-surface')}>
              <span className="rounded-lg overflow-hidden shrink-0" style={{ width: 48, height: 60 }}><PostCanvas biz={biz} w={48} h={60} layout="full" kind={kindFor(biz)} headline="" /></span>
              <span className="flex-1 min-w-0"><b className="text-sm2 block">{t(title)}</b><span className="text-xs2 text-ink-2">{fmt} · {tx(`${reach} reach`, `${reach} पहुँच`)}</span></span>
              {pick === i && <Icon as={Check} size={18} className="text-primary" />}
            </button>
          </li>
        ))}
      </ul>
      <p className="text-sm2 font-semibold">{tx('Make it into', 'यसलाई बनाउनुहोस्')}</p>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={tx('New format', 'नयाँ ढाँचा')}>
        {INTO.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={into === x.id} onClick={() => setInto(x.id)}
            className={cx('h-12 rounded-xl border-2 px-3 flex items-center gap-2 text-sm2 font-semibold', into === x.id ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface')}>
            <Icon as={x.icon} size={18} />{t(x.name)}
          </button>
        ))}
      </div>
      <p className="rounded-xl bg-neutral-soft p-3 text-xs2 flex gap-2"><Icon as={Sparkles} size={15} className="text-primary shrink-0" />{t(target.what)} {tx('Old numbers and dates are checked again.', 'पुराना अंक र मिति फेरि जाँचिन्छ।')}</p>
      {blocked && <Blocked lang={lang} />}
      <Button icon={RefreshCw} disabled={blocked} onClick={() => onDone([{
        biz: biz.id, title: d(`${t(src[0])} — new ${target.name.en.toLowerCase()}`, `${t(src[0])} — नयाँ ${target.name.ne}`), headline: src[0],
        platforms: into === 'reel' ? ['IG', 'TT', 'FB'] : ['FB', 'IG'],
        format: into === 'lang' ? d(src[2], src[2]) : target.fmt, caption: both(`${t(src[0])} · ${t(target.what)}`),
      }])}>{tx('Make it and send for approval', 'बनाएर स्वीकृतिमा पठाउनुहोस्')}</Button>
      <Chip tone="neutral" className="self-center">{tx('Reach numbers are samples', 'पहुँचका अंक नमुना हुन्')}</Chip>
    </div>
  )
}
