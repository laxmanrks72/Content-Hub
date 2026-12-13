// Enterprise set — spec §6.15. Sample Bank Ltd. Navy accent.
// Nav: Overview · Approvals · Notices · Insights · Admin.
// Overview (branches, compliance, off-brand blocked, branch table, sentiment) · Approval chain
// (locked bilingual template, Draft → Marketing → Compliance → Head, audit trail, send back / approve as role)
// · Urgent notice (type chips, bilingual draft, all pages + pin, 2-approver fast-track) · Admin (roles, SSO, export).
import { useState } from 'react'
import {
  LayoutDashboard, FileCheck2, Megaphone, ChartColumn, ShieldCheck, Building2, Lock, Check, Undo2, Clock,
  Bell, Search, TriangleAlert, Wrench, CalendarOff, ShieldAlert, CloudRain, Pin, Zap, Download, KeyRound, Users,
  ChevronRight, CircleCheck, Smile, Meh, Frown, History, Send, WifiOff,
} from 'lucide-react'
import { BottomNav, Button, Card, Chip, Icon, IconButton, Segmented, Toast } from '../components/ui.jsx'

const cx = (...c) => c.filter(Boolean).join(' ')
const NAVY = '#1B2B4B'
const NE_DIGITS = '०१२३४५६७८९'
const neNum = (s) => String(s).replace(/\d/g, (x) => NE_DIGITS[x])

const BRANCHES = [
  ['Kathmandu Main', 'काठमाडौँ मुख्य', 9, 0, 'ok'],
  ['Pokhara', 'पोखरा', 6, 2, 'waiting'],
  ['Biratnagar', 'विराटनगर', 5, 1, 'waiting'],
  ['Butwal', 'बुटवल', 4, 0, 'ok'],
  ['Nepalgunj', 'नेपालगन्ज', 2, 1, 'blocked'],
]
const STAGES = [
  { id: 'draft', en: 'Draft', ne: 'ड्राफ्ट', who: 'Writer agent' },
  { id: 'marketing', en: 'Marketing', ne: 'मार्केटिङ', who: 'Priya S.' },
  { id: 'compliance', en: 'Compliance', ne: 'कम्प्लायन्स', who: 'Rajan K.' },
  { id: 'head', en: 'Head', ne: 'प्रमुख', who: 'Sunita M.' },
]

export default function Enterprise({ lang, start = 'overview', offline }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const num = (n) => (lang === 'en' ? String(n) : neNum(n))
  const [nav, setNav] = useState(start)
  const [toast, setToast] = useState(null)
  const show = (text) => { setToast(text); setTimeout(() => setToast(null), 3200) }

  const items = [
    { id: 'overview', icon: LayoutDashboard, label: tx('Overview', 'सारांश') },
    { id: 'approvals', icon: FileCheck2, label: tx('Approvals', 'स्वीकृति') },
    { id: 'notices', icon: Megaphone, label: tx('Notices', 'सूचना') },
    { id: 'insights', icon: ChartColumn, label: tx('Insights', 'इनसाइट') },
    { id: 'admin', icon: ShieldCheck, label: tx('Admin', 'एडमिन') },
  ]

  return (
    <div className="relative h-full flex flex-col bg-bg">
      <header className="bg-surface border-b border-line px-3 pt-2 pb-2 flex items-center gap-1">
        <div className="flex items-center gap-2.5 min-w-0 flex-1 h-12 pl-1">
          <span className="h-[38px] w-[38px] rounded-xl grid place-items-center text-white font-display font-extrabold text-[13px]" style={{ background: NAVY }} aria-hidden="true">SB</span>
          <span className="min-w-0">
            <span className="block text-xs2 text-ink-2 leading-tight">{tx('Enterprise · 5 branch pages', 'इन्टरप्राइज · ५ शाखा पेज')}</span>
            <span className="block font-display font-extrabold text-[16px] leading-tight truncate">Sample Bank Ltd.</span>
          </span>
        </div>
        <IconButton icon={Search} label={tx('Search', 'खोज्नुहोस्')} />
        <IconButton icon={Bell} label={tx('Notifications', 'सूचना')} dot />
      </header>
      {offline && (
        <div role="status" className="flex items-center gap-2 px-4 py-2 bg-ink text-white text-sm2">
          <Icon as={WifiOff} size={16} /><span>{tx('Offline. Approvals are saved and sent when online.', 'अफलाइन। स्वीकृति सेभ हुन्छ, इन्टरनेट आएपछि जान्छ।')}</span>
        </div>
      )}
      <main key={nav} className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-6 flex flex-col gap-4 motion-safe:animate-content-in">
        {nav === 'overview' && <Overview {...{ tx, num, lang }} onOpen={() => setNav('approvals')} />}
        {nav === 'approvals' && <ApprovalChain {...{ tx, lang }} onToast={show} />}
        {nav === 'notices' && <UrgentNotice {...{ tx }} onToast={show} />}
        {nav === 'insights' && (
          <Card className="p-5 text-center"><Icon as={ChartColumn} size={28} className="mx-auto text-ink-2" /><p className="mt-2 text-sm2 text-ink-2">{tx('Same Insights as Business mode, per branch page.', 'बिजनेस मोडकै इनसाइट, शाखा पेज अनुसार।')}</p></Card>
        )}
        {nav === 'admin' && <Admin {...{ tx }} onToast={show} />}
      </main>
      {toast && <div className="absolute left-3 right-3 bottom-[88px] z-30"><Toast icon={CircleCheck}>{toast}</Toast></div>}
      <BottomNav items={items} active={nav} onChange={setNav} accent={NAVY} />
    </div>
  )
}

