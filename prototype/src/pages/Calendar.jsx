// Business mode — Calendar (spec §6.6). Rendered inside Home's scroll area (like Create).
// Week strip with status dots · Month toggle · day list with drag to reschedule · markers
// (festivals, salary day, haat bazaar, IPO dates) · content mix · best time · empty slot card.
import { useRef, useState } from 'react'
import {
  GripVertical, Plus, Lightbulb, Sparkles, Clock, Flag, Wallet, Store, LineChart, TriangleAlert, RefreshCw, CalendarPlus, Bot, Check, Send,
} from 'lucide-react'
import { BizTag, Button, Card, Chip, Icon, PlatformBadge, Segmented, Skeleton } from '../components/ui.jsx'
import { T, bizById } from '../data.js'
import { HeadLink } from './Market.jsx'

const cx = (...c) => c.filter(Boolean).join(' ')

const DAYS = [
  { en: 'Sun', ne: 'आइत' }, { en: 'Mon', ne: 'सोम' }, { en: 'Tue', ne: 'मंगल' }, { en: 'Wed', ne: 'बुध' },
  { en: 'Thu', ne: 'बिहि' }, { en: 'Fri', ne: 'शुक्र' }, { en: 'Sat', ne: 'शनि' },
]
const NE_DIGITS = '०१२३४५६७८९'
const neNum = (n) => String(n).replace(/\d/g, (d) => NE_DIGITS[d])
const WEEK_START = 12          // sample week: 12–18
const TODAY = 1                // Mon (index in week)

const STATUS = {
  posted: { tone: 'posted', dot: 'bg-primary', en: 'Posted', ne: 'पोस्ट भयो' },
  approved: { tone: 'approved', dot: 'bg-success', en: 'Approved', ne: 'स्वीकृत' },
  waiting: { tone: 'waiting', dot: 'bg-[#E8A23B]', en: 'Waiting', ne: 'पर्खँदै' },
  drafting: { tone: 'drafting', dot: 'bg-[#8EA2F5]', en: 'Drafting', ne: 'बन्दैछ' },
}
const MIX = [
  { id: 'offer', en: 'Offers', ne: 'अफर', color: '#2F4FD8' },
  { id: 'tip', en: 'Tips', ne: 'टिप्स', color: '#0E7A55' },
  { id: 'notice', en: 'Notices', ne: 'सूचना', color: '#8A5300' },
  { id: 'engage', en: 'Engagement', ne: 'अन्तरक्रिया', color: '#A8262D' },
]

// Sample schedule (placeholders only, spec §8)
const P = (id, biz, day, time, title, headline, type, status, platforms, format, caption) =>
  ({ id, biz, day, time, title, headline, type, status, platforms, format, caption: caption || title })
