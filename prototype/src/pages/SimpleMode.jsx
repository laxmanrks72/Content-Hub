// Simple mode (Krishi) set — spec §6.13. Free plan, first-time smartphone users.
// Full Nepali by default, type +4px on every step (30 / 23 / 19 / 17 / 15.5), 52–58px buttons,
// 3 tabs only (गृह · पोस्ट बनाउने · पात्रो), voice input, photo + price → post, share to Facebook / Viber / WhatsApp.
import { useEffect, useRef, useState } from 'react'
import {
  House, Camera, CalendarDays, Mic, Check, PenLine, MessageCircle, Eye, ImagePlus, Sun, Store, Leaf, Sprout,
  Plus, WifiOff, Share2, X, CircleCheck, RefreshCw, Send,
} from 'lucide-react'
import { BottomNav, Button, Card, Icon, IconButton, Sheet, Skeleton, Toast } from '../components/ui.jsx'

const cx = (...c) => c.filter(Boolean).join(' ')
const GREEN = '#2F6B3A'
const NE_DIGITS = '०१२३४५६७८९'
const neNum = (s) => String(s).replace(/\d/g, (x) => NE_DIGITS[x])

const CHANNELS = [
  { id: 'fb', name: 'Facebook', color: '#1877F2' },
  { id: 'viber', name: 'Viber', color: '#7360F2' },
  { id: 'wa', name: 'WhatsApp', color: '#1FA855' },
]

const FIRST_POST = {
  item: { en: 'Fresh tomatoes', ne: 'ताजा गोलभेडा' }, price: '80', unit: { en: 'kg', ne: 'केजी' },
  photo: 'tomato', channels: ['fb', 'viber'],
}

