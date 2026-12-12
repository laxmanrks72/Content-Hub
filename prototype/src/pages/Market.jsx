// Business mode — Market (IPO Nepal) and Ideas (other businesses), spec §6.7.
// Rendered inside Home's scroll area. Market: Upcoming · Open · Results with company cards.
// Ideas: Seasonal · Products/App features · Tips with idea cards and "+ Add your own idea".
import { useState } from 'react'
import {
  ShieldCheck, RefreshCw, TriangleAlert, Sparkles, Mic, Plus, X, CalendarDays, Lightbulb, WifiOff, Eye, Wand2, Send,
} from 'lucide-react'
import { BizTag, Button, Card, Chip, Icon, Segmented, Skeleton } from '../components/ui.jsx'
import { T, bizById } from '../data.js'

const cx = (...c) => c.filter(Boolean).join(' ')
const NE_DIGITS = '०१२३४५६७८९'
const neNum = (n) => String(n).replace(/\d/g, (d) => NE_DIGITS[d])

/* ======================= sample data (placeholders only) ======================= */

const TYPE = {
  IPO: { en: 'IPO', ne: 'IPO', why: { en: 'First public issue', ne: 'पहिलो सार्वजनिक निष्कासन' }, cls: 'bg-[#E9EDFB] text-[#1E2F7A]' },
  FPO: { en: 'FPO', ne: 'FPO', why: { en: 'Further public issue', ne: 'थप सार्वजनिक निष्कासन' }, cls: 'bg-[#E3F4EC] text-[#0E5E43]' },
  RES: { en: 'RES', ne: 'RES', why: { en: 'Reserved for locals / migrant workers', ne: 'स्थानीय / वैदेशिक रोजगारीका लागि' }, cls: 'bg-[#FFF1DC] text-[#7A4A00]' },
}
const POST = {
  none: { tone: 'neutral', en: 'No post yet', ne: 'पोस्ट छैन' },
  drafting: { tone: 'drafting', en: 'Drafting', ne: 'बन्दैछ' },
  waiting: { tone: 'waiting', en: 'Waiting for you', ne: 'तपाईंलाई पर्खँदै' },
  approved: { tone: 'approved', en: 'Approved', ne: 'स्वीकृत' },
  posted: { tone: 'posted', en: 'Posted', ne: 'पोस्ट भयो' },
}
const d = (en, ne) => ({ en, ne })

const ISSUES = [
  { id: 'm1', tab: 'open', type: 'IPO', name: d('[Company] Hydropower Ltd.', '[Company] हाइड्रोपावर लि.'), sector: d('Hydropower', 'जलविद्युत'),
    grid: [[d('Opens', 'खुल्ने'), d('[Date]', '[Date]')], [d('Closes', 'बन्द'), d('[Date] · 2 days left', '[Date] · २ दिन बाँकी')], [d('Units', 'कित्ता'), d('[X] units', '[X] कित्ता')], [d('Min – max', 'न्यूनतम – अधिकतम'), d('10 – [X]', '१० – [X]')]],
    post: 'waiting', urgent: true },
  { id: 'm2', tab: 'open', type: 'RES', name: d('[Company] Solar Power', '[Company] सोलार पावर'), sector: d('Locals of [District]', '[District] का स्थानीय'),
    grid: [[d('Opens', 'खुल्ने'), d('[Date]', '[Date]')], [d('Closes', 'बन्द'), d('[Date] · 4 days left', '[Date] · ४ दिन बाँकी')], [d('Units', 'कित्ता'), d('[X] units', '[X] कित्ता')], [d('Min – max', 'न्यूनतम – अधिकतम'), d('10 – [X]', '१० – [X]')]],
    post: 'posted' },
  { id: 'm3', tab: 'upcoming', type: 'IPO', name: d('[Company] Laghubitta', '[Company] लघुवित्त'), sector: d('Microfinance', 'लघुवित्त'),
    grid: [[d('Opens', 'खुल्ने'), d('[Date] · in 3 days', '[Date] · ३ दिनमा')], [d('Closes', 'बन्द'), d('[Date]', '[Date]')], [d('Units', 'कित्ता'), d('[X] units', '[X] कित्ता')], [d('Issue manager', 'निष्कासन प्रबन्धक'), d('[Capital]', '[Capital]')]],
    post: 'none' },
  { id: 'm4', tab: 'upcoming', type: 'FPO', name: d('[Company] Life Insurance', '[Company] लाइफ इन्स्योरेन्स'), sector: d('Life insurance', 'जीवन बीमा'),
    grid: [[d('Opens', 'खुल्ने'), d('[Date] · in 9 days', '[Date] · ९ दिनमा')], [d('Closes', 'बन्द'), d('[Date]', '[Date]')], [d('Units', 'कित्ता'), d('[X] units', '[X] कित्ता')], [d('Price', 'मूल्य'), d('Rs. [X]', 'रु. [X]')]],
    post: 'drafting' },
  { id: 'm5', tab: 'results', type: 'IPO', name: d('[Company] Hydro Energy', '[Company] हाइड्रो इनर्जी'), sector: d('Hydropower', 'जलविद्युत'),
    grid: [[d('Result', 'नतिजा'), d('Today · [Time]', 'आज · [Time]')], [d('Applied', 'आवेदन'), d('[X] lakh people', '[X] लाख जना')], [d('Got shares', 'पर्‍यो'), d('[X] people', '[X] जना')], [d('Each got', 'प्रति व्यक्ति'), d('10 units', '१० कित्ता')]],
    post: 'none', urgent: true },
  { id: 'm6', tab: 'results', type: 'RES', name: d('[Company] Hydropower (locals)', '[Company] हाइड्रोपावर (स्थानीय)'), sector: d('Locals of [District]', '[District] का स्थानीय'),
    grid: [[d('Result', 'नतिजा'), d('[Date]', '[Date]')], [d('Applied', 'आवेदन'), d('[X] people', '[X] जना')], [d('Got shares', 'पर्‍यो'), d('[X] people', '[X] जना')], [d('Each got', 'प्रति व्यक्ति'), d('10 units', '१० कित्ता')]],
    post: 'posted' },
]

