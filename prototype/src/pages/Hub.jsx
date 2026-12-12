// Business mode — Hub (spec §6.10). Rendered inside Home's scroll area.
// Businesses list → per-business settings (accounts, posting mode, brand kit, rules, agents,
// team, plan & usage, language, notifications) → "Add a new business" in 3 steps.
import { useState } from 'react'
import {
  ChevronLeft, ChevronRight, Plus, Link2, RefreshCw, Check, CircleAlert, Send, Hand, Palette, ShieldCheck, Bot, Users, Gauge, Languages, Bell,
  Play, CalendarDays, PenLine, Sparkles, ImagePlus, Store, Scissors, UtensilsCrossed, Sprout, Smartphone, LineChart, Shapes, TriangleAlert, Loader2,
} from 'lucide-react'
import { Avatar, Button, Card, Chip, Icon, PlatformBadge, Segmented, Skeleton, TextField } from '../components/ui.jsx'
import { BUSINESSES, T, bizById } from '../data.js'

const cx = (...c) => c.filter(Boolean).join(' ')
const d = (en, ne) => ({ en, ne })
const NE_DIGITS = '०१२३४५६७८९'
const neNum = (s) => String(s).replace(/\d/g, (x) => NE_DIGITS[x])

/* ---------------- sample settings per business (placeholders) ---------------- */
const ACCOUNTS = {
  tara: [['FB', '@tarabeauty', 'ok'], ['IG', '@tara.beauty', 'ok'], ['TT', '@tarabeauty', 'relogin']],
  ipo: [['FB', '@iponepal', 'ok'], ['TT', '@iponepal', 'ok'], ['YT', '@iponepal', 'ok']],
  expense: [['FB', '@dailybook', 'ok'], ['IG', '@dailybook', 'ok'], ['TT', null, 'none']],
  hariyali: [['FB', '@hariyalikrishi', 'ok'], ['Viber', 'Hariyali group', 'ok'], ['IG', null, 'none']],
}
const RULES = {
  tara: [[d('Prices always in रुपैयाँ', 'मूल्य सधैँ रुपैयाँमा'), true], [d('No before/after photo without consent', 'सहमति बिना अघि/पछि फोटो नराख्ने'), true], [d('No medical or skin-cure claims', 'औषधि वा छाला निको हुने दाबी नगर्ने'), true], [d('Write in Nepali and English', 'नेपाली र अंग्रेजी दुवैमा'), false]],
  ipo: [[d('No investment advice', 'लगानी सल्लाह नदिने'), true], [d('Add “not investment advice” line', '“यो लगानी सल्लाह होइन” थप्ने'), true], [d('Check dates with 2 sources', 'मिति २ स्रोतसँग जाँच्ने'), true], [d('Prices always in रुपैयाँ', 'मूल्य सधैँ रुपैयाँमा'), true]],
  expense: [[d('No “guaranteed savings” claims', '“पक्का बचत” दाबी नगर्ने'), true], [d('Show real app screens only', 'एपको साँचो स्क्रिन मात्र'), true], [d('Prices always in रुपैयाँ', 'मूल्य सधैँ रुपैयाँमा'), true]],
  hariyali: [[d('Prices always in रुपैयाँ', 'मूल्य सधैँ रुपैयाँमा'), true], [d('Say “organic” only if certified', 'प्रमाणित भए मात्र “अर्गानिक” भन्ने'), true], [d('Simple Nepali words', 'सजिलो नेपाली शब्द'), true]],
}
const AGENTS = [
  { id: 'planner', icon: CalendarDays, last: d('8:22 AM', 'बिहान ८:२२'), next: d('Sun 7:00 AM', 'आइत बिहान ७:००'), log: d('Planned 6 posts for next week, added Ghatasthapana.', 'अर्को हप्ताका ६ पोस्ट योजना, घटस्थापना थपियो।') },
  { id: 'writer', icon: PenLine, last: d('8:24 AM', 'बिहान ८:२४'), next: d('2:00 PM', 'दिउँसो २:००'), log: d('Wrote 3 captions and 4 reply drafts.', '३ क्याप्सन र ४ जवाफ ड्राफ्ट लेखियो।') },
  { id: 'designer', icon: Sparkles, last: d('8:26 AM', 'बिहान ८:२६'), next: d('2:05 PM', 'दिउँसो २:०५'), log: d('Made 2 carousels in your brand colours.', 'ब्रान्ड रङमा २ क्यारोसेल बनाइयो।') },
  { id: 'editor', icon: ShieldCheck, last: d('8:27 AM', 'बिहान ८:२७'), next: d('2:10 PM', 'दिउँसो २:१०'), log: d('Checked 5 drafts, 1 claim fixed.', '५ ड्राफ्ट जाँचियो, १ दाबी सच्याइयो।') },
]
const TEAM = {
  default: [['Rks', 'owner', d('You', 'तपाईं')], ['[Name]', 'approver', d('Can approve posts', 'पोस्ट स्वीकृत गर्न सक्छ')], ['[Name]', 'editor', d('Can edit, not approve', 'सम्पादन, स्वीकृति होइन')]],
  ipo: [['Rks', 'owner', d('You', 'तपाईं')], ['[Name]', 'editor', d('Can edit, not approve', 'सम्पादन, स्वीकृति होइन')], ['[Client]', 'client', d('Sees reports only', 'रिपोर्ट मात्र हेर्छ')]],
}
const ROLES = { owner: d('Owner', 'मालिक'), approver: d('Approver', 'स्वीकृतकर्ता'), editor: d('Editor', 'सम्पादक'), client: d('Client', 'ग्राहक') }
const TYPES = [
  ['shop', Store, d('Shop', 'पसल')], ['salon', Scissors, d('Salon', 'सैलुन')], ['food', UtensilsCrossed, d('Restaurant', 'रेस्टुरेन्ट')],
  ['farm', Sprout, d('Farm', 'कृषि')], ['app', Smartphone, d('App', 'एप')], ['finance', LineChart, d('Finance / news', 'वित्त / समाचार')], ['other', Shapes, d('Other', 'अन्य')],
]
const SUGGESTED = {
  base: [[d('Prices always in रुपैयाँ', 'मूल्य सधैँ रुपैयाँमा'), true], [d('Ask me before any offer', 'अफर अघि मलाई सोध्ने'), true], [d('Write in Nepali and English', 'नेपाली र अंग्रेजी दुवैमा'), false]],
  finance: [[d('No investment advice', 'लगानी सल्लाह नदिने'), true]],
  salon: [[d('No medical claims', 'औषधि दाबी नगर्ने'), true]],
  food: [[d('Show allergy info', 'एलर्जी जानकारी देखाउने'), true]],
  farm: [[d('Say “organic” only if certified', 'प्रमाणित भए मात्र “अर्गानिक”'), true]],
}

