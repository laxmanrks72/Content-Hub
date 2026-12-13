import { useEffect, useState } from 'react'
import DesignSystem from './pages/DesignSystem.jsx'
import Home from './pages/Home.jsx'
import Editor from './pages/Editor.jsx'
import SimpleMode from './pages/SimpleMode.jsx'
import LocalShop from './pages/LocalShop.jsx'
import Enterprise from './pages/Enterprise.jsx'
import TemplateLibrary from './pages/TemplateLibrary.jsx'
import Onboarding from './pages/Onboarding.jsx'
import { APPROVE_ITEMS } from './data.js'

const EDITOR_STATES = [
  ['default', 'Default'], ['loading', 'Loading'], ['regenerating', 'Regenerating'],
  ['checkFail', 'Check failed'], ['approved', 'Approved'], ['offline', 'Offline'],
]
// Tara photo post (person in photo → consent row) and IPO carousel (finance safe-claims)
const EDITOR_ITEMS = [APPROVE_ITEMS.find((x) => x.id === 'a2'), APPROVE_ITEMS.find((x) => x.id === 'a1')]

// §11.4: a short note per page — who it is for and why the design choices were made
const NOTES = {
  onboarding: ['Anyone setting up their first business, often on a phone, often first time with such an app.',
    ['One question per screen with a progress bar, so it never feels long.', 'Phone OTP first (most people in Nepal sign in by phone); country codes for people working abroad.', 'Business type picks the mode, so a farmer and a bank never see the same app.', 'Ends with a real first post to approve: the value shows before the first day ends.']],
  home: ['Owners of one business (left) and agencies with many (right).',
    ['"Need you" count first: the app works on its own, the owner only approves.', 'Approve is one tap on the card; Open only when they want to check.', 'One business means no switcher at all; more businesses is a plan change.', 'Bell, Plans and limit sheet explain what is paused before asking for money.']],
  editor: ['The person approving a post who wants to fix something before it goes out.',
    ['Quick fixes as chips before a full text editor: most changes are small.', 'Consent tick appears only when a person is in the photo; AI never edits people.', 'Finance and health claims are checked and blocked with a plain reason.']],
  simple: ['Farmers, small rural shops and first-time smartphone users (Free plan).',
    ['Nepali by default, text +4px and 52–58px buttons, only 3 tabs.', 'Photo + what you sell + price is the whole form; the mic is always one tap away.', 'Free plan shares through the apps people already use: Facebook, Viber, WhatsApp.']],
  local: ['Salons, pharmacies, dairies and other local shops (Basic plan).',
    ['Same layout for every type, but KPIs and examples change (bookings, safe answers, orders).', 'Pharmacy never writes doses: the question goes to a person, only a safe line is sent.', 'Photo with a person needs a consent tick before the post can be made.']],
  enterprise: ['Banks, hotels and large offices with many branch pages and strict rules.',
    ['Locked bilingual templates so branches cannot go off-brand.', 'Every stage shows who and when; send-back makes a new version, and everything lands in the audit trail.', 'Urgent notices skip the long chain but still need 2 approvers.']],
  admin: ['The Content Hub team (internal), on a desktop.',
    ['Usage and first-time approval rate show which templates work.', 'Preview in 3 sizes with real sample brands before a template goes live.', 'Festival templates open and close on a schedule, so nobody posts Dashain in Chaitra.']],
  system: ['Designers and developers building the app.',
    ['One set of colours, type and parts across all modes; only the accent changes per business.', 'Chips always carry text, never colour alone; touch targets are 44px or more.']],
}

const SIMPLE_STATES = [['default', 'Default'], ['loading', 'Loading'], ['empty', 'सबै काम सकियो'], ['offline', 'Offline']]

const SCENARIOS = [
  ['default', 'Default'], ['loading', 'Loading'], ['empty', 'सबै काम सकियो'],
  ['offline', 'Offline'], ['error', 'Error'], ['limit', 'Plan limit'],
]

export default function App() {
  const mobile = useIsPhone()
  return mobile ? <PhoneApp /> : <DesktopApp />
}

