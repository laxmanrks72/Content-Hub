// Business mode — Create (spec §6.3): hub of content creation
// Flows: From a line · By voice · From photo · Offer builder · From an idea
// · From a template · Carousel · Story · Repurpose (the last four in CreateMore.jsx).
import { useEffect, useId, useRef, useState } from 'react'
import {
  Camera, Type, Mic, Lightbulb, LayoutTemplate, BadgePercent, GalleryHorizontal, Smartphone, Repeat2,
  ImagePlus, Images, Sparkles, Send, RefreshCw, Check, ShieldCheck, Square, TriangleAlert, CircleAlert,
  ChevronRight, UserRound, Video, Upload,
} from 'lucide-react'
import { Avatar, Button, Card, Chip, Icon, PostThumb, Sheet, SheetRow, Skeleton } from '../components/ui.jsx'
import { BUSINESSES, T, bizById } from '../data.js'
import { TemplatePicker, CarouselBuilder, StoryMaker, Repurpose } from './CreateMore.jsx'

const LIMIT = 30
const PLATFORMS = ['FB', 'IG', 'TT', 'Viber']
const PLATFORM_NAMES = { FB: 'Facebook', IG: 'Instagram', TT: 'TikTok', Viber: 'Viber' }

const L = {
  title: { en: 'Create', ne: 'पोस्ट बनाउनुहोस्' },
  thisMonth: { en: 'This month', ne: 'यो महिना' },
  postsOf: (u, lang) => (lang === 'en' ? `${u} of ${LIMIT} posts` : `${LIMIT} मध्ये ${u} पोस्ट`),
  createFor: { en: 'Create for', ne: 'कुन व्यवसायको लागि' },
  quick: { en: 'Quick start', ne: 'छिटो सुरु' },
  more: { en: 'More ways', ne: 'अरू तरिका' },
  generate: { en: 'Make 3 versions', ne: '३ वटा बनाउनुहोस्' },
  sendApproval: { en: 'Send for approval', ne: 'स्वीकृतिमा पठाउनुहोस्' },
  tryAgain: { en: 'New versions', ne: 'फेरि बनाउनुहोस्' },
  channels: { en: 'Post on', ne: 'कहाँ पोस्ट गर्ने' },
  making: { en: 'AI is preparing 3 versions…', ne: 'AI ले ३ वटा तयार गर्दैछ…' },
  pick: { en: 'Pick one', ne: 'एउटा छान्नुहोस्' },
  limitTitle: { en: 'Monthly post limit reached', ne: 'यो महिनाको पोस्ट सीमा पुग्यो' },
  limitSub: { en: 'New drafts are paused until you upgrade or buy a pack.', ne: 'अपग्रेड वा प्याक नकिनेसम्म नयाँ ड्राफ्ट रोकिएको छ।' },
  offlineSave: { en: 'Saved. AI will make it when you are online.', ne: 'सेभ भयो। इन्टरनेट आएपछि AI ले बनाउँछ।' },
  errorTitle: { en: 'Could not open Create', ne: 'Create खुल्न सकेन' },
}

const TILES_QUICK = [
  { id: 'photo', icon: Camera, label: { en: 'From photo', ne: 'फोटोबाट पोस्ट' } },
  { id: 'line', icon: Type, label: { en: 'From a line', ne: 'एक लाइनबाट' } },
  { id: 'voice', icon: Mic, label: { en: 'By voice', ne: 'बोलेर' } },
]
const TILES_MORE = [
  { id: 'offer', icon: BadgePercent, label: { en: 'Offer builder', ne: 'अफर बनाउने' }, sub: { en: 'Dashain, Tihar, sale', ne: 'दशैँ, तिहार, सेल' } },
  { id: 'idea', icon: Lightbulb, label: { en: 'From an idea', ne: 'Idea बाट' }, sub: { en: 'Planner suggestions', ne: 'प्लानरका सुझाव' } },
  { id: 'template', icon: LayoutTemplate, label: { en: 'From a template', ne: 'Template बाट' }, sub: { en: 'By occasion and size', ne: 'अवसर र साइज अनुसार' } },
  { id: 'carousel', icon: GalleryHorizontal, label: { en: 'Carousel', ne: 'क्यारोसेल' }, sub: { en: 'Slide by slide', ne: 'स्लाइड-स्लाइड' } },
  { id: 'story', icon: Smartphone, label: { en: 'Story', ne: 'स्टोरी' }, sub: { en: '9:16 quick formats', ne: '९:१६ छिटो ढाँचा' } },
  { id: 'repurpose', icon: Repeat2, label: { en: 'Repurpose', ne: 'पुरानो पोस्टबाट' }, sub: { en: 'New take on a top post', ne: 'राम्रो पोस्टको नयाँ रूप' } },
]

