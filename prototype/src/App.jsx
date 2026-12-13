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

const SIMPLE_STATES = [['default', 'Default'], ['loading', 'Loading'], ['empty', 'सबै काम सकियो'], ['offline', 'Offline']]

const SCENARIOS = [
  ['default', 'Default'], ['loading', 'Loading'], ['empty', 'सबै काम सकियो'],
  ['offline', 'Offline'], ['error', 'Error'], ['limit', 'Plan limit'],
]

export default function App() {
  const [page, setPage] = useState('home')
  const [lang, setLang] = useState('en')
  const [scenario, setScenario] = useState('default')
  const [device, setDevice] = useState('390')
  const [run, setRun] = useState(0) // remount key for "Reset"
  const [edState, setEdState] = useState('default')
  const [simpleState, setSimpleState] = useState('default')
  const [localState, setLocalState] = useState('default')
  const [obStep, setObStep] = useState(1)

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
              <Group label={page === 'onboarding' ? 'Step' : 'State'}>
                {page === 'onboarding'
                  ? [1, 2, 3, 4, 5, 6, 7, 8].map((n) => <Pill key={n} on={obStep === n} onClick={() => { setObStep(n); setRun((r) => r + 1) }}>{n}</Pill>)
                  : page === 'local' || page === 'enterprise'
                  ? [['default', 'Default'], ['offline', 'Offline']].map(([id, l]) => <Pill key={id} on={localState === id} onClick={() => setLocalState(id)}>{l}</Pill>)
                  : page === 'simple'
                  ? SIMPLE_STATES.map(([id, l]) => <Pill key={id} on={simpleState === id} onClick={() => setSimpleState(id)} lang={id === 'empty' ? 'ne' : undefined}>{l}</Pill>)
                  : page === 'home'
                  ? SCENARIOS.map(([id, l]) => <Pill key={id} on={scenario === id} onClick={() => setScenario(id)} lang={id === 'empty' ? 'ne' : undefined}>{l}</Pill>)
                  : EDITOR_STATES.map(([id, l]) => <Pill key={id} on={edState === id} onClick={() => setEdState(id)}>{l}</Pill>)}
              </Group>
              <Group label="Language">
                {[['en', 'English'], ['ne', 'नेपाली']].map(([id, l]) => <Pill key={id} on={lang === id} onClick={() => setLang(id)}>{l}</Pill>)}
              </Group>
              {page !== 'simple' && <Group label="Frame">
                {[['390', '390 × 844'], ['360', 'Android 360']].map(([id, l]) => <Pill key={id} on={device === id} onClick={() => setDevice(id)}>{l}</Pill>)}
              </Group>}
              <button type="button" onClick={() => setRun((r) => r + 1)} className="h-10 rounded-xl border border-line bg-surface text-sm2 font-semibold hover:border-primary">Reset phones</button>
            </>
          )}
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
                <Home key={`s-${scenario}-${run}`} variant="single" lang={lang} scenario={scenario} onScenario={setScenario} />
              </Phone>
              <Phone dims={dims} scale={scale} lang={lang} title="Multiple businesses" sub="Agency plan · switcher to add / remove">
                <Home key={`m-${scenario}-${run}`} variant="multi" lang={lang} scenario={scenario} onScenario={setScenario} />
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
