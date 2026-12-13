// Admin (internal): Template library — spec §6.16. Desktop web tool for the Content Hub team, not the phone app.
// Grid with filters (category, industry, size, festival) and status (draft / live / retired), usage and approval rate.
// Detail: preview in 3 sizes with sample brands, slot list, font, colour source = brand, seasonal scheduling.
import { useMemo, useState } from 'react'
import { ArrowLeft, Search, Plus, CalendarClock, Type, Palette, Image, BadgePercent, Heading, AlignLeft, Stamp, Check, Archive, Rocket, ChartColumn } from 'lucide-react'
import { Button, Card, Chip, Icon } from '../components/ui.jsx'
import { PostCanvas } from '../components/PostCanvas.jsx'
import { BUSINESSES } from '../data.js'

const cx = (...c) => c.filter(Boolean).join(' ')
const BRANDS = BUSINESSES.filter((b) => ['tara', 'ipo', 'hariyali'].includes(b.id))

const TEMPLATES = [
  { id: 't1', name: 'Festival offer · frame', cat: 'Offer', ind: 'Salon', size: '4:5', fest: 'Dashain', status: 'live', layout: 'frame', kind: 'person', headline: 'Dashain offer [X]% off', badge: '[X]% off', uses: 1240, rate: 92 },
  { id: 't2', name: 'IPO opens · bold', cat: 'News', ind: 'Finance', size: '1:1', fest: '—', status: 'live', layout: 'split', kind: 'graphic', headline: 'IPO opens today', badge: null, uses: 860, rate: 88 },
  { id: 't3', name: 'Fresh today · price', cat: 'Product', ind: 'Krishi', size: '1:1', fest: '—', status: 'live', layout: 'full', kind: 'product', headline: 'Fresh today', badge: 'Rs. [X]', uses: 2310, rate: 95 },
  { id: 't4', name: 'Tihar lights · story', cat: 'Greeting', ind: 'Any', size: '9:16', fest: 'Tihar', status: 'draft', layout: 'full', kind: 'graphic', headline: 'Happy Tihar', badge: null, uses: 0, rate: null },
  { id: 't5', name: 'Bookings open', cat: 'Offer', ind: 'Salon', size: '4:5', fest: '—', status: 'live', layout: 'split', kind: 'person', headline: 'Bookings open', badge: 'New', uses: 540, rate: 81 },
  { id: 't6', name: 'Holi colours · sale', cat: 'Offer', ind: 'Shop', size: '1:1', fest: 'Holi', status: 'retired', layout: 'frame', kind: 'product', headline: 'Holi sale', badge: '[X]% off', uses: 410, rate: 64 },
  { id: 't7', name: 'Money tip · carousel', cat: 'Tip', ind: 'Finance', size: '4:5', fest: '—', status: 'live', layout: 'frame', kind: 'app', headline: 'Save before Dashain', badge: null, uses: 980, rate: 90 },
  { id: 't8', name: 'New Year greeting', cat: 'Greeting', ind: 'Any', size: '1:1', fest: 'New Year', status: 'draft', layout: 'split', kind: 'graphic', headline: 'Happy New Year', badge: null, uses: 0, rate: null },
]
const FILTERS = {
  cat: ['All', 'Offer', 'News', 'Product', 'Greeting', 'Tip'],
  ind: ['All', 'Salon', 'Finance', 'Krishi', 'Shop', 'Any'],
  size: ['All', '1:1', '4:5', '9:16'],
  fest: ['All', 'Dashain', 'Tihar', 'Holi', 'New Year'],
}
const LABEL = { cat: 'Category', ind: 'Industry', size: 'Size', fest: 'Festival' }
const STATUS = { live: ['approved', 'Live'], draft: ['waiting', 'Draft'], retired: ['neutral', 'Retired'] }
const RATIO = { '1:1': [1, 1], '4:5': [4, 5], '9:16': [9, 16] }