// Sample content per business (placeholders only, spec §8)
const SAMPLES = {
  tara: {
    line: 'दशैँ अफर: फेसियलमा [X]% छुट',
    examples: ['दशैँ अफर: फेसियलमा [X]% छुट', 'नयाँ हेयर स्पा सेवा', 'ब्राइडल बुकिङ खुला'],
    voice: 'भोलिदेखि हेयर स्पामा [X] प्रतिशत छुट, शनिबार सम्म मात्र',
    sees: [{ en: 'Facial kit', ne: 'फेसियल किट' }, { en: 'Pink background', ne: 'गुलाबी पृष्ठभूमि' }, { en: 'Product only', ne: 'सामान मात्र' }],
    product: 'Gold facial kit',
    ideas: [{ en: 'Before/after of a bridal look (with consent)', ne: 'ब्राइडल लुकको अघि/पछि (अनुमतिसहित)' }, { en: 'Tihar glow package', ne: 'तिहार ग्लो प्याकेज' }, { en: '3 winter skin-care tips', ne: 'जाडोमा छालाको ३ टिप' }],
  },
  ipo: {
    line: '[Company] को IPO भोलि खुल्दैछ',
    examples: ['[Company] को IPO भोलि खुल्दैछ', 'IPO कसरी भर्ने — ५ स्टेप', 'आजको बजार सारांश'],
    voice: '[Company] को IPO भोलि खुल्दैछ, न्यूनतम [X] कित्ता',
    sees: [{ en: 'Chart screenshot', ne: 'चार्ट स्क्रिनसट' }, { en: 'Numbers to check', ne: 'जाँच्नुपर्ने अंक' }, { en: 'No people', ne: 'मान्छे छैन' }],
    product: '[Company] IPO',
    ideas: [{ en: 'IPO result day: how to check allotment', ne: 'IPO नतिजा: बाँडफाँड कसरी हेर्ने' }, { en: 'Glossary: what is a "kitta"?', ne: 'शब्दकोश: "कित्ता" भनेको के?' }, { en: 'Upcoming IPOs this week', ne: 'यो हप्ता आउने IPO' }],
  },
  expense: {
    line: 'चाडको खर्च २ ट्यापमा राख्नुहोस्',
    examples: ['चाडको खर्च २ ट्यापमा राख्नुहोस्', 'महिनाको बजेट एकै नजरमा', 'नयाँ फिचर: रिपोर्ट PDF'],
    voice: 'महिनाको खर्च हिसाब अब २ ट्यापमा, एप निःशुल्क छ',
    sees: [{ en: 'App screen', ne: 'एप स्क्रिन' }, { en: 'Teal colours', ne: 'टिल रङ' }, { en: 'No people', ne: 'मान्छे छैन' }],
    product: 'Budget screen',
    ideas: [{ en: 'Dashain budget checklist', ne: 'दशैँ बजेट चेकलिस्ट' }, { en: 'Save [X]% a month: 3 habits', ne: 'महिनामा [X]% बचत: ३ बानी' }, { en: 'How to export a monthly report', ne: 'मासिक रिपोर्ट कसरी निकाल्ने' }],
  },
  hariyali: {
    line: 'ताजा काउली — रु. [X]/केजी',
    examples: ['ताजा काउली — रु. [X]/केजी', 'हाटबजारमा भेटौँ', 'अर्गानिक मल उपलब्ध'],
    voice: 'ताजा काउली आयो, रु. [X] केजी, शुक्रबार हाटबजारमा',
    sees: [{ en: 'Cauliflower', ne: 'काउली' }, { en: 'Green field', ne: 'हरियो खेत' }, { en: 'Product only', ne: 'सामान मात्र' }],
    product: 'Cauliflower',
    ideas: [{ en: 'Harvest day photo story', ne: 'बाली टिप्ने दिनको फोटो कथा' }, { en: 'Price list for this week', ne: 'यो हप्ताको मूल्य सूची' }, { en: 'Tip: storing vegetables fresh', ne: 'टिप: तरकारी ताजा राख्ने तरिका' }],
  },
}

const VARIANT_STYLES = [
  { en: 'Bold', ne: 'बोल्ड' },
  { en: 'Call to action', ne: 'सम्पर्क गर्नुहोस्' },
  { en: 'Simple', ne: 'सादा' },
]

const OCCASIONS = [
  { id: 'dashain', en: 'Dashain', ne: 'दशैँ' },
  { id: 'tihar', en: 'Tihar', ne: 'तिहार' },
  { id: 'wedding', en: 'Wedding season', ne: 'बिहे सिजन' },
  { id: 'new', en: 'New service', ne: 'नयाँ सेवा' },
  { id: 'sale', en: 'Sale', ne: 'सेल' },
]
const VALIDITY = [
  { id: '3d', en: '3 days', ne: '३ दिन' },
  { id: '1w', en: '1 week', ne: '१ हप्ता' },
  { id: 'date', en: 'Until [Date]', ne: '[Date] सम्म' },
]

const short = (s, n = 26) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s)

