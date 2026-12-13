// Onboarding — spec §6.1, 8 screens. Ends in key flow 1: first post approved.
// Welcome → Sign in (phone OTP / Google) → Business type (sets the mode) → Business details
// → Connect social accounts → Brand kit → Posting rhythm → Ready.
import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, ShieldCheck, Store, UtensilsCrossed, Scissors, Pill, Milk, Sprout, GraduationCap, Hotel, Landmark,
  Video, Smartphone, Shapes, ImagePlus, Check, Loader2, Link2, Pencil, CircleCheck, Sparkles, CalendarDays, PenLine,
} from 'lucide-react'
import { Button, Card, Chip, Icon, IconButton } from '../components/ui.jsx'
import { PostCanvas } from '../components/PostCanvas.jsx'

const cx = (...c) => c.filter(Boolean).join(' ')
const NE_DIGITS = '०१२३४५६७८९'
const neNum = (s) => String(s).replace(/\d/g, (x) => NE_DIGITS[x])
const d = (en, ne) => ({ en, ne })
const STEPS = 8

const TYPES = [
  ['shop', Store, d('Shop', 'पसल'), 'business'], ['restaurant', UtensilsCrossed, d('Restaurant', 'रेस्टुरेन्ट'), 'business'],
  ['salon', Scissors, d('Beauty salon', 'ब्युटी सैलुन'), 'business'], ['pharmacy', Pill, d('Pharmacy', 'फार्मेसी'), 'business'],
  ['dairy', Milk, d('Dairy', 'डेरी'), 'business'], ['farm', Sprout, d('Farm / Krishi', 'कृषि'), 'simple'],
  ['school', GraduationCap, d('School / Coaching', 'स्कुल / कोचिङ'), 'business'], ['hotel', Hotel, d('Hotel', 'होटल'), 'business'],
  ['bank', Landmark, d('Bank / Co-op', 'बैंक / सहकारी'), 'enterprise'], ['creator', Video, d('Creator', 'क्रिएटर'), 'creator'],
  ['app', Smartphone, d('App / Startup', 'एप / स्टार्टअप'), 'business'], ['other', Shapes, d('Other', 'अन्य'), 'business'],
]
const MODES = {
  simple: [d('Simple mode', 'सरल मोड'), d('Nepali first, big buttons, 3 tabs', 'नेपाली, ठूला बटन, ३ ट्याब'), '#2F6B3A'],
  business: [d('Business mode', 'बिजनेस मोड'), d('Offers, bookings, auto-post', 'अफर, बुकिङ, आफैँ पोस्ट'), '#2F4FD8'],
  creator: [d('Creator mode', 'क्रिएटर मोड'), d('Video Studio, Reels, subtitles', 'भिडियो स्टुडियो, रिल, सबटाइटल'), '#E2553A'],
  enterprise: [d('Enterprise mode', 'इन्टरप्राइज मोड'), d('Branches, approval chain, audit', 'शाखा, स्वीकृति क्रम, अडिट'), '#1B2B4B'],
}
const DISTRICTS = ['Kathmandu', 'Lalitpur', 'Bhaktapur', 'Kaski', 'Chitwan', 'Rupandehi', 'Morang', 'Jhapa', 'Banke']
const PALETTES = [['#7B2D5B', '#E8B04B', '#FBF7F2'], ['#0E5E6F', '#F2C14E', '#F4F6F9'], ['#2F6B3A', '#F4D35E', '#FAF8F0']]