export default function Hub({ lang, phase, scope, single, businesses = BUSINESSES, onManage, onToast }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  // One-business owners only ever see their own business. In the agency account the list (and add / remove)
  // shows only under "All businesses"; with one business picked in the switcher, Hub is that business's settings.
  const [view, setView] = useState(single ? { name: 'biz', id: 'tara' } : scope === 'all' ? { name: 'list' } : { name: 'biz', id: scope })
  const list = businesses

  if (phase === 'loading') {
    return <div className="flex flex-col gap-3" aria-busy="true">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[84px] rounded-2xl" />)}</div>
  }
  if (phase === 'error') {
    return (
      <Card className="mt-6 p-6 flex flex-col items-center text-center gap-3">
        <span className="h-16 w-16 rounded-full bg-danger-soft text-danger grid place-items-center"><Icon as={TriangleAlert} size={30} /></span>
        <h2 className="font-display text-h2 font-bold">{tx('Could not load settings', 'सेटिङ लोड भएन')}</h2>
        <p className="text-sm2 text-ink-2">{t(T.errorSub)}</p>
      </Card>
    )
  }

  if (view.name === 'biz') {
    const b = bizById[view.id]
    return <BizSettings key={b.id} lang={lang} tx={tx} t={t} biz={b} single={single} offline={phase === 'offline'} onBack={single || scope !== 'all' ? null : () => setView({ name: 'list' })} onToast={onToast} />
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="font-display text-h1 font-extrabold leading-tight">{tx('Hub', 'हब')}</h1>
        <p className="text-xs2 text-ink-2">{tx('Businesses, accounts, agents and plan', 'व्यवसाय, खाता, एजेन्ट र प्लान')}</p>
      </div>
      <section aria-labelledby="biz-h" className="flex flex-col gap-2.5">
        <h2 id="biz-h" className="font-display text-[16px] font-extrabold">{tx('Businesses', 'व्यवसायहरू')}</h2>
        <ul className="flex flex-col gap-2.5">
          {list.map((b, i) => {
            const acc = ACCOUNTS[b.id] || []
            const relogin = acc.some((a) => a[2] === 'relogin')
            return (
              <li key={b.id} className="animate-row-in" style={{ animationDelay: `${i * 35}ms` }}>
                <Card as="button" type="button" onClick={() => setView({ name: 'biz', id: b.id })} className="w-full p-3 flex items-center gap-3 text-left hover:bg-[#FBFCFD]">
                  <Avatar biz={b} size={44} />
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-body truncate">{t(b.name)}</span>
                    <span className="block text-xs2 text-ink-2 truncate">{t(b.type)} · {acc.filter((a) => a[1]).map((a) => a[1]).slice(0, 2).join(', ') || tx('No accounts yet', 'खाता छैन')}</span>
                    <span className="mt-1 flex items-center gap-1.5 flex-wrap">
                      {b.isNew ? <Chip tone="drafting">{tx('Setting up', 'सेटअप हुँदै')}</Chip>
                        : relogin ? <Chip tone="needsYou" icon={CircleAlert}>{tx('Re-login needed', 'फेरि लगइन चाहियो')}</Chip>
                          : <Chip tone="approved" icon={Check}>{tx('All good', 'सबै ठीक')}</Chip>}
                      <span className="text-[11px] text-ink-2 inline-flex items-center gap-1"><Icon as={Bot} size={12} />{b.isNew ? tx('agents off', 'एजेन्ट बन्द') : tx('4/4 agents on', '४/४ एजेन्ट चालु')}</span>
                    </span>
                  </span>
                  <Icon as={ChevronRight} className="text-ink-2" />
                </Card>
              </li>
            )
          })}
        </ul>
        <button type="button" onClick={onManage}
          className="h-12 rounded-2xl border border-line bg-surface text-primary font-semibold text-sm2 flex items-center justify-center gap-2 hover:bg-primary-soft/40">
          <Icon as={Plus} size={18} />{tx('Add or remove businesses', 'व्यवसाय थप्नुहोस् वा हटाउनुहोस्')}
        </button>
        <p className="-mt-1 text-[11px] text-ink-2 text-center">{tx('Opens the business switcher at the top', 'माथिको व्यवसाय छान्ने सूची खुल्छ')}</p>
      </section>
      <PlanCard tx={tx} lang={lang} agency />
    </div>
  )
}