export default function Create({ lang, phase, scope, used, onRetry, onSend, onToast, onVideo, onPlans }) {
  const t = (o) => o[lang]
  const [forBiz, setForBiz] = useState(scope === 'all' ? BUSINESSES[0].id : scope)
  const [flow, setFlow] = useState(null)
  const [prefill, setPrefill] = useState('')
  useEffect(() => { if (scope !== 'all') setForBiz(scope) }, [scope])

  const biz = bizById[forBiz]
  const atLimit = phase === 'limit' || used >= LIMIT
  const offline = phase === 'offline'

  const open = (id) => {
    setPrefill('')
    setFlow(id)
  }

  if (phase === 'loading') return <CreateSkeleton />
  if (phase === 'error') {
    return (
      <Card className="mt-6 p-2">
        <div className="flex flex-col items-center text-center px-6 py-8 gap-3">
          <span className="h-16 w-16 rounded-full bg-danger-soft text-danger grid place-items-center"><Icon as={TriangleAlert} size={30} /></span>
          <h2 className="font-display text-h2 font-bold">{t(L.errorTitle)}</h2>
          <p className="text-sm2 text-ink-2">{t(T.errorSub)}</p>
          <Button icon={RefreshCw} onClick={onRetry}>{t(T.retry)}</Button>
        </div>
      </Card>
    )
  }

  const shownUsed = atLimit ? LIMIT : used
  const pct = Math.min(100, (shownUsed / LIMIT) * 100)

  return (
    <>
      <div className="flex items-end justify-between">
        <h1 className="font-display text-h1 font-extrabold leading-tight">{t(L.title)}</h1>
        <span className="text-[10.5px] font-semibold px-2 h-5 grid place-items-center rounded-full bg-neutral-soft text-ink-2">{t(T.sampleData)}</span>
      </div>

      {/* Credit / limit indicator */}
      <Card className="p-3.5">
        <div className="flex items-center justify-between text-sm2">
          <span className="text-ink-2">{t(L.thisMonth)}</span>
          <span className={`font-semibold ${atLimit ? 'text-warn' : 'text-ink'}`}>{L.postsOf(shownUsed, lang)}</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-neutral-soft overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={LIMIT} aria-valuenow={shownUsed} aria-label={t(L.thisMonth)}>
          <div className={`h-full rounded-full transition-[width] duration-500 ${atLimit ? 'bg-warn' : 'bg-primary'}`} style={{ width: `${pct}%` }} />
        </div>
        {atLimit && (
          <div role="alert" className="mt-3 flex gap-2.5 rounded-xl bg-warn-soft p-3">
            <Icon as={CircleAlert} size={20} className="text-warn shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-warn text-sm2">{t(L.limitTitle)}</p>
              <p className="text-xs2 text-[#6B4300] mt-0.5">{t(L.limitSub)}</p>
              <Button size="compact" className="mt-2" onClick={onPlans}>{t(T.upgrade)}</Button>
            </div>
          </div>
        )}
      </Card>

      {/* Business picker, only in All businesses */}
      {scope === 'all' && (
        <section aria-labelledby="create-for">
          <h2 id="create-for" className="text-sm2 font-semibold text-ink-2 mb-2">{t(L.createFor)}</h2>
          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1" role="radiogroup" aria-label={t(L.createFor)}>
            {BUSINESSES.map((b) => {
              const on = b.id === forBiz
              return (
                <button key={b.id} type="button" role="radio" aria-checked={on} onClick={() => setForBiz(b.id)}
                  className={`shrink-0 h-12 flex items-center gap-2 pl-1.5 pr-3 rounded-xl border text-sm2 font-semibold transition-colors ${on ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface text-ink hover:border-ink-2/40'}`}>
                  <Avatar biz={b} size={34} />
                  <span className="max-w-[120px] truncate">{t(b.name)}</span>
                  {on && <Icon as={Check} size={16} className="motion-safe:animate-pop" />}
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* Quick start: the three most-used ways */}
      <section aria-labelledby="create-quick">
        <h2 id="create-quick" className="font-display text-[16px] font-extrabold mb-2">{t(L.quick)}</h2>
        <ul className="grid grid-cols-3 gap-2">
          {TILES_QUICK.map((tile) => (
            <li key={tile.id}>
              <button type="button" onClick={() => open(tile.id)}
                className="w-full h-[112px] rounded-2xl text-white p-3 flex flex-col justify-between text-left shadow-soft active:scale-[0.97] transition-transform"
                style={{ background: biz.color }}>
                <span className="h-10 w-10 rounded-xl grid place-items-center bg-white/15"><Icon as={tile.icon} size={22} /></span>
                <span>
                  <span className="block font-semibold text-sm2 leading-tight">{t(tile.label)}</span>
                  <span className="block text-[11px] text-white/70 leading-tight" lang={lang === 'en' ? 'ne' : 'en'}>{tile.label[lang === 'en' ? 'ne' : 'en']}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* From video → Video Studio (§6.5) */}
      <Card as="button" type="button" onClick={() => (atLimit ? onToast({ text: t(L.limitTitle) }) : onVideo?.(forBiz))}
        className="w-full p-3.5 flex items-center gap-3 text-left hover:bg-[#FBFCFD] active:scale-[0.98] transition-transform">
        <span className="h-12 w-12 rounded-xl bg-ink text-white grid place-items-center shrink-0"><Icon as={Video} size={24} /></span>
        <span className="flex-1 min-w-0">
          <span className="block text-body font-semibold leading-tight">{lang === 'en' ? 'From video' : 'भिडियोबाट'} <span className="text-xs2 font-semibold text-primary bg-primary-soft rounded-full px-1.5 py-0.5 ml-1">{lang === 'en' ? 'New' : 'नयाँ'}</span></span>
          <span className="block text-xs2 text-ink-2 leading-snug mt-0.5">{lang === 'en' ? 'Upload a video → AI makes Reels with subtitles. You edit and approve.' : 'भिडियो अपलोड → AI ले सबटाइटलसहित रिल बनाउँछ। तपाईं मिलाएर स्वीकृत गर्नुहोस्।'}</span>
        </span>
        <span className="h-10 w-10 rounded-xl bg-primary-soft text-primary grid place-items-center shrink-0"><Icon as={Upload} size={19} /></span>
      </Card>

      <section aria-labelledby="create-more">
        <h2 id="create-more" className="font-display text-[16px] font-extrabold mb-2">{t(L.more)}</h2>
        <ul className="grid grid-cols-2 gap-2">
          {TILES_MORE.map((tile) => (
            <li key={tile.id}>
              <Card as="button" type="button" onClick={() => open(tile.id)}
                className="w-full h-full min-h-[92px] p-3 flex flex-col gap-2 text-left hover:bg-[#FBFCFD] active:scale-[0.98] transition-transform">
                <span className="h-9 w-9 rounded-lg bg-primary-soft text-primary grid place-items-center"><Icon as={tile.icon} size={19} /></span>
                <span>
                  <span className="block text-sm2 font-semibold leading-tight">{t(tile.label)}</span>
                  <span className="block text-xs2 text-ink-2 leading-tight mt-0.5">{t(tile.sub)}</span>
                </span>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-xs2 text-ink-2 text-center flex items-center justify-center gap-1.5"><Icon as={ShieldCheck} size={14} />{t(T.nothingOut)}</p>

      <FlowSheet flow={flow} setFlow={setFlow} prefill={prefill} setPrefill={setPrefill}
        lang={lang} biz={biz} blocked={atLimit} offline={offline} onSend={onSend} onToast={onToast} />
    </>
  )
}

/* ================= Flow sheet ================= */

const FLOW_TITLES = {
  line: { en: 'From a line', ne: 'एक लाइनबाट' },
  voice: { en: 'By voice', ne: 'बोलेर' },
  photo: { en: 'From photo', ne: 'फोटोबाट पोस्ट' },
  offer: { en: 'Offer builder', ne: 'अफर बनाउने' },
  idea: { en: 'From an idea', ne: 'Idea बाट' },
  template: { en: 'From a template', ne: 'Template बाट' },
  carousel: { en: 'Carousel', ne: 'क्यारोसेल' },
  story: { en: 'Story', ne: 'स्टोरी' },
  repurpose: { en: 'Repurpose old post', ne: 'पुरानो पोस्टबाट' },
}

function FlowSheet({ flow, setFlow, prefill, setPrefill, lang, biz, blocked, offline, onSend, onToast }) {
  const t = (o) => o[lang]
  // step: input | making | pick
  const [step, setStep] = useState('input')
  const [draft, setDraft] = useState(null) // { text, format, platforms }
  const [variant, setVariant] = useState(0)
  const [round, setRound] = useState(0)
  const timer = useRef()

  useEffect(() => { setStep('input'); setDraft(null); setVariant(0) }, [flow])
  useEffect(() => () => clearTimeout(timer.current), [])

  const close = () => { clearTimeout(timer.current); setFlow(null) }

  const make = (d) => {
    if (offline) { onToast({ text: t(L.offlineSave) }); close(); return }
    setDraft(d)
    setStep('making')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => { setVariant(0); setRound((r) => r + 1); setStep('pick') }, 1300)
  }

  const send = () => {
    const style = VARIANT_STYLES[variant]
    onSend([{
      biz: biz.id,
      title: { en: draft.text, ne: draft.text },
      headline: { en: short(draft.text), ne: short(draft.text) },
      format: draft.format,
      platforms: draft.platforms,
      caption: {
        en: `${draft.text}. ${style.en === 'Call to action' ? 'Message us to book.' : ''} (AI draft · ${style.en} style)`.replace(/\s+\(/, ' ('),
        ne: `${draft.text}। ${style.en === 'Call to action' ? 'बुक गर्न म्यासेज गर्नुहोस्।' : ''} (AI ड्राफ्ट · ${style.ne})`.replace(/\s+\(/, ' ('),
      },
    }])
    close()
  }

  const title = flow
    ? step === 'pick' ? t(L.pick) : step === 'making' ? t(FLOW_TITLES[flow]) : t(FLOW_TITLES[flow])
    : ''

  return (
    <Sheet open={!!flow} onClose={close} title={title}>
      {flow && step === 'input' && (
        <div key={flow} className="flex flex-col gap-4 motion-safe:animate-content-in">
          <BizLine biz={biz} lang={lang} />
          {flow === 'line' && <LineInput lang={lang} biz={biz} initial={prefill} blocked={blocked} onMake={make} />}
          {flow === 'voice' && <VoiceInput lang={lang} biz={biz} blocked={blocked} onMake={make} />}
          {flow === 'photo' && <PhotoInput lang={lang} biz={biz} blocked={blocked} onMake={make} />}
          {flow === 'offer' && <OfferBuilder lang={lang} biz={biz} blocked={blocked} offline={offline}
            onDone={(items) => { onSend(items); close() }} onOffline={() => { onToast({ text: t(L.offlineSave) }); close() }} />}
          {['template', 'carousel', 'story', 'repurpose'].includes(flow) && (() => {
            const More = { template: TemplatePicker, carousel: CarouselBuilder, story: StoryMaker, repurpose: Repurpose }[flow]
            return <More lang={lang} biz={biz} blocked={blocked}
              onDone={(items) => { if (offline) { onToast({ text: t(L.offlineSave) }); close(); return } onSend(items); close() }} />
          })()}
          {flow === 'idea' && <IdeaList lang={lang} biz={biz} onUse={(text) => { setPrefill(text); setFlow('line') }} />}
        </div>
      )}

      {flow && step === 'making' && (
        <div className="flex flex-col gap-4" aria-busy="true">
          <p className="text-sm2 text-ink-2 flex items-center gap-2"><Icon as={Sparkles} size={16} className="text-primary motion-safe:animate-pulse" />{t(L.making)}</p>
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="aspect-square rounded-xl" />)}
          </div>
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      )}

      {flow && step === 'pick' && draft && (
        <div key={round} className="flex flex-col gap-4">
          <div role="radiogroup" aria-label={t(L.pick)} className="grid grid-cols-3 gap-2">
            {VARIANT_STYLES.map((s, i) => {
              const on = i === variant
              const look = i === 0 ? biz : i === 1 ? { ...biz, color: '#0E1726' } : { ...biz, accent: '#FFFFFF' }
              const head = i === 1 ? `${short(draft.text, 18)} →` : short(draft.text, i === 2 ? 16 : 26)
              return (
                <button key={i} type="button" role="radio" aria-checked={on} onClick={() => setVariant(i)}
                  className={`motion-safe:animate-row-in rounded-2xl p-1.5 pb-2 flex flex-col items-center gap-1.5 border-2 transition-[border-color,transform] duration-200 active:scale-[0.97] ${on ? 'border-primary bg-primary-soft' : 'border-transparent bg-neutral-soft'}`}
                  style={{ animationDelay: `${i * 70}ms`, animationFillMode: 'both' }}>
                  <PostThumb biz={look} headline={head} format={draft.format.en} size={92} />
                  <span className={`text-[11.5px] font-semibold flex items-center gap-1 ${on ? 'text-primary' : 'text-ink-2'}`}>
                    {on && <Icon as={Check} size={13} className="motion-safe:animate-pop" />}{t(s)}
                  </span>
                </button>
              )
            })}
          </div>
          <Card className="p-3">
            <p className="text-[11px] font-semibold text-primary flex items-center gap-1"><Icon as={Sparkles} size={13} />{lang === 'en' ? 'AI caption' : 'AI क्याप्सन'}</p>
            <p className="text-body mt-1" lang="ne">{draft.text}।{variant === 1 && ' बुक गर्न म्यासेज गर्नुहोस्।'}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <Chip tone="neutral">{t(draft.format)}</Chip>
              {draft.platforms.map((p) => <Chip key={p} tone="posted">{PLATFORM_NAMES[p]}</Chip>)}
            </div>
          </Card>
          <div className="rounded-xl bg-success-soft p-3 flex gap-2 text-sm2 text-success font-semibold">
            <Icon as={ShieldCheck} size={18} className="shrink-0" />{t(T.checks)}
          </div>
          <div className="grid grid-cols-[1fr_1.5fr] gap-2 sticky bottom-0 bg-surface pt-2">
            <Button variant="secondary" icon={RefreshCw} onClick={() => make(draft)}>{t(L.tryAgain)}</Button>
            <Button icon={Send} onClick={send}>{t(L.sendApproval)}</Button>
          </div>
          <p className="text-xs2 text-ink-2 text-center -mt-2">{t(T.nothingOut)}</p>
        </div>
      )}
    </Sheet>
  )
}

function BizLine({ biz, lang }) {
  return (
    <div className="flex items-center gap-2 text-sm2 text-ink-2">
      <Avatar biz={biz} size={26} />
      <span>{lang === 'en' ? 'For' : 'व्यवसाय:'} <b className="text-ink">{biz.name[lang]}</b></span>
    </div>
  )
}

function PlatformPicker({ lang, value, onChange }) {
  const toggle = (p) => onChange(value.includes(p) ? value.filter((x) => x !== p) : [...value, p])
  return (
    <fieldset>
      <legend className="text-sm2 font-semibold mb-1.5">{lang === 'en' ? 'Post on' : 'कहाँ पोस्ट गर्ने'}</legend>
      <div className="flex flex-wrap gap-1.5">
        {PLATFORMS.map((p) => {
          const on = value.includes(p)
          return (
            <button key={p} type="button" aria-pressed={on} onClick={() => toggle(p)}
              className={`h-11 px-3.5 rounded-full border text-sm2 font-semibold inline-flex items-center gap-1.5 transition-colors ${on ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface text-ink'}`}>
              {on && <Icon as={Check} size={15} />}{PLATFORM_NAMES[p]}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

function MakeButton({ lang, disabled, blocked, onClick }) {
  return (
    <div className="flex flex-col gap-1.5 sticky bottom-0 bg-surface pt-2">
      <Button icon={Sparkles} full disabled={disabled || blocked} onClick={onClick}>{L.generate[lang]}</Button>
      {blocked && <p className="text-xs2 text-warn text-center">{L.limitTitle[lang]}</p>}
    </div>
  )
}

/* ---------- From a line ---------- */
function LineInput({ lang, biz, initial, blocked, onMake }) {
  const id = useId()
  const s = SAMPLES[biz.id]
  const [text, setText] = useState(initial || '')
  const [platforms, setPlatforms] = useState(['FB', 'IG'])
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-sm2 font-semibold">{lang === 'en' ? 'Write one line' : 'एक लाइन लेख्नुहोस्'}</label>
        <textarea id={id} rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder={s.line} lang="ne"
          className="rounded-xl border border-line bg-surface px-3 py-2.5 text-body outline-none resize-none focus:border-primary focus:ring-2 focus:ring-primary/30" />
        <div className="flex flex-wrap gap-1.5">
          {s.examples.map((ex) => (
            <button key={ex} type="button" onClick={() => setText(ex)} lang="ne"
              className="h-9 px-3 rounded-full bg-neutral-soft text-sm2 text-ink hover:bg-primary-soft hover:text-primary">{ex}</button>
          ))}
        </div>
      </div>
      <PlatformPicker lang={lang} value={platforms} onChange={setPlatforms} />
      <MakeButton lang={lang} blocked={blocked} disabled={!text.trim() || platforms.length === 0}
        onClick={() => onMake({ text: text.trim(), platforms, format: { en: 'Single image · 1:1', ne: 'एक फोटो · १:१' } })} />
    </>
  )
}

/* ---------- By voice ---------- */
function VoiceInput({ lang, biz, blocked, onMake }) {
  const words = SAMPLES[biz.id].voice.split(' ')
  const [state, setState] = useState('idle') // idle | listening | done
  const [n, setN] = useState(0)
  const timer = useRef()
  useEffect(() => () => clearInterval(timer.current), [])

  const start = () => {
    setState('listening'); setN(0)
    clearInterval(timer.current)
    timer.current = setInterval(() => setN((k) => {
      if (k + 1 >= words.length) { clearInterval(timer.current); setState('done') }
      return k + 1
    }), 380)
  }
  const stop = () => { clearInterval(timer.current); setState('done') }
  const transcript = words.slice(0, n).join(' ')

  return (
    <>
      <div className="flex flex-col items-center gap-3 py-2">
        <button type="button" onClick={state === 'listening' ? stop : start}
          aria-label={state === 'listening' ? (lang === 'en' ? 'Stop recording' : 'रोक्नुहोस्') : (lang === 'en' ? 'Start speaking' : 'बोल्न सुरु गर्नुहोस्')}
          className="relative h-24 w-24 rounded-full grid place-items-center text-white shadow-soft active:scale-95 transition-transform"
          style={{ background: state === 'listening' ? '#C8323A' : biz.color }}>
          {state === 'listening' && <span aria-hidden="true" className="absolute inset-0 rounded-full motion-safe:animate-ping-soft" style={{ background: '#C8323A' }} />}
          <Icon as={state === 'listening' ? Square : Mic} size={36} className="relative" />
        </button>
        <p className="text-sm2 text-ink-2" role="status">
          {state === 'idle' && (lang === 'en' ? 'Tap and speak in Nepali' : 'थिच्नुहोस् र नेपालीमा बोल्नुहोस्')}
          {state === 'listening' && (lang === 'en' ? 'Listening… tap to stop' : 'सुन्दैछ… रोक्न थिच्नुहोस्')}
          {state === 'done' && (lang === 'en' ? 'Check what we heard' : 'हामीले सुनेको जाँच्नुहोस्')}
        </p>
      </div>
      <div className="min-h-[72px] rounded-xl border border-line bg-neutral-soft/60 p-3" aria-live="polite">
        <p className="text-[11px] font-semibold text-ink-2 mb-1">{lang === 'en' ? 'Live transcript' : 'लाइभ लेखाइ'}</p>
        <p className="text-body" lang="ne">{transcript}{state === 'listening' && <span className="inline-block w-0.5 h-4 bg-primary ml-0.5 align-middle motion-safe:animate-pulse" />}</p>
      </div>
      {state === 'done' && (
        <div className="grid grid-cols-[1fr_1.5fr] gap-2 sticky bottom-0 bg-surface pt-2 motion-safe:animate-content-in">
          <Button variant="secondary" icon={Mic} onClick={start}>{lang === 'en' ? 'Again' : 'फेरि'}</Button>
          <Button icon={Sparkles} disabled={blocked || !transcript}
            onClick={() => onMake({ text: transcript, platforms: ['FB', 'Viber'], format: { en: 'Single image · 1:1', ne: 'एक फोटो · १:१' } })}>{L.generate[lang]}</Button>
        </div>
      )}
    </>
  )
}

/* ---------- From photo ---------- */
function PhotoInput({ lang, biz, blocked, onMake }) {
  const s = SAMPLES[biz.id]
  const pid = useId(); const rid = useId()
  const [photo, setPhoto] = useState(false)
  const [seeing, setSeeing] = useState(false)
  const [sees, setSees] = useState(() => s.sees.map(() => true))
  const [product, setProduct] = useState(s.product)
  const [price, setPrice] = useState('')
  const [platforms, setPlatforms] = useState(['FB', 'IG'])
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  const pick = () => { setPhoto(true); setSeeing(true); timer.current = setTimeout(() => setSeeing(false), 900) }

  if (!photo) {
    return (
      <div className="grid grid-cols-2 gap-2">
        {[[Camera, lang === 'en' ? 'Take photo' : 'फोटो खिच्नुहोस्'], [Images, lang === 'en' ? 'From gallery' : 'ग्यालरीबाट']].map(([ic, label]) => (
          <button key={label} type="button" onClick={pick}
            className="h-32 rounded-2xl border-2 border-dashed border-primary/35 bg-primary-soft/40 text-primary font-semibold flex flex-col items-center justify-center gap-2 hover:bg-primary-soft active:scale-[0.98] transition-transform">
            <Icon as={ic} size={28} />{label}
          </button>
        ))}
        <p className="col-span-2 text-xs2 text-ink-2 flex items-center gap-1.5"><Icon as={UserRound} size={14} />{lang === 'en' ? 'AI never edits people. Product photos only get light fixes.' : 'AI ले मान्छेको फोटो कहिल्यै बदल्दैन। सामानको फोटोमा मात्र हल्का सुधार।'}</p>
      </div>
    )
  }

  return (
    <>
      <div className="flex gap-3 items-start">
        <div className="h-24 w-24 rounded-xl shrink-0 grid place-items-center text-white/90 motion-safe:animate-pop" style={{ background: `linear-gradient(135deg, ${biz.color}, ${biz.color}cc)` }}
          role="img" aria-label={lang === 'en' ? 'Sample product photo' : 'नमुना सामान फोटो'}>
          <Icon as={ImagePlus} size={30} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-semibold text-primary flex items-center gap-1"><Icon as={Sparkles} size={13} />{lang === 'en' ? 'AI sees' : 'AI ले देख्यो'}</p>
          {seeing ? (
            <div className="flex flex-wrap gap-1.5 mt-1.5">{['w-14', 'w-[72px]', 'w-16'].map((w) => <Skeleton key={w} className={`h-8 rounded-full ${w}`} />)}</div>
          ) : (
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {s.sees.map((c, i) => (
                <button key={c.en} type="button" aria-pressed={sees[i]} onClick={() => setSees((xs) => xs.map((x, j) => (j === i ? !x : x)))}
                  className={`motion-safe:animate-row-in h-8 px-2.5 rounded-full text-xs2 font-semibold inline-flex items-center gap-1 border transition-colors ${sees[i] ? 'bg-primary-soft text-primary border-transparent' : 'bg-surface text-ink-2 border-line line-through'}`}
                  style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}>
                  {sees[i] && <Icon as={Check} size={12} />}{c[lang]}
                </button>
              ))}
            </div>
          )}
          <p className="text-[11px] text-ink-2 mt-1.5">{lang === 'en' ? 'Tap a chip if AI got it wrong.' : 'गलत भए चिपमा थिच्नुहोस्।'}</p>
        </div>
      </div>
      <div className="grid grid-cols-[1.4fr_1fr] gap-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={pid} className="text-sm2 font-semibold">{lang === 'en' ? 'Product' : 'सामान'}</label>
          <input id={pid} value={product} onChange={(e) => setProduct(e.target.value)}
            className="h-12 rounded-xl border border-line px-3 text-body outline-none focus:border-primary focus:ring-2 focus:ring-primary/30" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={rid} className="text-sm2 font-semibold">{lang === 'en' ? 'Price (optional)' : 'मूल्य (ऐच्छिक)'}</label>
          <div className="h-12 rounded-xl border border-line flex items-center px-3 gap-1.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30">
            <span className="text-ink-2 font-semibold">रु.</span>
            <input id={rid} inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ''))} placeholder="[X]"
              className="w-full outline-none text-body bg-transparent" />
          </div>
        </div>
      </div>
      <PlatformPicker lang={lang} value={platforms} onChange={setPlatforms} />
      <MakeButton lang={lang} blocked={blocked} disabled={seeing || !product.trim() || platforms.length === 0}
        onClick={() => onMake({ text: price ? `${product.trim()} — रु. ${price}` : product.trim(), platforms, format: { en: 'Single image · 4:5', ne: 'एक फोटो · ४:५' } })} />
    </>
  )
}

/* ---------- Offer builder ---------- */
function OfferBuilder({ lang, biz, blocked, offline, onDone, onOffline }) {
  const did = useId()
  const [occ, setOcc] = useState('dashain')
  const [pct, setPct] = useState('20')
  const [valid, setValid] = useState('1w')
  const o = OCCASIONS.find((x) => x.id === occ)
  const v = VALIDITY.find((x) => x.id === valid)
  const head = { en: `${o.en} offer ${pct || '[X]'}% off`, ne: `${o.ne} अफर ${pct || '[X]'}% छुट` }

  const create = () => {
    if (offline) { onOffline(); return }
    const fmt = { en: 'Single image · 1:1', ne: 'एक फोटो · १:१' }
    onDone([
      { biz: biz.id, title: head, headline: head, format: { en: 'Carousel · 3 slides', ne: 'क्यारोसेल · ३ स्लाइड' }, platforms: ['FB', 'IG'],
        caption: { en: `${head.en}. Valid ${v.en.toLowerCase()}. Message us to book.`, ne: `${head.ne}। ${v.ne}। बुक गर्न म्यासेज गर्नुहोस्।` } },
      { biz: biz.id, title: { en: `${head.en} — Story`, ne: `${head.ne} — स्टोरी` }, headline: head, format: { en: 'Story · 9:16', ne: 'स्टोरी · ९:१६' }, platforms: ['IG', 'FB'],
        caption: { en: `${head.en}. Tap to book.`, ne: `${head.ne}। बुक गर्न थिच्नुहोस्।` } },
      { biz: biz.id, title: { en: `Last day: ${head.en}`, ne: `अन्तिम दिन: ${head.ne}` }, headline: { en: 'Last day!', ne: 'आज अन्तिम दिन!' }, format: fmt, platforms: ['FB', 'IG'],
        caption: { en: `Last day for ${head.en.toLowerCase()}.`, ne: `${head.ne} — आज अन्तिम दिन।` } },
    ])
  }

  return (
    <>
      <fieldset>
        <legend className="text-sm2 font-semibold mb-1.5">{lang === 'en' ? 'Occasion' : 'अवसर'}</legend>
        <div className="flex flex-wrap gap-1.5">
          {OCCASIONS.map((x) => (
            <button key={x.id} type="button" aria-pressed={occ === x.id} onClick={() => setOcc(x.id)}
              className={`h-10 px-3.5 rounded-full border text-sm2 font-semibold transition-colors ${occ === x.id ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface text-ink'}`}>{x[lang]}</button>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-[1fr_auto] gap-3 items-end">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={did} className="text-sm2 font-semibold">{lang === 'en' ? 'Discount' : 'छुट'}</label>
            <div className="h-12 rounded-xl border border-line flex items-center px-3 gap-1 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30">
              <input id={did} inputMode="numeric" value={pct} onChange={(e) => setPct(e.target.value.replace(/[^\d]/g, '').slice(0, 2))} className="w-full outline-none text-body bg-transparent" />
              <span className="text-ink-2 font-semibold">%</span>
            </div>
          </div>
          <fieldset>
            <legend className="text-sm2 font-semibold mb-1.5">{lang === 'en' ? 'Valid' : 'अवधि'}</legend>
            <div className="flex flex-wrap gap-1.5">
              {VALIDITY.map((x) => (
                <button key={x.id} type="button" aria-pressed={valid === x.id} onClick={() => setValid(x.id)}
                  className={`h-10 px-3 rounded-full border text-sm2 font-semibold transition-colors ${valid === x.id ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface text-ink'}`}>{x[lang]}</button>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="flex flex-col items-center gap-1">
          <span key={head.en} className="motion-safe:animate-pop"><PostThumb biz={biz} headline={head[lang]} format="Single" size={104} /></span>
          <span className="text-[11px] text-ink-2">{lang === 'en' ? 'Live preview' : 'लाइभ झलक'}</span>
        </div>
      </div>
      <Card className="p-3 text-sm2">
        <p className="font-semibold">{lang === 'en' ? 'You will get' : 'तपाईंलाई तयार हुन्छ'}</p>
        <ul className="mt-1.5 flex flex-col gap-1 text-ink-2">
          <li className="flex gap-2"><Icon as={Check} size={16} className="text-success shrink-0" />{lang === 'en' ? 'Offer post (carousel)' : 'अफर पोस्ट (क्यारोसेल)'}</li>
          <li className="flex gap-2"><Icon as={Check} size={16} className="text-success shrink-0" />{lang === 'en' ? 'Story version' : 'स्टोरी संस्करण'}</li>
          <li className="flex gap-2"><Icon as={Check} size={16} className="text-success shrink-0" />{lang === 'en' ? 'Last-day reminder' : 'अन्तिम दिनको सम्झना'}</li>
        </ul>
      </Card>
      <div className="flex flex-col gap-1.5 sticky bottom-0 bg-surface pt-2">
        <Button icon={Send} full disabled={blocked || !pct} onClick={create}>{lang === 'en' ? 'Create 2 posts + reminder' : '२ पोस्ट + सम्झना बनाउनुहोस्'}</Button>
        {blocked && <p className="text-xs2 text-warn text-center">{L.limitTitle[lang]}</p>}
      </div>
    </>
  )
}

/* ---------- From an idea ---------- */
function IdeaList({ lang, biz, onUse }) {
  return (
    <>
      <p className="text-sm2 text-ink-2">{lang === 'en' ? 'Planner suggestions for this week' : 'यो हप्ताका लागि प्लानरका सुझाव'}</p>
      <ul className="flex flex-col gap-2">
        {SAMPLES[biz.id].ideas.map((idea, i) => (
          <SheetRow key={idea.en} index={i}>
            <button type="button" onClick={() => onUse(idea.ne)}
              className="w-full flex items-center gap-3 p-3 rounded-xl border border-line bg-surface text-left hover:border-primary active:scale-[0.99] transition-transform">
              <span className="h-9 w-9 rounded-lg bg-warn-soft text-warn grid place-items-center shrink-0"><Icon as={Lightbulb} size={18} /></span>
              <span className="flex-1 text-sm2 font-semibold">{idea[lang]}</span>
              <span className="text-xs2 font-semibold text-primary flex items-center">{lang === 'en' ? 'Use' : 'प्रयोग'}<Icon as={ChevronRight} size={16} /></span>
            </button>
          </SheetRow>
        ))}
      </ul>
    </>
  )
}

function CreateSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-[74px] rounded-2xl" />
      <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[112px] rounded-2xl" />)}</div>
      <div className="grid grid-cols-2 gap-2">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-[92px] rounded-2xl" />)}</div>
    </div>
  )
}
