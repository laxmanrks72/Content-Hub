// Content Hub — Design System page (spec §4 and §11.1)
import { useState } from 'react'
import {
  House, CirclePlus, CalendarDays, ChartColumn, LayoutGrid, Check, CircleCheck, Clock, Send, Plus, Search, Bell,
  Mic, Camera, Store, Sparkles, ShieldCheck, PenLine, MessageCircle, Bot, WifiOff, TriangleAlert, Image,
  Building2, Clapperboard, FileText, ShieldAlert, ChartBar, Settings, Layers, Undo2,
} from 'lucide-react'
import {
  Avatar, BizTag, BottomNav, Button, Card, Chip, EmptyState, Icon, IconButton, PlatformBadge, PostThumb, Segmented,
  Skeleton, TextField, Toast,
} from '../components/ui.jsx'
import { BUSINESSES } from '../data.js'

/* --- WCAG contrast helper so every swatch shows its real ratio --- */
function lum(hex) {
  const c = hex.replace('#', '').match(/.{2}/g).map((h) => parseInt(h, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
function contrast(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

const CORE = [
  ['Background', '#F4F6F9', 'App canvas'], ['Surface', '#FFFFFF', 'Cards, sheets, nav'],
  ['Ink', '#0E1726', 'Primary text'], ['Secondary', '#5A6478', 'Meta text, icons'],
  ['Line', '#E6E9EF', '1px borders, dividers'], ['Primary', '#2F4FD8', 'Main action, links'],
  ['Success', '#0E7A55', 'Approved, safe'], ['Warning text', '#8A5300', 'Waiting, needs you'],
  ['Danger', '#C8323A', 'Errors, failed checks'],
]
const CHIPS = [
  ['waiting', 'Waiting', 'पर्खँदै', '#FFF4E0', '#8A5300'], ['approved', 'Approved', 'स्वीकृत', '#E5F4EE', '#0E7A55'],
  ['posted', 'Posted', 'पोस्ट भयो', '#EAEEFF', '#2F4FD8'], ['drafting', 'Drafting', 'तयार हुँदै', '#EAEEFF', '#2F4FD8'],
  ['needsYou', 'Needs you', 'तपाईं चाहिन्छ', '#FFF4E0', '#8A5300'], ['neutral', 'Neutral', 'सामान्य', '#EEF0F4', '#5A6478'],
  ['brand', 'Brand tag', 'ब्रान्ड', '#FDECEC', '#A8262D'],
]
const MODES = [
  ['Simple (Krishi)', '#2F6B3A', null, 'Free · full Nepali · big targets'],
  ['Business — Tara', '#7B2D5B', '#E8B04B', 'Each business brings its colour'],
  ['Creator', '#E2553A', null, 'Video-first'],
  ['Enterprise', '#1B2B4B', null, 'Branches, approvals, audit'],
  ['IPO Nepal', '#0E1726', '#F2C14E', 'Navy + gold'],
  ['Expense Book', '#0F766E', null, 'Teal'],
]
const NAVS = {
  Business: [[House, 'Home'], [CirclePlus, 'Create'], [CalendarDays, 'Calendar'], [ChartColumn, 'Insights'], [LayoutGrid, 'Hub']],
  Simple: [[House, 'गृह'], [Camera, 'पोस्ट बनाउने'], [CalendarDays, 'पात्रो']],
  Creator: [[House, 'Home'], [Clapperboard, 'Studio'], [CalendarDays, 'Calendar'], [ChartColumn, 'Insights'], [LayoutGrid, 'Hub']],
  Enterprise: [[ChartBar, 'Overview'], [ShieldCheck, 'Approvals'], [ShieldAlert, 'Notices'], [ChartColumn, 'Insights'], [Settings, 'Admin']],
}
const NAV_ACCENT = { Business: '#2F4FD8', Simple: '#2F6B3A', Creator: '#E2553A', Enterprise: '#1B2B4B' }

const SECTIONS = [
  ['colours', 'Colours'], ['type', 'Typography'], ['shape', 'Shape & spacing'], ['icons', 'Icons'],
  ['buttons', 'Buttons'], ['chips', 'Chips'], ['inputs', 'Inputs'], ['segmented', 'Segmented'],
  ['cards', 'Cards'], ['nav', 'Bottom nav'], ['feedback', 'Sheets, toasts, states'],
]

function Section({ id, title, note, children }) {
  return (
    <section id={id} className="scroll-mt-24 py-10 border-t border-line first:border-t-0">
      <h2 className="font-display text-[22px] font-extrabold text-ink">{title}</h2>
      {note && <p className="text-sm2 text-ink-2 mt-1 max-w-2xl">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}

export default function DesignSystem() {
  const [seg, setSeg] = useState('approve')
  const [navMode, setNavMode] = useState('Business')
  const [navActive, setNavActive] = useState(0)

  return (
    <div className="max-w-6xl mx-auto px-6 pb-24">
      <header className="pt-10 pb-6">
        <p className="text-sm2 font-semibold text-primary">Content Hub · v0.1</p>
        <h1 className="font-display text-[34px] font-extrabold leading-tight mt-1">Design system</h1>
        <p className="text-body text-ink-2 mt-2 max-w-2xl">
          One neutral shell for every mode; each business's own colours appear only in its posts and avatar.
          Built for Android phones on slow networks, Nepali first. <span lang="ne">AI ले नेपालीमा पोस्ट तयार गर्छ, मालिकले फोनबाट approve गर्छ।</span>
        </p>
        <nav aria-label="Sections" className="mt-5 flex flex-wrap gap-2">
          {SECTIONS.map(([id, l]) => (
            <a key={id} href={`#${id}`} className="h-9 px-3 rounded-full border border-line bg-surface text-sm2 font-medium grid place-items-center hover:border-primary hover:text-primary">{l}</a>
          ))}
        </nav>
      </header>

      {/* ---------------- Colours ---------------- */}
      <Section id="colours" title="Colours" note="Ratios are measured against white (or the background for light tokens). Body text must reach 4.5:1.">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {CORE.map(([name, hex, use]) => {
            const r = contrast(hex, '#FFFFFF')
            return (
              <Card key={hex} className="overflow-hidden">
                <div className="h-20 border-b border-line" style={{ background: hex }} />
                <div className="p-3">
                  <p className="font-semibold text-sm2">{name}</p>
                  <p className="text-xs2 text-ink-2 font-mono">{hex}</p>
                  <p className="text-xs2 text-ink-2 mt-1">{use}</p>
                  {r > 1.3 && <p className={`text-[11px] font-semibold mt-1 ${r >= 4.5 ? 'text-success' : 'text-warn'}`}>{r.toFixed(1)}:1 on white {r >= 4.5 ? '· AA' : '· large/graphics only'}</p>}
                </div>
              </Card>
            )
          })}
        </div>

        <h3 className="font-display font-bold text-h2 mt-8 mb-3">Mode accents</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {MODES.map(([name, c, a, use]) => (
            <Card key={name} className="p-3">
              <div className="h-14 rounded-xl flex items-end justify-end p-2" style={{ background: c }}>
                {a && <span className="h-5 w-5 rounded-full ring-2 ring-white/40" style={{ background: a }} />}
              </div>
              <p className="font-semibold text-sm2 mt-2">{name}</p>
              <p className="text-xs2 text-ink-2 font-mono">{c}{a && ` + ${a}`}</p>
              <p className="text-xs2 text-ink-2">{use}</p>
            </Card>
          ))}
        </div>
      </Section>

      {/* ---------------- Type ---------------- */}
      <Section id="type" title="Typography" note="Headings Plus Jakarta Sans 700–800 · UI Inter 400–600 · Nepali Mukta 500–700. Scale 26 / 19 / 15 / 13 / 11.5. Simple mode adds +4px on every step.">
        <Card className="divide-y divide-line">
          {[
            ['H1', 26, 'font-display font-extrabold', 'Approve in one tap', 'एकै ट्यापमा स्वीकृत'],
            ['H2', 19, 'font-display font-bold', 'To review today', 'आज हेर्नुपर्ने'],
            ['Body', 15, 'font-normal', 'Dashain offer: 20% off on facial', 'दशैँ अफर: फेसियलमा २०% छुट'],
            ['Small', 13, 'font-medium', 'Last run 8:22 AM · next 2:00 PM', 'पछिल्लो रन बिहान ८:२२'],
            ['Micro', 11.5, 'font-semibold', 'Carousel · 4 slides', 'क्यारोसेल · ४ स्लाइड'],
          ].map(([k, px, cls, en, ne]) => (
            <div key={k} className="grid grid-cols-[90px_1fr_1fr_120px] items-center gap-4 px-4 py-3">
              <span className="text-xs2 font-semibold text-ink-2">{k} · {px}px</span>
              <span className={cls} style={{ fontSize: px }}>{en}</span>
              <span lang="ne" className={cls} style={{ fontSize: px }}>{ne}</span>
              <span className="text-xs2 text-ink-2">Simple: {px + 4}px</span>
            </div>
          ))}
        </Card>
        <p className="text-xs2 text-ink-2 mt-3">Nepali uses line-height 1.5 so matras (ि ी ु ू) never clip. Titles wrap to 2 lines (line-clamp) instead of cutting a word mid-akshar.</p>
      </Section>

      {/* ---------------- Shape ---------------- */}
      <Section id="shape" title="Shape & spacing" note="Cards 16px radius, 1px line border, very soft shadow. Buttons 12–14px. Chips full pill. 4px spacing grid. Touch targets ≥ 44px (≥ 52px Simple). No gradient washes, no left-border cards.">
        <div className="flex flex-wrap gap-6 items-end">
          <div className="text-center"><Card className="h-24 w-32" /><p className="text-xs2 text-ink-2 mt-2">Card · r16</p></div>
          <div className="text-center"><div className="h-11 w-32 rounded-xl bg-primary" /><p className="text-xs2 text-ink-2 mt-2">Button · r12 · 44px</p></div>
          <div className="text-center"><div className="h-[54px] w-32 rounded-[14px] bg-simple" /><p className="text-xs2 text-ink-2 mt-2">Simple · r14 · 54px</p></div>
          <div className="text-center"><div className="h-6 w-24 rounded-full bg-neutral-soft" /><p className="text-xs2 text-ink-2 mt-2">Chip · pill</p></div>
          <div className="text-center"><div className="h-24 w-32 rounded-t-3xl bg-surface shadow-sheet" /><p className="text-xs2 text-ink-2 mt-2">Sheet · r24 top</p></div>
          <div className="flex items-end gap-1.5">
            {[4, 8, 12, 16, 24, 32].map((s) => (
              <div key={s} className="text-center"><div className="bg-primary/20 border border-primary/40" style={{ width: s, height: s }} /><p className="text-[10px] text-ink-2 mt-1">{s}</p></div>
            ))}
          </div>
        </div>
      </Section>

      {/* ---------------- Icons ---------------- */}
      <Section id="icons" title="Icons" note="1.8px stroke outline set, 20–24px. Icon buttons always carry an aria-label. Never emoji as icons.">
        <div className="flex flex-wrap gap-3">
          {[House, CirclePlus, CalendarDays, ChartColumn, LayoutGrid, Search, Bell, Check, Clock, Send, Mic, Camera, Store, Sparkles, ShieldCheck, PenLine, MessageCircle, Bot, Image, Layers, Building2, FileText, WifiOff, TriangleAlert].map((C, i) => (
            <span key={i} className="h-12 w-12 rounded-xl bg-surface border border-line grid place-items-center text-ink"><Icon as={C} size={22} /></span>
          ))}
        </div>
      </Section>

      {/* ---------------- Buttons ---------------- */}
      <Section id="buttons" title="Buttons" note="Primary for the one main action per view. A disabled button always has a visible reason next to it.">
        <div className="flex flex-wrap gap-3 items-center">
          <Button icon={Check}>Approve</Button>
          <Button variant="secondary">Open</Button>
          <Button variant="ghost" icon={Plus}>Add post</Button>
          <Button variant="success" icon={Send}>Send all</Button>
          <Button variant="danger">Delete draft</Button>
          <Button loading>Approving</Button>
        </div>
        <div className="flex flex-wrap gap-3 items-center mt-4">
          <Button disabled icon={Check}>Approve</Button>
          <span className="text-xs2 text-danger flex items-center gap-1"><Icon as={TriangleAlert} size={14} />Tick consent first — 2 people in the photo</span>
        </div>
        <div className="flex flex-wrap gap-3 items-center mt-4" lang="ne">
          <Button size="lg" className="!bg-simple" icon={Send}>ठिक छ, पठाउनुहोस्</Button>
          <Button size="lg" variant="secondary" icon={PenLine}>बदल्नुहोस्</Button>
          <span className="text-xs2 text-ink-2">Simple mode · 54px · 19px Mukta</span>
        </div>
        <div className="flex gap-2 items-center mt-4">
          <IconButton icon={Search} label="Search" />
          <IconButton icon={Bell} label="Notifications" dot />
          <span className="text-xs2 text-ink-2">Icon buttons · 44px · red dot = unread</span>
        </div>
      </Section>

      {/* ---------------- Chips ---------------- */}
      <Section id="chips" title="Chips" note="Status is never colour-only: every chip carries text.">
        <div className="flex flex-wrap gap-2">
          {CHIPS.map(([tone, en]) => <Chip key={tone} tone={tone}>{en}</Chip>)}
        </div>
        <div className="flex flex-wrap gap-2 mt-3" lang="ne">
          {CHIPS.map(([tone, , ne]) => <Chip key={tone} tone={tone}>{ne}</Chip>)}
        </div>
        <div className="flex flex-wrap gap-2 mt-3 items-center">
          <Chip tone="waiting" icon={Clock}>Due in 40 min</Chip>
          <Chip tone="approved" icon={Check}>Approved</Chip>
          <Chip tone="posted" icon={Send}>Posted</Chip>
          {BUSINESSES.map((b) => <BizTag key={b.id} biz={b} lang="en" />)}
          {['FB', 'IG', 'TT', 'YT', 'Viber', 'WA'].map((p) => <PlatformBadge key={p} p={p} />)}
        </div>
        <table className="mt-4 text-xs2 text-ink-2">
          <tbody>
            {CHIPS.map(([tone, en, , bg, fg]) => (
              <tr key={tone}><td className="pr-4 py-0.5 font-semibold text-ink">{en}</td><td className="pr-4 font-mono">{bg} / {fg}</td><td>{contrast(fg, bg).toFixed(1)}:1</td></tr>
            ))}
          </tbody>
        </table>
      </Section>

      {/* ---------------- Inputs ---------------- */}
      <Section id="inputs" title="Inputs" note="Real labels above fields, 48px height, error text below in danger colour.">
        <div className="grid sm:grid-cols-3 gap-4 max-w-4xl">
          <TextField label="Business name" placeholder="Tara Beauty Salon" defaultValue="" hint="Shown on every post" />
          <TextField label="Phone number" prefix="+977" placeholder="98XXXXXXXX" inputMode="tel" />
          <TextField label="Price (रुपैयाँ)" prefix="रु." defaultValue="abc" error="Numbers only, e.g. 1500" />
        </div>
      </Section>

      {/* ---------------- Segmented ---------------- */}
      <Section id="segmented" title="Segmented control" note="Used for Home queues, platform preview and variants. Counts sit inside the tab.">
        <div className="max-w-sm">
          <Segmented label="Demo" value={seg} onChange={setSeg} options={[
            { id: 'approve', label: 'Approve', count: 5 }, { id: 'replies', label: 'Replies', count: 3 }, { id: 'done', label: 'Done', count: 2 },
          ]} />
        </div>
      </Section>

      {/* ---------------- Cards ---------------- */}
      <Section id="cards" title="Cards" note="Approve card = thumbnail, business tag (All businesses only), due chip, format, platforms, inline Open + Approve.">
        <div className="grid md:grid-cols-2 gap-4 max-w-4xl">
          <Card className="p-3">
            <div className="flex gap-3">
              <PostThumb biz={BUSINESSES[0]} headline="दशैँ अफर [X]% छुट" format="Carousel" size={76} />
              <div className="flex-1 flex flex-col gap-1.5">
                <BizTag biz={BUSINESSES[0]} lang="en" />
                <h3 className="text-body font-semibold">Dashain offer: [X]% off on facial</h3>
                <div className="flex gap-1.5 items-center"><Chip icon={Clock}>Today 5:30 PM</Chip><span className="text-xs2 text-ink-2">Carousel · 4 slides</span></div>
                <div className="flex gap-1"><PlatformBadge p="FB" /><PlatformBadge p="IG" /></div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-[1fr_1.4fr] gap-2">
              <Button size="compact" variant="secondary">Open</Button>
              <Button size="compact" icon={Check}>Approve</Button>
            </div>
          </Card>
          <section className="rounded-2xl p-4 text-white" style={{ background: '#0E1726' }}>
            <p className="text-sm2 text-white/80" lang="ne">आज हेर्नुपर्ने</p>
            <p className="mt-1 flex items-baseline gap-2"><span className="font-display font-extrabold text-[40px] leading-none text-[#F2C14E]">6</span><span className="font-display font-bold text-h2">need you</span></p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[['Scheduled', 6], ['Posted today', 2], ['agents on', '4/4']].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-white/10 px-2.5 py-2"><p className="text-[11px] text-white/75">{k}</p><p className="font-display font-extrabold text-[19px]">{v}</p></div>
              ))}
            </div>
            <p className="text-xs2 text-white/60 mt-3">Summary card · navy for All businesses, business colour when one is selected · sample numbers</p>
          </section>
          <Card className="p-4 flex items-center gap-3">
            {BUSINESSES.map((b) => <Avatar key={b.id} biz={b} size={44} />)}
            <Avatar all size={44} />
            <p className="text-xs2 text-ink-2">Avatars carry each brand's colours</p>
          </Card>
        </div>
      </Section>

      {/* ---------------- Nav ---------------- */}
      <Section id="nav" title="Bottom navigation" note="Business: Home · Create · Calendar · Insights · Hub. When IPO Nepal is selected, Market takes the Calendar slot. Simple mode: 3 large tabs in Nepali.">
        <div className="max-w-sm">
          <Segmented label="Mode" value={navMode} onChange={(m) => { setNavMode(m); setNavActive(0) }}
            options={Object.keys(NAVS).map((k) => ({ id: k, label: k }))} />
          <div className="mt-3 rounded-2xl overflow-hidden border border-line" lang={navMode === 'Simple' ? 'ne' : undefined}>
            <BottomNav large={navMode === 'Simple'} accent={NAV_ACCENT[navMode]}
              items={NAVS[navMode].map(([icon, label], i) => ({ id: i, icon, label }))}
              active={navActive} onChange={setNavActive} />
          </div>
        </div>
      </Section>

      {/* ---------------- Feedback ---------------- */}
      <Section id="feedback" title="Sheets, toasts, empty, error, loading">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="flex flex-col gap-3">
            <Toast icon={CircleCheck} action="Undo">Approved · goes out Today 5:30 PM</Toast>
            <Toast tone="success" icon={Send}>3 replies sent</Toast>
            <div role="status" className="flex items-center gap-2 px-4 py-2 bg-ink text-white text-sm2 rounded-xl"><Icon as={WifiOff} size={16} />You are offline. Approvals will send later.</div>
          </div>
          <Card><EmptyState icon={CircleCheck} title={<span lang="ne">सबै काम सकियो ✓</span>} body="Nothing to approve. Next post goes out today at 6:00 PM." action={<Button variant="secondary" icon={Plus}>Create a post</Button>} /></Card>
          <Card className="p-4 flex flex-col gap-3">
            <Skeleton className="h-24 rounded-2xl" />
            <div className="flex gap-3"><Skeleton className="h-16 w-16" /><div className="flex-1 flex flex-col gap-2"><Skeleton className="h-3 w-20" /><Skeleton className="h-4" /><Skeleton className="h-4 w-2/3" /></div></div>
            <p className="text-xs2 text-ink-2">Skeleton shimmer (stops when reduced motion is on)</p>
          </Card>
          <div className="rounded-t-3xl bg-surface shadow-sheet p-5 md:col-span-2">
            <div className="mx-auto h-1 w-10 rounded-full bg-line" />
            <p className="font-display font-bold text-h2 mt-3">Switch business</p>
            <div className="mt-3 flex flex-col gap-2">
              {BUSINESSES.slice(0, 2).map((b) => (
                <div key={b.id} className="flex items-center gap-3"><Avatar biz={b} size={40} /><span className="flex-1 font-semibold">{b.name.en}</span><span className="h-6 px-2 rounded-full bg-warn-soft text-warn text-xs2 font-bold grid place-items-center">2</span></div>
              ))}
            </div>
            <p className="text-xs2 text-ink-2 mt-3">Bottom sheet · handle, title, close button, Esc closes, backdrop tap closes</p>
          </div>
          <Card className="p-4 flex gap-3 items-start">
            <span className="h-10 w-10 rounded-full bg-danger-soft text-danger grid place-items-center shrink-0"><Icon as={TriangleAlert} /></span>
            <div><p className="font-semibold">Could not load your queue</p><p className="text-sm2 text-ink-2">Check your connection and try again.</p><Button size="compact" variant="secondary" icon={Undo2} className="mt-2">Try again</Button></div>
          </Card>
        </div>
      </Section>
    </div>
  )
}