export default function Onboarding({ lang: appLang, startStep = 1, onFinish }) {
  const [lang, setLang] = useState(appLang)
  useEffect(() => setLang(appLang), [appLang])
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const num = (n) => (lang === 'en' ? String(n) : neNum(n))

  const [step, setStep] = useState(startStep)
  const [type, setType] = useState(startStep > 3 ? 'salon' : null)
  const [name, setName] = useState(startStep > 4 ? 'Tara Beauty Salon' : '')
  const [palette, setPalette] = useState(0)
  const next = () => setStep((s) => Math.min(STEPS, s + 1))
  const back = () => setStep((s) => Math.max(1, s - 1))
  const biz = { id: 'tara', initials: (name || 'TB').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(), color: PALETTES[palette][0], accent: PALETTES[palette][1], name: { en: name, ne: name } }

  return (
    <div className="h-full flex flex-col bg-surface">
      {step > 1 && (
        <header className="px-2 pt-1 pb-2 flex items-center gap-2">
          <IconButton icon={ArrowLeft} label={tx('Back', 'पछाडि')} onClick={back} />
          <div className="flex-1">
            <div className="h-1.5 rounded-full bg-neutral-soft overflow-hidden" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS} aria-valuenow={step}
              aria-label={tx(`Step ${step} of ${STEPS}`, `${num(STEPS)} मध्ये ${num(step)} चरण`)}>
              <div className="h-full bg-primary rounded-full transition-[width] duration-300" style={{ width: `${(step / STEPS) * 100}%` }} />
            </div>
          </div>
          <span className="text-xs2 text-ink-2 w-10 text-right pr-2">{num(step)}/{num(STEPS)}</span>
        </header>
      )}
      <main key={step} className="flex-1 overflow-y-auto no-scrollbar px-5 pb-5 flex flex-col motion-safe:animate-content-in">
        {step === 1 && <Welcome {...{ tx, lang, setLang }} onNext={next} />}
        {step === 2 && <SignIn {...{ tx, num, lang }} onNext={next} />}
        {step === 3 && <BusinessType {...{ tx, t }} type={type} setType={setType} onNext={next} />}
        {step === 4 && <Details {...{ tx }} name={name} setName={setName} type={type} onNext={next} />}
        {step === 5 && <Connect {...{ tx }} onNext={next} />}
        {step === 6 && <BrandKit {...{ tx, t }} biz={biz} palette={palette} setPalette={setPalette} onNext={next} />}
        {step === 7 && <Rhythm {...{ tx, num }} onNext={next} />}
        {step === 8 && <Ready {...{ tx }} biz={biz} name={name} onFinish={onFinish} />}
      </main>
    </div>
  )
}

const Title = ({ children, sub }) => (
  <div className="pt-2 pb-4">
    <h1 className="font-display font-extrabold text-h1 leading-tight">{children}</h1>
    {sub && <p className="text-body text-ink-2 mt-1.5">{sub}</p>}
  </div>
)
const Footer = ({ children }) => <div className="mt-auto pt-4 flex flex-col gap-2">{children}</div>

/* 1 */
function Welcome({ tx, lang, setLang, onNext }) {
  return (
    <div className="flex-1 flex flex-col">
      <div className="flex justify-end pt-3">
        <div className="flex p-1 bg-neutral-soft rounded-xl gap-1" role="radiogroup" aria-label="Language / भाषा">
          {[['ne', 'नेपाली'], ['en', 'English']].map(([id, l]) => (
            <button key={id} type="button" role="radio" aria-checked={lang === id} onClick={() => setLang(id)}
              className={cx('h-9 px-3 rounded-[10px] text-sm2 font-semibold', lang === id ? 'bg-surface shadow-soft' : 'text-ink-2')} lang={id}>{l}</button>
          ))}
        </div>
      </div>
      <div className="flex-1 flex flex-col justify-center gap-6">
        <span className="h-16 w-16 rounded-2xl bg-primary text-white grid place-items-center font-display font-extrabold text-[22px]" aria-hidden="true">CH</span>
        <div>
          <p className="font-display font-extrabold text-[30px] leading-tight" lang="ne">तपाईंको व्यवसायको पोस्ट, हामी बनाउँछौँ।</p>
          <p className="font-display font-bold text-[19px] text-ink-2 mt-2" lang="en">Posts for your business, made for you. You just approve.</p>
        </div>
        <ul className="flex flex-col gap-2.5 text-body">
          {[tx('Photo, a line or your voice is enough', 'फोटो, एक लाइन वा आवाज भए पुग्छ'), tx('Nepali and English captions', 'नेपाली र अंग्रेजी क्याप्सन'), tx('Replies to comments and messages', 'कमेन्ट र म्यासेजको जवाफ')].map((x) => (
            <li key={x} className="flex gap-2"><Icon as={Check} size={20} className="text-success shrink-0" />{x}</li>
          ))}
        </ul>
      </div>
      <Footer>
        <Button full className="h-[52px]" onClick={onNext}>{tx('Get started', 'सुरु गर्नुहोस्')}</Button>
        <p className="text-xs2 text-ink-2 text-center flex items-center justify-center gap-1.5"><Icon as={ShieldCheck} size={14} />{tx('Nothing goes out without your approval', 'तपाईंको स्वीकृति बिना केही पनि जाँदैन')}</p>
      </Footer>
    </div>
  )
}