const IDEAS = {
  tara: {
    seasonal: [
      ['Dashain glow package', 'दशैँ ग्लो प्याकेज', 'Dashain is 4 days away. Offer posts got 2× saves last year.', 'दशैँ ४ दिनमा। गत वर्ष अफर पोस्ट दोब्बर सेभ भए।', 'Carousel', 'क्यारोसेल'],
      ['Tihar mehendi slots', 'तिहार मेहेन्दी स्लट', 'Tihar bookings start early. Post slot times 2 weeks ahead.', 'तिहारको बुकिङ छिट्टै सुरु हुन्छ। २ हप्ता अघि समय राख्नुहोस्।', 'Story', 'स्टोरी'],
    ],
    product: [
      ['Before / after: keratin', 'अघि / पछि: केराटिन', 'Your before/after Reels get the most shares.', 'तपाईंका अघि/पछि रिल सबैभन्दा धेरै सेयर हुन्छन्।', 'Reel', 'रिल'],
      ['Meet the team: [Name]', 'टिम चिन्नुहोस्: [Name]', 'Faces build trust. You have not posted the team in 30 days.', 'अनुहारले भरोसा बढाउँछ। ३० दिनदेखि टिम पोस्ट भएको छैन।', 'Single image', 'एक फोटो'],
    ],
    tips: [
      ['3 winter skin tips', 'जाडोमा छालाका ३ टिप', 'Tips posts are only 1 of 6 this week.', 'यो हप्ता ६ मध्ये टिप्स १ मात्र।', 'Carousel', 'क्यारोसेल'],
    ],
  },
  ipo: {
    seasonal: [['Fiscal year-end: dividend checklist', 'आर्थिक वर्ष अन्त्य: लाभांश सूची', 'Many AGMs come this month. People search for book-close dates.', 'यो महिना धेरै AGM हुन्छन्। मान्छेले बुक क्लोज खोज्छन्।', 'Carousel', 'क्यारोसेल']],
    product: [['How to check your result in Mero Share', 'मेरो सेयरमा नतिजा कसरी हेर्ने', 'Asked 18 times in comments this week.', 'यो हप्ता कमेन्टमा १८ पटक सोधियो।', 'Reel', 'रिल']],
    tips: [['ASBA: 3 common mistakes', 'ASBA: ३ सामान्य गल्ती', 'Your how-to Reels keep viewers the longest.', 'तपाईंका कसरी-गर्ने रिल सबैभन्दा लामो हेरिन्छन्।', 'Reel', 'रिल']],
  },
  expense: {
    seasonal: [['Dashain budget planner', 'दशैँ बजेट योजना', 'Spending peaks before Dashain. Budget posts got 3× saves.', 'दशैँ अघि खर्च बढ्छ। बजेट पोस्ट तेब्बर सेभ भए।', 'Carousel', 'क्यारोसेल']],
    product: [
      ['New: export to PDF', 'नयाँ: PDF मा निकाल्नुहोस्', 'This feature shipped last week and nobody knows yet.', 'यो सुविधा गत हप्ता आयो, धेरैलाई थाहा छैन।', 'Reel', 'रिल'],
      ['Daily reminder setting', 'दैनिक रिमाइन्डर सेटिङ', 'Users who turn on reminders stay 2× longer.', 'रिमाइन्डर खोल्ने प्रयोगकर्ता दोब्बर टिक्छन्।', 'Story', 'स्टोरी'],
    ],
    tips: [['Salary day: 50/30/20 rule', 'तलबको दिन: ५०/३०/२० नियम', 'Salary day is on Friday.', 'शुक्रबार तलबको दिन।', 'Single image', 'एक फोटो']],
  },
  hariyali: {
    seasonal: [['Winter vegetables are here', 'जाडोका तरकारी आए', 'Cauliflower and peas are in season now.', 'काउली र केराउको मौसम सुरु भयो।', 'Single image', 'एक फोटो']],
    product: [['Fresh eggs: home delivery', 'ताजा अण्डा: घरमै', 'Viber orders doubled when you posted prices.', 'मूल्य राख्दा Viber अर्डर दोब्बर भयो।', 'Single image', 'एक फोटो']],
    tips: [['How to keep tomatoes fresh', 'गोलभेडा ताजा राख्ने तरिका', 'Short tips are shared most in your Viber group.', 'छोटो टिप्स Viber समूहमा धेरै सेयर हुन्छन्।', 'Reel', 'रिल']],
  },
}
const IDEA_TYPE = { seasonal: 'Seasonal', product: 'Products', tips: 'Tips' }
const toIdea = (biz, tab, a, i) => ({
  id: `${biz}-${tab}-${i}`, biz, tab, title: d(a[0], a[1]), why: d(a[2], a[3]), format: d(a[4], a[5]),
})
const ALL_IDEAS = Object.entries(IDEAS).flatMap(([biz, tabs]) => Object.entries(tabs).flatMap(([tab, list]) => list.map((a, i) => toIdea(biz, tab, a, i))))