/* ---------------- Overview ---------------- */
function Overview({ tx, num, lang, onOpen }) {
  const kpis = [[Building2, tx('Branch pages', 'शाखा पेज'), '5'], [ShieldCheck, tx('In compliance', 'नियम अनुसार'), '96%'], [Lock, tx('Off-brand blocked', 'ब्रान्ड बाहिर रोकिएको'), '3']]
  const tone = { ok: ['approved', tx('On track', 'ठिक छ')], waiting: ['waiting', tx('Waiting', 'पर्खँदै')], blocked: ['danger', tx('Blocked', 'रोकिएको')] }
  return (
    <>
      <div className="rounded-2xl p-4 text-white" style={{ background: NAVY }}>
        <p className="text-sm2 opacity-80">{tx('This month · sample numbers', 'यो महिना · नमुना अंक')}</p>
        <div className="grid grid-cols-3 gap-2 mt-2">
          {kpis.map(([ic, l, v]) => (
            <div key={l} className="rounded-xl bg-white/10 p-2.5">
              <Icon as={ic} size={18} className="text-[#9FB4E8]" />
              <p className="font-display font-extrabold text-[22px] leading-tight mt-1">{num(v)}</p>
              <p className="text-[11px] leading-tight opacity-85">{l}</p>
            </div>
          ))}
        </div>
        <button type="button" onClick={onOpen} className="mt-3 w-full h-11 rounded-xl bg-white text-ink font-semibold text-sm2 flex items-center justify-center gap-1.5">
          {tx('4 posts wait for approval', '४ पोस्ट स्वीकृति पर्खँदै')}<Icon as={ChevronRight} size={16} />
        </button>
      </div>

      <Card as="section" className="overflow-hidden" aria-labelledby="br-h">
        <h2 id="br-h" className="font-display font-extrabold text-[15px] px-3.5 pt-3 pb-2">{tx('Branches', 'शाखाहरू')}</h2>
        <table className="w-full text-sm2">
          <thead><tr className="text-[11px] text-ink-2 text-left border-y border-line bg-[#F8F9FB]">
            <th scope="col" className="font-semibold px-3.5 py-1.5">{tx('Branch', 'शाखा')}</th>
            <th scope="col" className="font-semibold py-1.5 text-right">{tx('Posts', 'पोस्ट')}</th>
            <th scope="col" className="font-semibold py-1.5 text-right">{tx('Waiting', 'बाँकी')}</th>
            <th scope="col" className="font-semibold px-3.5 py-1.5 text-right">{tx('Status', 'स्थिति')}</th>
          </tr></thead>
          <tbody className="divide-y divide-line">
            {BRANCHES.map(([en, ne, posts, wait, st]) => (
              <tr key={en}>
                <th scope="row" className="font-semibold text-left px-3.5 py-2.5">{lang === 'en' ? en : ne}</th>
                <td className="text-right py-2.5">{num(posts)}</td>
                <td className="text-right py-2.5">{num(wait)}</td>
                <td className="text-right px-3.5 py-2.5"><Chip tone={tone[st][0]}>{tone[st][1]}</Chip></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Card as="section" className="p-3.5" aria-labelledby="sen-h">
        <h2 id="sen-h" className="font-display font-extrabold text-[15px] mb-2">{tx('Comment sentiment · 7 days', 'कमेन्टको भाव · ७ दिन')}</h2>
        <div className="flex h-3 rounded-full overflow-hidden" aria-hidden="true">
          <span className="bg-success" style={{ width: '64%' }} /><span className="bg-line" style={{ width: '24%' }} /><span className="bg-danger" style={{ width: '12%' }} />
        </div>
        <ul className="flex justify-between mt-2 text-xs2">
          <li className="flex items-center gap-1"><Icon as={Smile} size={15} className="text-success" />{tx('Positive', 'सकारात्मक')} {num('64')}%</li>
          <li className="flex items-center gap-1"><Icon as={Meh} size={15} className="text-ink-2" />{tx('Neutral', 'सामान्य')} {num('24')}%</li>
          <li className="flex items-center gap-1"><Icon as={Frown} size={15} className="text-danger" />{tx('Negative', 'नकारात्मक')} {num('12')}%</li>
        </ul>
        <p className="text-xs2 text-ink-2 mt-2">{tx('Most negative comments: ATM queue at Nepalgunj (sample).', 'धेरै नकारात्मक: नेपालगन्जको ATM लाइन (नमुना)।')}</p>
      </Card>
    </>
  )
}

/* ---------------- Approval chain (flow 6) ---------------- */
// Steps: Draft done → Marketing approves → Compliance sends back → v2 → Compliance approves → Head approves
function ApprovalChain({ tx, lang, onToast }) {
  const [stage, setStage] = useState(1) // index of the stage waiting now (1 = Marketing); 4 = all approved
  const [version, setVersion] = useState(1)
  const [sentBack, setSentBack] = useState(false)
  const [log, setLog] = useState([
    { who: 'Writer agent', what: tx('Draft v1 from the locked template', 'लक गरिएको टेम्प्लेटबाट ड्राफ्ट v1'), when: '9:02 AM' },
  ])
  const [rate, setRate] = useState('[X]')
  const role = STAGES[Math.min(stage, 3)]
  const time = ['9:40 AM', '10:15 AM', '10:32 AM', '11:05 AM', '11:20 AM', '11:48 AM'][log.length] || '12:00 PM'
  const add = (who, what) => setLog((l) => [...l, { who, what, when: time }])

  const approve = () => {
    add(`${role.who} · ${role.en}`, tx(`Approved v${version}`, `v${version} स्वीकृत`))
    setSentBack(false)
    setStage((s) => s + 1)
    onToast(stage === 3 ? tx('Approved by all 4. Goes out at 2:00 PM.', '४ जनाबाट स्वीकृत। दिउँसो २:०० मा जान्छ।') : tx(`Approved as ${role.en}. Sent to ${STAGES[stage + 1].en}.`, `${role.ne} भई स्वीकृत। ${STAGES[stage + 1].ne} लाई पठाइयो।`))
  }
  const sendBack = () => {
    add(`${role.who} · ${role.en}`, tx('Sent back: add "Terms apply" and the rate date', 'फिर्ता: "सर्तहरू लागू" र दरको मिति थप्नुहोस्'))
    setSentBack(true)
    setStage(0)
  }
  const makeV2 = () => {
    setVersion(2); setRate('[X]% p.a.'); setSentBack(false)
    add('Writer agent', tx('Draft v2: added "Terms apply" and rate date', 'ड्राफ्ट v2: "सर्तहरू लागू" र दरको मिति थपियो'))
    setStage(2) // back to Compliance; Marketing approval stays (only wording changed)
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-display font-extrabold text-[19px]">{tx('Fixed deposit rate post', 'मुद्दती निक्षेप दर पोस्ट')}</h1>
        <Chip tone="neutral">v{version}</Chip>
      </div>

      {/* locked bilingual template */}
      <Card className="overflow-hidden">
        <div className="relative p-4 text-white" style={{ background: NAVY }}>
          <span className="absolute top-2 right-2 h-6 px-2 rounded-full bg-white/15 text-[11px] font-semibold flex items-center gap-1"><Icon as={Lock} size={12} />{tx('Locked template', 'लक टेम्प्लेट')}</span>
          <p className="text-[11px] font-semibold text-[#9FB4E8]">SAMPLE BANK LTD.</p>
          <p className="font-display font-extrabold text-[20px] leading-tight mt-2">{tx('New fixed deposit rate', 'नयाँ मुद्दती निक्षेप दर')}</p>
          <p className="font-display font-extrabold text-[30px] text-[#F2C14E] leading-tight">{rate}</p>
          <p className="text-[13px] mt-1" lang="ne">नयाँ मुद्दती निक्षेप दर · {rate}</p>
          {version > 1 && <p className="text-[11px] mt-2 opacity-85">From [Date] · Terms apply · [Date] देखि · सर्तहरू लागू</p>}
        </div>
        <p className="px-3.5 py-2 text-[11px] text-ink-2 flex items-center gap-1"><Icon as={Lock} size={12} />{tx('Logo, colours and layout are locked. Only the rate and date can change.', 'लोगो, रङ र लेआउट लक छ। दर र मिति मात्र बदलिन्छ।')}</p>
      </Card>

      {/* stages */}
      <ol className="flex items-start" aria-label={tx('Approval stages', 'स्वीकृति चरण')}>
        {STAGES.map((s, i) => {
          const done = i < stage || stage >= 4
          const now = i === stage && stage < 4
          const back = sentBack && i === 2
          return (
            <li key={s.id} className="flex-1 flex flex-col items-center text-center relative">
              {i > 0 && <span className={cx('absolute top-4 right-1/2 w-full h-0.5', i <= stage || stage >= 4 ? 'bg-success' : 'bg-line')} aria-hidden="true" />}
              <span className={cx('relative h-8 w-8 rounded-full grid place-items-center text-[12px] font-bold border-2',
                back ? 'bg-danger-soft border-danger text-danger' : done ? 'bg-success border-success text-white' : now ? 'bg-surface border-primary text-primary' : 'bg-surface border-line text-ink-2')}>
                {back ? <Icon as={Undo2} size={15} /> : done ? <Icon as={Check} size={15} /> : i + 1}
              </span>
              <span className="text-[11.5px] font-semibold mt-1">{lang === 'en' ? s.en : s.ne}</span>
              <span className="text-[10.5px] text-ink-2 leading-tight">{s.who}</span>
              <span className="sr-only">{back ? 'sent back' : done ? 'done' : now ? 'waiting now' : 'next'}</span>
            </li>
          )
        })}
      </ol>

      {stage >= 4 ? (
        <p className="h-12 rounded-xl bg-success-soft text-success font-semibold flex items-center justify-center gap-2" role="status"><Icon as={CircleCheck} size={18} />{tx('Approved · goes out 2:00 PM on all 5 pages', 'स्वीकृत · दिउँसो २:०० मा ५ वटै पेजमा')}</p>
      ) : stage === 0 ? (
        <div className="rounded-2xl border border-[#F3C5C8] bg-danger-soft p-3.5">
          <p className="font-semibold text-danger text-sm2">{tx('Compliance sent it back', 'कम्प्लायन्सले फिर्ता पठायो')}</p>
          <p className="text-xs2 text-[#7A1F24] mt-0.5">{tx('Add "Terms apply" and the date the rate starts.', '"सर्तहरू लागू" र दर सुरु हुने मिति थप्नुहोस्।')}</p>
          <Button full className="mt-2.5" icon={Send} onClick={makeV2}>{tx('Make v2 with these fixes', 'यी सुधारसहित v2 बनाउनुहोस्')}</Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" icon={Undo2} disabled={stage !== 2 || version > 1} onClick={sendBack}>{tx('Send back', 'फिर्ता पठाउनुहोस्')}</Button>
          <Button icon={Check} onClick={approve}>{tx(`Approve as ${role.en}`, `${role.ne} भई स्वीकृत`)}</Button>
        </div>
      )}
      {stage === 2 && version === 1 && <p className="text-[11px] text-ink-2 -mt-2">{tx('Prototype: try "Send back" as Compliance.', 'प्रोटोटाइप: कम्प्लायन्सको रूपमा "फिर्ता" थिचेर हेर्नुहोस्।')}</p>}

      {/* audit trail */}
      <Card as="section" className="p-3.5" aria-labelledby="audit-h">
        <h2 id="audit-h" className="font-display font-extrabold text-[15px] mb-2 flex items-center gap-1.5"><Icon as={History} size={17} className="text-primary" />{tx('Audit trail', 'अडिट ट्रेल')}</h2>
        <ol className="flex flex-col gap-2.5">
          {log.map((e, i) => (
            <li key={i} className="flex gap-2.5 text-xs2">
              <span className="text-ink-2 w-14 shrink-0">{e.when}</span>
              <span><b className="text-ink">{e.who}</b><span className="block text-ink-2">{e.what}</span></span>
            </li>
          ))}
        </ol>
      </Card>
    </>
  )
}

/* ---------------- Urgent notice ---------------- */
const NOTICE_TYPES = [
  { id: 'maint', icon: Wrench, en: 'System maintenance', ne: 'प्रणाली मर्मत',
    draftEn: 'Online banking will be down on [Date] from [Time] to [Time] for maintenance. ATMs keep working.',
    draftNe: '[Date] मा [Time] देखि [Time] सम्म मर्मतका कारण अनलाइन बैंकिङ बन्द हुनेछ। ATM चलिरहन्छ।' },
  { id: 'holiday', icon: CalendarOff, en: 'Public holiday', ne: 'सार्वजनिक बिदा',
    draftEn: 'All branches are closed on [Date] for [Holiday]. Mobile banking works as usual.',
    draftNe: '[Holiday] को अवसरमा [Date] मा सबै शाखा बन्द रहनेछन्। मोबाइल बैंकिङ सधैँझैँ चल्छ।' },
  { id: 'fraud', icon: ShieldAlert, en: 'Fraud alert', ne: 'ठगी सावधानी',
    draftEn: 'We never ask for your PIN or OTP by phone or message. Do not share it with anyone.',
    draftNe: 'हामी फोन वा म्यासेजबाट कहिल्यै PIN वा OTP माग्दैनौँ। कसैलाई नदिनुहोस्।' },
  { id: 'weather', icon: CloudRain, en: 'Weather closure', ne: 'मौसमका कारण बन्द',
    draftEn: '[Branch] is closed today because of heavy rain. Please use the nearest branch or mobile banking.',
    draftNe: 'भारी वर्षाका कारण [Branch] आज बन्द छ। नजिकको शाखा वा मोबाइल बैंकिङ प्रयोग गर्नुहोस्।' },
]
function UrgentNotice({ tx, onToast }) {
  const [type, setType] = useState('fraud')
  const [allPages, setAllPages] = useState(true)
  const [pin, setPin] = useState(true)
  const [approvals, setApprovals] = useState(0)
  const n = NOTICE_TYPES.find((x) => x.id === type)
  return (
    <>
      <div className="flex items-center gap-2">
        <Icon as={Zap} size={20} className="text-danger" />
        <h1 className="font-display font-extrabold text-[19px] flex-1">{tx('Urgent notice', 'तत्काल सूचना')}</h1>
        <Chip tone="danger">{tx('Fast-track', 'छिटो बाटो')}</Chip>
      </div>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={tx('Notice type', 'सूचनाको प्रकार')}>
        {NOTICE_TYPES.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={type === x.id} onClick={() => { setType(x.id); setApprovals(0) }}
            className={cx('h-10 px-3 rounded-full border text-sm2 font-semibold flex items-center gap-1.5', type === x.id ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface')}>
            <Icon as={x.icon} size={15} />{tx(x.en, x.ne)}
          </button>
        ))}
      </div>
      <Card className="p-3.5 flex flex-col gap-3">
        <div><p className="text-[11px] font-semibold text-ink-2 uppercase tracking-wide">English</p><p className="text-sm2 mt-0.5">{n.draftEn}</p></div>
        <div className="border-t border-line pt-3"><p className="text-[11px] font-semibold text-ink-2 uppercase tracking-wide">नेपाली</p><p className="text-sm2 mt-0.5" lang="ne">{n.draftNe}</p></div>
      </Card>
      <Card className="divide-y divide-line">
        {[[Building2, tx('Post on all 5 branch pages', '५ वटै शाखा पेजमा'), allPages, setAllPages], [Pin, tx('Pin to the top for 3 days', '३ दिन माथि पिन गर्नुहोस्'), pin, setPin]].map(([ic, l, v, set]) => (
          <label key={l} className="flex items-center gap-3 px-3.5 min-h-[52px] cursor-pointer">
            <Icon as={ic} size={18} className="text-ink-2" />
            <span className="flex-1 text-sm2 font-semibold">{l}</span>
            <input type="checkbox" role="switch" checked={v} onChange={(e) => set(e.target.checked)} className="h-5 w-5 accent-[#2F4FD8]" />
          </label>
        ))}
      </Card>
      <div className="rounded-2xl bg-warn-soft p-3.5">
        <p className="font-semibold text-warn text-sm2">{tx(`2 approvers needed · ${approvals} of 2`, `२ जना स्वीकृतकर्ता चाहिन्छ · २ मध्ये ${approvals}`)}</p>
        <p className="text-xs2 text-[#6B4300] mt-0.5">{tx('Fast-track skips the normal 4 stages. Compliance Head and Branch Ops Head can approve.', 'छिटो बाटोले ४ चरण छोड्छ। कम्प्लायन्स प्रमुख र शाखा सञ्चालन प्रमुखले स्वीकृत गर्छन्।')}</p>
      </div>
      {approvals >= 2 ? (
        <p className="h-12 rounded-xl bg-success-soft text-success font-semibold flex items-center justify-center gap-2" role="status"><Icon as={CircleCheck} size={18} />{tx('Posted now', 'अहिले पोस्ट भयो')}{allPages ? tx(' on all pages', ' सबै पेजमा') : ''}{pin ? tx(' · pinned', ' · पिन') : ''}</p>
      ) : (
        <Button full icon={Check} onClick={() => { setApprovals((a) => a + 1); onToast(approvals === 0 ? tx('Approved by Compliance Head. 1 more.', 'कम्प्लायन्स प्रमुखबाट स्वीकृत। १ जना बाँकी।') : tx('Approved by Branch Ops Head. Posting now.', 'शाखा सञ्चालन प्रमुखबाट स्वीकृत। पोस्ट हुँदैछ।')) }}>
          {approvals === 0 ? tx('Approve as Compliance Head', 'कम्प्लायन्स प्रमुख भई स्वीकृत') : tx('Approve as Branch Ops Head', 'शाखा सञ्चालन प्रमुख भई स्वीकृत')}
        </Button>
      )}
    </>
  )
}

/* ---------------- Admin: roles, SSO, export ---------------- */
function Admin({ tx, onToast }) {
  const [tab, setTab] = useState('roles')
  const [sso, setSso] = useState(true)
  const [force, setForce] = useState(true)
  const roles = [
    ['Marketing', 'मार्केटिङ', 4, tx('Write, edit, first approval', 'लेख्ने, सम्पादन, पहिलो स्वीकृति')],
    ['Compliance', 'कम्प्लायन्स', 2, tx('Approve or send back, fast-track', 'स्वीकृत वा फिर्ता, छिटो बाटो')],
    ['Head', 'प्रमुख', 1, tx('Final approval', 'अन्तिम स्वीकृति')],
    ['Branch manager', 'शाखा प्रबन्धक', 5, tx('Own branch page, replies', 'आफ्नो शाखा पेज, जवाफ')],
    ['Viewer', 'हेर्ने मात्र', 8, tx('See posts and reports', 'पोस्ट र रिपोर्ट हेर्ने')],
  ]
  return (
    <>
      <Segmented label={tx('Admin', 'एडमिन')} value={tab} onChange={setTab} options={[
        { id: 'roles', label: tx('Roles', 'भूमिका') }, { id: 'sso', label: 'SSO' }, { id: 'export', label: tx('Export', 'निर्यात') },
      ]} />
      {tab === 'roles' && (
        <Card as="ul" className="divide-y divide-line">
          {roles.map(([en, ne, n, can]) => (
            <li key={en} className="px-3.5 py-3 flex items-center gap-3">
              <span className="h-10 w-10 rounded-xl bg-primary-soft text-primary grid place-items-center"><Icon as={Users} size={18} /></span>
              <span className="flex-1 min-w-0"><b className="text-body block">{tx(en, ne)}</b><span className="text-xs2 text-ink-2">{can}</span></span>
              <Chip tone="neutral">{n}</Chip>
            </li>
          ))}
        </Card>
      )}
      {tab === 'sso' && (
        <Card className="divide-y divide-line">
          {[[KeyRound, tx('Single sign-on', 'सिंगल साइन-अन'), tx('Staff sign in with the bank’s own account', 'कर्मचारी बैंककै खाताबाट साइन इन'), sso, setSso],
            [Lock, tx('Only SSO, no passwords', 'SSO मात्र, पासवर्ड छैन'), tx('Turn off phone OTP for staff', 'कर्मचारीको फोन OTP बन्द'), force, setForce]].map(([ic, l, sub, v, set]) => (
            <label key={l} className="flex items-center gap-3 px-3.5 py-3 cursor-pointer">
              <Icon as={ic} size={18} className="text-ink-2" />
              <span className="flex-1"><b className="text-sm2 block">{l}</b><span className="text-xs2 text-ink-2">{sub}</span></span>
              <input type="checkbox" role="switch" checked={v} onChange={(e) => set(e.target.checked)} className="h-5 w-5 accent-[#2F4FD8]" />
            </label>
          ))}
          <p className="px-3.5 py-3 text-xs2 text-ink-2">{tx('Domain: [bank-domain] · 20 staff signed in this week (sample)', 'डोमेन: [bank-domain] · यो हप्ता २० कर्मचारी साइन इन (नमुना)')}</p>
        </Card>
      )}
      {tab === 'export' && (
        <Card className="p-3.5 flex flex-col gap-2.5">
          <p className="text-sm2">{tx('Download all posts, approvals and the audit trail for any date range.', 'जुनसुकै मितिको सबै पोस्ट, स्वीकृति र अडिट ट्रेल डाउनलोड गर्नुहोस्।')}</p>
          {[tx('Audit trail (CSV)', 'अडिट ट्रेल (CSV)'), tx('Posts and captions (CSV)', 'पोस्ट र क्याप्सन (CSV)'), tx('Monthly report (PDF)', 'मासिक रिपोर्ट (PDF)')].map((l) => (
            <Button key={l} variant="secondary" full icon={Download} onClick={() => onToast(tx(`${l} is being prepared. We will email it to admins.`, `${l} तयार हुँदैछ। एडमिनलाई इमेल गरिन्छ।`))}>{l}</Button>
          ))}
          <p className="text-[11px] text-ink-2 flex items-center gap-1"><Icon as={Clock} size={12} />{tx('Exports are logged in the audit trail.', 'निर्यात अडिट ट्रेलमा राखिन्छ।')}</p>
        </Card>
      )}
    </>
  )
}