/* 2 */
function SignIn({ tx, num, onNext }) {
  const [code, setCode] = useState('+977')
  const [phone, setPhone] = useState('')
  const [sent, setSent] = useState(false)
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [wait, setWait] = useState(30)
  const refs = useRef([])
  useEffect(() => { if (!sent || wait === 0) return; const id = setTimeout(() => setWait((w) => w - 1), 1000); return () => clearTimeout(id) }, [sent, wait])
  const okPhone = phone.replace(/\D/g, '').length >= 9
  const full = otp.every(Boolean)
  const setDigit = (i, v) => {
    const c = v.replace(/\D/g, '').slice(-1)
    setOtp((o) => o.map((x, j) => (j === i ? c : x)))
    if (c && i < 5) refs.current[i + 1]?.focus()
  }
  return (
    <div className="flex-1 flex flex-col">
      <Title sub={sent ? tx(`We sent a 6-digit code to ${code} ${phone}.`, `${code} ${phone} मा ६ अंकको कोड पठायौँ।`) : tx('We will send a code by SMS.', 'SMS मा कोड पठाउँछौँ।')}>
        {sent ? tx('Enter the code', 'कोड हाल्नुहोस्') : tx('Sign in with your phone', 'फोन नम्बरबाट साइन इन')}
      </Title>
      {!sent ? (
        <>
          <label htmlFor="ob-phone" className="text-sm2 font-semibold mb-1.5">{tx('Mobile number', 'मोबाइल नम्बर')}</label>
          <div className="flex h-12 rounded-xl border border-line focus-within:border-primary overflow-hidden">
            <select aria-label={tx('Country code', 'देश कोड')} value={code} onChange={(e) => setCode(e.target.value)} className="bg-neutral-soft px-2 font-semibold text-body outline-none">
              {['+977', '+971', '+974', '+966', '+60', '+81', '+91'].map((c) => <option key={c}>{c}</option>)}
            </select>
            <input id="ob-phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, ''))} placeholder="98XXXXXXXX" className="flex-1 min-w-0 px-3 text-body outline-none" />
          </div>
          <p className="text-xs2 text-ink-2 mt-1.5">{tx('Working abroad? Pick your country code.', 'विदेशमा हुनुहुन्छ? देशको कोड छान्नुहोस्।')}</p>
          <div className="flex items-center gap-3 my-5 text-xs2 text-ink-2"><span className="flex-1 h-px bg-line" />{tx('or', 'वा')}<span className="flex-1 h-px bg-line" /></div>
          <Button variant="secondary" full onClick={onNext}><span className="font-display font-extrabold text-[17px] text-primary">G</span>{tx('Continue with Google', 'Google बाट जारी राख्नुहोस्')}</Button>
          <Footer><Button full className="h-[52px]" disabled={!okPhone} onClick={() => { setSent(true); setTimeout(() => refs.current[0]?.focus(), 50) }}>{tx('Send code', 'कोड पठाउनुहोस्')}</Button></Footer>
        </>
      ) : (
        <>
          <div className="flex gap-2 justify-between" role="group" aria-label={tx('6-digit code', '६ अंकको कोड')}>
            {otp.map((v, i) => (
              <input key={i} ref={(el) => { refs.current[i] = el }} value={v} inputMode="numeric" maxLength={1} aria-label={tx(`Digit ${i + 1}`, `अंक ${num(i + 1)}`)}
                onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Backspace' && !v && i > 0) refs.current[i - 1]?.focus() }}
                className={cx('h-14 w-12 rounded-xl border text-center text-[22px] font-semibold outline-none focus:border-primary focus:ring-2 focus:ring-primary/30', v ? 'border-ink-2/40' : 'border-line')} />
            ))}
          </div>
          <p className="text-xs2 text-ink-2 mt-3">
            {wait > 0 ? tx(`Resend in 0:${String(wait).padStart(2, '0')}`, `०:${neNum(String(wait).padStart(2, '0'))} मा फेरि पठाउन सकिन्छ`)
              : <button type="button" className="text-primary font-semibold h-10" onClick={() => setWait(30)}>{tx('Resend code', 'फेरि पठाउनुहोस्')}</button>}
          </p>
          <p className="text-[11px] text-ink-2 rounded-lg border border-dashed border-line px-2.5 py-1.5 mt-2">{tx('Prototype: any 6 digits work.', 'प्रोटोटाइप: जुनसुकै ६ अंक चल्छ।')}</p>
          <Footer>
            <Button full className="h-[52px]" disabled={!full} onClick={onNext}>{tx('Verify', 'पुष्टि गर्नुहोस्')}</Button>
            <button type="button" className="h-10 text-sm2 font-semibold text-primary" onClick={() => { setSent(false); setOtp(['', '', '', '', '', '']) }}>{tx('Change number', 'नम्बर बदल्नुहोस्')}</button>
          </Footer>
        </>
      )}
    </div>
  )
}

