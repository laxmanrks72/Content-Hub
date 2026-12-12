// Business mode — Review / Editor (spec §6.4)
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, Check, CircleCheck, CircleX, Info, Clock, CalendarClock, History, LayoutTemplate, Palette, Type, Crop,
  Undo2, Sparkles, ShieldCheck, Users, WifiOff, PenLine, X, Plus, Heart, MessageCircle, Send, Bookmark, ThumbsUp,
  Share2, Music2, Eraser, Zap, CircleAlert,
} from 'lucide-react'
import { Avatar, Button, Chip, Icon, IconButton, PlatformBadge, Segmented, Sheet, SheetRow, Skeleton, Toast } from '../components/ui.jsx'
import { PostCanvas } from '../components/PostCanvas.jsx'
import { bizById } from '../data.js'
import { BIZ_COPY, PHOTO_KIND } from '../data-create.js'

const cx = (...c) => c.filter(Boolean).join(' ')

const PLATFORMS = [
  { id: 'fb', name: 'Facebook', short: 'FB', ratio: '1:1', w: 272, h: 272 },
  { id: 'ig', name: 'Instagram', short: 'IG', ratio: '4:5', w: 252, h: 315 },
  { id: 'tt', name: 'TikTok', short: 'TT', ratio: '9:16', w: 196, h: 348 },
  { id: 'story', name: 'Story', short: 'Story', ratio: '9:16', w: 196, h: 348 },
]
const LIMITS = { FB: 63206, IG: 2200, TT: 2200, YT: 5000, Viber: 7000 }
const DAYS = [{ en: 'Today', ne: 'आज' }, { en: 'Tomorrow', ne: 'भोलि' }, { en: 'Sat', ne: 'शनिबार' }]
const TIMES = [{ en: '10:00 AM', ne: 'बिहान १०:००' }, { en: '1:00 PM', ne: 'दिउँसो १:००' }, { en: '5:30 PM', ne: 'बेलुका ५:३०' }, { en: '6:15 PM', ne: 'बेलुका ६:१५' }]
const BEST = 3
const LAYOUTS = ['frame', 'split', 'full']

const FIXES = [
  { id: 'shorter', en: 'Shorter', ne: 'छोटो बनाऊ', note: { en: 'Caption made shorter, as you asked', ne: 'क्याप्सन छोटो बनाइयो, तपाईंले भनेजस्तै' } },
  { id: 'fun', en: 'More fun', ne: 'अझ रमाइलो', note: { en: 'Made more fun', ne: 'अझ रमाइलो बनाइयो' } },
  { id: 'formal', en: 'Formal', ne: 'Formal', note: { en: 'Made formal', ne: 'औपचारिक बनाइयो' } },
  { id: 'price', en: 'Add price', ne: 'मूल्य थप', note: { en: 'Price added', ne: 'मूल्य थपियो' } },
  { id: 'english', en: 'Add Nepali too', ne: 'अंग्रेजीमा पनि', note: { en: 'Both languages in caption', ne: 'नेपाली र अंग्रेजी दुवै थपियो' } },
]

const firstSentence = (s) => { const m = s.match(/^[^.।!?]+[.।!?]/); return m ? m[0] : s }

