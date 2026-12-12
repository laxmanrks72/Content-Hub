// Video Studio (spec §6.5), opened from Create → "From video".
// Upload → AI understanding + output → Clip editor → Subtitles → Music & extras → Thumbnail & review.
// Rules on screen: AI never changes face or voice; licensed music only.
import { useEffect, useRef, useState } from 'react'
import {
  X, ArrowLeft, Upload, Video, Check, Play, Pause, Scissors, Sparkles, Music2, ShieldCheck, WifiOff, Captions,
  Clapperboard, Image as ImageIcon, CalendarClock, CircleCheck, Smile, Star, Mic, Wand2, CircleAlert,
} from 'lucide-react'
import { Avatar, Button, Chip, Icon, IconButton, Segmented, Toast } from '../components/ui.jsx'
import { PhotoArt } from '../components/PostCanvas.jsx'
import { bizById } from '../data.js'
import { PHOTO_KIND } from '../data-create.js'

const cx = (...c) => c.filter(Boolean).join(' ')
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`

/* ---------- sample video data (placeholders, spec §8) ---------- */
const VIDEOS = {
  tara: {
    file: 'salon_dashain_tour.mp4', duration: 372, size: '186 MB',
    lines: [
      { t: 4, ne: 'नमस्ते! आज तारा ब्युटी सैलुनबाट', en: 'Hello! Today from Tara Beauty Salon' },
      { t: 41, ne: 'दशैँका लागि नयाँ ग्लो फेसियल', en: 'A new glow facial for Dashain', mark: 'key' },
      { t: 70, ne: 'पहिले सफा, अनि मास्क, अनि मसाज', en: 'First cleanse, then mask, then massage' },
      { t: 118, ne: 'वाह, यो त साँच्चै राम्रो भयो! (हाँसो)', en: 'Wow, this turned out great! (laughs)', mark: 'fun' },
      { t: 200, ne: 'बुकिङका लागि Messenger मा म्यासेज गर्नुहोस्', en: 'Message us on Messenger to book', mark: 'key' },
      { t: 285, ne: 'उम्... अँ... एकछिन', en: 'Umm... uh... one sec', filler: true },
      { t: 330, ne: 'दशैँको शुभकामना!', en: 'Happy Dashain!' },
    ],
    clips: [
      { title: { en: 'Glow facial in 40s', ne: '४० सेकेन्डमा ग्लो फेसियल' }, start: 38, end: 82 },
      { title: { en: 'The happy moment', ne: 'खुसीको पल' }, start: 108, end: 146 },
      { title: { en: 'How to book', ne: 'कसरी बुक गर्ने' }, start: 190, end: 232 },
    ],
    fixes: [{ heard: 'मेसेन्जर', fix: 'Messenger' }, { heard: 'ग्लो फेसिएल', fix: 'ग्लो फेसियल' }],
  },
  ipo: {
    file: 'ipo_explainer_live.mp4', duration: 1214, size: '402 MB',
    lines: [
      { t: 6, ne: 'नमस्ते, IPO नेपालमा स्वागत छ', en: 'Hello, welcome to IPO Nepal' },
      { t: 95, ne: '[Company] को IPO [Date] देखि खुल्छ', en: '[Company] IPO opens from [Date]', mark: 'key' },
      { t: 260, ne: 'मेरो सेयरमा ASBA कसरी भर्ने, हेरौँ', en: 'Let’s see how to fill ASBA on Mero Share', mark: 'key' },
      { t: 540, ne: 'गल्ती भयो भने... (हाँसो) फेरि सुरु!', en: 'If you make a mistake... (laughs) start again!', mark: 'fun' },
      { t: 800, ne: 'उम्... त्यो... एकछिन', en: 'Umm... that... one sec', filler: true },
      { t: 1100, ne: 'यो लगानी सल्लाह होइन', en: 'This is not investment advice' },
    ],
    clips: [
      { title: { en: 'IPO opens: key dates', ne: 'IPO खुल्यो: मुख्य मिति' }, start: 90, end: 140 },
      { title: { en: 'ASBA in 45 seconds', ne: '४५ सेकेन्डमा ASBA' }, start: 255, end: 300 },
      { title: { en: 'Common mistake', ne: 'सामान्य गल्ती' }, start: 530, end: 568 },
    ],
    fixes: [{ heard: 'आस्बा', fix: 'ASBA' }, { heard: 'मेरो शेयर', fix: 'मेरो सेयर' }],
  },
}
const GENERIC = {
  file: 'shop_video.mp4', duration: 245, size: '120 MB',
  lines: [
    { t: 3, ne: 'नमस्ते! आज हाम्रो पसलबाट', en: 'Hello! Today from our shop' },
    { t: 40, ne: 'यो हप्ताको नयाँ कुरा', en: 'What’s new this week', mark: 'key' },
    { t: 95, ne: 'हेर्नुहोस् त! (हाँसो)', en: 'Just look at this! (laughs)', mark: 'fun' },
    { t: 150, ne: 'अर्डरका लागि फोन गर्नुहोस्', en: 'Call us to order', mark: 'key' },
    { t: 200, ne: 'उम्... अँ...', en: 'Umm... uh...', filler: true },
  ],
  clips: [
    { title: { en: 'What’s new', ne: 'नयाँ के छ' }, start: 36, end: 80 },
    { title: { en: 'Fun moment', ne: 'रमाइलो पल' }, start: 88, end: 126 },
    { title: { en: 'How to order', ne: 'कसरी अर्डर गर्ने' }, start: 140, end: 182 },
  ],
  fixes: [{ heard: 'अडर', fix: 'अर्डर' }],
}

const STEPS = [
  { en: 'Upload', ne: 'अपलोड' },
  { en: 'What AI found', ne: 'AI ले के भेट्यो' },
  { en: 'Edit clips', ne: 'क्लिप मिलाउनुहोस्' },
  { en: 'Subtitles', ne: 'सबटाइटल' },
  { en: 'Music & extras', ne: 'संगीत र अरू' },
  { en: 'Thumbnail & review', ne: 'थम्बनेल र जाँच' },
]
const OUTPUTS = [
  { id: 'reels', en: '3 Reels · 30–60s', ne: '३ रिल · ३०–६० सेकेन्ड', icon: Clapperboard },
  { id: 'long', en: '1 cleaned long video', ne: '१ सफा लामो भिडियो', icon: Video },
  { id: 'quotes', en: 'Quote posts', ne: 'भनाइ पोस्ट', icon: Captions },
  { id: 'carousel', en: 'Carousel from video', ne: 'भिडियोबाट क्यारोसेल', icon: ImageIcon },
]
const HOOKS = [
  { en: 'Start with the result', ne: 'नतिजाबाट सुरु' },
  { en: 'Start with a question', ne: 'प्रश्नबाट सुरु' },
  { en: 'Start with the laugh', ne: 'हाँसोबाट सुरु' },
]
const SUB_STYLES = [
  { id: 'pop', en: 'Bold pop', ne: 'बोल्ड पप' },
  { id: 'clean', en: 'Clean', ne: 'सफा' },
  { id: 'karaoke', en: 'Karaoke', ne: 'काराओके' },
]
const MOODS = [{ id: 'happy', en: 'Happy', ne: 'खुसी' }, { id: 'festive', en: 'Festive', ne: 'चाड' }, { id: 'calm', en: 'Calm', ne: 'शान्त' }, { id: 'upbeat', en: 'Upbeat', ne: 'जोसिलो' }]
const TRACKS = {
  happy: ['Sunny Steps', 'Little Wins', 'Tea Time'],
  festive: ['Madal Morning', 'Tika Day', 'Lights of Tihar'],
  calm: ['Soft Hills', 'Slow River', 'Evening Fog'],
  upbeat: ['City Run', 'Quick Beat', 'Go Go Go'],
}
const OUT_PLATFORMS = [['TT', 'TikTok'], ['IG', 'Reels'], ['YT', 'Shorts'], ['FB', 'Facebook']]
const SLOTS = [{ en: 'Today 6:15 PM', ne: 'आज बेलुका ६:१५' }, { en: 'Tomorrow 12:30 PM', ne: 'भोलि दिउँसो १२:३०' }, { en: 'Sat 7:00 PM', ne: 'शनिबार बेलुका ७:००' }]

export default function VideoStudio({ lang, bizId, offline = false, onClose, onApproveAll }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const biz = bizById[bizId]
  const V = VIDEOS[bizId] || GENERIC
  const kind = PHOTO_KIND[bizId] || 'person'

  const [step, setStep] = useState(0)
  const [upload, setUpload] = useState({ state: 'pick', pct: 0 }) // pick | uploading | paused | watching | done
  const [lines, setLines] = useState(V.lines)
  const [output, setOutput] = useState('reels')
  const [clips, setClips] = useState(V.clips.map((c, i) => ({ ...c, hook: i === 1 ? 2 : 0, reframe: true, trimFillers: true, platforms: ['TT', 'IG', 'YT', 'FB'], slot: i, thumb: 0 })))
  const [active, setActive] = useState(0)
  const [time, setTime] = useState(V.clips[0].start)
  const [playing, setPlaying] = useState(false)
  const [subs, setSubs] = useState({ lang: 'ne', style: 'pop', size: 'M', pos: 'bottom' })
  const [fixed, setFixed] = useState([])
  const [music, setMusic] = useState({ mood: bizId === 'tara' ? 'festive' : 'happy', track: 0, duck: true, intro: true, paid: false, preview: null })
  const [title, setTitle] = useState('')
  const [toast, setToast] = useState(null)
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const say = (text) => { setToast(text); const id = setTimeout(() => setToast((c) => (c === text ? null : c)), 3000); timers.current.push(id) }

  const clip = clips[active]
  const setClip = (patch) => setClips((cs) => cs.map((c, i) => (i === active ? { ...c, ...patch } : c)))

  /* upload simulation */
  useEffect(() => {
    if (upload.state !== 'uploading') return
    if (offline && upload.pct >= 40) { setUpload((u) => ({ ...u, state: 'paused' })); return }
    if (upload.pct >= 100) { setUpload({ state: 'watching', pct: 100 }); return }
    const id = setTimeout(() => setUpload((u) => ({ ...u, pct: Math.min(100, u.pct + 7) })), 120)
    return () => clearTimeout(id)
  }, [upload, offline])
  useEffect(() => {
    if (upload.state !== 'watching') return
    const id = setTimeout(() => setUpload((u) => ({ ...u, state: 'done' })), 1600)
    return () => clearTimeout(id)
  }, [upload.state])

  /* playback within the clip */
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setTime((tm) => (tm + 1 > clip.end ? clip.start : tm + 1)), 250)
    return () => clearInterval(id)
  }, [playing, clip.start, clip.end])
  useEffect(() => { setTime(clips[active].start); setPlaying(false) }, [active]) // eslint-disable-line react-hooks/exhaustive-deps

  const canNext = step === 0 ? upload.state === 'done' : true
  const next = () => {
    if (step < STEPS.length - 1) { setStep(step + 1); setPlaying(false); return }
    approveAll()
  }
  const back = () => (step === 0 ? onClose() : setStep(step - 1))

  const approveAll = () => {
    const items = clips.map((c, i) => ({
      id: `v${Date.now()}-${i}`, biz: bizId, title: c.title, headline: c.title,
      format: { en: `Reel · ${mmss(c.end - c.start)}`, ne: `रिल · ${mmss(c.end - c.start)}` },
      platforms: c.platforms, due: SLOTS[c.slot], out: SLOTS[c.slot],
      caption: { en: c.title.en, ne: c.title.ne },
    }))
    if (onApproveAll) onApproveAll(items)
    else say(tx(`${items.length} Reels approved and scheduled`, `${items.length} रिल स्वीकृत र तालिकामा`))
  }

  const subLine = (() => {
    const l = [...lines].reverse().find((x) => x.t <= time && time - x.t < 40)
    if (!l) return t(clip.title)
    return subs.lang === 'both' ? `${l.ne}\n${l.en}` : subs.lang === 'en' ? l.en : l.ne
  })()

  return (
    <div className="relative h-full flex flex-col bg-bg">
      {/* header */}
      <header className="bg-surface border-b border-line px-2 pt-2 pb-2.5">
        <div className="flex items-center gap-1.5">
          <IconButton icon={step === 0 ? X : ArrowLeft} label={step === 0 ? tx('Close', 'बन्द') : tx('Back', 'पछाडि')} onClick={back} />
          <Avatar biz={biz} size={32} />
          <div className="min-w-0 flex-1">
            <p className="text-xs2 text-ink-2 leading-tight">{tx('Video Studio', 'भिडियो स्टुडियो')} · {step + 1}/{STEPS.length}</p>
            <h1 key={step} className="font-display font-extrabold text-[16px] leading-tight truncate motion-safe:animate-content-in">{t(STEPS[step])}</h1>
          </div>
          <Chip tone="neutral">{tx('Sample', 'नमुना')}</Chip>
        </div>
        <div className="mt-2 mx-2 flex gap-1" aria-hidden="true">
          {STEPS.map((_, i) => <span key={i} className={cx('h-1 flex-1 rounded-full transition-colors duration-300', i <= step ? 'bg-primary' : 'bg-neutral-soft')} />)}
        </div>
      </header>

      {offline && (
        <div role="status" className="flex items-center gap-2 px-4 py-2 bg-ink text-white text-sm2">
          <Icon as={WifiOff} size={16} /><span className="flex-1"><b>{tx('You are offline.', 'इन्टरनेट छैन।')}</b> {tx('Upload pauses and continues by itself.', 'अपलोड रोकिन्छ, आफैँ फेरि चल्छ।')}</span>
        </div>
      )}

      <main key={step} className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-6 flex flex-col gap-4 motion-safe:animate-content-in">
        {step === 0 && <UploadStep tx={tx} V={V} upload={upload} setUpload={setUpload} offline={offline} />}

        {step === 1 && (
          <>
            <section className="bg-surface border border-line rounded-2xl shadow-soft p-3.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-extrabold text-[15px]">{tx('Highlights', 'मुख्य पल')}</h2>
                <span className="text-xs2 text-ink-2">{V.file} · {mmss(V.duration)}</span>
              </div>
              <Timeline V={V} lines={lines} />
              <div className="mt-2 flex flex-wrap gap-3 text-xs2 text-ink-2">
                <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-primary" />{tx('Key point', 'मुख्य कुरा')}</span>
                <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#E8A23B]" />{tx('Funny moment', 'रमाइलो पल')}</span>
                <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-ink-2/40" />{tx('Pause / filler', 'रोकाइ / उम्')}</span>
              </div>
            </section>

            <section className="bg-surface border border-line rounded-2xl shadow-soft p-3.5">
              <h2 className="font-display font-extrabold text-[15px]">{tx('Transcript', 'बोलेको कुरा')} <span className="text-xs2 font-semibold text-ink-2">· {tx('tap to fix', 'थिचेर सच्याउनुहोस्')}</span></h2>
              <p className="text-xs2 text-ink-2 mt-0.5 flex items-center gap-1"><Icon as={Mic} size={13} />{tx('Nepali + English mix found. Both are kept.', 'नेपाली + अंग्रेजी मिसिएको भेटियो। दुवै राखिन्छ।')}</p>
              <ul className="mt-2 flex flex-col gap-1.5">
                {lines.map((l, i) => (
                  <li key={l.t} className={cx('flex gap-2 items-start rounded-xl px-2 py-1.5', l.filler && 'opacity-60')}>
                    <span className="text-xs2 font-semibold text-ink-2 w-10 shrink-0 pt-2">{mmss(l.t)}</span>
                    <label className="sr-only" htmlFor={`ln-${i}`}>{tx('Line at', 'लाइन')} {mmss(l.t)}</label>
                    <input id={`ln-${i}`} lang="ne" value={l.ne} onChange={(e) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, ne: e.target.value } : x)))}
                      className="flex-1 min-w-0 h-9 bg-transparent rounded-lg px-1.5 text-body outline-none hover:bg-neutral-soft focus:bg-surface focus:ring-2 focus:ring-primary/30" />
                    {l.mark && <span className={cx('mt-2.5 h-2.5 w-2.5 rounded-full shrink-0', l.mark === 'fun' ? 'bg-[#E8A23B]' : 'bg-primary')} aria-label={l.mark === 'fun' ? 'Funny moment' : 'Key point'} />}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="out-h">
              <h2 id="out-h" className="font-display font-extrabold text-[15px] mb-2">{tx('What should we make?', 'के बनाउने?')}</h2>
              <div className="grid grid-cols-2 gap-2">
                {OUTPUTS.map((o) => (
                  <button key={o.id} type="button" aria-pressed={output === o.id} onClick={() => { setOutput(o.id); if (o.id !== 'reels') say(tx('This prototype shows the 3 Reels path', 'यो प्रोटोटाइपमा ३ रिल देखाइएको छ')) }}
                    className={cx('min-h-[76px] rounded-2xl border p-3 text-left flex flex-col gap-1.5 transition-colors', output === o.id ? 'border-primary bg-primary-soft' : 'border-line bg-surface hover:border-primary/40')}>
                    <Icon as={o.icon} size={20} className={output === o.id ? 'text-primary' : 'text-ink-2'} />
                    <span className={cx('text-sm2 font-semibold leading-tight', output === o.id && 'text-primary')}>{t(o)}</span>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {step >= 2 && step <= 4 && (
          <>
            <div role="tablist" aria-label={tx('Clips', 'क्लिप')} className="flex gap-2">
              {clips.map((c, i) => (
                <button key={i} type="button" role="tab" aria-selected={active === i} onClick={() => setActive(i)}
                  className={cx('flex-1 min-w-0 h-12 rounded-xl border px-2 text-left transition-colors', active === i ? 'border-primary bg-primary-soft' : 'border-line bg-surface')}>
                  <span className={cx('block text-xs2 font-bold', active === i ? 'text-primary' : 'text-ink-2')}>Reel {i + 1} · {mmss(c.end - c.start)}</span>
                  <span className="block text-[11.5px] font-semibold truncate">{t(c.title)}</span>
                </button>
              ))}
            </div>
            <ReelPreview biz={biz} kind={kind} clip={clip} time={time} playing={playing} setPlaying={setPlaying} subLine={step >= 3 || subs ? subLine : ''}
              subs={subs} tx={tx} showSubs={step >= 3} />
          </>
        )}

        {step === 2 && (
          <>
            <section className="bg-surface border border-line rounded-2xl shadow-soft p-3.5">
              <h2 className="font-display font-extrabold text-[15px] flex items-center gap-1.5"><Icon as={Scissors} size={17} />{tx('Trim', 'काट्नुहोस्')}</h2>
              <TrimBar clip={clip} base={V.clips[active]} time={time} V={V} onChange={(s, e) => { setClip({ start: s, end: e }); setTime(s) }} tx={tx} />
              {(clip.end - clip.start < 30 || clip.end - clip.start > 60) && (
                <p className="mt-2 text-xs2 font-semibold text-warn flex items-center gap-1"><Icon as={CircleAlert} size={14} />{tx('Reels do best at 30–60 seconds.', 'रिल ३०–६० सेकेन्डमा राम्रो चल्छ।')}</p>
              )}
            </section>
            <section className="bg-surface border border-line rounded-2xl shadow-soft p-3.5">
              <h2 className="font-display font-extrabold text-[15px]">{tx('Hook · first 3 seconds', 'हुक · पहिलो ३ सेकेन्ड')}</h2>
              <div className="mt-2 flex flex-col gap-1.5">
                {HOOKS.map((h, i) => (
                  <button key={i} type="button" aria-pressed={clip.hook === i} onClick={() => setClip({ hook: i })}
                    className={cx('h-11 rounded-xl border px-3 text-sm2 font-semibold flex items-center gap-2 text-left', clip.hook === i ? 'border-primary bg-primary-soft text-primary' : 'border-line')}>
                    <Icon as={clip.hook === i ? CircleCheck : Star} size={17} />{t(h)}
                  </button>
                ))}
              </div>
            </section>
            <section className="bg-surface border border-line rounded-2xl shadow-soft divide-y divide-line">
              <Toggle on={clip.reframe} onChange={(v) => setClip({ reframe: v })} title={tx('Auto-reframe', 'आफैँ फ्रेम मिलाउने')} sub={tx('Keeps the face in the centre of 9:16', '९:१६ मा अनुहार बीचमा राख्छ')} />
              <Toggle on={clip.trimFillers} onChange={(v) => setClip({ trimFillers: v })} title={tx('Remove pauses and “umm”', 'रोकाइ र “उम्” हटाउने')} sub={tx('Saves about 4 seconds in this clip', 'यो क्लिपमा करिब ४ सेकेन्ड बचत')} />
            </section>
          </>
        )}

        {step === 3 && (
          <>
            <section className="bg-surface border border-line rounded-2xl shadow-soft p-3.5 flex flex-col gap-3">
              <div>
                <p className="text-xs2 font-semibold text-ink-2 mb-1.5">{tx('Language', 'भाषा')}</p>
                <Segmented label="Subtitle language" value={subs.lang} onChange={(v) => setSubs((s) => ({ ...s, lang: v }))}
                  options={[{ id: 'ne', label: 'नेपाली' }, { id: 'en', label: 'English' }, { id: 'both', label: tx('Both', 'दुवै') }]} />
              </div>
              <div>
                <p className="text-xs2 font-semibold text-ink-2 mb-1.5">{tx('Style', 'शैली')}</p>
                <div className="grid grid-cols-3 gap-2">
                  {SUB_STYLES.map((s) => (
                    <button key={s.id} type="button" aria-pressed={subs.style === s.id} onClick={() => setSubs((x) => ({ ...x, style: s.id }))}
                      className={cx('h-16 rounded-xl border-2 grid place-items-center bg-ink text-white', subs.style === s.id ? 'border-primary' : 'border-transparent')}>
                      <SubText style={s.id} size="S" text={t(s)} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs2 font-semibold text-ink-2 mb-1.5">{tx('Size', 'आकार')}</p>
                  <Segmented label="Subtitle size" value={subs.size} onChange={(v) => setSubs((s) => ({ ...s, size: v }))} options={[{ id: 'S', label: 'S' }, { id: 'M', label: 'M' }, { id: 'L', label: 'L' }]} />
                </div>
                <div>
                  <p className="text-xs2 font-semibold text-ink-2 mb-1.5">{tx('Position', 'ठाउँ')}</p>
                  <Segmented label="Subtitle position" value={subs.pos} onChange={(v) => setSubs((s) => ({ ...s, pos: v }))} options={[{ id: 'top', label: tx('Top', 'माथि') }, { id: 'middle', label: tx('Mid', 'बीच') }, { id: 'bottom', label: tx('Low', 'तल') }]} />
                </div>
              </div>
            </section>
            <section className="bg-surface border border-line rounded-2xl shadow-soft p-3.5">
              <h2 className="font-display font-extrabold text-[15px]">{tx('Quick fixes', 'छिटो सच्याउने')}</h2>
              <p className="text-xs2 text-ink-2">{tx('Words AI was not sure about', 'AI लाई पक्का नभएका शब्द')}</p>
              <ul className="mt-2 flex flex-col gap-2">
                {V.fixes.map((f) => {
                  const done = fixed.includes(f.heard)
                  return (
                    <li key={f.heard} className="flex items-center gap-2 rounded-xl bg-neutral-soft px-3 py-2">
                      <span className="flex-1 text-sm2" lang="ne"><s className="text-ink-2">{f.heard}</s> → <b>{f.fix}</b></span>
                      {done ? <Chip tone="approved" icon={Check}>{tx('Fixed', 'सच्चियो')}</Chip>
                        : <Button size="compact" variant="secondary" onClick={() => { setFixed((x) => [...x, f.heard]); say(tx('Fixed in all 3 Reels', '३ वटै रिलमा सच्चियो')) }}>{tx('Fix', 'सच्याउनुहोस्')}</Button>}
                    </li>
                  )
                })}
              </ul>
            </section>
          </>
        )}

        {step === 4 && (
          <>
            <section className="bg-surface border border-line rounded-2xl shadow-soft p-3.5">
              <h2 className="font-display font-extrabold text-[15px] flex items-center gap-1.5"><Icon as={Music2} size={17} />{tx('Music', 'संगीत')}</h2>
              <p className="text-xs2 text-ink-2">{tx('Licensed, royalty-free music only', 'लाइसेन्स भएको, रोयल्टी-फ्री संगीत मात्र')}</p>
              <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
                {MOODS.map((m) => (
                  <button key={m.id} type="button" aria-pressed={music.mood === m.id} onClick={() => setMusic((x) => ({ ...x, mood: m.id, track: 0 }))}
                    className={cx('shrink-0 h-9 px-3.5 rounded-full border text-sm2 font-semibold', music.mood === m.id ? 'border-primary bg-primary-soft text-primary' : 'border-line')}>{t(m)}</button>
                ))}
              </div>
              <ul className="mt-2 flex flex-col gap-1.5">
                {TRACKS[music.mood].map((name, i) => {
                  const on = music.track === i
                  const prev = music.preview === i
                  return (
                    <li key={name} className={cx('flex items-center gap-2 rounded-xl border px-2 py-1.5', on ? 'border-primary bg-primary-soft/60' : 'border-line')}>
                      <IconButton icon={prev ? Pause : Play} label={`${prev ? 'Pause' : 'Play'} ${name}`} onClick={() => setMusic((x) => ({ ...x, preview: prev ? null : i }))} />
                      <button type="button" onClick={() => setMusic((x) => ({ ...x, track: i }))} className="flex-1 text-left min-h-11">
                        <span className="block text-sm2 font-semibold">{name}</span>
                        <span className="block text-xs2 text-ink-2">{prev ? <Eq /> : `0:${30 + i * 7} · ${tx('Licensed', 'लाइसेन्स')}`}</span>
                      </button>
                      {on && <Icon as={Check} className="text-primary mr-2 motion-safe:animate-pop" />}
                    </li>
                  )
                })}
              </ul>
            </section>
            <section className="bg-surface border border-line rounded-2xl shadow-soft divide-y divide-line">
              <Toggle on={music.duck} onChange={(v) => setMusic((x) => ({ ...x, duck: v }))} title={tx('Lower music when someone talks', 'बोल्दा संगीत सानो')} sub={tx('Voice stays clear', 'आवाज स्पष्ट रहन्छ')} />
              <Toggle on={music.intro} onChange={(v) => setMusic((x) => ({ ...x, intro: v }))} title={tx('Intro and outro from brand kit', 'ब्रान्ड किटबाट सुरु र अन्त्य')} sub={tx('1s logo at start and end', 'सुरु र अन्त्यमा १ सेकेन्ड लोगो')} />
              <Toggle on={music.paid} onChange={(v) => setMusic((x) => ({ ...x, paid: v }))} title={tx('Paid partnership', 'सशुल्क साझेदारी')} sub={tx('Turn on for sponsored posts; adds the label', 'स्पोन्सर पोस्टमा खोल्नुहोस्; लेबल थपिन्छ')} />
            </section>
          </>
        )}

        {step === 5 && (
          <>
            <section className="bg-surface border border-line rounded-2xl shadow-soft p-3.5">
              <h2 className="font-display font-extrabold text-[15px]">{tx('Thumbnail', 'थम्बनेल')} · Reel {active + 1}</h2>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {[0, 1, 2].map((i) => (
                  <button key={i} type="button" aria-pressed={clip.thumb === i} aria-label={`${tx('Frame', 'फ्रेम')} ${i + 1}`} onClick={() => setClip({ thumb: i })}
                    className={cx('relative min-w-0 rounded-xl overflow-hidden border-2 aspect-[9/16]', clip.thumb === i ? 'border-primary' : 'border-transparent')}>
                    <PhotoArt kind={kind} biz={biz} zoom={1 + i * 0.18} brightness={95 + i * 6} />
                    <span className="absolute left-1 right-1 bottom-1.5 font-display font-extrabold text-white text-[12px] leading-tight text-left px-1 py-0.5 rounded" style={{ background: biz.color }}>{title || t(clip.title)}</span>
                    {clip.thumb === i && <span className="absolute top-1 right-1 h-6 w-6 rounded-full bg-primary text-white grid place-items-center motion-safe:animate-pop"><Icon as={Check} size={14} /></span>}
                  </button>
                ))}
              </div>
              <label htmlFor="th-title" className="block mt-3 text-xs2 font-semibold text-ink-2">{tx('Title on thumbnail', 'थम्बनेलको शीर्षक')}</label>
              <input id="th-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t(clip.title)} maxLength={28}
                className="mt-1 w-full h-11 rounded-xl border border-line px-3 text-body outline-none focus:border-primary focus:ring-2 focus:ring-primary/30" />
              <p className="text-xs2 text-ink-2 mt-1 text-right">{(title || t(clip.title)).length}/28</p>
            </section>

            <section aria-labelledby="rv-h">
              <h2 id="rv-h" className="font-display font-extrabold text-[15px] mb-2">{tx('Review & schedule', 'जाँच र तालिका')}</h2>
              <ul className="flex flex-col gap-2">
                {clips.map((c, i) => (
                  <li key={i} className="bg-surface border border-line rounded-2xl shadow-soft p-3 flex gap-3">
                    <button type="button" onClick={() => setActive(i)} className="relative w-[54px] h-[96px] rounded-lg overflow-hidden shrink-0" aria-label={`Reel ${i + 1}`}>
                      <PhotoArt kind={kind} biz={biz} zoom={1 + c.thumb * 0.18} />
                      <span className="absolute bottom-1 left-1 text-[9px] font-bold text-white bg-black/50 rounded px-1">{mmss(c.end - c.start)}</span>
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm2 font-semibold truncate">Reel {i + 1} · {t(c.title)}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {OUT_PLATFORMS.map(([p, name]) => {
                          const on = c.platforms.includes(p)
                          return (
                            <button key={p} type="button" aria-pressed={on} onClick={() => setClips((cs) => cs.map((x, j) => (j === i ? { ...x, platforms: on ? x.platforms.filter((y) => y !== p) : [...x.platforms, p] } : x)))}
                              className={cx('h-8 px-2 rounded-lg border text-[11.5px] font-semibold', on ? 'border-primary bg-primary-soft text-primary' : 'border-line text-ink-2')}>{name}</button>
                          )
                        })}
                      </div>
                      <button type="button" onClick={() => setClips((cs) => cs.map((x, j) => (j === i ? { ...x, slot: (x.slot + 1) % SLOTS.length } : x)))}
                        className="mt-1.5 h-8 inline-flex items-center gap-1.5 text-xs2 font-semibold text-primary">
                        <Icon as={CalendarClock} size={14} />{t(SLOTS[c.slot])} · {tx('change', 'बदल्नुहोस्')}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}

        <p className="text-xs2 text-ink-2 text-center flex items-center justify-center gap-1.5">
          <Icon as={ShieldCheck} size={14} />{tx('AI never changes a face or a voice. Licensed music only.', 'AI ले अनुहार वा आवाज कहिल्यै बदल्दैन। लाइसेन्स भएको संगीत मात्र।')}
        </p>
      </main>

      {toast && <div className="absolute left-3 right-3 bottom-[96px] z-30"><Toast icon={Check}>{toast}</Toast></div>}

      <footer className="bg-surface border-t border-line px-4 pt-2.5 pb-5">
        {step === 0 && !canNext && <p className="text-xs2 text-ink-2 text-center mb-2">{tx('Pick a video to continue', 'अगाडि बढ्न भिडियो छान्नुहोस्')}</p>}
        <Button full icon={step === STEPS.length - 1 ? Check : undefined} disabled={!canNext} onClick={next}>
          {step === STEPS.length - 1 ? tx(`Approve all ${clips.length} Reels`, `${clips.length} वटै रिल स्वीकृत`) : `${tx('Next', 'अर्को')}: ${t(STEPS[step + 1])}`}
        </Button>
      </footer>
    </div>
  )
}

/* ================= pieces ================= */

function UploadStep({ tx, V, upload, setUpload, offline }) {
  if (upload.state === 'pick') {
    return (
      <>
        <div className="rounded-2xl border-2 border-dashed border-primary/30 bg-surface p-6 flex flex-col items-center text-center gap-3">
          <span className="h-16 w-16 rounded-2xl bg-primary-soft text-primary grid place-items-center"><Icon as={Video} size={30} /></span>
          <h2 className="font-display text-h2 font-bold">{tx('Upload your video', 'आफ्नो भिडियो अपलोड गर्नुहोस्')}</h2>
          <p className="text-sm2 text-ink-2 max-w-[260px]">{tx('Raw video is fine. AI finds the best moments and makes short Reels.', 'नमिलाएको भिडियो भए पनि हुन्छ। AI ले राम्रा पल खोजेर छोटा रिल बनाउँछ।')}</p>
          <div className="grid grid-cols-2 gap-2 w-full">
            <Button icon={Upload} onClick={() => setUpload({ state: 'uploading', pct: 0 })}>{tx('From phone', 'फोनबाट')}</Button>
            <Button variant="secondary" icon={Video} onClick={() => setUpload({ state: 'uploading', pct: 0 })}>{tx('Record', 'रेकर्ड')}</Button>
          </div>
          <p className="text-xs2 text-ink-2">{tx('Up to 30 min · MP4 or MOV · up to 2 GB', '३० मिनेटसम्म · MP4 वा MOV · २ GB सम्म')}</p>
        </div>
        <Minutes tx={tx} />
      </>
    )
  }
  const done = upload.state === 'done'
  return (
    <>
      <section className="bg-surface border border-line rounded-2xl shadow-soft p-3.5">
        <div className="flex gap-3 items-center">
          <span className="h-12 w-12 rounded-xl bg-ink text-white grid place-items-center shrink-0"><Icon as={Video} /></span>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm2 truncate">{V.file}</p>
            <p className="text-xs2 text-ink-2">{mmss(V.duration)} · {V.size}</p>
          </div>
          {done && <Icon as={CircleCheck} className="text-success motion-safe:animate-pop" />}
        </div>
        <div className="mt-3 h-2 rounded-full bg-neutral-soft overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={upload.pct} aria-label={tx('Upload', 'अपलोड')}>
          <div className={cx('h-full rounded-full transition-[width] duration-150', upload.state === 'paused' ? 'bg-warn' : done ? 'bg-success' : 'bg-primary')} style={{ width: `${upload.pct}%` }} />
        </div>
        <p className="mt-2 text-xs2 font-semibold flex items-center gap-1.5">
          {upload.state === 'uploading' && <span className="text-ink-2">{tx('Uploading', 'अपलोड हुँदैछ')} {upload.pct}% · {tx('small chunks, safe on slow internet', 'सानो-सानो टुक्रामा, कमजोर इन्टरनेटमा पनि सुरक्षित')}</span>}
          {upload.state === 'paused' && <span className="text-warn flex items-center gap-1"><Icon as={WifiOff} size={14} />{tx('Paused at', 'रोकियो')} {upload.pct}% · {tx('continues when internet is back', 'इन्टरनेट आएपछि आफैँ चल्छ')}</span>}
          {upload.state === 'watching' && <span className="text-primary flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-full border-2 border-primary border-t-transparent motion-safe:animate-spin" />{tx('AI is watching your video…', 'AI ले भिडियो हेर्दैछ…')}</span>}
          {done && <span className="text-success">{tx('Ready · found 3 highlights and the transcript', 'तयार · ३ मुख्य पल र बोलेको कुरा भेटियो')}</span>}
        </p>
        {upload.state === 'paused' && !offline && <Button size="compact" variant="secondary" className="mt-2" onClick={() => setUpload((u) => ({ ...u, state: 'uploading' }))}>{tx('Resume', 'फेरि चलाउनुहोस्')}</Button>}
      </section>
      {upload.state === 'watching' && (
        <div className="grid grid-cols-3 gap-2" aria-hidden="true">
          {[Mic, Sparkles, Smile].map((I, i) => (
            <div key={i} className="rounded-xl bg-surface border border-line p-2.5 flex flex-col items-center gap-1 text-xs2 text-ink-2 motion-safe:animate-row-in" style={{ animationDelay: `${i * 200}ms`, animationFillMode: 'both' }}>
              <Icon as={I} size={18} className="text-primary" />{[tx('Transcript', 'बोलेको कुरा'), tx('Highlights', 'मुख्य पल'), tx('Faces', 'अनुहार')][i]}
            </div>
          ))}
        </div>
      )}
      <Minutes tx={tx} />
    </>
  )
}

function Minutes({ tx }) {
  return (
    <div className="bg-surface border border-line rounded-2xl p-3.5">
      <div className="flex justify-between text-sm2"><span className="text-ink-2">{tx('Video minutes this month', 'यो महिनाको भिडियो मिनेट')}</span><span className="font-semibold">{tx('18 of 60 used', '६० मध्ये १८ प्रयोग')}</span></div>
      <div className="mt-2 h-2 rounded-full bg-neutral-soft overflow-hidden"><div className="h-full w-[30%] rounded-full bg-primary" /></div>
      <p className="text-xs2 text-ink-2 mt-1.5">{tx('Sample numbers', 'नमुना अंक')}</p>
    </div>
  )
}

function Timeline({ V, lines }) {
  return (
    <div className="relative mt-3 h-10 rounded-lg bg-neutral-soft overflow-hidden" role="img" aria-label="Highlights timeline">
      {[...Array(40)].map((_, i) => <span key={i} className="absolute bottom-0 w-[2px] bg-ink-2/15" style={{ left: `${i * 2.5}%`, height: `${20 + ((i * 37) % 60)}%` }} />)}
      {V.clips.map((c, i) => <span key={i} className="absolute top-0 bottom-0 bg-primary/15 border-x-2 border-primary/50" style={{ left: `${(c.start / V.duration) * 100}%`, width: `${((c.end - c.start) / V.duration) * 100}%` }} />)}
      {lines.filter((l) => l.mark || l.filler).map((l) => (
        <span key={l.t} className={cx('absolute top-1 h-3 w-3 -ml-1.5 rounded-full ring-2 ring-white', l.mark === 'fun' ? 'bg-[#E8A23B]' : l.filler ? 'bg-ink-2/40' : 'bg-primary')} style={{ left: `${(l.t / V.duration) * 100}%` }} />
      ))}
    </div>
  )
}

function ReelPreview({ biz, kind, clip, time, playing, setPlaying, subLine, subs, tx, showSubs }) {
  const pos = { top: 'top-6', middle: 'top-1/2 -translate-y-1/2', bottom: 'bottom-10' }[subs.pos]
  const pct = ((time - clip.start) / Math.max(1, clip.end - clip.start)) * 100
  return (
    <div className="flex justify-center">
      <div className="relative w-[180px] h-[320px] rounded-2xl overflow-hidden bg-ink shadow-soft">
        <div className="absolute inset-0" style={{ transform: clip.reframe ? 'scale(1.12)' : 'scale(1)', transition: 'transform 300ms ease' }}>
          <PhotoArt kind={kind} biz={biz} zoom={1 + ((time % 9) / 60)} />
        </div>
        {showSubs && subLine && (
          <div className={cx('absolute left-2 right-2 text-center', pos)}>
            <SubText style={subs.style} size={subs.size} text={subLine} />
          </div>
        )}
        <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? tx('Pause', 'रोक्नुहोस्') : tx('Play', 'चलाउनुहोस्')}
          className={cx('absolute inset-0 grid place-items-center transition-opacity', playing ? 'opacity-0 hover:opacity-100' : 'opacity-100')}>
          <span className="h-12 w-12 rounded-full bg-black/45 text-white grid place-items-center"><Icon as={playing ? Pause : Play} size={22} /></span>
        </button>
        <div className="absolute left-2 right-2 bottom-2">
          <div className="h-1 rounded-full bg-white/30 overflow-hidden"><div className="h-full bg-white" style={{ width: `${pct}%` }} /></div>
          <p className="mt-1 text-[10px] font-semibold text-white/90 flex justify-between"><span>{mmss(time - clip.start)}</span><span>{mmss(clip.end - clip.start)}</span></p>
        </div>
        <span className="absolute top-2 left-2 text-[9.5px] font-bold text-white bg-black/45 rounded px-1.5 py-0.5">9:16</span>
      </div>
    </div>
  )
}

function SubText({ style, size, text }) {
  const fs = { S: 11, M: 13, L: 16 }[size]
  if (style === 'pop') return <span lang="ne" className="inline px-1.5 py-0.5 rounded-md bg-[#FFE14D] text-ink font-display font-extrabold whitespace-pre-line leading-snug box-decoration-clone" style={{ fontSize: fs }}>{text}</span>
  if (style === 'karaoke') {
    const words = text.split(' ')
    return <span lang="ne" className="font-display font-extrabold text-white whitespace-pre-line leading-snug drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" style={{ fontSize: fs }}>
      {words.map((w, i) => <span key={i} style={{ color: i < Math.ceil(words.length / 2) ? '#FFE14D' : '#FFFFFF' }}>{w} </span>)}
    </span>
  }
  return <span lang="ne" className="inline px-1.5 py-0.5 rounded bg-black/55 text-white font-semibold whitespace-pre-line leading-snug box-decoration-clone" style={{ fontSize: fs }}>{text}</span>
}

function TrimBar({ clip, base, time, V, onChange, tx }) {
  const min = Math.max(0, base.start - 30)
  const max = Math.min(V.duration, base.end + 30)
  const span = max - min
  const L = ((clip.start - min) / span) * 100
  const R = ((clip.end - min) / span) * 100
  const P = ((time - min) / span) * 100
  return (
    <div className="mt-3">
      <div className="relative h-14 rounded-xl bg-neutral-soft overflow-hidden">
        {[...Array(24)].map((_, i) => <span key={i} className="absolute top-1.5 bottom-1.5 w-[3.4%] rounded bg-ink-2/15" style={{ left: `${i * 4.2 + 0.4}%` }} />)}
        <div className="absolute top-0 bottom-0 border-y-[3px] border-x-[10px] border-primary rounded-xl bg-primary/10" style={{ left: `${L}%`, width: `${R - L}%` }} />
        <div className="absolute top-0 bottom-0 w-0.5 bg-ink" style={{ left: `${P}%` }} aria-hidden="true" />
      </div>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <label className="text-xs2 font-semibold text-ink-2">{tx('Start', 'सुरु')} · {mmss(clip.start)}
          <input type="range" min={min} max={clip.end - 10} value={clip.start} onChange={(e) => onChange(+e.target.value, clip.end)} className="w-full accent-[#2F4FD8] h-8" />
        </label>
        <label className="text-xs2 font-semibold text-ink-2">{tx('End', 'अन्त्य')} · {mmss(clip.end)}
          <input type="range" min={clip.start + 10} max={max} value={clip.end} onChange={(e) => onChange(clip.start, +e.target.value)} className="w-full accent-[#2F4FD8] h-8" />
        </label>
      </div>
      <p className="text-xs2 text-ink-2">{tx('Length', 'लम्बाइ')}: <b className="text-ink">{mmss(clip.end - clip.start)}</b></p>
    </div>
  )
}

function Toggle({ on, onChange, title, sub }) {
  return (
    <label className="flex items-center gap-3 px-3.5 py-3 cursor-pointer min-h-14">
      <span className="flex-1 min-w-0"><span className="block text-sm2 font-semibold">{title}</span><span className="block text-xs2 text-ink-2">{sub}</span></span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} className="sr-only peer" />
      <span aria-hidden="true" className={cx('relative h-7 w-12 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary', on ? 'bg-success' : 'bg-ink-2/30')}>
        <span className={cx('absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform', on ? 'translate-x-[22px]' : 'translate-x-0.5')} />
      </span>
    </label>
  )
}

function Eq() {
  return (
    <span className="inline-flex items-end gap-0.5 h-3" aria-label="Playing">
      {[0, 1, 2, 3].map((i) => <span key={i} className="w-0.5 bg-primary rounded motion-safe:animate-pulse" style={{ height: `${40 + i * 15}%`, animationDelay: `${i * 120}ms` }} />)}
    </span>
  )
}