/* 3 */
function BusinessType({ tx, t, type, setType, onNext }) {
  const sel = TYPES.find((x) => x[0] === type)
  const mode = sel && MODES[sel[3]]
  return (
    <div className="flex-1 flex flex-col">
      <Title sub={tx('This sets how the app looks for you. You can change it later.', 'यसले एप कस्तो देखिने तय गर्छ। पछि बदल्न सकिन्छ।')}>{tx('What kind of business?', 'कस्तो व्यवसाय हो?')}</Title>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={tx('Business type', 'व्यवसायको प्रकार')}>
        {TYPES.map(([id, ic, label]) => (
          <button key={id} type="button" role="radio" aria-checked={type === id} onClick={() => setType(id)}
            className={cx('rounded-2xl border-2 p-2 min-h-[84px] flex flex-col items-center justify-center gap-1.5 text-center text-[12.5px] font-semibold leading-tight transition-colors',
              type === id ? 'border-primary bg-primary-soft text-primary' : 'border-line hover:border-ink-2/40')}>
            <Icon as={ic} size={24} />{t(label)}
          </button>
        ))}
      </div>
      {mode && (
        <div className="mt-3 rounded-2xl bg-neutral-soft p-3 flex items-center gap-3 motion-safe:animate-content-in" role="status">
          <span className="h-3 w-3 rounded-full shrink-0" style={{ background: mode[2] }} aria-hidden="true" />
          <span className="text-sm2"><b>{t(mode[0])}</b> · {t(mode[1])}</span>
        </div>
      )}
      <Footer><Button full className="h-[52px]" disabled={!type} onClick={onNext}>{tx('Continue', 'अगाडि बढ्नुहोस्')}</Button></Footer>
    </div>
  )
}