/* ======================= Market (IPO Nepal) ======================= */

export function Market({ lang, phase, doneIds = [], onOpen, onSend, onToast, onRetry, onCalendar }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const num = (n) => (lang === 'en' ? n : neNum(n))
  const offline = phase === 'offline'
  const [tab, setTab] = useState('open')
  const [posts, setPosts] = useState(() => Object.fromEntries(ISSUES.map((i) => [i.id, i.post])))
  const [checking, setChecking] = useState(false)
  const [checkedAgo, setCheckedAgo] = useState(d('2 h ago', '२ घण्टा अघि'))

  if (phase === 'loading') return <ListSkeleton tabs />
  if (phase === 'error') return <ErrorCard tx={tx} t={t} onRetry={onRetry} title={tx('Could not load IPO data', 'IPO जानकारी लोड भएन')} />

  const list = ISSUES.filter((i) => i.tab === tab)
  const count = (k) => ISSUES.filter((i) => i.tab === k).length

  const make = (i) => {
    if (offline) { onToast({ text: tx('Making a post needs internet', 'पोस्ट बनाउन इन्टरनेट चाहिन्छ') }); return }
    if (phase === 'limit') { onToast({ text: tx('Monthly post limit reached', 'यो महिनाको पोस्ट सीमा पुग्यो') }); return }
    setPosts((p) => ({ ...p, [i.id]: 'waiting' }))
    onSend([draftFor(i)])
  }
  const draftFor = (i) => {
    const result = i.tab === 'results'
    return {
      id: i.id, biz: 'ipo', urgent: i.urgent, due: d('Today 6:00 PM', 'आज बेलुका ६:००'),
      title: result ? d(`${i.name.en} result: did you get it?`, `${i.name.ne} नतिजा: पर्‍यो कि परेन?`) : d(`${i.name.en} ${i.type} — how to apply`, `${i.name.ne} ${i.type} — कसरी भर्ने`),
      headline: result ? d('Result out', 'नतिजा आयो') : d(`${i.type} ${i.tab === 'open' ? 'open now' : 'coming soon'}`, `${i.type} ${i.tab === 'open' ? 'खुला छ' : 'आउँदैछ'}`),
      platforms: ['FB', 'TT', 'YT'], format: d('Carousel · 5 slides', 'क्यारोसेल · ५ स्लाइड'),
      caption: result
        ? d(`${i.name.en} result is out. Check yours in Mero Share with your BOID. This is not investment advice.`, `${i.name.ne} को नतिजा आयो। मेरो सेयरमा BOID राखेर हेर्नुहोस्। यो लगानी सल्लाह होइन।`)
        : d(`${i.name.en} ${i.type} opens on [Date] and closes on [Date]. Minimum 10 units. Apply through ASBA or Mero Share. This is not investment advice.`, `${i.name.ne} को ${i.type} [Date] मा खुल्छ, [Date] मा बन्द हुन्छ। न्यूनतम १० कित्ता। ASBA वा मेरो सेयरबाट भर्नुहोस्। यो लगानी सल्लाह होइन।`),
    }
  }
  const recheck = () => {
    if (offline) { onToast({ text: tx('Can’t check while offline', 'अफलाइनमा जाँच्न मिल्दैन') }); return }
    setChecking(true)
    setTimeout(() => { setChecking(false); setCheckedAgo(d('just now', 'भर्खरै')); onToast({ text: tx('All dates match the sources', 'सबै मिति स्रोतसँग मिल्छ') }) }, 1100)
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHead title={tx('Market', 'बजार')} sub={tx('IPO, FPO and reserved shares', 'IPO, FPO र आरक्षित सेयर')}
        action={<HeadLink icon={CalendarDays} onClick={onCalendar}>{tx('Calendar', 'पात्रो')}</HeadLink>} />

      <Segmented label={tx('Issues', 'निष्कासन')} value={tab} onChange={setTab} options={[
        { id: 'upcoming', label: tx('Upcoming', 'आउँदै'), count: count('upcoming') },
        { id: 'open', label: tx('Open', 'खुला'), count: count('open') },
        { id: 'results', label: tx('Results', 'नतिजा'), count: count('results') },
      ]} />

      {offline && <OfflineNote tx={tx} text={tx('Showing dates saved 2 h ago. Posts can’t be made offline.', '२ घण्टा अघि सेभ गरिएका मिति। अफलाइनमा पोस्ट बन्दैन।')} />}

      <ul className="flex flex-col gap-3" aria-label={tx('Companies', 'कम्पनी')}>
        {list.map((i, n) => {
          const st = posts[i.id] === 'waiting' && doneIds.includes(i.id) ? 'approved' : posts[i.id]
          const s = POST[st]
          const ty = TYPE[i.type]
          return (
            <li key={i.id} className="animate-row-in" style={{ animationDelay: `${n * 40}ms` }}>
              <Card className="p-3.5">
                <div className="flex items-start gap-2.5">
                  <span title={t(ty.why)} className={cx('h-7 px-2 rounded-lg grid place-items-center text-[11px] font-extrabold tracking-wide shrink-0', ty.cls)}>{i.type}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-extrabold text-[15px] leading-snug">{t(i.name)}</h3>
                    <p className="text-xs2 text-ink-2">{t(i.sector)} · {t(ty.why)}</p>
                  </div>
                  {i.urgent && <Chip tone="needsYou">{tab === 'results' ? tx('Today', 'आज') : tx('Closing', 'बन्द हुँदै')}</Chip>}
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-px rounded-xl overflow-hidden bg-line border border-line">
                  {i.grid.map(([k, v]) => (
                    <div key={k.en} className="bg-surface px-2.5 py-2">
                      <dt className="text-[11px] text-ink-2">{t(k)}</dt>
                      <dd className="text-sm2 font-semibold truncate">{t(v)}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-3 flex items-center gap-2">
                  <Chip tone={s.tone}>{t(s)}</Chip>
                  <span className="flex-1" />
                  {st === 'waiting' ? (
                    <Button size="compact" icon={Eye} onClick={() => onOpen(draftFor(i))}>{tx('Review post', 'पोस्ट हेर्नुहोस्')}</Button>
                  ) : st === 'none' ? (
                    <Button size="compact" icon={Wand2} disabled={offline} onClick={() => make(i)}>{tx('Make post now', 'अहिले पोस्ट बनाउनुहोस्')}</Button>
                  ) : st === 'drafting' ? (
                    <span className="text-xs2 text-ink-2 flex items-center gap-1"><Icon as={Sparkles} size={14} className="text-primary motion-safe:animate-pulse" />{tx('Ready in ~2 min', '~२ मिनेटमा तयार')}</span>
                  ) : (
                    <span className="text-xs2 text-ink-2">{tx('Nothing to do', 'केही गर्नु छैन')}</span>
                  )}
                </div>
              </Card>
            </li>
          )
        })}
      </ul>

      <div className="rounded-xl bg-success-soft/60 border border-success/20 px-3 py-2.5 flex items-start gap-2 text-xs2">
        <Icon as={ShieldCheck} size={18} className="text-success shrink-0 mt-px" />
        <p className="flex-1 leading-relaxed">
          <b className="text-sm2">{tx('Dates checked with 2 sources', 'मिति २ स्रोतसँग जाँचियो')}</b><br />
          {tx('SEBON notice and the issue manager · checked', 'SEBON सूचना र निष्कासन प्रबन्धक · जाँचेको')} {t(checkedAgo)}. {tx('Posts never say “buy” or promise profit.', 'पोस्टले कहिल्यै “किन्नुहोस्” वा नाफाको वाचा गर्दैन।')}
        </p>
        <button type="button" onClick={recheck} disabled={checking} aria-label={tx('Check again', 'फेरि जाँच्नुहोस्')}
          className="h-9 w-9 -mr-1 -mt-1 rounded-lg grid place-items-center text-success hover:bg-success-soft disabled:opacity-60">
          <Icon as={RefreshCw} size={16} className={checking ? 'animate-spin' : ''} />
        </button>
      </div>
      <p className="text-[11px] text-ink-2 text-center">{num(ISSUES.length)} {tx('sample issues · names and dates are placeholders', 'नमुना निष्कासन · नाम र मिति नमुना हुन्')}</p>
    </div>
  )
}

/* ======================= Ideas (other businesses) ======================= */

export function Ideas({ lang, phase, scope, onSend, onToast, onRetry, onCalendar }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const offline = phase === 'offline'
  const isApp = scope === 'expense'
  const [tab, setTab] = useState('seasonal')
  const [ideas, setIdeas] = useState(phase === 'empty' ? [] : ALL_IDEAS)
  const [adding, setAdding] = useState(false)
  const [text, setText] = useState('')
  const [listening, setListening] = useState(false)

  if (phase === 'loading') return <ListSkeleton tabs />
  if (phase === 'error') return <ErrorCard tx={tx} t={t} onRetry={onRetry} title={tx('Could not load ideas', 'आइडिया लोड भएन')} />

  const mine = ideas.filter((i) => (scope === 'all' ? i.biz !== 'ipo' : i.biz === scope))
  const list = mine.filter((i) => i.tab === tab)
  const count = (k) => mine.filter((i) => i.tab === k).length

  const remove = (idea) => setIdeas((xs) => xs.filter((x) => x.id !== idea.id))
  const restore = (idea) => setIdeas((xs) => (xs.some((x) => x.id === idea.id) ? xs : [idea, ...xs]))
  const make = (idea) => {
    if (offline) { onToast({ text: tx('Making a post needs internet', 'पोस्ट बनाउन इन्टरनेट चाहिन्छ') }); return }
    if (phase === 'limit') { onToast({ text: tx('Monthly post limit reached', 'यो महिनाको पोस्ट सीमा पुग्यो') }); return }
    remove(idea)
    onSend([{
      biz: idea.biz, title: idea.title, headline: idea.title, platforms: bizById[idea.biz].platforms || ['FB', 'IG'],
      format: d(`${idea.format.en} · AI draft`, `${idea.format.ne} · AI ड्राफ्ट`),
      caption: d(`${idea.title.en}. (AI draft from an idea)`, `${idea.title.ne}। (आइडियाबाट AI ड्राफ्ट)`),
    }])
  }
  const notNow = (idea) => {
    remove(idea)
    onToast({ text: tx('Hidden for 2 weeks', '२ हप्ताका लागि लुकाइयो'), undo: () => restore(idea) })
  }
  const listen = () => {
    setListening(true)
    setTimeout(() => {
      setListening(false)
      setText(tx(
        { tara: 'Free hair wash with every haircut this week', expense: 'Show how to split bills with friends', hariyali: 'Organic spinach, Rs. [X] per bundle' }[scope] || 'Weekend special offer',
        { tara: 'यो हप्ता हरेक कपाल काट्दा कपाल धुने निःशुल्क', expense: 'साथीसँग बिल कसरी बाँड्ने देखाउनुहोस्', hariyali: 'अर्गानिक पालुङ्गो, रु. [X] प्रति मुठा' }[scope] || 'सप्ताहान्त विशेष अफर',
      ))
    }, 1300)
  }
  const addOwn = () => {
    if (!text.trim()) return
    const biz = scope === 'all' ? 'tara' : scope
    const idea = { id: `own-${Date.now()}`, biz, tab, title: d(text.trim(), text.trim()), why: d('Your idea', 'तपाईंको आइडिया'), format: d('AI picks', 'AI ले छान्छ'), own: true }
    setIdeas((xs) => [idea, ...xs])
    setText(''); setAdding(false)
    onToast({ text: tx('Idea saved', 'आइडिया सेभ भयो') })
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHead title={tx('Ideas', 'आइडिया')} sub={tx('Picked from your season, products and followers', 'तपाईंको मौसम, सामान र फलोअर अनुसार')}
        action={<HeadLink icon={CalendarDays} onClick={onCalendar}>{tx('Calendar', 'पात्रो')}</HeadLink>} />

      <Segmented label={tx('Idea type', 'आइडियाको प्रकार')} value={tab} onChange={setTab} options={[
        { id: 'seasonal', label: tx('Seasonal', 'मौसमी'), count: count('seasonal') },
        { id: 'product', label: isApp ? tx('App features', 'एप सुविधा') : tx('Products', 'सामान/सेवा'), count: count('product') },
        { id: 'tips', label: tx('Tips', 'टिप्स'), count: count('tips') },
      ]} />

      {offline && <OfflineNote tx={tx} text={tx('Ideas saved earlier. Making a post needs internet.', 'पहिले सेभ गरिएका आइडिया। पोस्ट बनाउन इन्टरनेट चाहिन्छ।')} />}

      {list.length > 0 ? (
        <ul className="flex flex-col gap-3" aria-label={tx('Ideas', 'आइडिया')}>
          {list.map((idea, n) => (
            <li key={idea.id} className="animate-row-in" style={{ animationDelay: `${n * 40}ms` }}>
              <Card className="p-3.5">
                <div className="flex items-start gap-2.5">
                  <span className="h-9 w-9 rounded-xl bg-[#FFF6DD] text-[#9A6A00] grid place-items-center shrink-0"><Icon as={Lightbulb} size={18} /></span>
                  <div className="flex-1 min-w-0">
                    {scope === 'all' && <span className="block mb-1"><BizTag biz={bizById[idea.biz]} lang={lang} /></span>}
                    <h3 className="font-display font-extrabold text-[15px] leading-snug">{t(idea.title)}</h3>
                    <p className="mt-1 text-xs2 text-ink-2 flex items-start gap-1">
                      <Icon as={idea.own ? Mic : Sparkles} size={13} className="text-primary shrink-0 mt-0.5" />
                      <span><span className="sr-only">{tx('Why:', 'किन:')} </span>{t(idea.why)}</span>
                    </p>
                  </div>
                  <Chip tone="neutral" className="shrink-0">{t(idea.format)}</Chip>
                </div>
                <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                  <Button size="compact" icon={Wand2} disabled={offline} onClick={() => make(idea)}>{tx('Make this post', 'यो पोस्ट बनाउनुहोस्')}</Button>
                  <Button size="compact" variant="ghost" onClick={() => notNow(idea)}>{tx('Not now', 'अहिले होइन')}</Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <Card className="p-5 flex flex-col items-center text-center gap-2">
          <span className="h-14 w-14 rounded-full bg-[#FFF6DD] text-[#9A6A00] grid place-items-center"><Icon as={Lightbulb} size={26} /></span>
          <h3 className="font-display text-h2 font-bold">{tx('No ideas here right now', 'अहिले यहाँ आइडिया छैन')}</h3>
          <p className="text-sm2 text-ink-2 max-w-[260px]">{tx('New ideas come every Sunday. Add your own below.', 'हरेक आइतबार नयाँ आइडिया आउँछ। तल आफ्नै थप्नुहोस्।')}</p>
        </Card>
      )}

      {adding ? (
        <Card className="p-3.5 flex flex-col gap-2.5">
          <label htmlFor="own-idea" className="text-sm2 font-semibold">{tx('Your idea', 'तपाईंको आइडिया')}</label>
          <div className="flex gap-2">
            <input id="own-idea" value={text} onChange={(e) => setText(e.target.value)} autoFocus
              placeholder={listening ? tx('Listening…', 'सुन्दैछ…') : tx('Type or tap the mic', 'लेख्नुहोस् वा माइक थिच्नुहोस्')}
              className="flex-1 min-w-0 h-12 px-3 rounded-xl border border-line bg-surface text-body focus:outline-none focus:ring-2 focus:ring-primary" />
            <button type="button" onClick={listen} aria-label={tx('Say your idea', 'आइडिया बोल्नुहोस्')} aria-pressed={listening}
              className={cx('h-12 w-12 rounded-xl grid place-items-center shrink-0 transition-colors', listening ? 'bg-danger text-white motion-safe:animate-pulse' : 'bg-primary-soft text-primary hover:bg-primary/15')}>
              <Icon as={Mic} size={20} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" size="compact" icon={X} onClick={() => { setAdding(false); setText('') }}>{tx('Cancel', 'रद्द')}</Button>
            <Button size="compact" icon={Send} disabled={!text.trim()} onClick={addOwn}>{tx('Save idea', 'सेभ गर्नुहोस्')}</Button>
          </div>
        </Card>
      ) : (
        <button type="button" onClick={() => setAdding(true)}
          className="h-14 rounded-2xl border-2 border-dashed border-line text-primary font-semibold text-sm2 flex items-center justify-center gap-2 hover:border-primary/50 hover:bg-primary-soft/40 transition-colors">
          <Icon as={Plus} size={18} />{tx('Add your own idea', 'आफ्नै आइडिया थप्नुहोस्')}
          <span className="inline-flex items-center gap-1 text-ink-2 font-normal">· <Icon as={Mic} size={14} />{tx('voice too', 'बोलेर पनि')}</span>
        </button>
      )}
    </div>
  )
}

/* ======================= shared pieces ======================= */

function PageHead({ title, sub, action }) {
  return (
    <div className="flex items-end justify-between gap-2">
      <div className="min-w-0">
        <h1 className="font-display text-h1 font-extrabold leading-tight">{title}</h1>
        <p className="text-xs2 text-ink-2">{sub}</p>
      </div>
      {action}
    </div>
  )
}

export function HeadLink({ icon, onClick, children }) {
  return (
    <button type="button" onClick={onClick}
      className="h-10 px-3 rounded-xl border border-line bg-surface text-sm2 font-semibold text-ink flex items-center gap-1.5 hover:bg-neutral-soft shrink-0">
      <Icon as={icon} size={16} className="text-primary" />{children}
    </button>
  )
}

function OfflineNote({ text }) {
  return (
    <div className="rounded-xl bg-warn-soft px-3 py-2 flex items-center gap-2 text-xs2 text-warn">
      <Icon as={WifiOff} size={16} className="shrink-0" />{text}
    </div>
  )
}

function ErrorCard({ t, onRetry, title }) {
  return (
    <Card className="mt-6 p-2">
      <div className="flex flex-col items-center text-center px-6 py-8 gap-3">
        <span className="h-16 w-16 rounded-full bg-danger-soft text-danger grid place-items-center"><Icon as={TriangleAlert} size={30} /></span>
        <h2 className="font-display text-h2 font-bold">{title}</h2>
        <p className="text-sm2 text-ink-2">{t(T.errorSub)}</p>
        <Button icon={RefreshCw} onClick={onRetry}>{t(T.retry)}</Button>
      </div>
    </Card>
  )
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-11 rounded-xl" />
      {[0, 1, 2].map((i) => <Skeleton key={i} className="h-[170px] rounded-2xl" />)}
    </div>
  )
}