// Tiny photo stand-in (no stock photos): a crate of produce in flat shapes
function Produce({ kind = 'tomato', className }) {
  const fill = kind === 'tomato' ? '#D9412E' : kind === 'cauli' ? '#F1EEDC' : '#E8A33B'
  const leaf = '#3E8A3A'
  return (
    <svg viewBox="0 0 200 150" className={className} aria-hidden="true">
      <rect width="200" height="150" fill="#E9E1CF" />
      <rect x="20" y="78" width="160" height="56" rx="6" fill="#B9874C" />
      <rect x="20" y="96" width="160" height="6" fill="#9E7140" /><rect x="20" y="116" width="160" height="6" fill="#9E7140" />
      {[[48, 74], [78, 66], [110, 72], [140, 66], [62, 52], [96, 48], [128, 50], [160, 76]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="17" fill={fill} stroke={kind === 'cauli' ? '#D8D2B4' : 'none'} />
          <path d={`M${x - 6} ${y - 15} q6 -6 12 0`} stroke={leaf} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  )
}

export default function SimpleMode({ lang, scenario = 'default' }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const num = (n) => (lang === 'en' ? String(n) : neNum(n))
  const offline = scenario === 'offline'

  const [nav, setNav] = useState('home')
  const [today, setToday] = useState(scenario === 'empty' ? null : FIRST_POST)
  const [sent, setSent] = useState(false)
  const [share, setShare] = useState(false)
  const [voice, setVoice] = useState(null) // null | 'listening' | 'heard'
  const [voiceFor, setVoiceFor] = useState('post') // post | calendar
  const [days, setDays] = useState(DAYS)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(scenario === 'loading')
  const toastTimer = useRef()
  useEffect(() => { if (!loading) return; const id = setTimeout(() => setLoading(false), 1400); return () => clearTimeout(id) }, [loading])
  useEffect(() => () => clearTimeout(toastTimer.current), [])
  const showToast = (text) => { clearTimeout(toastTimer.current); setToast(text); toastTimer.current = setTimeout(() => setToast(null), 3500) }

  const startVoice = (forWhat) => { setVoiceFor(forWhat); setVoice('listening') }

  const navItems = [
    { id: 'home', icon: House, label: tx('Home', 'गृह') },
    { id: 'create', icon: Camera, label: tx('Make post', 'पोस्ट बनाउने') },
    { id: 'calendar', icon: CalendarDays, label: tx('Calendar', 'पात्रो') },
  ]

  return (
    <div className="relative h-full flex flex-col bg-bg">
      <header className="bg-surface border-b border-line px-4 h-[60px] flex items-center gap-3 shrink-0">
        <span className="h-11 w-11 rounded-xl grid place-items-center font-display font-extrabold text-[16px]" style={{ background: GREEN, color: '#F4D35E' }} aria-hidden="true">HK</span>
        <span className="flex-1 min-w-0 font-display font-extrabold text-[19px] leading-tight truncate">{tx('Hariyali Krishi Firm', 'हरियाली कृषि फर्म')}</span>
      </header>

      {offline && (
        <div role="status" className="flex items-center gap-2 px-4 py-2.5 bg-ink text-white text-[16px]">
          <Icon as={WifiOff} size={20} />
          <span className="flex-1">{tx('No internet. We will send when it comes back.', 'इन्टरनेट छैन। आएपछि पठाउँछौँ।')}</span>
        </div>
      )}

      <main key={nav} className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-28 flex flex-col gap-4 motion-safe:animate-content-in">
        {loading ? (
          <div className="flex flex-col gap-4" role="status" aria-label={tx('Loading', 'लोड हुँदैछ')}>
            <Skeleton className="h-8 w-2/3" /><Skeleton className="h-[72px] rounded-2xl" /><Skeleton className="h-72 rounded-2xl" /><Skeleton className="h-28 rounded-2xl" />
          </div>
        ) : nav === 'home' ? (
          <SimpleHome {...{ tx, t, num, today, sent, offline }}
            onMake={() => setNav('create')}
            onSend={() => { if (offline) { setSent(true); showToast(tx('Saved. Will share when internet comes.', 'सेभ भयो। इन्टरनेट आएपछि सेयर हुन्छ।')); return } setShare(true) }}
            onChange={() => setNav('create')}
            onReply={(who) => showToast(tx(`Reply sent to ${who}`, `${who} लाई जवाफ गयो`))} />
        ) : nav === 'create' ? (
          <SimpleCreate {...{ tx, t, lang, offline }} start={today}
            onVoice={() => startVoice('post')}
            onDone={(post) => { setToday(post); setSent(false); setNav('home'); showToast(tx('Post is ready. Check it and send.', 'पोस्ट तयार भयो। हेरेर पठाउनुहोस्।')) }} />
        ) : (
          <SimpleCalendar {...{ tx, t, num }} days={days} onVoice={() => startVoice('calendar')} />
        )}
      </main>

      {/* Mic: always one tap away (voice input) */}
      {!loading && nav !== 'calendar' && (
        <button type="button" onClick={() => startVoice('post')} aria-label={tx('Speak to make a post', 'बोलेर पोस्ट बनाउनुहोस्')}
          className="absolute right-4 bottom-[104px] z-20 h-16 w-16 rounded-full text-white grid place-items-center shadow-sheet active:scale-95 transition-transform" style={{ background: GREEN }}>
          <Icon as={Mic} size={30} />
        </button>
      )}

      {toast && (
        <div className="absolute left-3 right-3 bottom-[104px] z-30">
          <Toast icon={CircleCheck}><span className="text-[16px]">{toast}</span></Toast>
        </div>
      )}

      <BottomNav items={navItems} active={nav} onChange={setNav} accent={GREEN} large />

      {/* Share yourself (Free plan): pick where to send */}
      <Sheet open={share} onClose={() => setShare(false)} title={tx('Share to', 'कहाँ पठाउने?')}>
        <p className="text-[17px] text-ink-2 mb-3">{tx('The post and caption are copied. Pick an app and press post there.', 'फोटो र लेख कपी भयो। एप छानेर त्यहाँ पोस्ट थिच्नुहोस्।')}</p>
        <div className="flex flex-col gap-2.5">
          {CHANNELS.filter((c) => today?.channels.includes(c.id)).map((c) => (
            <button key={c.id} type="button" onClick={() => { setShare(false); setSent(true); showToast(tx(`Opened ${c.name}`, `${c.name} खुल्यो`)) }}
              className="h-[58px] rounded-[14px] text-white text-[19px] font-semibold flex items-center justify-center gap-2.5" style={{ background: c.color }}>
              <Icon as={Share2} size={22} />{c.name}
            </button>
          ))}
        </div>
        <p className="text-[15.5px] text-ink-2 mt-3">{tx('With Basic plan, posts go out on their own at the best time.', 'बेसिक प्लानमा पोस्ट राम्रो समयमा आफैँ जान्छ।')}</p>
      </Sheet>

      {/* Voice input */}
      {voice && <VoiceOverlay tx={tx} state={voice} forWhat={voiceFor}
        onClose={() => setVoice(null)}
        onHeard={() => setVoice('heard')}
        onRetry={() => setVoice('listening')}
        onUse={() => {
          setVoice(null)
          if (voiceFor === 'calendar') {
            setDays((ds) => [...ds, { id: 'v' + ds.length, icon: Store, day: { en: 'Sat', ne: 'शनिबार' }, title: { en: 'Cauliflower at haat bazaar', ne: 'हाटबजारमा काउली' }, sub: { en: 'Added by voice', ne: 'बोलेर थपियो' }, voice: true }])
            showToast(tx('Added to calendar', 'पात्रोमा थपियो'))
          } else {
            setToday({ item: { en: 'Cauliflower', ne: 'काउली' }, price: '60', unit: { en: 'kg', ne: 'केजी' }, photo: 'cauli', channels: ['fb', 'viber', 'wa'] })
            setSent(false); setNav('home')
            showToast(tx('Post is ready. Check it and send.', 'पोस्ट तयार भयो। हेरेर पठाउनुहोस्।'))
          }
        }} />}
    </div>
  )
}

/* ---------------- Home ---------------- */
function SimpleHome({ tx, t, num, today, sent, offline, onMake, onSend, onChange, onReply }) {
  const [answered, setAnswered] = useState([])
  const qs = [
    { id: 'q1', who: 'Ram B.', msg: { en: 'Need 3 kg tomatoes tomorrow.', ne: 'भोलिको लागि ३ केजी गोलभेडा चाहियो।' }, reply: { en: 'Yes, ready', ne: 'हुन्छ, तयार छ' } },
    { id: 'q2', who: 'Gita S.', msg: { en: 'Where is the shop?', ne: 'पसल कहाँ छ?' }, reply: { en: 'Send location', ne: 'ठेगाना पठाउनुहोस्' } },
  ].filter((q) => !answered.includes(q.id))
  return (
    <>
      <div>
        <p className="text-[17px] text-ink-2">{tx('Good morning', 'शुभ बिहान')}</p>
        <h1 className="font-display font-extrabold text-[30px] leading-tight">{tx('Namaste, Hari ji', 'नमस्ते, हरि जी')}</h1>
      </div>

      <button type="button" onClick={onMake}
        className="w-full min-h-[72px] rounded-2xl text-white text-[21px] font-bold flex items-center gap-3 px-5 shadow-soft active:scale-[0.98] transition-transform" style={{ background: GREEN }}>
        <span className="h-12 w-12 rounded-xl bg-white/15 grid place-items-center shrink-0"><Icon as={Camera} size={28} /></span>
        <span className="text-left leading-snug">{tx('Take a photo and make a post', 'फोटो खिचेर पोस्ट बनाउनुहोस्')}</span>
      </button>

      <section aria-labelledby="today-h">
        <h2 id="today-h" className="font-display font-extrabold text-[23px] mb-2">{tx('Today’s post', 'आजको पोस्ट')}</h2>
        {!today ? (
          <Card className="p-5 text-center flex flex-col items-center gap-2">
            <span className="h-16 w-16 rounded-full bg-success-soft text-success grid place-items-center"><Icon as={CircleCheck} size={34} /></span>
            <p className="font-display font-extrabold text-[23px]" lang="ne">सबै काम सकियो</p>
            <p className="text-[17px] text-ink-2">{tx('No post for today yet. Take a photo to make one.', 'आज पोस्ट छैन। फोटो खिचेर बनाउनुहोस्।')}</p>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <PostPreview tx={tx} t={t} num={num} post={today} />
            <div className="p-4 flex flex-col gap-2.5">
              {sent ? (
                <p className="h-[58px] rounded-[14px] bg-success-soft text-success text-[19px] font-semibold flex items-center justify-center gap-2" role="status">
                  <Icon as={Check} size={24} />{offline ? tx('Waiting for internet', 'इन्टरनेट पर्खँदै') : tx('Shared', 'पठाइयो')}
                </p>
              ) : (
                <Button size="lg" full icon={Send} onClick={onSend} className="!bg-simple hover:!bg-[#265930]"><span lang="ne">{tx('OK, send it', 'ठिक छ, पठाउनुहोस्')}</span></Button>
              )}
              <Button size="lg" full variant="secondary" icon={PenLine} onClick={onChange}>{tx('Change', 'बदल्नुहोस्')}</Button>
            </div>
          </Card>
        )}
      </section>

      {qs.length > 0 && (
        <Card as="section" className="p-4" aria-labelledby="q-h">
          <h2 id="q-h" className="font-display font-extrabold text-[23px] flex items-center gap-2 mb-2">
            <Icon as={MessageCircle} size={24} className="text-simple" />{tx(`${qs.length} people asked`, `${num(qs.length)} जनाले सोधे`)}
          </h2>
          <ul className="flex flex-col divide-y divide-line">
            {qs.map((q) => (
              <li key={q.id} className="py-3 flex flex-col gap-2">
                <p className="text-[19px]"><b>{q.who}:</b> {t(q.msg)}</p>
                <Button size="lg" full variant="secondary" onClick={() => { setAnswered((a) => [...a, q.id]); onReply(q.who) }}>
                  {t(q.reply)}
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <p className="flex items-center gap-2.5 text-[17px] text-ink-2 px-1">
        <Icon as={Eye} size={22} className="text-simple shrink-0" />
        <span>{tx(`This week ${num('1,240')} people saw your posts (sample)`, `यो हप्ता ${num('1,240')} जनाले तपाईंको पोस्ट हेरे (नमुना)`)}</span>
      </p>
    </>
  )
}

function PostPreview({ tx, t, num, post }) {
  const caption = post.item.en
    ? tx(`${t(post.item)} from our farm, Rs. ${post.price} per ${t(post.unit)}. Call or message to order.`, `हाम्रो खेतको ${t(post.item)}, रु. ${num(post.price)} प्रति ${t(post.unit)}। अर्डरका लागि फोन वा म्यासेज गर्नुहोस्।`)
    : ''
  return (
    <div>
      <div className="relative">
        <Produce kind={post.photo} className="w-full aspect-[4/3] block" />
        <span className="absolute left-3 bottom-3 rounded-xl px-3 py-1.5 text-white font-display font-extrabold text-[22px]" style={{ background: GREEN }}>
          {tx('Rs.', 'रु.')} {num(post.price)}/{t(post.unit)}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[12px] font-semibold text-ink-2">{tx('AI caption', 'AI ले लेखेको')}</span>
      </div>
      <p className="px-4 pt-3 text-[19px] leading-snug">{caption}</p>
      <p className="px-4 pt-1 text-[15.5px] text-ink-2">{CHANNELS.filter((c) => post.channels.includes(c.id)).map((c) => c.name).join(' · ')}</p>
    </div>
  )
}

/* ---------------- Create from photo ---------------- */
function SimpleCreate({ tx, t, lang, offline, start, onVoice, onDone }) {
  const [photo, setPhoto] = useState(start ? start.photo : null)
  const [item, setItem] = useState(start ? t(start.item) : '')
  const [price, setPrice] = useState(start ? start.price : '')
  const [channels, setChannels] = useState(start ? start.channels : ['fb', 'viber', 'wa'])
  const [busy, setBusy] = useState(false)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  const ready = photo && item.trim() && price.trim() && channels.length
  const toggle = (id) => setChannels((cs) => (cs.includes(id) ? cs.filter((x) => x !== id) : [...cs, id]))
  const unit = { en: 'kg', ne: 'केजी' }
  const post = { item: { en: item, ne: item }, price: price || '[X]', unit, photo: photo || 'tomato', channels }

  return (
    <>
      <h1 className="font-display font-extrabold text-[30px] leading-tight">{tx('Make a post', 'पोस्ट बनाउनुहोस्')}</h1>

      <button type="button" onClick={() => setPhoto(photo === 'tomato' ? 'cauli' : 'tomato')}
        aria-label={photo ? tx('Change photo', 'फोटो फेर्नुहोस्') : tx('Take a photo', 'फोटो खिच्नुहोस्')}
        className={cx('w-full aspect-[4/3] rounded-2xl overflow-hidden relative', !photo && 'border-2 border-dashed border-simple/50 bg-success-soft')}>
        {photo ? (
          <>
            <Produce kind={photo} className="w-full h-full block" />
            <span className="absolute right-3 bottom-3 h-11 px-3 rounded-xl bg-ink/75 text-white text-[16px] font-semibold flex items-center gap-1.5"><Icon as={RefreshCw} size={18} />{tx('Change photo', 'फोटो फेर्नुहोस्')}</span>
          </>
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-simple">
            <Icon as={ImagePlus} size={48} />
            <span className="text-[21px] font-bold">{tx('Take a photo', 'फोटो खिच्नुहोस्')}</span>
            <span className="text-[16px] text-ink-2">{tx('or pick from gallery', 'वा ग्यालरीबाट छान्नुहोस्')}</span>
          </span>
        )}
      </button>

      <BigField id="s-item" label={tx('What are you selling?', 'के बेच्दै हुनुहुन्छ?')} value={item} onChange={setItem} placeholder={tx('e.g. tomatoes', 'जस्तै: गोलभेडा')} onMic={onVoice} tx={tx} />
      <BigField id="s-price" label={tx('Price', 'मूल्य')} value={price} onChange={(v) => setPrice(v.replace(/[^\d०-९]/g, ''))} prefix={tx('Rs.', 'रु.')} suffix={tx('/ kg', '/ केजी')} inputMode="numeric" placeholder="80" tx={tx} />

      <fieldset>
        <legend className="text-[19px] font-semibold mb-2">{tx('Where to share?', 'कहाँ पठाउने?')}</legend>
        <div className="flex flex-col gap-2">
          {CHANNELS.map((c) => {
            const on = channels.includes(c.id)
            return (
              <button key={c.id} type="button" role="switch" aria-checked={on} onClick={() => toggle(c.id)}
                className={cx('h-[58px] rounded-[14px] border-2 px-4 flex items-center gap-3 text-[19px] font-semibold bg-surface transition-colors', on ? 'border-simple' : 'border-line text-ink-2')}>
                <span className="h-3.5 w-3.5 rounded-full" style={{ background: c.color }} aria-hidden="true" />
                <span className="flex-1 text-left">{c.name}</span>
                <span className={cx('h-8 w-14 rounded-full p-1 transition-colors', on ? 'bg-simple' : 'bg-line')} aria-hidden="true">
                  <span className={cx('block h-6 w-6 rounded-full bg-white shadow transition-transform', on && 'translate-x-6')} />
                </span>
              </button>
            )
          })}
        </div>
      </fieldset>

      {photo && item.trim() && (
        <section aria-labelledby="prev-h">
          <h2 id="prev-h" className="text-[19px] font-semibold mb-2">{tx('Preview', 'यस्तो देखिन्छ')}</h2>
          <Card className="overflow-hidden pb-3"><PostPreview tx={tx} t={t} num={(n) => (lang === 'en' ? n : neNum(n))} post={post} /></Card>
        </section>
      )}

      <Button size="lg" full disabled={!ready} loading={busy} className="!bg-simple hover:!bg-[#265930] !h-[58px]"
        onClick={() => { setBusy(true); timer.current = setTimeout(() => onDone(post), 900) }}>
        {tx('Make the post', 'पोस्ट तयार गर्नुहोस्')}
      </Button>
      {!ready && <p className="text-[16px] text-ink-2 text-center -mt-2">{tx('Add a photo, what you sell and the price.', 'फोटो, के बेच्ने र मूल्य राख्नुहोस्।')}</p>}
      {offline && <p className="text-[16px] text-ink-2 text-center -mt-2">{tx('You can make it now. It goes when internet comes.', 'अहिले बनाउन सकिन्छ। इन्टरनेट आएपछि जान्छ।')}</p>}
    </>
  )
}

function BigField({ id, label, value, onChange, placeholder, prefix, suffix, onMic, inputMode, tx }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[19px] font-semibold">{label}</label>
      <div className="flex items-center h-[58px] rounded-[14px] border-2 border-line bg-surface px-3 gap-2 focus-within:border-simple">
        {prefix && <span className="text-[19px] font-semibold text-ink-2">{prefix}</span>}
        <input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} inputMode={inputMode}
          className="flex-1 min-w-0 bg-transparent outline-none text-[21px] placeholder:text-ink-2/60" />
        {suffix && <span className="text-[17px] text-ink-2">{suffix}</span>}
        {onMic && <IconButton icon={Mic} label={tx('Say it', 'बोल्नुहोस्')} onClick={onMic} className="!h-12 !w-12 text-simple" />}
      </div>
    </div>
  )
}

/* ---------------- पात्रो ---------------- */
const DAYS = [
  { id: 'd1', icon: Store, day: { en: 'Sun', ne: 'आइतबार' }, title: { en: 'Haat bazaar day', ne: 'हाटबजार' }, sub: { en: 'Post at 6 AM: what you bring today', ne: 'बिहान ६ बजे: आज के ल्याउँदै हुनुहुन्छ' } },
  { id: 'd2', icon: Leaf, day: { en: 'Tue', ne: 'मंगलबार' }, title: { en: 'Fresh vegetables', ne: 'ताजा तरकारी' }, sub: { en: 'Photo of today’s harvest + price', ne: 'आजको टिपेको तरकारीको फोटो + मूल्य' } },
  { id: 'd3', icon: Sprout, day: { en: 'Fri', ne: 'शुक्रबार' }, title: { en: 'Farming tip', ne: 'खेती टिप्स' }, sub: { en: 'One short tip people can save', ne: 'मानिसले सेभ गर्ने छोटो टिप' } },
]

function SimpleCalendar({ tx, t, days, onVoice }) {
  return (
    <>
      <h1 className="font-display font-extrabold text-[30px] leading-tight">{tx('Calendar', 'पात्रो')}</h1>
      <div className="rounded-2xl bg-warn-soft p-4 flex gap-3" role="note">
        <span className="h-12 w-12 rounded-xl bg-white/70 text-warn grid place-items-center shrink-0"><Icon as={Sun} size={28} /></span>
        <div>
          <p className="font-bold text-[19px] text-warn">{tx('Season tip · Mangsir', 'मौसम टिप · मंसिर')}</p>
          <p className="text-[17px] text-[#6B4300] leading-snug">{tx('Mustard and cauliflower sell well now. Post them on haat days.', 'अहिले तोरी र काउली राम्रो बिक्छ। हाटको दिन पोस्ट गर्नुहोस्।')}</p>
        </div>
      </div>
      <ul className="flex flex-col gap-3" aria-label={tx('This week', 'यो हप्ता')}>
        {days.map((dd) => (
          <li key={dd.id}>
            <Card className={cx('p-4 flex items-center gap-3', dd.voice && 'motion-safe:animate-row-in')}>
              <span className="h-14 w-14 rounded-xl bg-success-soft text-simple grid place-items-center shrink-0"><Icon as={dd.icon} size={28} /></span>
              <div className="flex-1 min-w-0">
                <p className="text-[16px] font-semibold text-simple">{t(dd.day)}</p>
                <p className="font-display font-extrabold text-[21px] leading-tight">{t(dd.title)}</p>
                <p className="text-[16px] text-ink-2 leading-snug mt-0.5">{t(dd.sub)}</p>
              </div>
            </Card>
          </li>
        ))}
      </ul>
      <Button size="lg" full variant="secondary" icon={Mic} onClick={onVoice} className="!h-[58px] !text-simple !border-2 !border-simple/40">{tx('Add by speaking', 'बोलेर थप्नुहोस्')}</Button>
      <Button size="lg" full variant="ghost" icon={Plus} className="!text-simple">{tx('Add by typing', 'लेखेर थप्नुहोस्')}</Button>
    </>
  )
}

/* ---------------- Voice ---------------- */
function VoiceOverlay({ tx, state, forWhat, onClose, onHeard, onRetry, onUse }) {
  useEffect(() => { if (state !== 'listening') return; const id = setTimeout(onHeard, 2200); return () => clearTimeout(id) }, [state]) // eslint-disable-line react-hooks/exhaustive-deps
  const heard = forWhat === 'calendar'
    ? tx('"Saturday, cauliflower at the haat bazaar"', '"शनिबार हाटबजारमा काउली"')
    : tx('"Fresh cauliflower, sixty rupees a kilo"', '"ताजा काउली, साठी रुपैयाँ किलो"')
  return (
    <div className="absolute inset-0 z-40 bg-ink/90 text-white flex flex-col items-center justify-center px-6 gap-5 motion-safe:animate-fade-in" role="dialog" aria-modal="true" aria-label={tx('Voice input', 'बोलेर लेख्ने')}>
      <IconButton icon={X} label={tx('Close', 'बन्द गर्नुहोस्')} onClick={onClose} className="!absolute top-3 right-3 !text-white hover:!bg-white/10" />
      <span className="relative h-28 w-28 grid place-items-center">
        {state === 'listening' && <span className="absolute inset-0 rounded-full motion-safe:animate-ping-soft" style={{ background: GREEN }} />}
        <span className="relative h-28 w-28 rounded-full grid place-items-center" style={{ background: GREEN }}><Icon as={Mic} size={52} /></span>
      </span>
      {state === 'listening' ? (
        <>
          <p className="font-display font-extrabold text-[26px]" role="status">{tx('Listening… speak now', 'सुन्दैछ… बोल्नुहोस्')}</p>
          <p className="text-[17px] text-white/75 text-center">{forWhat === 'calendar' ? tx('Say the day and what to post', 'दिन र के पोस्ट गर्ने भन्नुहोस्') : tx('Say what you sell and the price', 'के बेच्ने र मूल्य भन्नुहोस्')}</p>
        </>
      ) : (
        <>
          <p className="text-[17px] text-white/75">{tx('We heard', 'हामीले सुन्यौँ')}</p>
          <p className="font-display font-extrabold text-[24px] text-center leading-snug" role="status">{heard}</p>
          <div className="w-full flex flex-col gap-2.5 mt-2">
            <button type="button" onClick={onUse} className="h-[58px] rounded-[14px] bg-white text-ink text-[19px] font-semibold flex items-center justify-center gap-2"><Icon as={Check} size={22} />{tx('Yes, that’s right', 'हो, ठिक छ')}</button>
            <button type="button" onClick={onRetry} className="h-[58px] rounded-[14px] border-2 border-white/40 text-white text-[19px] font-semibold">{tx('Say again', 'फेरि बोल्नुहोस्')}</button>
          </div>
        </>
      )}
    </div>
  )
}