/* 4 */
function Details({ tx, name, setName, type, onNext }) {
  const [logo, setLogo] = useState(false)
  const [district, setDistrict] = useState('Kathmandu')
  const [phone, setPhone] = useState('')
  const [about, setAbout] = useState('')
  const input = 'h-12 rounded-xl border border-line bg-surface px-3 text-body outline-none focus:border-primary w-full'
  return (
    <div className="flex-1 flex flex-col gap-3.5">
      <Title>{tx('About your business', 'व्यवसायको बारेमा')}</Title>
      <button type="button" onClick={() => setLogo(true)} aria-label={logo ? tx('Logo added', 'लोगो थपियो') : tx('Add logo', 'लोगो थप्नुहोस्')}
        className={cx('-mt-3 h-20 w-20 rounded-2xl grid place-items-center', logo ? 'text-[#E8B04B] font-display font-extrabold text-[24px]' : 'border-2 border-dashed border-line text-ink-2')}
        style={logo ? { background: '#7B2D5B' } : undefined}>
        {logo ? (name || 'TB').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() : <span className="flex flex-col items-center text-[11px] gap-0.5"><Icon as={ImagePlus} size={22} />{tx('Logo', 'लोगो')}</span>}
      </button>
      <div><label htmlFor="ob-name" className="text-sm2 font-semibold">{tx('Business name', 'व्यवसायको नाम')}</label>
        <input id="ob-name" className={cx(input, 'mt-1.5')} value={name} onChange={(e) => setName(e.target.value)} placeholder={type === 'salon' ? 'Tara Beauty Salon' : tx('Your business name', 'तपाईंको व्यवसायको नाम')} /></div>
      <div className="grid grid-cols-2 gap-2">
        <div><label htmlFor="ob-dist" className="text-sm2 font-semibold">{tx('District', 'जिल्ला')}</label>
          <select id="ob-dist" className={cx(input, 'mt-1.5')} value={district} onChange={(e) => setDistrict(e.target.value)}>{DISTRICTS.map((x) => <option key={x}>{x}</option>)}</select></div>
        <div><label htmlFor="ob-ph" className="text-sm2 font-semibold">{tx('Phone', 'फोन')}</label>
          <input id="ob-ph" className={cx(input, 'mt-1.5')} inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01-XXXXXXX" /></div>
      </div>
      <div><label htmlFor="ob-about" className="text-sm2 font-semibold">{tx('In one line, what do you do?', 'एक लाइनमा, के गर्नुहुन्छ?')}</label>
        <textarea id="ob-about" rows={2} className="mt-1.5 w-full rounded-xl border border-line px-3 py-2 text-body outline-none focus:border-primary resize-none" value={about} onChange={(e) => setAbout(e.target.value)}
          placeholder={tx('Facials, hair and bridal makeup in Baneshwor', 'बानेश्वरमा फेसियल, कपाल र ब्राइडल मेकअप')} /></div>
      <Footer><Button full className="h-[52px]" disabled={!name.trim()} onClick={onNext}>{tx('Continue', 'अगाडि बढ्नुहोस्')}</Button></Footer>
    </div>
  )
}