export default function Editor({ lang, item, scenario = 'default', onBack, onApprove, openNote = false }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const biz = bizById[item.biz]
  const copy = BIZ_COPY[item.biz]
  const kind = item.kind || PHOTO_KIND[item.biz]
  const people = item.people ?? kind === 'person'
  const offline = scenario === 'offline'
  const loading = scenario === 'loading'

  const [platform, setPlatform] = useState(item.platforms?.includes('IG') ? 'ig' : 'fb')
  const [variant, setVariant] = useState(0)
  const [regen, setRegen] = useState(scenario === 'regenerating')
  const [fixing, setFixing] = useState(scenario === 'regenerating' ? 'shorter' : null)
  const [cap, setCap] = useState(() => scenario === 'checkFail'
    ? { en: item.caption.en + copy.risky.en, ne: item.caption.ne + copy.risky.ne }
    : { ...item.caption })
  const [claimFixed, setClaimFixed] = useState(scenario !== 'checkFail')
  const [applied, setApplied] = useState([])
  const [price, setPrice] = useState(false)
  const [tags, setTags] = useState(copy.hashtags)
  const [newTag, setNewTag] = useState('')
  const [editing, setEditing] = useState(false)
  const [consent, setConsent] = useState(scenario === 'approved' || !people)
  const [status, setStatus] = useState(scenario === 'approved' ? 'approved' : 'waiting')
  const [versions, setVersions] = useState(() => item.fromCreate
    ? [{ v: 1, note: { en: 'First draft: 3 variants by Writer + Designer', ne: 'पहिलो ड्राफ्ट: लेखक + डिजाइनरका ३ विकल्प' } }]
    : [{ v: 1, note: { en: 'First draft by Writer + Designer', ne: 'लेखक + डिजाइनरको पहिलो ड्राफ्ट' } },
       { v: 2, note: { en: 'Title made bigger, as you asked', ne: 'शीर्षक ठूलो बनाइयो, तपाईंले भनेजस्तै' } }])
  const [design, setDesign] = useState({ layout: null, colorKey: 'main', textSize: item.fromCreate ? 'M' : 'L', textPos: 'top', brightness: 100, zoom: 1, bgRemoved: false })
  const [sched, setSched] = useState({ day: 0, time: 2 })
  const [sheet, setSheet] = useState(openNote ? 'note' : null)
  const [note, setNote] = useState('')
  const [toast, setToast] = useState(null)
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  const showToast = (tst) => {
    setToast(tst)
    later(() => setToast((cur) => (cur === tst ? null : cur)), 4000)
  }
  const needNet = () => { showToast({ text: tx('Needs internet. Try again when you are online.', 'इन्टरनेट चाहिन्छ। अनलाइन भएपछि प्रयास गर्नुहोस्।') }); return true }

  const version = versions[versions.length - 1].v
  const addVersion = (n) => setVersions((vs) => [...vs, { v: vs[vs.length - 1].v + 1, note: n }])

  const regenerate = (after, ms = 1100) => {
    setRegen(true)
    later(() => { setRegen(false); setFixing(null); after() }, ms)
  }

  /* ---------- variants ---------- */
  const variants = useMemo(() => copy.variants.map((label, i) => ({ label, layout: LAYOUTS[i] })), [copy])
  const headline = variant === 2 ? t(copy.variants[2]) : t(item.headline)
  const sub = variant === 2 ? t(item.headline) : variant === 1 ? null : t(biz.name)
  const pct = /\[X\]%|%/.test(item.headline.en)
  const badge = price ? 'Rs. [X]' : pct && variant !== 2 ? tx('[X]% OFF', '[X]% छुट') : null
  const layout = design.layout || variants[variant].layout

  const pickVariant = (i) => {
    if (i === variant) return
    setVariant(i)
    setFixing('variant')
    regenerate(() => {}, 650)
  }

  const applyFix = (f) => {
    if (offline) return needNet()
    if (regen) return
    setFixing(f.id)
    regenerate(() => {
      setCap((c) => {
        switch (f.id) {
          case 'shorter': return { en: `${firstSentence(c.en)} ${copy.cta.en}.`, ne: `${firstSentence(c.ne)} ${copy.cta.ne}।` }
          case 'fun': return { en: `Big news! ${c.en}`, ne: `खुसीको खबर! ${c.ne}` }
          case 'formal': return { en: `Dear customers, ${c.en}`, ne: `आदरणीय ग्राहकवृन्द, ${c.ne}` }
          case 'price': return { en: `${c.en} Price: Rs. [X].`, ne: `${c.ne} मूल्य: रु. [X]।` }
          case 'english': return { en: `${c.en}\n\n${c.ne}`, ne: `${c.ne}\n\n${c.en}` }
          default: return c
        }
      })
      if (f.id === 'price') setPrice(true)
      setApplied((a) => [...a, f.id])
      addVersion(f.note)
      showToast({ text: `${t(f.note)} · v${version + 1}` })
    })
  }

  const fixClaim = () => {
    if (regen) return
    setFixing('claim')
    regenerate(() => {
      setCap((c) => ({ en: c.en.replace(copy.risky.en, ''), ne: c.ne.replace(copy.risky.ne, '') }))
      setClaimFixed(true)
      addVersion({ en: 'Removed the risky claim', ne: 'जोखिमपूर्ण दाबी हटाइयो' })
      showToast({ text: tx('Claim removed · all checks passed', 'दाबी हटाइयो · सबै जाँच पास') })
    }, 900)
  }

  const sendNote = () => {
    if (offline) return needNet()
    const text = note.trim() || tx('Make the title bigger', 'शीर्षक ठूलो बनाऊ')
    setSheet(null)
    setStatus('drafting')
    setFixing('note')
    regenerate(() => {
      setStatus('waiting')
      if (/big|ठूलो/i.test(text)) setDesign((d) => ({ ...d, textSize: 'L' }))
      addVersion({ en: `“${text}”, done as you asked`, ne: `“${text}” — तपाईंले भनेजस्तै गरियो` })
      setNote('')
      showToast({ text: tx(`v${version + 1} is ready`, `v${version + 1} तयार भयो`) })
    }, 1800)
  }

  /* ---------- approve ---------- */
  const blocked = !claimFixed
    ? tx('Fix 1 check to approve', 'स्वीकृत गर्न १ जाँच मिलाउनुहोस्')
    : !consent ? tx('Tick consent to approve', 'स्वीकृत गर्न अनुमतिमा टिक लगाउनुहोस्')
      : status === 'drafting' ? tx('Agents are making the new version', 'एजेन्टले नयाँ संस्करण बनाउँदैछन्') : null
  const when = { en: `${DAYS[sched.day].en} ${TIMES[sched.time].en}`, ne: `${DAYS[sched.day].ne} ${TIMES[sched.time].ne}` }

  const approve = () => {
    if (blocked) return
    setStatus('approved')
    if (onApprove) {
      later(() => onApprove({ ...item, caption: cap, due: when, out: when }), 700)
    } else {
      showToast({
        text: offline ? tx('Saved. Will send when you are online.', 'सेभ भयो। इन्टरनेट आएपछि पठाइन्छ।') : `${tx('Approved · goes out', 'स्वीकृत भयो · जान्छ')} ${t(when)}`,
        undo: () => { setStatus('waiting'); setToast(null) },
        success: true,
      })
    }
  }

  const statusChip = status === 'approved'
    ? <Chip tone="approved" icon={Check}>{tx('Approved', 'स्वीकृत')}</Chip>
    : status === 'drafting' ? <Chip tone="drafting" icon={Sparkles}>{tx('Drafting', 'बन्दैछ')}</Chip>
      : <Chip tone="waiting">{tx('Waiting', 'पर्खँदै')}</Chip>

  const P = PLATFORMS.find((p) => p.id === platform)

  return (
    <div className="relative h-full flex flex-col bg-bg">
      {/* ---------- Header ---------- */}
      <header className="bg-surface border-b border-line px-2 pt-2 pb-2 flex items-center gap-1.5">
        <IconButton icon={ArrowLeft} label={tx('Back', 'पछाडि')} onClick={onBack} />
        <Avatar biz={biz} size={34} />
        <div className="min-w-0 flex-1">
          <p className="text-xs2 text-ink-2 leading-tight truncate">{t(biz.name)}</p>
          <p className="font-display font-extrabold text-[15px] leading-tight truncate">{t(item.format)}</p>
        </div>
        {statusChip}
        <button type="button" onClick={() => setSheet('history')} aria-label={tx(`Version ${version}, see history`, `संस्करण ${version}, इतिहास हेर्नुहोस्`)}
          className="h-11 px-1 grid place-items-center">
          <span key={version} className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full text-xs2 font-semibold bg-neutral-soft text-ink-2 motion-safe:animate-pop">
            <Icon as={History} size={13} />v{version}
          </span>
        </button>
      </header>

      {offline && (
        <div role="status" className="flex items-center gap-2 px-4 py-2 bg-ink text-white text-sm2">
          <Icon as={WifiOff} size={16} />
          <span className="flex-1"><b>{tx('You are offline.', 'इन्टरनेट छैन।')}</b> {tx('You can still approve; quick fixes need internet.', 'स्वीकृत गर्न सकिन्छ; छिटो सुधारलाई इन्टरनेट चाहिन्छ।')}</span>
        </div>
      )}

      {loading ? <EditorSkeleton /> : (
        <main className="flex-1 overflow-y-auto no-scrollbar pb-4 motion-safe:animate-content-in">
          {/* ---------- Platform switch + preview ---------- */}
          <section aria-label={tx('Preview', 'पूर्वावलोकन')} className="bg-surface border-b border-line px-4 pt-3 pb-4">
            <div role="tablist" aria-label={tx('Preview on platform', 'प्लेटफर्ममा हेर्नुहोस्')} className="grid grid-cols-4 p-1 bg-neutral-soft rounded-xl gap-1">
              {PLATFORMS.map((p) => (
                <button key={p.id} type="button" role="tab" aria-selected={platform === p.id} onClick={() => setPlatform(p.id)}
                  className={cx('h-11 rounded-[10px] flex flex-col items-center justify-center leading-tight transition-colors',
                    platform === p.id ? 'bg-surface shadow-soft text-ink' : 'text-ink-2 hover:text-ink')}>
                  <span className="text-[12.5px] font-semibold">{p.name}</span>
                  <span className="text-[10.5px] text-ink-2">{p.ratio}</span>
                </button>
              ))}
            </div>

            <div className="mt-3 rounded-2xl bg-neutral-soft py-4 grid place-items-center min-h-[300px]">
              <PlatformFrame platform={P} biz={biz} lang={lang} caption={cap[lang]}>
                <PostCanvas biz={biz} w={P.w} h={P.h} layout={layout} headline={headline} sub={sub} badge={badge}
                  cta={variant === 1 || layout === 'split' ? t(copy.cta) : null} colorKey={design.colorKey} textSize={design.textSize}
                  textPos={design.textPos} kind={kind} brightness={design.brightness} zoom={design.zoom}
                  aiLabel={!!item.aiImage} shimmer={regen && (fixing === 'variant' || fixing === 'note')} />
              </PlatformFrame>
            </div>
            <p className="mt-2 text-center text-xs2 text-ink-2">
              {P.name} {P.ratio} · {tx('Sample preview', 'नमुना पूर्वावलोकन')}
            </p>

            {/* Variants */}
            <div className="mt-3">
              <p className="text-xs2 font-semibold text-ink-2 mb-1.5">{tx('3 styles', '३ शैली')}</p>
              <Segmented label={tx('Style variants', 'शैली विकल्प')} value={variant} onChange={pickVariant}
                options={variants.map((v, i) => ({ id: i, label: t(v.label) }))} />
            </div>
          </section>

          <div className="px-4 pt-4 flex flex-col gap-4">
            {/* ---------- Quick fixes ---------- */}
            <section aria-labelledby="qf-h">
              <h2 id="qf-h" className="text-xs2 font-semibold text-ink-2 mb-1.5 flex items-center gap-1"><Icon as={Zap} size={13} />{tx('Quick fixes', 'छिटो सुधार')}</h2>
              <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4">
                {FIXES.map((f) => {
                  const on = applied.includes(f.id)
                  const busy = regen && fixing === f.id
                  const label = f.id === 'english' ? (lang === 'en' ? 'Add Nepali too' : 'अंग्रेजीमा पनि') : t(f)
                  return (
                    <button key={f.id} type="button" onClick={() => applyFix(f)} aria-pressed={on} disabled={on && (f.id === 'english' || f.id === 'price')}
                      className={cx('shrink-0 h-10 px-3.5 rounded-full border text-sm2 font-semibold inline-flex items-center gap-1.5 transition-colors',
                        on ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface text-ink hover:border-primary/50',
                        offline && 'opacity-50')}>
                      {busy ? <span className="h-3.5 w-3.5 rounded-full border-2 border-primary border-t-transparent motion-safe:animate-spin" aria-hidden="true" />
                        : on ? <Icon as={Check} size={15} /> : <Icon as={Sparkles} size={15} className="text-primary" />}
                      <span lang={f.id === 'formal' ? 'en' : undefined}>{label}</span>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* ---------- Caption ---------- */}
            <CaptionCard lang={lang} tx={tx} cap={cap} setCap={setCap} tags={tags} setTags={setTags} newTag={newTag} setNewTag={setNewTag}
              editing={editing} setEditing={setEditing} platforms={item.platforms} shimmer={regen && fixing !== 'variant'}
              onPreeti={() => { setCap((c) => ({ ...c, ne: c.ne + ' बुकिङका लागि फोन गर्नुहोस्।' })); showToast({ text: tx('Preeti text changed to Unicode', 'Preeti अक्षर Unicode मा बदलियो') }) }} />

            {/* ---------- Design actions ---------- */}
            <section aria-labelledby="da-h">
              <h2 id="da-h" className="text-xs2 font-semibold text-ink-2 mb-1.5">{tx('Design', 'डिजाइन')}</h2>
              <div className="grid grid-cols-4 gap-2">
                {[
                  ['template', LayoutTemplate, tx('Template', 'टेम्प्लेट')],
                  ['colours', Palette, tx('Colours', 'रङ')],
                  ['text', Type, tx('Text', 'अक्षर')],
                  ['photo', Crop, tx('Photo', 'फोटो')],
                ].map(([id, ic, l]) => (
                  <button key={id} type="button" onClick={() => setSheet(id)}
                    className="h-[64px] rounded-2xl bg-surface border border-line flex flex-col items-center justify-center gap-1 text-sm2 font-semibold hover:border-primary/50 active:scale-[0.97] transition-transform">
                    <Icon as={ic} size={20} className="text-ink-2" />{l}
                  </button>
                ))}
              </div>
            </section>

            {/* ---------- Checks ---------- */}
            <section aria-labelledby="ck-h" className="bg-surface border border-line rounded-2xl shadow-soft">
              <div className="flex items-center justify-between px-3.5 pt-3 pb-1">
                <h2 id="ck-h" className="font-display font-extrabold text-[15px] flex items-center gap-1.5"><Icon as={ShieldCheck} size={18} className="text-success" />{tx('Checks', 'जाँच')}</h2>
                {claimFixed
                  ? <Chip tone="approved" icon={Check}>{tx('All passed', 'सबै पास')}</Chip>
                  : <Chip tone="danger" icon={CircleX}>{tx('1 failed', '१ फेल')}</Chip>}
              </div>
              <ul className="divide-y divide-line">
                <CheckRow ok title={tx('Facts · 2 sources', 'तथ्य · २ स्रोत')} detail={t(copy.facts)} />
                {claimFixed ? (
                  <CheckRow ok title={tx('Safe claims', 'सुरक्षित दाबी')} detail={item.biz === 'ipo' ? tx('No investment advice · “not investment advice” line added', 'लगानी सल्लाह छैन · “यो लगानी सल्लाह होइन” थपिएको') : tx('No medical or money promises', 'स्वास्थ्य वा पैसाको दाबी छैन')} />
                ) : (
                  <li className="px-3.5 py-3 bg-danger-soft/70 motion-safe:animate-fade-in">
                    <div className="flex gap-2.5">
                      <Icon as={CircleX} size={20} className="text-danger shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm2 font-semibold text-danger">{tx('Safe claims · failed', 'सुरक्षित दाबी · फेल')}</p>
                        <p className="text-sm2 text-ink mt-0.5">{t(copy.riskyWhy)}. {tx('We can’t post this.', 'यो पोस्ट गर्न मिल्दैन।')}</p>
                        <Button size="compact" variant="danger" icon={Eraser} className="mt-2" loading={regen && fixing === 'claim'} onClick={fixClaim}>
                          {tx('Remove the claim', 'दाबी हटाउनुहोस्')}
                        </Button>
                      </div>
                    </div>
                  </li>
                )}
                <CheckRow ok title={tx('Design', 'डिजाइन')} detail={tx('Text fits · contrast 7.1:1 · logo shown', 'अक्षर मिल्छ · कन्ट्रास्ट ७.१:१ · लोगो छ')} />
                {item.aiImage
                  ? <CheckRow ok title={tx('AI label', 'AI लेबल')} detail={tx('“AI image” label added on the post', 'पोस्टमा “AI image” लेबल थपियो')} />
                  : <CheckRow info title={tx('AI label', 'AI लेबल')} detail={tx('Your own photo · no label needed', 'तपाईंकै फोटो · लेबल चाहिँदैन')} />}
              </ul>
            </section>

            {/* ---------- Consent ---------- */}
            {people && (
              <section aria-labelledby="cs-h" className={cx('rounded-2xl border p-3.5 transition-colors', consent ? 'bg-surface border-line' : 'bg-warn-soft border-[#F3D9A8]')}>
                <h2 id="cs-h" className="text-sm2 font-semibold flex items-center gap-1.5"><Icon as={Users} size={17} className={consent ? 'text-ink-2' : 'text-warn'} />
                  {tx('1 person is in this photo', 'यो फोटोमा १ जना हुनुहुन्छ')}</h2>
                <label className="mt-2 flex items-start gap-3 cursor-pointer min-h-11">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} disabled={status === 'approved'}
                    className="mt-0.5 h-6 w-6 shrink-0 accent-[#0E7A55] cursor-pointer" />
                  <span className="text-body leading-snug">{tx('I have their permission to post this photo.', 'यो फोटो पोस्ट गर्न उहाँको अनुमति छ।')}
                    <span className="block text-xs2 text-ink-2 mt-0.5">{tx('Required before approve. AI never edits people.', 'स्वीकृत गर्नुअघि चाहिन्छ। AI ले मान्छेलाई कहिल्यै बदल्दैन।')}</span>
                  </span>
                </label>
              </section>
            )}

            {/* ---------- Schedule ---------- */}
            <section className="bg-surface border border-line rounded-2xl shadow-soft">
              <button type="button" onClick={() => setSheet('schedule')} className="w-full flex items-center gap-3 px-3.5 py-3 text-left min-h-14">
                <span className="h-10 w-10 rounded-xl bg-primary-soft text-primary grid place-items-center shrink-0"><Icon as={CalendarClock} /></span>
                <span className="flex-1 min-w-0">
                  <span className="block text-xs2 text-ink-2">{tx('Goes out', 'पोस्ट हुने समय')} · {tx('Nepal time', 'नेपाल समय')}</span>
                  <span className="block font-semibold text-body">{t(when)}</span>
                </span>
                <span className="text-sm2 font-semibold text-primary">{tx('Change', 'बदल्नुहोस्')}</span>
              </button>
              {sched.time !== BEST && (
                <div className="mx-3.5 mb-3 rounded-xl bg-[#F5F7FF] px-3 py-2 flex items-center gap-2 text-sm2">
                  <Icon as={Sparkles} size={15} className="text-primary shrink-0" />
                  <span className="flex-1">{tx('Best time: 6:15 PM (most of your followers online)', 'राम्रो समय: बेलुका ६:१५ (धेरै फलोअर अनलाइन)')}</span>
                  <button type="button" onClick={() => { setSched((s) => ({ ...s, time: BEST })); showToast({ text: tx('Time set to 6:15 PM', 'समय बेलुका ६:१५ राखियो') }) }}
                    className="h-9 px-2.5 rounded-lg font-semibold text-primary hover:bg-primary-soft">{tx('Use', 'राख्नुहोस्')}</button>
                </div>
              )}
            </section>

            {/* ---------- Version history ---------- */}
            <button type="button" onClick={() => setSheet('history')}
              className="bg-surface border border-line rounded-2xl shadow-soft flex items-center gap-3 px-3.5 py-3 text-left min-h-14">
              <span className="h-10 w-10 rounded-xl bg-neutral-soft text-ink-2 grid place-items-center shrink-0"><Icon as={History} /></span>
              <span className="flex-1 min-w-0">
                <span className="block text-xs2 text-ink-2">{tx('Version', 'संस्करण')} v{version} {versions.length > 1 && `· ${tx('changed from', 'अघिल्लो')} v${version - 1}`}</span>
                <span key={version} className="block font-semibold text-sm2 truncate motion-safe:animate-content-in">{t(versions[versions.length - 1].note)}</span>
              </span>
              <span className="text-sm2 font-semibold text-primary">{tx('History', 'इतिहास')}</span>
            </button>

            <p className="text-xs2 text-ink-2 text-center pb-1">{tx('Nothing goes out without your approval.', 'तपाईंको स्वीकृति बिना केही पनि पोस्ट हुँदैन।')}</p>
          </div>
        </main>
      )}

      {toast && (
        <div className="absolute left-3 right-3 bottom-[104px] z-30">
          <Toast tone={toast.success ? 'success' : 'ink'} icon={toast.undo ? CircleCheck : Check} action={toast.undo ? tx('Undo', 'फिर्ता') : null} onAction={toast.undo}>{toast.text}</Toast>
        </div>
      )}

      {/* ---------- Sticky footer ---------- */}
      {!loading && (
        <footer className="bg-surface border-t border-line px-4 pt-2.5 pb-5">
          {status === 'approved' ? (
            <div role="status" className="h-11 rounded-xl bg-success-soft text-success font-semibold text-sm2 flex items-center justify-center gap-2 motion-safe:animate-pop">
              <Icon as={CircleCheck} size={18} />{tx('Approved by Rks · goes out', 'Rks ले स्वीकृत गर्नुभयो · जान्छ')} {t(when)}
            </div>
          ) : (
            <>
              {blocked && (
                <p id="approve-why" className="text-xs2 font-semibold text-warn flex items-center justify-center gap-1 mb-2">
                  <Icon as={CircleAlert} size={14} />{blocked}
                </p>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" className="text-sm2! px-3! whitespace-nowrap" icon={Undo2} onClick={() => (offline ? needNet() : setSheet('note'))} disabled={status === 'drafting'}>{tx('Request changes', 'परिवर्तन माग्नुहोस्')}</Button>
                <Button icon={Check} onClick={approve} disabled={!!blocked} aria-describedby={blocked ? 'approve-why' : undefined}>{tx('Approve', 'ठिक छ, पठाउनुहोस्')}</Button>
              </div>
            </>
          )}
        </footer>
      )}

      {/* ---------- Sheets ---------- */}
      <Sheet open={sheet === 'note'} onClose={() => setSheet(null)} title={tx('Request changes', 'परिवर्तन माग्नुहोस्')}>
        <label htmlFor="note-box" className="text-sm2 font-semibold">{tx('What should change?', 'के बदल्ने?')}</label>
        <textarea id="note-box" value={note} onChange={(e) => setNote(e.target.value)} rows={3}
          placeholder={tx('e.g. Make the title bigger', 'जस्तै: शीर्षक ठूलो बनाऊ')}
          className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 text-body outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 resize-none" />
        <div className="flex flex-wrap gap-2 mt-2">
          {[['Make the title bigger', 'शीर्षक ठूलो बनाऊ'], ['Use a different photo', 'अर्को फोटो राख'], ['Change the date', 'मिति बदल']].map(([en, ne]) => (
            <button key={en} type="button" onClick={() => setNote(tx(en, ne))} className="h-9 px-3 rounded-full border border-line text-sm2 font-semibold hover:border-primary">{tx(en, ne)}</button>
          ))}
        </div>
        <p className="text-xs2 text-ink-2 mt-3">{tx('Agents make a new version in about 2 minutes. You will see what changed.', 'एजेन्टले करिब २ मिनेटमा नयाँ संस्करण बनाउँछन्। के बदलियो देखिन्छ।')}</p>
        <Button full icon={Send} className="mt-3" onClick={sendNote}>{tx('Send to agents', 'एजेन्टलाई पठाउनुहोस्')}</Button>
      </Sheet>

      <Sheet open={sheet === 'history'} onClose={() => setSheet(null)} title={tx('Version history', 'संस्करण इतिहास')}>
        <ol className="flex flex-col gap-2">
          {[...versions].reverse().map((v, i) => (
            <SheetRow key={v.v} index={i} className={cx('rounded-xl border p-3 flex gap-3 items-start', i === 0 ? 'border-primary/30 bg-primary-soft/50' : 'border-line')}>
              <span className={cx('h-8 min-w-8 px-2 rounded-lg grid place-items-center text-xs2 font-bold', i === 0 ? 'bg-primary text-white' : 'bg-neutral-soft text-ink-2')}>v{v.v}</span>
              <span className="flex-1 text-sm2"><span className="font-semibold block">{t(v.note)}</span>
                <span className="text-xs2 text-ink-2">{i === 0 ? tx('Current', 'अहिलेको') : tx('Earlier today', 'आज अघि')}</span></span>
              {i > 0 && <button type="button" className="h-9 px-2.5 rounded-lg text-sm2 font-semibold text-primary hover:bg-primary-soft"
                onClick={() => { addVersion({ en: `Restored v${v.v}`, ne: `v${v.v} फर्काइयो` }); setSheet(null); showToast({ text: tx(`Restored v${v.v} as v${version + 1}`, `v${v.v} लाई v${version + 1} बनाइयो`) }) }}>{tx('Restore', 'फर्काउनुहोस्')}</button>}
            </SheetRow>
          ))}
        </ol>
      </Sheet>

      <Sheet open={sheet === 'schedule'} onClose={() => setSheet(null)} title={tx('When should it go out?', 'कहिले पोस्ट गर्ने?')}>
        <p className="text-xs2 font-semibold text-ink-2 mb-1.5">{tx('Day', 'दिन')}</p>
        <div className="flex gap-2">{DAYS.map((d, i) => <ChoiceChip key={i} on={sched.day === i} onClick={() => setSched((s) => ({ ...s, day: i }))}>{t(d)}</ChoiceChip>)}</div>
        <p className="text-xs2 font-semibold text-ink-2 mb-1.5 mt-4">{tx('Time (Nepal time, NPT)', 'समय (नेपाल समय)')}</p>
        <div className="grid grid-cols-2 gap-2">{TIMES.map((tm, i) => (
          <ChoiceChip key={i} on={sched.time === i} onClick={() => setSched((s) => ({ ...s, time: i }))}>
            {t(tm)}{i === BEST && <span className="ml-1.5 text-[10.5px] font-bold px-1.5 rounded-full bg-success-soft text-success">{tx('Best', 'राम्रो')}</span>}
          </ChoiceChip>
        ))}</div>
        <Button full className="mt-5" onClick={() => setSheet(null)}>{tx('Done', 'ठिक छ')}</Button>
      </Sheet>

      <Sheet open={sheet === 'template'} onClose={() => setSheet(null)} title={tx('Swap template', 'टेम्प्लेट बदल्नुहोस्')}>
        <div className="grid grid-cols-3 gap-2.5">
          {[['frame', tx('Frame', 'फ्रेम')], ['split', tx('Split', 'आधा-आधा')], ['full', tx('Full photo', 'पूरा फोटो')]].map(([id, l]) => (
            <button key={id} type="button" onClick={() => { setDesign((d) => ({ ...d, layout: id })); setSheet(null) }} aria-pressed={layout === id}
              className={cx('rounded-xl p-1.5 border-2 flex flex-col items-center gap-1.5', layout === id ? 'border-primary' : 'border-transparent hover:border-line')}>
              <span className="rounded-lg overflow-hidden"><PostCanvas biz={biz} w={92} h={92} layout={id} headline={headline} kind={kind} colorKey={design.colorKey} /></span>
              <span className="text-sm2 font-semibold">{l}</span>
            </button>
          ))}
        </div>
        <p className="text-xs2 text-ink-2 mt-3">{tx('Your text and photo stay the same.', 'तपाईंको अक्षर र फोटो उस्तै रहन्छ।')}</p>
      </Sheet>

      <Sheet open={sheet === 'colours'} onClose={() => setSheet(null)} title={tx('Colours from your brand kit', 'ब्रान्ड किटका रङ')}>
        <div className="grid grid-cols-3 gap-2.5">
          {[['main', biz.color, tx('Main', 'मुख्य')], ['accent', biz.accent, tx('Accent', 'सहायक')], ['light', '#FBF7F2', tx('Light', 'हल्का')]].map(([id, c, l]) => (
            <button key={id} type="button" onClick={() => setDesign((d) => ({ ...d, colorKey: id }))} aria-pressed={design.colorKey === id}
              className={cx('rounded-xl p-2 border-2 flex flex-col items-center gap-2', design.colorKey === id ? 'border-primary' : 'border-line')}>
              <span className="h-14 w-full rounded-lg border border-line grid place-items-center" style={{ background: c }}>
                {design.colorKey === id && <Icon as={Check} className={id === 'main' ? 'text-white' : 'text-ink'} />}
              </span>
              <span className="text-sm2 font-semibold">{l}</span>
            </button>
          ))}
        </div>
        <p className="text-xs2 text-ink-2 mt-3">{tx('Only brand-kit colours, so every post stays on brand. Change them in Hub → Brand kit.', 'ब्रान्ड किटका रङ मात्र, ताकि हरेक पोस्ट ब्रान्डमै रहोस्। हब → ब्रान्ड किटमा बदल्नुहोस्।')}</p>
      </Sheet>

      <Sheet open={sheet === 'text'} onClose={() => setSheet(null)} title={tx('Move or resize text', 'अक्षर सार्नुहोस् वा ठूलो-सानो')}>
        <p className="text-xs2 font-semibold text-ink-2 mb-1.5">{tx('Size', 'आकार')}</p>
        <Segmented label="Text size" value={design.textSize} onChange={(v) => setDesign((d) => ({ ...d, textSize: v }))}
          options={[{ id: 'S', label: tx('Small', 'सानो') }, { id: 'M', label: tx('Medium', 'मध्यम') }, { id: 'L', label: tx('Large', 'ठूलो') }]} />
        <p className="text-xs2 font-semibold text-ink-2 mb-1.5 mt-4">{tx('Position', 'ठाउँ')}</p>
        <Segmented label="Text position" value={design.textPos} onChange={(v) => setDesign((d) => ({ ...d, textPos: v }))}
          options={[{ id: 'top', label: tx('Top', 'माथि') }, { id: 'bottom', label: tx('Bottom', 'तल') }]} />
        <p className="text-xs2 text-ink-2 mt-3">{tx('The Design check makes sure text still fits and is easy to read.', 'डिजाइन जाँचले अक्षर मिल्छ र पढ्न सजिलो छ भनी हेर्छ।')}</p>
      </Sheet>

      <Sheet open={sheet === 'photo'} onClose={() => setSheet(null)} title={tx('Photo', 'फोटो')}>
        <Range label={tx('Brightness', 'उज्यालो')} min={70} max={130} value={design.brightness} onChange={(v) => setDesign((d) => ({ ...d, brightness: v }))} suffix="%" />
        <Range label={tx('Crop (zoom)', 'क्रप (जुम)')} min={100} max={160} value={Math.round(design.zoom * 100)} onChange={(v) => setDesign((d) => ({ ...d, zoom: v / 100 }))} suffix="%" />
        <div className="mt-4 rounded-xl border border-line p-3">
          <Button full variant="secondary" icon={Eraser} disabled={people || design.bgRemoved}
            onClick={() => { setDesign((d) => ({ ...d, bgRemoved: true })); showToast({ text: tx('Background removed (product photo)', 'पृष्ठभूमि हटाइयो (उत्पादनको फोटो)') }) }}>
            {tx('Remove background', 'पृष्ठभूमि हटाउनुहोस्')}
          </Button>
          <p className="text-xs2 text-ink-2 mt-2 flex gap-1.5"><Icon as={Info} size={14} className="shrink-0 mt-px" />
            {people ? tx('Only for product photos. AI never changes people in a photo.', 'उत्पादनको फोटोमा मात्र। AI ले फोटोमा भएका मान्छे कहिल्यै बदल्दैन।')
              : tx('Works on product photos only.', 'उत्पादनको फोटोमा मात्र चल्छ।')}</p>
        </div>
      </Sheet>
    </div>
  )
}

/* ================= pieces ================= */

function PlatformFrame({ platform, biz, lang, caption, children }) {
  const name = biz.name[lang]
  if (platform.id === 'fb' || platform.id === 'ig') {
    const ig = platform.id === 'ig'
    return (
      <div className="bg-surface rounded-xl shadow-soft overflow-hidden transition-[width] duration-300" style={{ width: platform.w }}>
        <div className="flex items-center gap-2 px-2.5 py-2">
          <Avatar biz={biz} size={22} />
          <span className="text-[11.5px] font-semibold truncate flex-1">{name}</span>
          <span className="text-[10px] text-ink-2">{lang === 'en' ? 'Just now' : 'भर्खरै'}</span>
        </div>
        {children}
        <div className="flex items-center gap-3 px-2.5 py-2 text-ink">
          {ig ? <><Icon as={Heart} size={17} /><Icon as={MessageCircle} size={17} /><Icon as={Send} size={17} /><Icon as={Bookmark} size={17} className="ml-auto" /></>
            : <><Icon as={ThumbsUp} size={17} /><Icon as={MessageCircle} size={17} /><Icon as={Share2} size={17} /></>}
        </div>
        <p className="px-2.5 pb-2.5 text-[11px] leading-snug line-clamp-2"><b>{biz.initials}</b> {caption}</p>
      </div>
    )
  }
  const story = platform.id === 'story'
  return (
    <div className="relative rounded-xl overflow-hidden shadow-soft bg-ink" style={{ width: platform.w, height: platform.h }}>
      {children}
      {story ? (
        <>
          <div className="absolute top-1.5 left-2 right-2 flex gap-1">{[1, 0.5, 0].map((f, i) => <span key={i} className="h-0.5 flex-1 rounded-full bg-white/40 overflow-hidden"><span className="block h-full bg-white" style={{ width: `${f * 100}%` }} /></span>)}</div>
          <div className="absolute top-4 left-2 flex items-center gap-1.5"><Avatar biz={biz} size={20} /><span className="text-[10.5px] font-semibold text-white drop-shadow">{name}</span></div>
          <div className="absolute bottom-2 left-2 right-2 h-8 rounded-full border border-white/70 text-white/90 text-[10.5px] flex items-center px-3 bg-black/20">{lang === 'en' ? 'Send message' : 'म्यासेज पठाउनुहोस्'}</div>
        </>
      ) : (
        <>
          <div className="absolute right-1.5 bottom-16 flex flex-col items-center gap-3 text-white drop-shadow">
            <Avatar biz={biz} size={26} /><Icon as={Heart} size={20} /><Icon as={MessageCircle} size={20} /><Icon as={Share2} size={20} />
          </div>
          <div className="absolute left-1.5 right-1.5 bottom-1.5 pr-9 text-white rounded-lg bg-black/55 px-2 py-1.5">
            <p className="text-[11px] font-semibold">@{biz.id}</p>
            <p className="text-[10px] leading-snug line-clamp-2">{caption}</p>
            <p className="text-[10px] flex items-center gap-1 mt-0.5"><Icon as={Music2} size={11} />{lang === 'en' ? 'Licensed music' : 'लाइसेन्स भएको संगीत'}</p>
          </div>
        </>
      )}
    </div>
  )
}

function CaptionCard({ lang, tx, cap, setCap, tags, setTags, newTag, setNewTag, editing, setEditing, platforms, shimmer, onPreeti }) {
  const text = cap[lang]
  const full = `${text} ${tags.join(' ')}`
  return (
    <section aria-labelledby="cap-h" className="bg-surface border border-line rounded-2xl shadow-soft p-3.5">
      <div className="flex items-center justify-between">
        <h2 id="cap-h" className="font-display font-extrabold text-[15px]">{tx('Caption', 'क्याप्सन')}</h2>
        <Button size="compact" variant={editing ? 'primary' : 'ghost'} icon={editing ? Check : PenLine} onClick={() => setEditing(!editing)} className="-mr-2">
          {editing ? tx('Done', 'सकियो') : tx('Edit', 'बदल्नुहोस्')}
        </Button>
      </div>
      {shimmer ? (
        <div className="mt-2 flex flex-col gap-2" aria-busy="true" aria-label={tx('Rewriting', 'फेरि लेख्दै')}>
          <Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-11/12" /><Skeleton className="h-4 w-2/3" />
        </div>
      ) : editing ? (
        <>
          <label htmlFor="cap-edit" className="sr-only">{tx('Caption text', 'क्याप्सन')}</label>
          <textarea id="cap-edit" value={text} rows={6} onChange={(e) => setCap((c) => ({ ...c, [lang]: e.target.value }))}
            className="mt-2 w-full rounded-xl border border-primary ring-2 ring-primary/20 px-3 py-2.5 text-body outline-none resize-none" />
          <div className="mt-1.5 rounded-lg bg-neutral-soft px-2.5 py-1.5 text-xs2 text-ink-2 flex items-center gap-1.5">
            <Icon as={Type} size={13} className="shrink-0" />
            <span className="flex-1">{tx('Typing in Preeti? It changes to Unicode by itself.', 'Preeti मा टाइप गर्दै? आफैँ Unicode मा बदलिन्छ।')}</span>
            <button type="button" onClick={onPreeti} className="font-semibold text-primary h-8 px-1">{tx('Try', 'हेर्नुहोस्')}</button>
          </div>
        </>
      ) : (
        <p key={text} className="mt-1.5 text-body whitespace-pre-line motion-safe:animate-content-in">{text}</p>
      )}

      {/* hashtags */}
      <div className="mt-3 flex flex-wrap gap-1.5 items-center">
        {tags.map((h) => (
          <span key={h} className="inline-flex items-center h-8 pl-2.5 pr-1 rounded-full bg-primary-soft text-primary text-sm2 font-semibold">
            {h}
            <button type="button" aria-label={`${tx('Remove', 'हटाउनुहोस्')} ${h}`} onClick={() => setTags((ts) => ts.filter((x) => x !== h))}
              className="h-7 w-7 grid place-items-center rounded-full hover:bg-white/60"><Icon as={X} size={13} /></button>
          </span>
        ))}
        {editing ? (
          <form onSubmit={(e) => { e.preventDefault(); const v = newTag.trim().replace(/^#?/, '#'); if (v.length > 1 && !tags.includes(v)) setTags((ts) => [...ts, v]); setNewTag('') }}
            className="inline-flex items-center h-8 rounded-full border border-dashed border-line pl-2.5 pr-1">
            <label htmlFor="tag-in" className="sr-only">{tx('Add hashtag', 'ह्यासट्याग थप्नुहोस्')}</label>
            <input id="tag-in" value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder="#tag" className="w-16 bg-transparent outline-none text-sm2" />
            <button type="submit" aria-label={tx('Add hashtag', 'ह्यासट्याग थप्नुहोस्')} className="h-7 w-7 grid place-items-center rounded-full hover:bg-neutral-soft"><Icon as={Plus} size={14} /></button>
          </form>
        ) : null}
      </div>

      {/* character count per platform */}
      <div className="mt-3 pt-2.5 border-t border-line flex flex-wrap gap-x-3 gap-y-1 text-xs2 text-ink-2" aria-label={tx('Characters per platform', 'प्लेटफर्म अनुसार अक्षर')}>
        {(platforms || ['FB', 'IG']).map((p) => {
          const lim = LIMITS[p] || 2200
          const over = full.length > lim
          return (
            <span key={p} className={cx('inline-flex items-center gap-1', over && 'text-danger font-semibold')}>
              <PlatformBadge p={p} /> {full.length.toLocaleString()}/{lim.toLocaleString()}
            </span>
          )
        })}
      </div>
    </section>
  )
}

function CheckRow({ ok, info, title, detail }) {
  return (
    <li className="px-3.5 py-2.5 flex gap-2.5">
      <Icon as={info ? Info : CircleCheck} size={20} className={cx('shrink-0 mt-0.5', info ? 'text-ink-2' : 'text-success')} />
      <div className="min-w-0">
        <p className="text-sm2 font-semibold">{title}</p>
        <p className="text-sm2 text-ink-2">{detail}</p>
      </div>
    </li>
  )
}

function ChoiceChip({ on, onClick, children }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={cx('h-11 px-3.5 rounded-xl border text-sm2 font-semibold inline-flex items-center justify-center transition-colors',
        on ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface hover:border-primary/40')}>
      {children}
    </button>
  )
}

function Range({ label, value, onChange, min, max, suffix }) {
  const id = `r-${label.replace(/\W+/g, '')}`
  return (
    <div className="mt-3 first:mt-0">
      <div className="flex justify-between text-sm2"><label htmlFor={id} className="font-semibold">{label}</label><span className="text-ink-2">{value}{suffix}</span></div>
      <input id={id} type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full mt-1.5 accent-[#2F4FD8] h-8" />
    </div>
  )
}

function EditorSkeleton() {
  return (
    <div className="flex-1 overflow-hidden" aria-busy="true" aria-label="Loading">
      <div className="bg-surface border-b border-line px-4 pt-3 pb-4">
        <Skeleton className="h-12 rounded-xl" />
        <Skeleton className="mt-3 h-[300px] rounded-2xl" />
        <Skeleton className="mt-3 h-12 rounded-xl" />
      </div>
      <div className="px-4 pt-4 flex flex-col gap-3">
        <div className="flex gap-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 w-24 rounded-full" />)}</div>
        <Skeleton className="h-32 rounded-2xl" />
      </div>
    </div>
  )
}