export default function TemplateLibrary() {
  const [list, setList] = useState(TEMPLATES)
  const [f, setF] = useState({ cat: 'All', ind: 'All', size: 'All', fest: 'All' })
  const [status, setStatus] = useState('all')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)

  const shown = useMemo(() => list.filter((t) =>
    Object.entries(f).every(([k, v]) => v === 'All' || t[k] === v)
    && (status === 'all' || t.status === status)
    && t.name.toLowerCase().includes(q.toLowerCase())), [list, f, status, q])

  const setOne = (id, patch) => setList((l) => l.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  const cur = open && list.find((t) => t.id === open)

  return (
    <div className="min-h-screen bg-bg">
      <header className="h-16 bg-surface border-b border-line px-8 flex items-center gap-3 sticky top-0 z-10">
        <span className="font-display font-extrabold text-[19px]">Template library</span>
        <Chip tone="brand">Internal · admin</Chip>
        <span className="flex-1" />
        <Button size="compact" icon={Plus}>New template</Button>
      </header>
      {cur ? <Detail t={cur} onBack={() => setOpen(null)} onChange={(p) => setOne(cur.id, p)} /> : (
        <div className="px-8 py-6 flex gap-6">
          <aside className="w-[210px] shrink-0 flex flex-col gap-5" aria-label="Filters">
            {Object.entries(FILTERS).map(([k, opts]) => (
              <div key={k} role="group" aria-label={LABEL[k]}>
                <p className="text-[11px] font-semibold text-ink-2 uppercase tracking-wide mb-1.5">{LABEL[k]}</p>
                <div className="flex flex-wrap gap-1.5">
                  {opts.map((o) => (
                    <button key={o} type="button" aria-pressed={f[k] === o} onClick={() => setF((x) => ({ ...x, [k]: o }))}
                      className={cx('h-8 px-3 rounded-full border text-xs2 font-semibold', f[k] === o ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface hover:border-ink-2/40')}>{o}</button>
                  ))}
                </div>
              </div>
            ))}
          </aside>
          <main className="flex-1 min-w-0 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 h-11 flex-1 max-w-[360px] rounded-xl border border-line bg-surface px-3 focus-within:border-primary">
                <Icon as={Search} size={18} className="text-ink-2" />
                <span className="sr-only">Search templates</span>
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search templates" className="flex-1 bg-transparent outline-none text-sm2" />
              </label>
              <div role="tablist" aria-label="Status" className="flex p-1 bg-neutral-soft rounded-xl gap-1">
                {[['all', 'All'], ['live', 'Live'], ['draft', 'Draft'], ['retired', 'Retired']].map(([id, l]) => (
                  <button key={id} role="tab" type="button" aria-selected={status === id} onClick={() => setStatus(id)}
                    className={cx('h-9 px-3.5 rounded-[10px] text-sm2 font-semibold whitespace-nowrap', status === id ? 'bg-surface shadow-soft' : 'text-ink-2')}>
                    {l} <span className="text-ink-2 font-normal">{id === 'all' ? list.length : list.filter((t) => t.status === id).length}</span>
                  </button>
                ))}
              </div>
              <span className="text-xs2 text-ink-2 ml-auto">{shown.length} shown · sample stats</span>
            </div>
            {shown.length === 0 ? (
              <Card className="p-10 text-center text-sm2 text-ink-2">No templates match these filters.</Card>
            ) : (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
                {shown.map((t) => (
                  <li key={t.id}>
                    <Card as="button" type="button" onClick={() => setOpen(t.id)} className="w-full text-left overflow-hidden hover:border-primary transition-colors">
                      <div className="h-[200px] bg-neutral-soft grid place-items-center">
                        <Mini t={t} biz={BRANDS[0]} h={176} />
                      </div>
                      <div className="p-3">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-body flex-1 truncate">{t.name}</p>
                          <Chip tone={STATUS[t.status][0]}>{STATUS[t.status][1]}</Chip>
                        </div>
                        <p className="text-xs2 text-ink-2 mt-0.5">{t.cat} · {t.ind} · {t.size}{t.fest !== '—' ? ` · ${t.fest}` : ''}</p>
                        <p className="text-xs2 mt-2 flex gap-3">
                          <span><b>{t.uses.toLocaleString('en-IN')}</b> <span className="text-ink-2">uses</span></span>
                          <span><b>{t.rate == null ? '—' : `${t.rate}%`}</b> <span className="text-ink-2">approved first time</span></span>
                        </p>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
          </main>
        </div>
      )}
    </div>
  )
}

function Mini({ t, biz, h }) {
  const [rw, rh] = RATIO[t.size]
  const w = Math.round((h * rw) / rh)
  return (
    <div className="rounded-lg overflow-hidden shadow-soft" style={{ width: w, height: h }}>
      <PostCanvas biz={biz} w={w} h={h} layout={t.layout} kind={t.kind} headline={t.headline} sub="[Sub line]" badge={t.badge} cta="[Call to action]" />
    </div>
  )
}

function Detail({ t, onBack, onChange }) {
  const [brand, setBrand] = useState(BRANDS[0].id)
  const [openDays, setOpenDays] = useState(21)
  const biz = BRANDS.find((b) => b.id === brand)
  const slots = [
    [Image, 'Photo', 'Business photo or AI image (never edits people)'],
    [BadgePercent, 'Badge', 'Optional · ≤ 10 chars'],
    [Heading, 'Headline', '≤ 28 chars'],
    [AlignLeft, 'Sub line', '≤ 60 chars'],
    [Stamp, 'Logo', 'From brand kit'],
  ]
  return (
    <div className="px-8 py-6 flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="h-10 px-3 rounded-xl border border-line bg-surface text-sm2 font-semibold flex items-center gap-1.5 hover:border-primary"><Icon as={ArrowLeft} size={16} />All templates</button>
        <h1 className="font-display font-extrabold text-[22px]">{t.name}</h1>
        <Chip tone={STATUS[t.status][0]}>{STATUS[t.status][1]}</Chip>
        <span className="flex-1" />
        {t.status !== 'live' && <Button size="compact" icon={Rocket} onClick={() => onChange({ status: 'live' })}>Make live</Button>}
        {t.status === 'live' && <Button size="compact" variant="secondary" icon={Archive} onClick={() => onChange({ status: 'retired' })}>Retire</Button>}
        {t.status === 'retired' && <Button size="compact" variant="secondary" onClick={() => onChange({ status: 'draft' })}>Back to draft</Button>}
      </div>

      <div className="grid grid-cols-[1fr_340px] gap-5 items-start">
        <Card className="p-5">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="font-display font-extrabold text-[15px] flex-1">Preview in 3 sizes</h2>
            <span className="text-xs2 text-ink-2">Sample brand</span>
            <div className="flex gap-1.5" role="radiogroup" aria-label="Sample brand">
              {BRANDS.map((b) => (
                <button key={b.id} type="button" role="radio" aria-checked={brand === b.id} onClick={() => setBrand(b.id)}
                  className={cx('h-9 px-3 rounded-full border text-xs2 font-semibold flex items-center gap-1.5', brand === b.id ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface')}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: b.color }} aria-hidden="true" />{b.name.en}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end gap-6 justify-center bg-neutral-soft rounded-xl p-6">
            {['1:1', '4:5', '9:16'].map((sz) => (
              <figure key={sz} className="flex flex-col items-center gap-2">
                <Mini t={{ ...t, size: sz }} biz={biz} h={sz === '9:16' ? 300 : sz === '4:5' ? 250 : 200} />
                <figcaption className="text-xs2 font-semibold text-ink-2">{sz}{sz === t.size ? ' · main' : ''}</figcaption>
              </figure>
            ))}
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="p-4">
            <h2 className="font-display font-extrabold text-[15px] mb-2">Slots</h2>
            <ul className="flex flex-col gap-2">
              {slots.map(([ic, n, rule]) => (
                <li key={n} className="flex items-center gap-2.5 text-sm2">
                  <span className="h-8 w-8 rounded-lg bg-primary-soft text-primary grid place-items-center"><Icon as={ic} size={16} /></span>
                  <b className="w-20">{n}</b><span className="text-ink-2 text-xs2">{rule}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="p-4 flex flex-col gap-2 text-sm2">
            <p className="flex items-center gap-2"><Icon as={Type} size={16} className="text-ink-2" /><b className="w-24">Font</b>Plus Jakarta Sans 800 · Mukta 700 (Nepali)</p>
            <p className="flex items-center gap-2"><Icon as={Palette} size={16} className="text-ink-2" /><b className="w-24">Colour</b>From brand kit (main + accent)</p>
            <p className="flex items-center gap-2"><Icon as={ChartColumn} size={16} className="text-ink-2" /><b className="w-24">Stats</b>{t.uses.toLocaleString('en-IN')} uses · {t.rate == null ? 'no data yet' : `${t.rate}% approved first time`}</p>
          </Card>
          <Card className="p-4">
            <h2 className="font-display font-extrabold text-[15px] mb-1 flex items-center gap-1.5"><Icon as={CalendarClock} size={17} className="text-primary" />Seasonal schedule</h2>
            {t.fest === '—' ? <p className="text-sm2 text-ink-2">All year. No festival window.</p> : (
              <>
                <p className="text-sm2 text-ink-2">Show to businesses before {t.fest}, hide after it ends.</p>
                <label className="flex items-center gap-2 mt-3 text-sm2">
                  Open
                  <select value={openDays} onChange={(e) => setOpenDays(Number(e.target.value))} className="h-10 rounded-lg border border-line bg-surface px-2 font-semibold">
                    {[7, 14, 21, 28].map((n) => <option key={n} value={n}>{n / 7} week{n > 7 ? 's' : ''}</option>)}
                  </select>
                  before {t.fest}
                </label>
                <p className="mt-2 text-xs2 flex items-center gap-1.5 text-success"><Icon as={Check} size={14} />Opens [Date − {openDays} days] · closes [{t.fest} end + 2 days]</p>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
