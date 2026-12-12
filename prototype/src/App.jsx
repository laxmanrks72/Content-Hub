import { useState } from 'react'
import DesignSystem from './pages/DesignSystem.jsx'
import Home from './pages/Home.jsx'
import Editor from './pages/Editor.jsx'
import { APPROVE_ITEMS } from './data.js'

const EDITOR_STATES = [
  ['default', 'Default'], ['loading', 'Loading'], ['regenerating', 'Regenerating'],
  ['checkFail', 'Check failed'], ['approved', 'Approved'], ['offline', 'Offline'],
]
// Tara photo post (person in photo → consent row) and IPO carousel (finance safe-claims)
const EDITOR_ITEMS = [APPROVE_ITEMS.find((x) => x.id === 'a2'), APPROVE_ITEMS.find((x) => x.id === 'a1')]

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

  const dims = device === '390' ? { w: 390, h: 844 } : { w: 360, h: 800 }

  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-50 bg-surface/95 backdrop-blur border-b border-line">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center gap-4">
          <span className="font-display font-extrabold text-[18px]">Content Hub</span>
          <div role="tablist" aria-label="Prototype page" className="flex p-1 bg-neutral-soft rounded-xl gap-1">
            {[['system', 'Design system'], ['home', 'Home · Business mode'], ['editor', 'Review / Editor']].map(([id, l]) => (
              <button key={id} role="tab" type="button" aria-selected={page === id} onClick={() => setPage(id)}
                className={`h-9 px-3.5 rounded-[10px] text-sm2 font-semibold ${page === id ? 'bg-surface shadow-soft text-ink' : 'text-ink-2'}`}>{l}</button>
            ))}
          </div>
        </div>
      </div>

      {page === 'system' ? <DesignSystem /> : page === 'editor' ? (
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex flex-wrap items-end gap-x-8 gap-y-4 pb-6 border-b border-line">
            <div className="mr-auto">
              <h1 className="font-display text-[22px] font-extrabold">Review / Editor (§6.4) · Business mode</h1>
              <p className="text-sm2 text-ink-2 mt-0.5">Left: salon photo post (person → consent tick). Right: IPO carousel (finance safe claims). From Home: Open → Edit in full editor.</p>
            </div>
            <Group label="State">
              {EDITOR_STATES.map(([id, l]) => <Pill key={id} on={edState === id} onClick={() => setEdState(id)}>{l}</Pill>)}
            </Group>
            <Group label="Language">
              {[['en', 'English'], ['ne', 'नेपाली']].map(([id, l]) => <Pill key={id} on={lang === id} onClick={() => setLang(id)}>{l}</Pill>)}
            </Group>
            <Group label="Frame">
              {[['390', '390 × 844'], ['360', 'Android 360']].map(([id, l]) => <Pill key={id} on={device === id} onClick={() => setDevice(id)}>{l}</Pill>)}
            </Group>
            <button type="button" onClick={() => setRun((r) => r + 1)} className="h-9 px-3.5 rounded-full border border-line bg-surface text-sm2 font-semibold hover:border-primary">Reset</button>
          </div>
          <div className="pt-8 flex flex-wrap gap-12 justify-center items-start">
            {EDITOR_ITEMS.map((it) => (
              <Phone key={it.id} dims={dims} lang={lang} title={it.biz === 'tara' ? 'Salon photo post' : 'IPO carousel'} sub={it.biz === 'tara' ? 'Tara Beauty Salon · consent required' : 'IPO Nepal · no people, finance checks'}>
                <Editor key={`${it.id}-${edState}-${run}`} lang={lang} item={{ ...it, people: it.biz === 'tara' }} scenario={edState}
                  onBack={() => setPage('home')} />
              </Phone>
            ))}
          </div>
        </div>
      ) : (
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          {/* Controls (shared by both phones) */}
          <div className="flex flex-wrap items-end gap-x-8 gap-y-4 pb-6 border-b border-line">
            <div className="mr-auto">
              <h1 className="font-display text-[22px] font-extrabold">Home (§6.2) · Business mode</h1>
              <p className="text-sm2 text-ink-2 mt-0.5">Left: owner with one business. Right: owner or agency with many businesses.</p>
            </div>
            <Group label="State">
              {SCENARIOS.map(([id, l]) => (
                <Pill key={id} on={scenario === id} onClick={() => setScenario(id)} lang={id === 'empty' ? 'ne' : undefined}>{l}</Pill>
              ))}
            </Group>
            <Group label="Language">
              {[['en', 'English'], ['ne', 'नेपाली']].map(([id, l]) => <Pill key={id} on={lang === id} onClick={() => setLang(id)}>{l}</Pill>)}
            </Group>
            <Group label="Frame">
              {[['390', '390 × 844'], ['360', 'Android 360']].map(([id, l]) => <Pill key={id} on={device === id} onClick={() => setDevice(id)}>{l}</Pill>)}
            </Group>
            <button type="button" onClick={() => setRun((r) => r + 1)} className="h-9 px-3.5 rounded-full border border-line bg-surface text-sm2 font-semibold hover:border-primary">Reset</button>
          </div>

          {/* Two phones */}
          <div className="pt-8 flex flex-wrap gap-12 justify-center items-start">
            <Phone dims={dims} lang={lang} title="Single business" sub="Tara Beauty Salon only · no switcher, no business tags">
              <Home key={`s-${scenario}-${run}`} variant="single" lang={lang} scenario={scenario} onScenario={setScenario} />
            </Phone>
            <Phone dims={dims} lang={lang} title="Multiple businesses" sub="All businesses + switcher · tap the name at the top">
              <Home key={`m-${scenario}-${run}`} variant="multi" lang={lang} scenario={scenario} onScenario={setScenario} />
            </Phone>
          </div>
        </div>
      )}
    </div>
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

function Phone({ dims, lang, title, sub, children }) {
  return (
    <figure className="flex flex-col items-center gap-3">
      <figcaption className="text-center">
        <p className="font-display font-extrabold text-[17px]">{title}</p>
        <p className="text-xs2 text-ink-2">{sub}</p>
      </figcaption>
      <div className="shrink-0 rounded-[48px] bg-ink p-3 shadow-[0_30px_60px_rgba(14,23,38,0.25)]">
        <div className="relative overflow-hidden rounded-[38px] bg-bg flex flex-col transition-[width,height] duration-300" style={{ width: dims.w, height: dims.h }} lang={lang}>
          <div className="h-11 shrink-0 bg-surface flex items-center justify-between px-7 text-[13px] font-semibold" aria-hidden="true">
            <span>9:41</span><span className="flex gap-1 items-center"><span className="h-2.5 w-4 rounded-sm border border-ink" /><span className="text-[11px]">4G</span></span>
          </div>
          <div className="flex-1 min-h-0">{children}</div>
        </div>
      </div>
    </figure>
  )
}