const POSTS = [
  P('c1', 'tara', 0, { en: '10:00 AM', ne: 'बिहान १०:००' }, { en: 'Happy Ghatasthapana from Tara', ne: 'घटस्थापनाको शुभकामना' }, { en: 'Ghatasthapana', ne: 'घटस्थापना' }, 'engage', 'posted', ['FB', 'IG'], { en: 'Single image · 4:5', ne: 'एक फोटो · ४:५' }),
  P('c2', 'tara', 1, { en: '5:30 PM', ne: 'बेलुका ५:३०' }, { en: 'Dashain offer: [X]% off on facial', ne: 'दशैँ अफर: फेसियलमा [X]% छुट' }, { en: 'Dashain offer [X]% off', ne: 'दशैँ अफर [X]% छुट' }, 'offer', 'waiting', ['FB', 'IG'], { en: 'Carousel · 4 slides', ne: 'क्यारोसेल · ४ स्लाइड' },
    { en: 'This Dashain, glow with [X]% off on every facial at Tara Beauty Salon. Valid till [Date]. Book on Messenger.', ne: 'यो दशैँमा तारा ब्युटी सैलुनमा हरेक फेसियलमा [X]% छुट। [Date] सम्म मात्र। Messenger मा बुक गर्नुहोस्।' }),
  P('c3', 'tara', 1, { en: '9:00 AM', ne: 'बिहान ९:००' }, { en: 'Thank you, 500 happy clients', ne: '५०० खुसी ग्राहक, धन्यवाद' }, { en: 'Thank you', ne: 'धन्यवाद' }, 'engage', 'posted', ['FB', 'IG'], { en: 'Single image · 1:1', ne: 'एक फोटो · १:१' }),
  P('c4', 'tara', 2, { en: '10:00 AM', ne: 'बिहान १०:००' }, { en: 'Bridal makeup bookings open', ne: 'ब्राइडल मेकअप बुकिङ खुला' }, { en: 'Bridal bookings open', ne: 'ब्राइडल बुकिङ खुला' }, 'offer', 'approved', ['FB', 'IG'], { en: 'Single image · 4:5', ne: 'एक फोटो · ४:५' }),
  P('c5', 'tara', 4, { en: '6:15 PM', ne: 'बेलुका ६:१५' }, { en: 'Last day: Dashain facial offer', ne: 'अन्तिम दिन: दशैँ फेसियल अफर' }, { en: 'Last day!', ne: 'अन्तिम दिन!' }, 'offer', 'drafting', ['FB', 'IG', 'TT'], { en: 'Story · 9:16', ne: 'स्टोरी · ९:१६' }),
  P('c6', 'tara', 6, { en: '4:00 PM', ne: 'बेलुका ४:००' }, { en: 'Winter hair-care tip', ne: 'जाडोमा कपाल हेरचाह टिप' }, { en: 'Winter hair tip', ne: 'जाडो कपाल टिप' }, 'tip', 'waiting', ['IG', 'TT'], { en: 'Reel · 0:30', ne: 'रिल · ०:३०' }),
  P('c7', 'ipo', 1, { en: '8:00 AM', ne: 'बिहान ८:००' }, { en: '[Company] IPO opens today — how to apply', ne: '[Company] को IPO आज खुल्यो — कसरी भर्ने' }, { en: 'IPO opens today', ne: 'IPO आज खुल्यो' }, 'notice', 'waiting', ['FB', 'TT', 'YT'], { en: 'Carousel · 5 slides', ne: 'क्यारोसेल · ५ स्लाइड' },
    { en: '[Company] IPO is open from [Date] to [Date]. Minimum [X] units. Apply through your bank’s ASBA or Mero Share. This is not investment advice.', ne: '[Company] को IPO [Date] देखि [Date] सम्म खुला छ। न्यूनतम [X] कित्ता। आफ्नो बैंकको ASBA वा मेरो सेयरबाट भर्नुहोस्। यो लगानी सल्लाह होइन।' }),
  P('c8', 'ipo', 0, { en: '9:02 AM', ne: 'बिहान ९:०२' }, { en: 'Result day: did you get it?', ne: 'नतिजा: पर्‍यो कि परेन?' }, { en: 'Result day', ne: 'नतिजा' }, 'engage', 'posted', ['FB', 'TT'], { en: 'Single image · 1:1', ne: 'एक फोटो · १:१' }),
  P('c9', 'ipo', 3, { en: '7:00 PM', ne: 'बेलुका ७:००' }, { en: 'ASBA: 3 common mistakes', ne: 'ASBA: ३ सामान्य गल्ती' }, { en: 'ASBA mistakes', ne: 'ASBA गल्ती' }, 'tip', 'approved', ['FB', 'TT', 'YT'], { en: 'Reel · 0:45', ne: 'रिल · ०:४५' }),
  P('c10', 'ipo', 4, { en: '8:00 AM', ne: 'बिहान ८:००' }, { en: 'Last day to apply: [Company]', ne: 'आज अन्तिम दिन: [Company]' }, { en: 'Last day', ne: 'अन्तिम दिन' }, 'notice', 'drafting', ['FB', 'TT'], { en: 'Story · 9:16', ne: 'स्टोरी · ९:१६' }),
  P('c11', 'hariyali', 1, { en: '7:00 PM', ne: 'बेलुका ७:००' }, { en: 'Fresh tomatoes — Rs. [X]/kg', ne: 'ताजा गोलभेडा — रु. [X]/केजी' }, { en: 'Fresh tomatoes', ne: 'ताजा गोलभेडा' }, 'offer', 'waiting', ['FB', 'Viber'], { en: 'Single image · 1:1', ne: 'एक फोटो · १:१' },
    { en: 'Fresh tomatoes from our farm, Rs. [X] per kg. Pick up at the haat bazaar on [Day].', ne: 'हाम्रो खेतको ताजा गोलभेडा, रु. [X] प्रति केजी। [Day] को हाटबजारमा पाइन्छ।' }),
  P('c12', 'hariyali', 3, { en: '6:30 AM', ne: 'बिहान ६:३०' }, { en: 'See you at the haat bazaar', ne: 'हाटबजारमा भेटौँ' }, { en: 'Haat bazaar today', ne: 'आज हाटबजार' }, 'notice', 'approved', ['FB', 'Viber'], { en: 'Single image · 1:1', ne: 'एक फोटो · १:१' }),
  P('c13', 'expense', 2, { en: '8:00 AM', ne: 'बिहान ८:००' }, { en: 'Track your Dashain spending', ne: 'दशैँको खर्च हिसाब राख्नुहोस्' }, { en: 'Dashain budget', ne: 'दशैँ बजेट' }, 'tip', 'waiting', ['FB', 'IG', 'TT'], { en: 'Reel · 0:30', ne: 'रिल · ०:३०' }),
  P('c14', 'expense', 5, { en: '8:00 PM', ne: 'बेलुका ८:००' }, { en: 'Salary day: plan your month', ne: 'तलबको दिन: महिनाको योजना' }, { en: 'Salary day', ne: 'तलबको दिन' }, 'engage', 'approved', ['FB', 'IG'], { en: 'Carousel · 3 slides', ne: 'क्यारोसेल · ३ स्लाइड' }),
]