/* ============================ per-business settings ============================ */

function BizSettings({ lang, tx, t, biz, single, offline, onBack, onToast }) {
  const [accounts, setAccounts] = useState(ACCOUNTS[biz.id] || [['FB', null, 'none'], ['IG', null, 'none']])
  const [mode, setMode] = useState(biz.id === 'ipo' ? 'auto' : 'share')
  const [rules, setRules] = useState(RULES[biz.id] || SUGGESTED.base)
  const [agents, setAgents] = useState(() => Object.fromEntries(AGENTS.map((a) => [a.id, !biz.isNew])))
  const [running, setRunning] = useState(null)
  const [openLog, setOpenLog] = useState(null)
  const [contentLang, setContentLang] = useState('both')
  const [notif, setNotif] = useState({ approve: true, replies: true, weekly: true, agents: false })
  const [busy, setBusy] = useState(null)
  const team = TEAM[biz.id] || TEAM.default
  const relogin = accounts.some((a) => a[2] === 'relogin')

  const needNet = () => { if (offline) { onToast({ text: tx('This needs internet', 'यसका लागि इन्टरनेट चाहिन्छ') }); return true } return false }
  const connect = (i) => {
    if (needNet()) return
    setBusy(i)
    setTimeout(() => {
      setAccounts((as) => as.map((a, j) => (j === i ? [a[0], a[1] || `@${biz.initials.toLowerCase()}page`, 'ok'] : a)))
      setBusy(null)
      onToast({ text: tx(`${accounts[i][0]} connected`, `${accounts[i][0]} जोडियो`) })
    }, 1000)
  }
  const runNow = (a) => {
    if (needNet()) return
    setRunning(a.id)
    setTimeout(() => { setRunning(null); setOpenLog(a.id); onToast({ text: tx(`${t(T.agents[a.id])} finished`, `${t(T.agents[a.id])} सकियो`) }) }, 1400)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className={cx('flex items-center gap-2', onBack && '-ml-2')}>
        {onBack && <button type="button" onClick={onBack} aria-label={tx('Back to businesses', 'व्यवसाय सूचीमा फर्कनुहोस्')} className="h-11 w-11 grid place-items-center rounded-xl hover:bg-neutral-soft"><Icon as={ChevronLeft} size={24} /></button>}
        <Avatar biz={biz} size={40} />
        <div className="min-w-0">
          <h1 className="font-display text-[19px] font-extrabold leading-tight truncate">{t(biz.name)}</h1>
          <p className="text-xs2 text-ink-2">{t(biz.type)}</p>
        </div>
      </div>

      {/* Social accounts */}
      <Section icon={Link2} title={tx('Social accounts', 'सामाजिक सञ्जाल खाता')}>
        <ul className="divide-y divide-line">
          {accounts.map(([p, handle, state], i) => (
            <li key={p} className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0">
              <PlatformBadge p={p} />
              <span className="flex-1 min-w-0">
                <span className="block text-sm2 font-semibold truncate">{handle || tx('Not connected', 'जोडिएको छैन')}</span>
                <span className={cx('block text-[11px]', state === 'ok' ? 'text-success' : state === 'relogin' ? 'text-warn' : 'text-ink-2')}>
                  {state === 'ok' ? tx('Connected', 'जोडिएको') : state === 'relogin' ? tx('Login expired, posts paused here', 'लगइन सकियो, यहाँ पोस्ट रोकियो') : tx('Connect to post here', 'यहाँ पोस्ट गर्न जोड्नुहोस्')}
                </span>
              </span>
              {state === 'ok' ? <Icon as={Check} size={18} className="text-success" />
                : <Button size="compact" variant={state === 'relogin' ? 'primary' : 'secondary'} loading={busy === i} icon={state === 'relogin' ? RefreshCw : Link2} onClick={() => connect(i)}>
                  {state === 'relogin' ? tx('Log in again', 'फेरि लगइन') : tx('Connect', 'जोड्नुहोस्')}
                </Button>}
            </li>
          ))}
        </ul>
      </Section>

      {/* Posting mode */}
      <Section icon={Send} title={tx('Posting mode', 'पोस्ट गर्ने तरिका')}>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={tx('Posting mode', 'पोस्ट गर्ने तरिका')}>
          {[['share', Hand, tx('Share yourself', 'आफैँ सेयर'), tx('We prepare it, you tap Share', 'हामी तयार गर्छौँ, तपाईं सेयर थिच्नुहुन्छ')],
            ['auto', Send, tx('Auto-post', 'आफैँ पोस्ट'), tx('Goes out at the time you approved', 'स्वीकृत समयमा आफैँ जान्छ')]].map(([id, ic, l, s]) => (
            <button key={id} type="button" role="radio" aria-checked={mode === id} onClick={() => setMode(id)}
              className={cx('rounded-xl border p-2.5 text-left transition-colors', mode === id ? 'border-primary bg-primary-soft/60 ring-1 ring-primary' : 'border-line hover:bg-neutral-soft')}>
              <Icon as={ic} size={18} className="text-primary" />
              <span className="block text-sm2 font-semibold mt-1">{l}</span>
              <span className="block text-[11px] text-ink-2 leading-snug">{s}</span>
            </button>
          ))}
        </div>
        {mode === 'auto' && relogin && (
          <p className="mt-2 text-xs2 text-warn flex items-start gap-1.5"><Icon as={CircleAlert} size={14} className="mt-0.5 shrink-0" />{tx('TikTok needs a new login before it can auto-post.', 'TikTok मा आफैँ पोस्ट गर्न फेरि लगइन चाहिन्छ।')}</p>
        )}
      </Section>

      {/* Brand kit */}
      <Section icon={Palette} title={tx('Brand kit', 'ब्रान्ड किट')} action={<LinkBtn onClick={() => onToast({ text: tx('Brand kit editor is the next step', 'ब्रान्ड किट सम्पादन अर्को चरणमा') })}>{tx('Edit', 'सम्पादन')}</LinkBtn>}>
        <div className="flex items-center gap-3">
          <Avatar biz={biz} size={48} />
          <div className="flex gap-1.5" aria-label={tx('Brand colours', 'ब्रान्ड रङ')}>
            {[biz.color, biz.accent, '#FFFFFF'].map((c) => <span key={c} className="h-8 w-8 rounded-lg border border-line" style={{ background: c }} title={c} />)}
          </div>
          <div className="text-xs2 text-ink-2 leading-snug">
            <span className="block font-semibold text-ink">Plus Jakarta Sans</span>
            {tx('Logo, colours, font', 'लोगो, रङ, फन्ट')}
          </div>
        </div>
      </Section>

      {/* Content rules */}
      <Section icon={ShieldCheck} title={tx('Content rules', 'सामग्री नियम')} sub={tx('The Editor agent checks every draft against these.', 'एडिटर एजेन्टले हरेक ड्राफ्ट यसैसँग जाँच्छ।')}>
        <ul className="divide-y divide-line">
          {rules.map(([label, on], i) => (
            <li key={label.en} className="py-2 first:pt-0 last:pb-0">
              <Toggle checked={on} onChange={(v) => setRules((rs) => rs.map((r, j) => (j === i ? [r[0], v] : r)))} label={t(label)} />
            </li>
          ))}
        </ul>
        <LinkBtn className="mt-1" onClick={() => onToast({ text: tx('Say or type a rule in the next step', 'अर्को चरणमा नियम बोल्नुहोस् वा लेख्नुहोस्') })}><Icon as={Plus} size={15} />{tx('Add a rule', 'नियम थप्नुहोस्')}</LinkBtn>
      </Section>

      {/* Agents */}
      <Section icon={Bot} title={tx('Agents', 'एजेन्ट')}>
        <ul className="flex flex-col gap-2">
          {AGENTS.map((a) => (
            <li key={a.id} className="rounded-xl border border-line p-2.5">
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 rounded-lg bg-neutral-soft text-ink-2 grid place-items-center shrink-0"><Icon as={a.icon} size={18} /></span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm2 font-semibold">{t(T.agents[a.id])}</span>
                  <span className="block text-[11px] text-ink-2">{agents[a.id] ? `${tx('Last', 'अघिल्लो')} ${t(a.last)} · ${tx('next', 'अर्को')} ${t(a.next)}` : tx('Off: nothing runs', 'बन्द: केही चल्दैन')}</span>
                </span>
                <Toggle checked={agents[a.id]} onChange={(v) => setAgents((s) => ({ ...s, [a.id]: v }))} label={t(T.agents[a.id])} hideLabel />
              </div>
              {agents[a.id] && (
                <div className="mt-2 flex items-center gap-2">
                  <button type="button" onClick={() => runNow(a)} disabled={running === a.id}
                    className="h-9 px-2.5 rounded-lg bg-primary-soft text-primary text-xs2 font-semibold flex items-center gap-1 disabled:opacity-70">
                    <Icon as={running === a.id ? Loader2 : Play} size={14} className={running === a.id ? 'animate-spin' : ''} />{running === a.id ? tx('Running…', 'चल्दैछ…') : tx('Run now', 'अहिले चलाउनुहोस्')}
                  </button>
                  <button type="button" onClick={() => setOpenLog(openLog === a.id ? null : a.id)} aria-expanded={openLog === a.id}
                    className="h-9 px-2 text-xs2 font-semibold text-ink-2 hover:text-ink">{tx('Today’s log', 'आजको लग')}</button>
                </div>
              )}
              {openLog === a.id && agents[a.id] && <p className="mt-1.5 text-xs2 bg-neutral-soft rounded-lg px-2.5 py-2">{t(a.log)}</p>}
            </li>
          ))}
        </ul>
      </Section>

      {/* Team */}
      <Section icon={Users} title={tx('Team & roles', 'टिम र भूमिका')} action={<LinkBtn onClick={() => onToast({ text: tx('Invite link copied', 'निम्तो लिङ्क कपी भयो') })}><Icon as={Plus} size={15} />{tx('Invite', 'निम्तो')}</LinkBtn>}>
        <ul className="divide-y divide-line">
          {team.map(([name, role, note]) => (
            <li key={name + role} className="flex items-center gap-2.5 py-2 first:pt-0 last:pb-0">
              <span className="h-9 w-9 rounded-full bg-neutral-soft grid place-items-center text-xs2 font-bold text-ink-2">{name.replace(/[[\]]/g, '').slice(0, 2).toUpperCase()}</span>
              <span className="flex-1 min-w-0">
                <span className="block text-sm2 font-semibold">{name}</span>
                <span className="block text-[11px] text-ink-2">{t(note)}</span>
              </span>
              <Chip tone={role === 'owner' ? 'brand' : 'neutral'}>{t(ROLES[role])}</Chip>
            </li>
          ))}
        </ul>
      </Section>

      <PlanCard tx={tx} lang={lang} agency={!single} single={single} onToast={onToast} />

      {/* Language */}
      <Section icon={Languages} title={tx('Post language', 'पोस्टको भाषा')}>
        <Segmented label={tx('Post language', 'पोस्टको भाषा')} value={contentLang} onChange={setContentLang}
          options={[{ id: 'ne', label: 'नेपाली' }, { id: 'en', label: 'English' }, { id: 'both', label: tx('Both', 'दुवै') }]} />
      </Section>

      {/* Notifications */}
      <Section icon={Bell} title={tx('Notifications', 'सूचना')}>
        <ul className="divide-y divide-line">
          {[['approve', tx('Posts waiting for approval', 'स्वीकृति पर्खिरहेका पोस्ट')], ['replies', tx('Replies that need you', 'तपाईं चाहिने जवाफ')], ['weekly', tx('Weekly report (Sunday)', 'साप्ताहिक रिपोर्ट (आइतबार)')], ['agents', tx('Every agent run', 'हरेक एजेन्ट रन')]].map(([k, l]) => (
            <li key={k} className="py-2 first:pt-0 last:pb-0"><Toggle checked={notif[k]} onChange={(v) => setNotif((n) => ({ ...n, [k]: v }))} label={l} /></li>
          ))}
        </ul>
      </Section>
    </div>
  )
}