function DesktopApp() {
  const [page, setPage] = useState('home')
  const [lang, setLang] = useState('en')
  const [scenario, setScenario] = useState('default')
  const [device, setDevice] = useState('390')
  const [run, setRun] = useState(0) // remount key for "Reset"
  const [edState, setEdState] = useState('default')
  const [simpleState, setSimpleState] = useState('default')
  const [localState, setLocalState] = useState('default')
  const [obStep, setObStep] = useState(1)
  const [homeOpen, setHomeOpen] = useState(null) // open a screen straight away: 'plans' | 'notifs'

  const dims = device === '390' ? { w: 390, h: 844 } : { w: 360, h: 800 }
  const fitH = useFitScale(dims.h + 24 + 52) // phone + bezel + caption fit the window height
  const fitW3 = useFitWidth(3 * (dims.w + 24) + 2 * 40 + 48) // three phones side by side
  const scale = page === 'local' ? Math.min(fitH, fitW3) : fitH

  const PAGES = [
    ['onboarding', 'Onboarding', '8 screens, first post approved (§6.1)'],
    ['home', 'Home · Business mode', 'Home (§6.2), Create (§6.3), Video Studio (§6.5), Notifications (§6.11), Plans (§6.12)'],
    ['editor', 'Review / Editor', 'Review / Editor (§6.4)'],
    ['simple', 'Simple mode · Krishi', 'Home, photo → post, पात्रो (§6.13)'],
    ['local', 'Business mode · Local shop', 'Salon, Pharmacy, Dairy (§6.14)'],
    ['enterprise', 'Enterprise', 'Overview, approval chain, urgent notice, admin (§6.15)'],
    ['admin', 'Admin · Template library', 'Internal web tool (§6.16)'],
    ['system', 'Design system', 'Colours, type, components'],
  ]

  return (
    <div className="min-h-screen flex">
      {/* ---------- Left: pages + controls ---------- */}
      <aside className="w-[280px] shrink-0 h-screen sticky top-0 bg-surface border-r border-line flex flex-col">
        <div className="px-5 pt-5 pb-3">
          <span className="font-display font-extrabold text-[19px]">Content Hub</span>
          <p className="text-xs2 text-ink-2">Prototype · Business mode</p>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-5 flex flex-col gap-5">
          <div role="tablist" aria-label="Prototype page" aria-orientation="vertical" className="flex flex-col p-1 bg-neutral-soft rounded-xl gap-1">
            {PAGES.map(([id, l, sub]) => (
              <button key={id} role="tab" type="button" aria-selected={page === id} onClick={() => { setPage(id); if (id === 'simple') { setLang('ne'); setSimpleState('default') } }}
                className={`min-h-11 px-3 py-1.5 rounded-[10px] text-left transition-colors ${page === id ? 'bg-surface shadow-soft text-ink' : 'text-ink-2 hover:text-ink'}`}>
                <span className="block text-sm2 font-semibold">{l}</span>
                <span className="block text-[11px] text-ink-2 leading-tight">{sub}</span>
              </button>
            ))}
          </div>

          {page !== 'system' && page !== 'admin' && (
            <>
              <p className="text-xs2 text-ink-2 leading-snug -mt-1">
                {page === 'onboarding'
                  ? 'Welcome → sign in (phone OTP or Google) → business type (sets the mode) → details → connect pages → brand kit → posting rhythm → ready. The last screen makes the first 3 posts; approve the first, then Go to Home. Jump to any step below.'
                  : page === 'enterprise'
                  ? 'Sample Bank Ltd. Left: Overview (branches, compliance, sentiment). Right: approval chain. Approve as Marketing, then Send back as Compliance, make v2, approve to the end and watch the audit trail. Notices tab: urgent notice with 2-approver fast-track. Admin: roles, SSO, export.'
                  : page === 'local'
                  ? 'Same layout, different business types: each Home shows its own KPIs and posts. Enquiries: booking (salon), medical safety (pharmacy), order (dairy). Photo → post makes the finished 4:5 post; the salon photo has a person, so consent is required. Offer builder is in Home → Create.'
                  : page === 'simple'
                  ? 'Free plan, first-time phone users. Nepali by default, bigger text and buttons, 3 tabs. Left: 390 × 844. Right: the Android 360 × 800 check. Tap the mic to speak a post.'
                  : page === 'home'
                  ? 'Left phone: one-business plan, no switcher (more businesses = plan change, Hub → Plan). Right phone: Agency plan, add or remove businesses in the switcher (tap the name → Manage). Tap Create for Create and From video. Tap the bell for Notifications. Plan limit state → Upgrade for Plans and payment.'
                  : 'Left phone: salon photo post (person → consent tick). Right phone: IPO carousel (finance safe claims). From Home: Open → Edit in full editor.'}
              </p>
              <Note note={NOTES[page]} />
              {page === 'home' && (
                <Group label="Open a screen">
                  <Pill on={false} onClick={() => { setScenario('default'); setHomeOpen('plans'); setRun((r) => r + 1) }}>Plans & payment (eSewa)</Pill>
                  <Pill on={false} onClick={() => { setScenario('limit'); setHomeOpen(null); setRun((r) => r + 1) }}>Post limit reached</Pill>
                  <Pill on={false} onClick={() => { setScenario('default'); setHomeOpen('notifs'); setRun((r) => r + 1) }}>Notifications</Pill>
                </Group>
              )}
              <Group label={page === 'onboarding' ? 'Step' : 'State'}>
                {page === 'onboarding'
                  ? [1, 2, 3, 4, 5, 6, 7, 8].map((n) => <Pill key={n} on={obStep === n} onClick={() => { setObStep(n); setRun((r) => r + 1) }}>{n}</Pill>)
                  : page === 'local' || page === 'enterprise'
                  ? [['default', 'Default'], ['offline', 'Offline']].map(([id, l]) => <Pill key={id} on={localState === id} onClick={() => setLocalState(id)}>{l}</Pill>)
                  : page === 'simple'
                  ? SIMPLE_STATES.map(([id, l]) => <Pill key={id} on={simpleState === id} onClick={() => setSimpleState(id)} lang={id === 'empty' ? 'ne' : undefined}>{l}</Pill>)
                  : page === 'home'
                  ? SCENARIOS.map(([id, l]) => <Pill key={id} on={scenario === id} onClick={() => { setScenario(id); setHomeOpen(null) }} lang={id === 'empty' ? 'ne' : undefined}>{l}</Pill>)
                  : EDITOR_STATES.map(([id, l]) => <Pill key={id} on={edState === id} onClick={() => setEdState(id)}>{l}</Pill>)}
              </Group>
              <Group label="Language">
                {[['en', 'English'], ['ne', 'नेपाली']].map(([id, l]) => <Pill key={id} on={lang === id} onClick={() => setLang(id)}>{l}</Pill>)}
              </Group>
              {page !== 'simple' && <Group label="Frame">
                {[['390', '390 × 844'], ['360', 'Android 360']].map(([id, l]) => <Pill key={id} on={device === id} onClick={() => setDevice(id)}>{l}</Pill>)}
              </Group>}
              <button type="button" onClick={() => { setHomeOpen(null); setRun((r) => r + 1) }} className="h-10 rounded-xl border border-line bg-surface text-sm2 font-semibold hover:border-primary">Reset phones</button>
            </>
          )}
          {(page === 'system' || page === 'admin') && <Note note={NOTES[page]} />}
        </div>
      </aside>

      {/* ---------- Right: phones (or design system) ---------- */}
      {page === 'system' ? <div className="flex-1 min-w-0"><DesignSystem /></div> : page === 'admin' ? <div className="flex-1 min-w-0"><TemplateLibrary /></div> : (
        <main className={`flex-1 min-w-0 h-screen overflow-x-auto ${scale > 0.55 ? 'overflow-y-hidden' : 'overflow-y-auto'} flex items-center justify-center-safe gap-10 px-6 py-4`}>
          {page === 'onboarding' ? (
            <Phone dims={dims} scale={scale} lang={lang} title="Onboarding" sub="New user · Tara Beauty Salon">
              <Onboarding key={`ob-${obStep}-${run}`} lang={lang} startStep={obStep} onFinish={() => setPage('home')} />
            </Phone>
          ) : page === 'enterprise' ? [['overview', 'Overview', 'Branches · compliance · sentiment'], ['approvals', 'Approval chain', 'Draft → Marketing → Compliance → Head']].map(([id, title, sub]) => (
            <Phone key={id} dims={dims} scale={scale} lang={lang} title={title} sub={sub}>
              <Enterprise key={`${id}-${localState}-${run}`} lang={lang} start={id} offline={localState === 'offline'} />
            </Phone>
          )) : page === 'local' ? [['salon', 'Beauty salon', 'Tara Beauty Salon · bookings'], ['pharmacy', 'Pharmacy', 'Sample Pharmacy · medical safety'], ['dairy', 'Dairy', 'Sample Dairy · orders']].map(([id, title, sub]) => (
            <Phone key={id} dims={dims} scale={scale} lang={lang} title={title} sub={sub}>
              <LocalShop key={`${id}-${localState}-${run}`} lang={lang} type={id} offline={localState === 'offline'} />
            </Phone>
          )) : page === 'simple' ? [['390', { w: 390, h: 844 }, 'iPhone 390 × 844'], ['360', { w: 360, h: 800 }, 'Android 360 × 800']].map(([id, dm, sub]) => (
            <Phone key={id} dims={dm} scale={scale} lang={lang} title="Hariyali Krishi Firm" sub={`Simple mode · ${sub}`}>
              <SimpleMode key={`${id}-${simpleState}-${run}-${lang}`} lang={lang} scenario={simpleState} />
            </Phone>
          )) : page === 'editor' ? EDITOR_ITEMS.map((it) => (
            <Phone key={it.id} dims={dims} scale={scale} lang={lang} title={it.biz === 'tara' ? 'Salon photo post' : 'IPO carousel'} sub={it.biz === 'tara' ? 'Tara Beauty Salon · consent required' : 'IPO Nepal · no people, finance checks'}>
              <Editor key={`${it.id}-${edState}-${run}`} lang={lang} item={{ ...it, people: it.biz === 'tara' }} scenario={edState}
                onBack={() => setPage('home')} />
            </Phone>
          )) : (
            <>
              <Phone dims={dims} scale={scale} lang={lang} title="Single business" sub="One-business plan · no switcher">
                <Home key={`s-${scenario}-${run}`} variant="single" lang={lang} scenario={scenario} onScenario={setScenario} open={homeOpen} />
              </Phone>
              <Phone dims={dims} scale={scale} lang={lang} title="Multiple businesses" sub="Agency plan · switcher to add / remove">
                <Home key={`m-${scenario}-${run}`} variant="multi" lang={lang} scenario={scenario} onScenario={setScenario} open={homeOpen} />
              </Phone>
            </>
          )}
        </main>
      )}
    </div>
  )
}