/* 5 */
function Connect({ tx, onNext }) {
  const [st, setSt] = useState({})
  const list = [['fb', 'Facebook Page', '#1877F2'], ['ig', tx('Instagram (business)', 'Instagram (बिजनेस)'), '#C13584'], ['tt', 'TikTok', '#111111'], ['yt', 'YouTube', '#FF0000']]
  const connect = (id) => { setSt((s) => ({ ...s, [id]: 'busy' })); setTimeout(() => setSt((s) => ({ ...s, [id]: 'ok' })), 1100) }
  const any = Object.values(st).includes('ok')
  return (
    <div className="flex-1 flex flex-col">
      <Title sub={tx('Each one opens its own login. You can add more later in Hub.', 'हरेकले आफ्नै लगइन खोल्छ। पछि हबमा थप्न सकिन्छ।')}>{tx('Connect your pages', 'आफ्ना पेज जोड्नुहोस्')}</Title>
      <ul className="flex flex-col gap-2">
        {list.map(([id, label, color]) => (
          <li key={id} className="flex items-center gap-3 rounded-2xl border border-line px-3 min-h-[60px]">
            <span className="h-9 w-9 rounded-xl text-white grid place-items-center text-[12px] font-bold" style={{ background: color }} aria-hidden="true">{label[0]}</span>
            <span className="flex-1 font-semibold text-body">{label}</span>
            {st[id] === 'ok' ? <Chip tone="approved" icon={Check}>{tx('Connected', 'जोडियो')}</Chip>
              : <Button size="compact" variant="secondary" loading={st[id] === 'busy'} icon={Link2} onClick={() => connect(id)}>{tx('Connect', 'जोड्नुहोस्')}</Button>}
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-2xl bg-success-soft p-3.5 flex gap-2.5">
        <Icon as={ShieldCheck} size={20} className="text-success shrink-0" />
        <p className="text-sm2 text-success"><b lang="ne">तपाईंको पासवर्ड हामीसँग हुँदैन।</b> {tx('We never see your password. Nothing goes out without your approval.', 'हामी पासवर्ड देख्दैनौँ। स्वीकृति बिना केही जाँदैन।')}</p>
      </div>
      <Footer>
        <Button full className="h-[52px]" disabled={!any} onClick={onNext}>{tx('Continue', 'अगाडि बढ्नुहोस्')}</Button>
        <button type="button" onClick={onNext} className="h-11 text-sm2 font-semibold text-primary">{tx('Skip, I’ll share myself', 'छोड्नुहोस्, म आफैँ सेयर गर्छु')}</button>
      </Footer>
    </div>
  )
}

/* 6 */
function BrandKit({ tx, t, biz, palette, setPalette, onNext }) {
  const [tone, setTone] = useState('friendly')
  return (
    <div className="flex-1 flex flex-col gap-3.5">
      <Title sub={tx('We learned this from your page. Change anything.', 'यो तपाईंको पेजबाट सिक्यौँ। जे पनि बदल्नुहोस्।')}>{tx('Your brand kit', 'तपाईंको ब्रान्ड किट')}</Title>
      <Card className="p-3.5 -mt-2 flex items-center gap-3">
        <span className="h-12 w-12 rounded-xl grid place-items-center font-display font-extrabold" style={{ background: biz.color, color: biz.accent }} aria-hidden="true">{biz.initials}</span>
        <span className="flex-1"><b className="block text-body">{tx('Logo', 'लोगो')}</b><span className="text-xs2 text-ink-2">{tx('From your Facebook Page', 'Facebook पेजबाट')}</span></span>
        <IconButton icon={Pencil} label={tx('Edit logo', 'लोगो सम्पादन')} />
      </Card>
      <Card className="p-3.5">
        <div className="flex items-center"><b className="flex-1 text-body">{tx('Colours', 'रङ')}</b><span className="text-xs2 text-ink-2">{tx('Tap to try another set', 'अर्को सेट हेर्न थिच्नुहोस्')}</span></div>
        <div className="flex gap-2 mt-2" role="radiogroup" aria-label={tx('Colour set', 'रङ सेट')}>
          {PALETTES.map((p, i) => (
            <button key={i} type="button" role="radio" aria-checked={palette === i} onClick={() => setPalette(i)} aria-label={tx(`Colour set ${i + 1}`, `रङ सेट ${neNum(i + 1)}`)}
              className={cx('flex-1 h-11 rounded-xl overflow-hidden flex border-2', palette === i ? 'border-primary' : 'border-line')}>
              {p.map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}
            </button>
          ))}
        </div>
      </Card>
      <Card className="p-3.5">
        <b className="text-body">{tx('Tone', 'बोल्ने शैली')}</b>
        <div className="flex gap-1.5 mt-2" role="radiogroup" aria-label={tx('Tone', 'शैली')}>
          {[['friendly', tx('Friendly', 'मिलनसार')], ['formal', tx('Formal', 'औपचारिक')], ['fun', tx('Fun', 'रमाइलो')]].map(([id, l]) => (
            <button key={id} type="button" role="radio" aria-checked={tone === id} onClick={() => setTone(id)}
              className={cx('h-10 px-3.5 rounded-full border text-sm2 font-semibold', tone === id ? 'border-primary bg-primary-soft text-primary' : 'border-line')}>{l}</button>
          ))}
        </div>
      </Card>
      <div>
        <p className="text-sm2 font-semibold mb-2">{tx('Sample post', 'नमुना पोस्ट')}</p>
        <div className="mx-auto rounded-xl overflow-hidden shadow-soft" style={{ width: 200, height: 250 }}>
          <PostCanvas biz={biz} w={200} h={250} layout="frame" kind="person" headline={tone === 'formal' ? tx('Our Dashain offer', 'हाम्रो दशैँ अफर') : tone === 'fun' ? tx('Glow up this Dashain!', 'दशैँमा चम्किऊँ!') : tx('Glow this Dashain', 'यो दशैँमा चम्किनुहोस्')} sub="[X]% off" badge="[X]%" />
        </div>
      </div>
      <Footer><Button full className="h-[52px]" onClick={onNext}>{tx('Looks good', 'ठिक छ')}</Button></Footer>
    </div>
  )
}

/* 7 */
function Rhythm({ tx, num, onNext }) {
  const [per, setPer] = useState(5)
  const [days, setDays] = useState(['Sun', 'Tue', 'Fri'])
  const [style, setStyle] = useState('each')
  const DAYS = [['Sun', 'आइत'], ['Mon', 'सोम'], ['Tue', 'मंगल'], ['Wed', 'बुध'], ['Thu', 'बिहि'], ['Fri', 'शुक्र'], ['Sat', 'शनि']]
  return (
    <div className="flex-1 flex flex-col gap-4">
      <Title>{tx('How often should we post?', 'कति पटक पोस्ट गर्ने?')}</Title>
      <div className="-mt-3">
        <p className="text-sm2 font-semibold mb-2">{tx('Posts a week', 'हप्तामा पोस्ट')}</p>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={tx('Posts a week', 'हप्तामा पोस्ट')}>
          {[3, 5, 7].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={per === n} onClick={() => setPer(n)}
              className={cx('h-16 rounded-2xl border-2 font-display font-extrabold text-[22px]', per === n ? 'border-primary bg-primary-soft text-primary' : 'border-line')}>
              {num(n)}{n === 5 && <span className="block text-[10.5px] font-semibold text-success -mt-0.5">{tx('Most chosen', 'धेरैले रोजेको')}</span>}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-sm2 font-semibold mb-2">{tx('Best days for you', 'तपाईंका राम्रा दिन')}</p>
        <div className="flex flex-wrap gap-1.5">
          {DAYS.map(([en, ne]) => {
            const on = days.includes(en)
            return <button key={en} type="button" aria-pressed={on} onClick={() => setDays((ds) => (on ? ds.filter((x) => x !== en) : [...ds, en]))}
              className={cx('h-10 min-w-[44px] px-3 rounded-full border text-sm2 font-semibold', on ? 'border-primary bg-primary-soft text-primary' : 'border-line')}>{tx(en, ne)}</button>
          })}
        </div>
        <p className="text-xs2 text-ink-2 mt-1.5">{tx('Planner also picks the best time on each day.', 'प्लानरले हरेक दिनको राम्रो समय पनि छान्छ।')}</p>
      </div>
      <fieldset>
        <legend className="text-sm2 font-semibold mb-2">{tx('How do you want to approve?', 'कसरी स्वीकृत गर्ने?')}</legend>
        {[['each', tx('Approve each post', 'हरेक पोस्ट स्वीकृत गर्ने'), tx('A notification for every post', 'हरेक पोस्टको सूचना')], ['weekly', tx('Approve the week in one go', 'हप्ताभरिको एकैपटक'), tx('Sunday morning, all posts together', 'आइतबार बिहान, सबै पोस्ट सँगै')]].map(([id, l, sub]) => (
          <label key={id} className={cx('flex items-center gap-3 rounded-2xl border-2 p-3 mb-2 cursor-pointer', style === id ? 'border-primary bg-primary-soft' : 'border-line')}>
            <input type="radio" name="ob-style" checked={style === id} onChange={() => setStyle(id)} className="h-5 w-5 accent-[#2F4FD8]" />
            <span><b className="block text-body">{l}</b><span className="text-xs2 text-ink-2">{sub}</span></span>
          </label>
        ))}
      </fieldset>
      <Footer><Button full className="h-[52px]" disabled={!days.length} onClick={onNext}>{tx('Continue', 'अगाडि बढ्नुहोस्')}</Button></Footer>
    </div>
  )
}

/* 8 — Ready: first 3 posts being prepared, approve the first one (key flow 1) */
function Ready({ tx, biz, name, onFinish }) {
  const tasks = [[CalendarDays, tx('Planner is picking topics', 'प्लानरले विषय छान्दैछ')], [PenLine, tx('Writer is writing captions', 'लेखकले क्याप्सन लेख्दैछ')], [Sparkles, tx('Designer is making images', 'डिजाइनरले फोटो बनाउँदैछ')], [ShieldCheck, tx('Editor is checking facts', 'सम्पादकले तथ्य जाँच्दैछ')]]
  const [doneN, setDoneN] = useState(0)
  const [approved, setApproved] = useState(false)
  useEffect(() => { if (doneN >= tasks.length) return; const id = setTimeout(() => setDoneN((n) => n + 1), 700); return () => clearTimeout(id) }, [doneN]) // eslint-disable-line react-hooks/exhaustive-deps
  const ready = doneN >= tasks.length
  const posts = [tx('Dashain offer: [X]% off on facial', 'दशैँ अफर: फेसियलमा [X]% छुट'), tx('Meet our team', 'हाम्रो टिमलाई चिन्नुहोस्'), tx('3 winter skin-care tips', 'जाडोमा छालाको ३ टिप')]
  return (
    <div className="flex-1 flex flex-col gap-4">
      <Title sub={ready ? tx('Your first 3 posts are ready. Check the first one.', 'पहिलो ३ पोस्ट तयार छन्। पहिलो हेर्नुहोस्।') : tx('This takes about a minute.', 'करिब एक मिनेट लाग्छ।')}>
        {ready ? tx(`${name || 'Your business'} is ready`, `${name || 'तपाईंको व्यवसाय'} तयार छ`) : tx('Making your first posts…', 'पहिलो पोस्ट बन्दैछ…')}
      </Title>
      {!ready ? (
        <ul className="-mt-2 flex flex-col gap-2.5" aria-live="polite">
          {tasks.map(([ic, l], i) => (
            <li key={l} className={cx('flex items-center gap-3 text-body', i > doneN && 'text-ink-2')}>
              <span className={cx('h-9 w-9 rounded-xl grid place-items-center', i < doneN ? 'bg-success-soft text-success' : 'bg-primary-soft text-primary')}>
                <Icon as={i < doneN ? Check : i === doneN ? Loader2 : ic} size={18} className={i === doneN ? 'motion-safe:animate-spin' : ''} />
              </span>{l}
            </li>
          ))}
        </ul>
      ) : (
        <>
          <Card className="-mt-2 overflow-hidden motion-safe:animate-content-in">
            <div className="mx-auto" style={{ width: '100%', height: 260 }}>
              <PostCanvas biz={biz} w={318} h={260} layout="frame" kind="person" headline={posts[0]} sub={tx('Valid till [Date]', '[Date] सम्म')} badge="[X]%" cta={tx('Book on Messenger', 'Messenger मा बुक')} aiLabel />
            </div>
            <div className="p-3.5">
              <p className="font-semibold text-body">{posts[0]}</p>
              <p className="text-xs2 text-ink-2 mt-0.5">{tx('Today 5:30 PM · Facebook, Instagram', 'आज बेलुका ५:३० · Facebook, Instagram')}</p>
              {approved
                ? <p className="mt-3 h-11 rounded-xl bg-success-soft text-success font-semibold flex items-center justify-center gap-2" role="status"><Icon as={CircleCheck} size={18} />{tx('Approved · goes out 5:30 PM', 'स्वीकृत · बेलुका ५:३० जान्छ')}</p>
                : <div className="grid grid-cols-2 gap-2 mt-3"><Button variant="secondary">{tx('Change', 'बदल्नुहोस्')}</Button><Button icon={Check} onClick={() => setApproved(true)}>{tx('Approve', 'स्वीकृत')}</Button></div>}
            </div>
          </Card>
          <ul className="flex flex-col gap-1.5 text-sm2">
            {posts.slice(1).map((p) => <li key={p} className="flex items-center gap-2"><Chip tone="waiting">{tx('Waiting', 'पर्खँदै')}</Chip>{p}</li>)}
          </ul>
          <Footer><Button full className="h-[52px]" variant={approved ? 'primary' : 'secondary'} onClick={onFinish}>{tx('Go to Home', 'गृहमा जानुहोस्')}</Button></Footer>
        </>
      )}
    </div>
  )
}