/* ============================ add a new business ============================ */

export function AddBusiness({ lang, offline, onCancel, onDone }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [type, setType] = useState(null)
  const [logo, setLogo] = useState(false)
  const [rules, setRules] = useState([])
  const [acc, setAcc] = useState({ FB: 'none', IG: 'none', TT: 'none', YT: 'none', Viber: 'none' })
  const STEPS = [tx('Basics', 'आधारभूत'), tx('Content rules', 'सामग्री नियम'), tx('Social accounts', 'खाता')]
  const initials = name.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?'
  const preview = { id: 'new', name: d(name || tx('Your business', 'तपाईंको व्यवसाय'), name), initials, color: '#2F4FD8', accent: '#F2C14E' }

  const next = () => {
    if (step === 0) setRules([...(SUGGESTED[type] || []), ...SUGGESTED.base])
    if (step < 2) { setStep(step + 1); return }
    const id = `new-${Date.now()}`
    const typeLabel = TYPES.find((x) => x[0] === type)[2]
    ACCOUNTS[id] = Object.entries(acc).filter(([, s]) => s === 'ok').map(([p]) => [p, `@${initials.toLowerCase()}`, 'ok'])
    RULES[id] = rules
    onDone({ ...preview, id, name: d(name.trim(), name.trim()), type: typeLabel, isNew: true })
  }
  const connect = (p) => {
    if (offline) return
    setAcc((a) => ({ ...a, [p]: 'busy' }))
    setTimeout(() => setAcc((a) => ({ ...a, [p]: 'ok' })), 900)
  }
  const canNext = step === 0 ? name.trim().length > 1 && type : true

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 -ml-2">
        <button type="button" onClick={step ? () => setStep(step - 1) : onCancel} aria-label={tx('Back', 'पछाडि')} className="h-11 w-11 grid place-items-center rounded-xl hover:bg-neutral-soft"><Icon as={ChevronLeft} size={24} /></button>
        <h1 className="font-display text-[19px] font-extrabold">{tx('Add a new business', 'नयाँ व्यवसाय थप्नुहोस्')}</h1>
      </div>
      <div>
        <div className="flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={step + 1} aria-label={tx('Setup progress', 'सेटअप प्रगति')}>
          {STEPS.map((s, i) => <span key={s} className={cx('h-1.5 flex-1 rounded-full transition-colors', i <= step ? 'bg-primary' : 'bg-line')} />)}
        </div>
        <p className="mt-1.5 text-xs2 text-ink-2">{tx(`Step ${step + 1} of 3`, `चरण ${neNum(step + 1)} / ३`)} · <b className="text-ink">{STEPS[step]}</b></p>
      </div>

      {step === 0 && (
        <Card className="p-3.5 flex flex-col gap-3.5">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setLogo(true)} aria-label={tx('Add logo', 'लोगो थप्नुहोस्')}
              className={cx('h-16 w-16 rounded-2xl grid place-items-center shrink-0', logo ? '' : 'border-2 border-dashed border-line text-ink-2 hover:border-primary/50')}>
              {logo ? <Avatar biz={preview} size={64} /> : <Icon as={ImagePlus} size={24} />}
            </button>
            <p className="text-xs2 text-ink-2">{logo ? tx('Logo added. Colours are picked from it.', 'लोगो थपियो। रङ यसैबाट लिइन्छ।') : tx('Logo (optional). No logo? We make one from your name.', 'लोगो (ऐच्छिक)। छैन? नामबाट बनाइदिन्छौँ।')}</p>
          </div>
          <TextField label={tx('Business name', 'व्यवसायको नाम')} id="nb-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={tx('e.g. Sagarmatha Momo', 'जस्तै: सगरमाथा मःम')} />
          <div>
            <p className="text-sm2 font-semibold mb-1.5">{tx('Type', 'प्रकार')}</p>
            <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label={tx('Type', 'प्रकार')}>
              {TYPES.map(([id, ic, l]) => (
                <button key={id} type="button" role="radio" aria-checked={type === id} onClick={() => setType(id)}
                  className={cx('h-16 rounded-xl border flex flex-col items-center justify-center gap-1 text-xs2 font-semibold transition-colors',
                    type === id ? 'border-primary bg-primary-soft/60 text-primary ring-1 ring-primary' : 'border-line hover:bg-neutral-soft')}>
                  <Icon as={ic} size={18} />{t(l)}
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}

      {step === 1 && (
        <Card className="p-3.5">
          <p className="text-sm2 text-ink-2 mb-2">{tx('Suggested for your type. Change any time in Hub.', 'तपाईंको प्रकारका लागि सुझाव। हबमा जहिले पनि बदल्न सकिन्छ।')}</p>
          <ul className="divide-y divide-line">
            {rules.map(([label, on], i) => (
              <li key={label.en} className="py-2"><Toggle checked={on} onChange={(v) => setRules((rs) => rs.map((r, j) => (j === i ? [r[0], v] : r)))} label={t(label)} /></li>
            ))}
          </ul>
        </Card>
      )}

      {step === 2 && (
        <Card className="p-3.5">
          <p className="text-sm2 text-ink-2 mb-2">{tx('Connect where you post. You can skip and share posts yourself.', 'जहाँ पोस्ट गर्नुहुन्छ त्यहाँ जोड्नुहोस्। छोडेर आफैँ सेयर गर्न पनि सकिन्छ।')}</p>
          <ul className="divide-y divide-line">
            {Object.entries(acc).map(([p, s]) => (
              <li key={p} className="flex items-center gap-2.5 py-2">
                <PlatformBadge p={p} />
                <span className="flex-1 text-sm2 font-semibold">{{ FB: 'Facebook', IG: 'Instagram', TT: 'TikTok', YT: 'YouTube', Viber: 'Viber' }[p]}</span>
                {s === 'ok' ? <span className="text-xs2 font-semibold text-success flex items-center gap-1"><Icon as={Check} size={15} />{tx('Connected', 'जोडियो')}</span>
                  : <Button size="compact" variant="secondary" icon={Link2} loading={s === 'busy'} disabled={offline} onClick={() => connect(p)}>{tx('Connect', 'जोड्नुहोस्')}</Button>}
              </li>
            ))}
          </ul>
          {offline && <p className="mt-2 text-xs2 text-warn">{tx('Connecting needs internet. You can finish now and connect later.', 'जोड्न इन्टरनेट चाहिन्छ। अहिले सकेर पछि जोड्न सकिन्छ।')}</p>}
        </Card>
      )}

      <div className="grid grid-cols-[auto_1fr] gap-2">
        <Button variant="ghost" onClick={step ? () => setStep(step - 1) : onCancel}>{step ? tx('Back', 'पछाडि') : tx('Cancel', 'रद्द')}</Button>
        <Button disabled={!canNext} onClick={next} icon={step === 2 ? Check : undefined}>
          {step === 2 ? (Object.values(acc).includes('ok') ? tx('Finish', 'सक्नुहोस्') : tx('Skip and finish', 'छोडेर सक्नुहोस्')) : tx('Next', 'अर्को')}
        </Button>
      </div>
      {step === 0 && !canNext && <p className="-mt-2 text-[11px] text-ink-2 text-right">{tx('Add a name and pick a type', 'नाम लेख्नुहोस् र प्रकार छान्नुहोस्')}</p>}
    </div>
  )
}

/* ============================ pieces ============================ */

function PlanCard({ tx, lang, agency, single, onToast }) {
  const num = (n) => (lang === 'en' ? n : neNum(n))
  const [more, setMore] = useState(false)
  const rows = [[tx('Posts', 'पोस्ट'), 12, 60], [tx('Video minutes', 'भिडियो मिनेट'), 18, 60], [tx('AI credits', 'AI क्रेडिट'), 140, 300]]
  return (
    <Section icon={Gauge} title={tx('Plan & usage', 'प्लान र प्रयोग')} action={<Chip tone="brand">{agency ? tx('Agency', 'एजेन्सी') : tx('One business', 'एक व्यवसाय')}</Chip>}>
      <ul className="flex flex-col gap-2.5">
        {rows.map(([l, u, m]) => (
          <li key={l}>
            <div className="flex justify-between text-xs2"><span>{l}</span><span className="font-semibold">{num(u)} / {num(m)}</span></div>
            <div className="mt-1 h-2 rounded-full bg-neutral-soft overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${(u / m) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[11px] text-ink-2">{tx('Resets on [Date] · Sample numbers', '[Date] मा रिसेट · नमुना अंक')}</p>
      {single && (
        <div className="mt-3 pt-3 border-t border-line">
          <button type="button" onClick={() => setMore(!more)} aria-expanded={more} className="w-full flex items-center gap-2 text-left min-h-10">
            <Icon as={Store} size={17} className="text-ink-2" />
            <span className="flex-1 text-sm2 font-semibold">{tx('Have more than one business?', 'एकभन्दा बढी व्यवसाय छ?')}</span>
            <Icon as={ChevronRight} size={18} className={cx('text-ink-2 transition-transform', more && 'rotate-90')} />
          </button>
          {more && (
            <div className="mt-1 rounded-xl bg-neutral-soft p-3 text-xs2 flex flex-col gap-2">
              <p>{tx('Your plan covers one business, so there is no switcher. The Agency plan lets you add up to 5 businesses and switch between them at the top.', 'तपाईंको प्लानमा एउटा व्यवसाय मात्र छ, त्यसैले छान्ने सूची छैन। एजेन्सी प्लानमा ५ वटासम्म व्यवसाय थपेर माथिबाट छान्न सकिन्छ।')}</p>
              <p className="text-ink-2">{tx('Price changes from Rs. [X] to Rs. [Y] a month. Your posts and settings stay.', 'मूल्य महिनाको रु. [X] बाट रु. [Y] हुन्छ। तपाईंका पोस्ट र सेटिङ रहन्छन्।')}</p>
              <Button size="compact" onClick={() => onToast?.({ text: tx('Plans & payment is the next screen (§6.12)', 'प्लान र भुक्तानी अर्को स्क्रिन (§६.१२)') })}>{tx('See plans', 'प्लान हेर्नुहोस्')}</Button>
            </div>
          )}
        </div>
      )}
    </Section>
  )
}

function Section({ icon, title, sub, action, children }) {
  return (
    <Card as="section" className="p-3.5">
      <div className="flex items-center gap-2 mb-2.5">
        <Icon as={icon} size={17} className="text-primary" />
        <h2 className="font-display font-extrabold text-[15px] flex-1">{title}</h2>
        {action}
      </div>
      {sub && <p className="-mt-1.5 mb-2 text-[11px] text-ink-2">{sub}</p>}
      {children}
    </Card>
  )
}

function LinkBtn({ className, children, ...rest }) {
  return <button type="button" className={cx('h-9 px-1.5 rounded-lg text-sm2 font-semibold text-primary flex items-center gap-1 hover:bg-primary-soft', className)} {...rest}>{children}</button>
}

function Toggle({ checked, onChange, label, hideLabel }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer min-h-9">
      <span className={cx('flex-1 text-sm2', hideLabel && 'sr-only')}>{label}</span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
        className={cx('relative h-7 w-12 rounded-full transition-colors shrink-0', checked ? 'bg-success' : 'bg-[#C9CED8]')}>
        <span className={cx('absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
      </button>
    </label>
  )
}