// Day markers in the sample week (a festival date comes from the Nepali calendar in the real app)
const MARKERS = [
  { day: 0, icon: Flag, kind: 'festival', en: 'Ghatasthapana · Dashain starts', ne: 'घटस्थापना · दशैँ सुरु', all: true },
  { day: 6, icon: Flag, kind: 'festival', en: 'Fulpati', ne: 'फूलपाती', all: true },
  { day: 5, icon: Wallet, kind: 'salary', en: 'Salary day', ne: 'तलबको दिन', biz: ['expense', 'tara'] },
  { day: 3, icon: Store, kind: 'haat', en: 'Haat bazaar day', ne: 'हाटबजारको दिन', biz: ['hariyali'] },
  { day: 1, icon: LineChart, kind: 'ipo', en: 'IPO opens: [Company]', ne: 'IPO खुल्छ: [Company]', biz: ['ipo'] },
  { day: 4, icon: LineChart, kind: 'ipo', en: 'IPO closes: [Company]', ne: 'IPO बन्द: [Company]', biz: ['ipo'] },
  { day: 6, icon: LineChart, kind: 'ipo', en: 'Result: [Company]', ne: 'नतिजा: [Company]', biz: ['ipo'] },
]

export default function Calendar({ lang, phase, scope, doneIds = [], onOpen, onCreate, onToast, onRetry, onIdeas, onMarket }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const num = (n) => (lang === 'en' ? n : neNum(n))
  const offline = phase === 'offline'
  const empty = phase === 'empty'

  const [view, setView] = useState('week')
  const [day, setDay] = useState(TODAY)
  const [posts, setPosts] = useState(empty ? [] : POSTS)
  const [drag, setDrag] = useState(null) // { id, x, y, over }
  const rootRef = useRef(null)

  const inScope = (x) => scope === 'all' || x.biz === scope
  const mine = posts.filter(inScope).map((p) => (p.status === 'waiting' && doneIds.includes(p.id) ? { ...p, status: 'approved' } : p))
  const markers = MARKERS.filter((m) => m.all || scope === 'all' || m.biz?.includes(scope))
  const dayPosts = mine.filter((p) => p.day === day).sort((a, b) => toMin(a.time.en) - toMin(b.time.en))
  const dayMarkers = markers.filter((m) => m.day === day)

  if (phase === 'loading') return <CalSkeleton />
  if (phase === 'error') {
    return (
      <Card className="mt-6 p-2">
        <div className="flex flex-col items-center text-center px-6 py-8 gap-3">
          <span className="h-16 w-16 rounded-full bg-danger-soft text-danger grid place-items-center"><Icon as={TriangleAlert} size={30} /></span>
          <h2 className="font-display text-h2 font-bold">{tx('Could not load the calendar', 'पात्रो लोड हुन सकेन')}</h2>
          <p className="text-sm2 text-ink-2">{t(T.errorSub)}</p>
          <Button icon={RefreshCw} onClick={onRetry}>{t(T.retry)}</Button>
        </div>
      </Card>
    )
  }

  /* ---------- drag to reschedule (pointer based, works with touch) ---------- */
  const startDrag = (e, p) => {
    if (offline) { onToast({ text: tx('Rescheduling needs internet', 'समय सार्न इन्टरनेट चाहिन्छ') }); return }
    if (p.status === 'posted') { onToast({ text: tx('Already posted, it can’t move', 'पोस्ट भइसक्यो, सार्न मिल्दैन') }); return }
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ id: p.id, ...local(e), over: p.day })
  }
  const local = (e) => {
    const r = rootRef.current.getBoundingClientRect()
    const s = r.width / rootRef.current.offsetWidth || 1 // phone frame may be scaled
    return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s }
  }
  const moveDrag = (e) => {
    if (!drag) return
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cal-day]')
    setDrag((d) => ({ ...d, ...local(e), over: el ? +el.dataset.calDay : null }))
  }
  const endDrag = () => {
    if (!drag) return
    const p = posts.find((x) => x.id === drag.id)
    if (drag.over != null && drag.over !== p.day) {
      const from = p.day
      setPosts((ps) => ps.map((x) => (x.id === p.id ? { ...x, day: drag.over } : x)))
      setDay(drag.over)
      onToast({
        text: `${tx('Moved to', 'सारियो:')} ${t(DAYS[drag.over])} ${num(WEEK_START + drag.over)} · ${t(p.time)}`,
        undo: () => { setPosts((ps) => ps.map((x) => (x.id === p.id ? { ...x, day: from } : x))); setDay(from) },
      })
    }
    setDrag(null)
  }
  const dragged = drag && posts.find((x) => x.id === drag.id)

  /* ---------- content mix ---------- */
  const counts = MIX.map((m) => ({ ...m, n: mine.filter((p) => p.type === m.id).length }))
  const total = counts.reduce((a, c) => a + c.n, 0)
  const low = counts.filter((c) => c.id !== 'notice').sort((a, b) => a.n - b.n)[0]

  return (
    <div ref={rootRef} className="relative flex flex-col gap-4" onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={() => setDrag(null)}>
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-h1 font-extrabold leading-tight">{tx('Calendar', 'पात्रो')}</h1>
          <p className="text-xs2 text-ink-2">{tx('Sample week · Dashain', 'नमुना हप्ता · दशैँ')}</p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          {scope === 'ipo'
            ? <HeadLink icon={LineChart} onClick={onMarket}>{tx('Market', 'बजार')}</HeadLink>
            : <HeadLink icon={Lightbulb} onClick={onIdeas}>{tx('Ideas', 'आइडिया')}</HeadLink>}
        <div className="w-[150px]">
          <Segmented label={tx('Calendar view', 'पात्रो दृश्य')} value={view} onChange={setView}
            options={[{ id: 'week', label: tx('Week', 'हप्ता') }, { id: 'month', label: tx('Month', 'महिना') }]} />
        </div>
        </div>
      </div>

      {view === 'week' ? (
        <>
          {/* Week strip */}
          <Card className="p-2">
            <ul className="grid grid-cols-7 gap-1" aria-label={tx('Week', 'हप्ता')}>
              {DAYS.map((d, i) => {
                const ps = mine.filter((p) => p.day === i)
                const fest = markers.find((m) => m.day === i && m.kind === 'festival')
                const other = markers.find((m) => m.day === i && m.kind !== 'festival')
                const sel = i === day
                const over = drag?.over === i
                return (
                  <li key={i}>
                    <button type="button" data-cal-day={i} onClick={() => setDay(i)} aria-pressed={sel}
                      aria-label={`${t(d)} ${WEEK_START + i}, ${ps.length} ${tx('posts', 'पोस्ट')}${fest ? `, ${t(fest)}` : ''}`}
                      className={cx('w-full h-[74px] rounded-xl flex flex-col items-center justify-center gap-1 transition-all relative',
                        sel ? 'bg-primary text-white' : 'hover:bg-neutral-soft',
                        over && 'ring-2 ring-primary ring-offset-2 scale-105 bg-primary-soft text-ink')}>
                      <span className={cx('text-[11px] font-semibold', sel && !over ? 'text-white/80' : 'text-ink-2')}>{t(d)}</span>
                      <span className="font-display font-extrabold text-[17px] leading-none">{num(WEEK_START + i)}</span>
                      <span className="flex gap-0.5 h-1.5" aria-hidden="true">
                        {ps.slice(0, 3).map((p) => <span key={p.id} className={cx('h-1.5 w-1.5 rounded-full', STATUS[p.status].dot, sel && !over && 'ring-1 ring-white')} />)}
                      </span>
                      {(fest || other) && (
                        <span className={cx('absolute top-1 right-1 h-2 w-2 rounded-full', fest ? 'bg-brand-tag' : 'bg-ink-2', sel && !over && 'ring-1 ring-white')} aria-hidden="true" />
                      )}
                      {i === TODAY && !sel && <span className="absolute bottom-1 h-0.5 w-4 rounded-full bg-primary" aria-hidden="true" />}
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="mt-2 px-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink-2">
              {Object.entries(STATUS).map(([k, s]) => <span key={k} className="inline-flex items-center gap-1"><span className={cx('h-1.5 w-1.5 rounded-full', s.dot)} />{t(s)}</span>)}
              <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-brand-tag" />{tx('Festival', 'चाड')}</span>
            </div>
          </Card>

          {/* Selected day */}
          <section aria-labelledby="cal-day-h" className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h2 id="cal-day-h" className="font-display text-[16px] font-extrabold">
                {t(DAYS[day])} {num(WEEK_START + day)} {day === TODAY && <span className="text-xs2 font-semibold text-primary ml-1">{tx('Today', 'आज')}</span>}
              </h2>
              <span className="text-xs2 text-ink-2">{dayPosts.length} {tx(dayPosts.length === 1 ? 'post' : 'posts', 'पोस्ट')}</span>
            </div>

            {dayMarkers.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {dayMarkers.map((m) => (
                  <Chip key={m.en} tone={m.kind === 'festival' ? 'brand' : 'neutral'} icon={m.icon}>{t(m)}</Chip>
                ))}
              </div>
            )}

            <div className="rounded-xl bg-[#F5F7FF] border border-primary-soft px-3 py-2 flex items-center gap-2 text-sm2">
              <Icon as={Clock} size={16} className="text-primary shrink-0" />
              <span className="flex-1">{tx('Best time to post today:', 'आज पोस्ट गर्ने राम्रो समय:')} <b>{tx('6:15 PM', 'बेलुका ६:१५')}</b></span>
              <span className="text-[10.5px] text-ink-2">{tx('from your followers', 'फलोअर अनुसार')}</span>
            </div>

            {dayPosts.length > 0 ? (
              <ul className="flex flex-col gap-2" aria-label={tx('Posts this day', 'यो दिनका पोस्ट')}>
                {dayPosts.map((p) => {
                  const s = STATUS[p.status]
                  const isDragging = drag?.id === p.id
                  return (
                    <li key={p.id} className={cx('transition-opacity', isDragging && 'opacity-40')}>
                      <Card className="flex items-stretch">
                        <button type="button" onClick={() => (p.status === 'waiting' ? onOpen(p) : onToast({ text: `${t(p.title)} · ${t(s)}` }))}
                          className="flex-1 min-w-0 flex gap-3 p-3 text-left">
                          <span className="w-[62px] shrink-0">
                            <span className="block font-display font-extrabold text-[14px] leading-tight">{t(p.time).replace(/^(बिहान|दिउँसो|बेलुका) /, '')}</span>
                            <span className="block text-[11px] text-ink-2">{lang === 'ne' ? (t(p.time).match(/^\S+/)?.[0]) : ''}</span>
                          </span>
                          <span className="flex-1 min-w-0">
                            {scope === 'all' && <span className="block mb-1"><BizTag biz={bizById[p.biz]} lang={lang} /></span>}
                            <span className="block text-sm2 font-semibold leading-snug line-clamp-2">{t(p.title)}</span>
                            <span className="mt-1.5 flex flex-wrap items-center gap-1">
                              <Chip tone={s.tone}>{t(s)}</Chip>
                              {p.platforms.map((pl) => <PlatformBadge key={pl} p={pl} />)}
                            </span>
                          </span>
                        </button>
                        <button type="button" onPointerDown={(e) => startDrag(e, p)} aria-label={`${tx('Drag to another day', 'अर्को दिनमा तान्नुहोस्')}: ${t(p.title)}`}
                          className={cx('w-11 shrink-0 grid place-items-center border-l border-line rounded-r-2xl touch-none',
                            p.status === 'posted' ? 'text-ink-2/30 cursor-not-allowed' : 'text-ink-2 cursor-grab active:cursor-grabbing hover:bg-neutral-soft')}>
                          <Icon as={GripVertical} size={20} />
                        </button>
                      </Card>
                    </li>
                  )
                })}
              </ul>
            ) : null}

            {/* Empty slot card */}
            <EmptySlot tx={tx} scope={scope} hasIpo={dayMarkers.some((m) => m.kind === 'ipo')} none={dayPosts.length === 0} onCreate={onCreate} />
            {dayPosts.some((p) => p.status !== 'posted') && (
              <p className="text-[11px] text-ink-2 text-center flex items-center justify-center gap-1"><Icon as={GripVertical} size={12} />{tx('Drag a post onto another day to move it', 'पोस्टलाई अर्को दिनमा तानेर सार्नुहोस्')}</p>
            )}
          </section>

          {/* Content mix */}
          <section aria-labelledby="mix-h">
            <Card className="p-3.5">
              <div className="flex items-center justify-between">
                <h2 id="mix-h" className="font-display font-extrabold text-[15px]">{tx('Content mix this week', 'यो हप्ताको सामग्री')}</h2>
                <span className="text-xs2 text-ink-2">{num(total)} {tx('posts', 'पोस्ट')}</span>
              </div>
              {total > 0 ? (
                <>
                  <div className="mt-2.5 h-3 rounded-full overflow-hidden flex gap-0.5 bg-neutral-soft" role="img"
                    aria-label={counts.map((c) => `${t(c)} ${c.n}`).join(', ')}>
                    {counts.filter((c) => c.n).map((c) => <span key={c.id} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${(c.n / total) * 100}%`, background: c.color }} />)}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs2">
                    {counts.map((c) => (
                      <span key={c.id} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: c.color }} />{t(c)}<b className="ml-auto">{num(c.n)}</b></span>
                    ))}
                  </div>
                  <div className="mt-3 rounded-xl bg-neutral-soft px-3 py-2 flex items-center gap-2 text-sm2">
                    <Icon as={Sparkles} size={16} className="text-primary shrink-0" />
                    <span className="flex-1">{tx(`Only ${low.n} ${low.en.toLowerCase()} post${low.n === 1 ? '' : 's'}. Add one?`, `${t(low)} पोस्ट ${neNum(low.n)} मात्र। एउटा थपौँ?`)}</span>
                    <button type="button" onClick={onCreate} className="h-9 px-2.5 rounded-lg font-semibold text-primary hover:bg-primary-soft">{tx('Add', 'थप्नुहोस्')}</button>
                  </div>
                </>
              ) : (
                <p className="text-sm2 text-ink-2 mt-1">{tx('No posts yet this week.', 'यो हप्ता अहिलेसम्म पोस्ट छैन।')}</p>
              )}
            </Card>
          </section>

          {mine.length === 0 && (
            <Card className="p-4 flex flex-col items-center text-center gap-2">
              <span className="h-14 w-14 rounded-full bg-primary-soft text-primary grid place-items-center"><Icon as={CalendarPlus} size={28} /></span>
              <h3 className="font-display text-h2 font-bold">{tx('Nothing planned this week', 'यो हप्ता केही योजना छैन')}</h3>
              <p className="text-sm2 text-ink-2 max-w-[260px]">{tx('Planner can fill the week with festival, offer and tip posts for you to approve.', 'प्लानरले चाड, अफर र टिप्सका पोस्टले हप्ता भरिदिन्छ, तपाईं स्वीकृत गर्नुहोस्।')}</p>
              <Button icon={Bot} onClick={() => { setPosts(POSTS.map((p) => (p.status === 'posted' ? p : { ...p, status: 'drafting' }))); onToast({ text: tx('Planner is drafting this week’s posts', 'प्लानरले यो हप्ताका पोस्ट बनाउँदैछ') }) }}>
                {tx('Let Planner fill this week', 'प्लानरलाई हप्ता भर्न दिनुहोस्')}
              </Button>
            </Card>
          )}
        </>
      ) : (
        <MonthView tx={tx} t={t} num={num} mine={mine} markers={markers} onPick={(i) => { setDay(i); setView('week') }} />
      )}

      {/* drag ghost */}
      {drag && dragged && (
        <div className="absolute z-40 pointer-events-none -translate-x-1/2 -translate-y-1/2" style={{ left: drag.x, top: drag.y }} aria-hidden="true">
          <div className="max-w-[240px] rounded-xl bg-surface shadow-sheet border border-primary/30 px-3 py-2 rotate-[-2deg]">
            <p className="text-sm2 font-semibold truncate">{t(dragged.title)}</p>
            <p className="text-[11px] text-primary font-semibold">
              {drag.over != null ? `→ ${t(DAYS[drag.over])} ${num(WEEK_START + drag.over)} · ${t(dragged.time)}` : tx('Drop on a day above', 'माथिको दिनमा छोड्नुहोस्')}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

/* ================= pieces ================= */

function EmptySlot({ tx, scope, hasIpo, none, onCreate }) {
  if (hasIpo && (scope === 'ipo' || scope === 'all')) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-line p-3.5 flex gap-3 items-start">
        <span className="h-10 w-10 rounded-xl bg-success-soft text-success grid place-items-center shrink-0"><Icon as={Bot} size={20} /></span>
        <div className="flex-1">
          <p className="text-sm2 font-semibold">{tx('Result day? The post is added on its own.', 'नतिजाको दिन? पोस्ट आफैँ थपिन्छ।')}</p>
          <p className="text-xs2 text-ink-2 mt-0.5">{tx('Planner adds IPO open, last-day and result posts. You still approve each one.', 'प्लानरले IPO खुल्ने, अन्तिम दिन र नतिजाका पोस्ट थप्छ। तपाईंले हरेक स्वीकृत गर्नुहुन्छ।')}</p>
        </div>
      </div>
    )
  }
  return (
    <button type="button" onClick={onCreate}
      className={cx('rounded-2xl border-2 border-dashed border-line text-primary font-semibold text-sm2 flex items-center justify-center gap-2 hover:border-primary/50 hover:bg-primary-soft/40 transition-colors', none ? 'h-24' : 'h-12')}>
      <Icon as={Plus} size={18} />{none ? tx('Nothing this day · Add post', 'यो दिन केही छैन · पोस्ट थप्नुहोस्') : tx('Add post', 'पोस्ट थप्नुहोस्')}
    </button>
  )
}

function MonthView({ tx, t, num, mine, markers, onPick }) {
  // 30-day sample month; the sample week (12–18) holds the real posts, other days show light sample dots
  const offset = 3 // month starts on Wed, so the sample week 12–18 runs Sun–Sat
  const cells = [...Array(35)].map((_, i) => i - offset + 1)
  const filler = (d) => (d % 4 === 0 ? ['posted'] : d % 7 === 2 ? ['approved', 'posted'] : d % 5 === 1 ? ['posted'] : [])
  return (
    <Card className="p-3">
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-ink-2 mb-1">
        {DAYS.map((d) => <span key={d.en}>{t(d)}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d < 1 || d > 30) return <span key={i} />
          const wi = d - WEEK_START
          const inWeek = wi >= 0 && wi < 7
          const statuses = inWeek ? mine.filter((p) => p.day === wi).map((p) => p.status) : filler(d)
          const fest = inWeek && markers.some((m) => m.day === wi && m.kind === 'festival')
          const today = wi === TODAY
          return (
            <button key={i} type="button" onClick={() => (inWeek ? onPick(wi) : null)} disabled={!inWeek}
              aria-label={`${d}${fest ? ', festival' : ''}, ${statuses.length} posts`}
              className={cx('h-12 rounded-lg flex flex-col items-center justify-center gap-1 relative',
                inWeek ? 'bg-primary-soft/50 hover:bg-primary-soft' : 'opacity-70',
                today && 'ring-2 ring-primary')}>
              <span className={cx('text-sm2 font-semibold', fest && 'text-brand-tag')}>{num(d)}</span>
              <span className="flex gap-0.5 h-1.5">{statuses.slice(0, 3).map((s, j) => <span key={j} className={cx('h-1.5 w-1.5 rounded-full', STATUS[s].dot)} />)}</span>
              {fest && <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-brand-tag" />}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-xs2 text-ink-2 flex items-center gap-1.5"><Icon as={Check} size={13} />{tx('Tap a day in the highlighted week to open it', 'खोल्न रङ लागेको हप्ताको दिन थिच्नुहोस्')}</p>
      <div className="mt-3 rounded-xl bg-neutral-soft px-3 py-2 text-xs2 text-ink-2 flex flex-wrap gap-x-3 gap-y-1">
        <span className="font-semibold text-ink">{tx('Coming up:', 'आउँदै:')}</span>
        <span>{tx('Dashain', 'दशैँ')}</span><span>{tx('Tihar', 'तिहार')}</span><span>{tx('Chhath', 'छठ')}</span>
        <span>{tx('Nepali New Year', 'नयाँ वर्ष')}</span><span>{tx('Shrawan 1', 'साउन १')}</span>
      </div>
    </Card>
  )
}

function CalSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading">
      <div className="flex justify-between"><Skeleton className="h-8 w-32" /><Skeleton className="h-11 w-[150px] rounded-xl" /></div>
      <Skeleton className="h-[104px] rounded-2xl" />
      <Skeleton className="h-6 w-40" />
      {[0, 1, 2].map((i) => <Skeleton key={i} className="h-[84px] rounded-2xl" />)}
    </div>
  )
}

function toMin(s) {
  const m = s.match(/(\d+):(\d+)\s*(AM|PM)/)
  if (!m) return 0
  let h = +m[1] % 12
  if (m[3] === 'PM') h += 12
  return h * 60 + +m[2]
}