// Scale phones down so the whole phone fits the window height (never above 1)
function useFitScale(contentH) {
  const calc = () => Math.min(1, Math.max(0.55, (window.innerHeight - 60) / contentH))
  const [s, setS] = useState(calc)
  useEffect(() => {
    const on = () => setS(calc())
    on()
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [contentH]) // eslint-disable-line react-hooks/exhaustive-deps
  return s
}

// Scale so N phones fit the width next to the 280px sidebar
function useFitWidth(contentW) {
  const calc = () => Math.min(1, Math.max(0.45, (window.innerWidth - 280) / contentW))
  const [s, setS] = useState(calc)
  useEffect(() => {
    const on = () => setS(calc())
    on()
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [contentW]) // eslint-disable-line react-hooks/exhaustive-deps
  return s
}

// On a real phone: no sidebar or fake frames, the app fills the screen; a slim bar picks the screen
function useIsPhone() {
  const q = '(max-width: 700px)'
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return m
}

const PHONE_SCREENS = [
  ['onboarding', 'Onboarding'], ['home', 'Home · All businesses'], ['home-single', 'Home · one business'],
  ['limit', 'Post limit → Upgrade (eSewa)'], ['plans', 'Plans & payment'], ['notifs', 'Notifications'],
  ['editor', 'Review / Editor'], ['simple', 'Simple mode · Krishi'],
  ['salon', 'Local shop · Salon'], ['pharmacy', 'Local shop · Pharmacy'], ['dairy', 'Local shop · Dairy'],
  ['enterprise', 'Enterprise · Overview'], ['approvals', 'Enterprise · Approval chain'],
]
function PhoneApp() {
  const [lang, setLang] = useState('en')
  const [screen, setScreen] = useState('onboarding')
  const [n, setN] = useState(0)
  const go = (id) => { setScreen(id); setN((x) => x + 1); if (id === 'simple') setLang('ne') }
  const k = `${screen}-${n}-${lang}`
  const view = {
    onboarding: <Onboarding key={k} lang={lang} startStep={1} onFinish={() => go('home')} />,
    home: <Home key={k} variant="multi" lang={lang} scenario="default" onScenario={() => {}} />,
    'home-single': <Home key={k} variant="single" lang={lang} scenario="default" onScenario={() => {}} />,
    limit: <Home key={k} variant="single" lang={lang} scenario="limit" onScenario={() => {}} />,
    plans: <Home key={k} variant="single" lang={lang} scenario="default" onScenario={() => {}} open="plans" />,
    notifs: <Home key={k} variant="multi" lang={lang} scenario="default" onScenario={() => {}} open="notifs" />,
    editor: <Editor key={k} lang={lang} item={{ ...EDITOR_ITEMS[0], people: true }} scenario="default" onBack={() => go('home')} />,
    simple: <SimpleMode key={k} lang={lang} scenario="default" />,
    salon: <LocalShop key={k} lang={lang} type="salon" />,
    pharmacy: <LocalShop key={k} lang={lang} type="pharmacy" />,
    dairy: <LocalShop key={k} lang={lang} type="dairy" />,
    enterprise: <Enterprise key={k} lang={lang} start="overview" />,
    approvals: <Enterprise key={k} lang={lang} start="approvals" />,
  }[screen]
  return (
    <div className="h-[100dvh] flex flex-col bg-bg" lang={lang}>
      <div className="shrink-0 bg-ink text-white px-2 py-1.5 flex items-center gap-2 text-sm2">
        <label className="sr-only" htmlFor="pp-screen">Screen</label>
        <select id="pp-screen" value={screen} onChange={(e) => go(e.target.value)}
          className="flex-1 min-w-0 h-9 rounded-lg bg-white/10 px-2 text-[16px] font-semibold outline-none">
          {PHONE_SCREENS.map(([id, l]) => <option key={id} value={id} className="text-ink">{l}</option>)}
        </select>
        <button type="button" onClick={() => setLang(lang === 'en' ? 'ne' : 'en')} className="h-9 px-3 rounded-lg bg-white/10 font-semibold" lang={lang === 'en' ? 'ne' : 'en'}>
          {lang === 'en' ? 'नेपाली' : 'English'}
        </button>
      </div>
      <div className="flex-1 min-h-0 relative">{view}</div>
    </div>
  )
}

function Note({ note }) {
  if (!note) return null
  return (
    <details className="rounded-xl border border-line bg-bg px-3 py-2 text-xs2 group">
      <summary className="cursor-pointer font-semibold text-ink min-h-8 flex items-center">Design note</summary>
      <p className="mt-1"><b>For:</b> {note[0]}</p>
      <ul className="mt-1.5 flex flex-col gap-1 list-disc pl-4 text-ink-2">{note[1].map((x) => <li key={x}>{x}</li>)}</ul>
    </details>
  )
}

function Group({ label, children }) {
  return (
    <div role="group" aria-label={label}>
      <p className="text-[11px] font-semibold text-ink-2 uppercase tracking-wide mb-1.5">{label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  )
}

function Pill({ on, onClick, children, lang }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} lang={lang}
      className={`h-9 px-3.5 rounded-full border text-sm2 font-semibold transition-colors ${on ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface text-ink hover:border-ink-2/40'}`}>
      {children}
    </button>
  )
}

function Phone({ dims, scale = 1, lang, title, sub, children }) {
  const W = dims.w + 24, H = dims.h + 24
  return (
    <figure className="flex flex-col items-center gap-2 shrink-0">
      <figcaption className="text-center">
        <p className="font-display font-extrabold text-[16px] leading-tight">{title}</p>
        <p className="text-xs2 text-ink-2">{sub}</p>
      </figcaption>
      <div style={{ width: W * scale, height: H * scale }}>
        <div className="rounded-[48px] bg-ink p-3 shadow-[0_30px_60px_rgba(14,23,38,0.25)] origin-top-left" style={{ width: W, height: H, transform: `scale(${scale})` }}>
          <div className="relative overflow-hidden rounded-[38px] bg-bg flex flex-col transition-[width,height] duration-300" style={{ width: dims.w, height: dims.h }} lang={lang}>
            <div className="h-11 shrink-0 bg-surface flex items-center justify-between px-7 text-[13px] font-semibold" aria-hidden="true">
              <span>9:41</span><span className="flex gap-1 items-center"><span className="h-2.5 w-4 rounded-sm border border-ink" /><span className="text-[11px]">4G</span></span>
            </div>
            <div className="flex-1 min-h-0">{children}</div>
          </div>
        </div>
      </div>
    </figure>
  )
}
