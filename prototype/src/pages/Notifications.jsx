// Business mode — Notifications (spec §6.11). Full screen over Home, opened from the bell.
// Tabs: All · Needs action · System. Grouped Today / Yesterday.
// Row: icon, title, detail, time · agent, unread dot, deep link. "Mark all read".
import { useState } from 'react'
import {
  ArrowLeft, CheckCheck, Settings2, FileCheck2, MessageCircle, Link2Off, ShieldAlert, CalendarDays,
  ChartColumn, Gauge, CircleCheck, Receipt, BellOff, TriangleAlert, RefreshCw, WifiOff, ChevronRight, Sparkles,
} from 'lucide-react'
import { BizTag, Button, Card, Icon, IconButton, Segmented, Skeleton } from '../components/ui.jsx'
import { T, bizById } from '../data.js'

const cx = (...c) => c.filter(Boolean).join(' ')
const d = (en, ne) => ({ en, ne })

// kind: 'action' (needs the person) | 'system' (FYI from the app/agents). biz: null = account-wide.
// link: where the row goes — { to: 'approve', id } | { to: 'replies' } | { to: 'hub' } | { to: 'calendar' }
//       | { to: 'insights' } | { to: 'done' } | { to: 'plans' }
export const NOTIFICATIONS = [
  { id: 'n1', day: 'today', kind: 'action', biz: 'ipo', icon: FileCheck2, tone: 'warn', unread: true,
    title: d('[Company] IPO post needs approval', '[Company] IPO पोस्ट स्वीकृति चाहिन्छ'),
    detail: d('Goes out in 40 min. Carousel · 5 slides for FB, TT, YT.', '४० मिनेटमा जान्छ। क्यारोसेल · ५ स्लाइड FB, TT, YT।'),
    time: d('9:20 AM', 'बिहान ९:२०'), agent: 'planner', link: { to: 'approve', id: 'a1' } },
  { id: 'n2', day: 'today', kind: 'action', biz: 'tara', icon: MessageCircle, tone: 'warn', unread: true,
    title: d('Anita R. is unhappy with a hair colour', 'अनिता आर. हेयर कलरबाट खुसी हुनुहुन्न'),
    detail: d('Complaint on Facebook. We did not reply for you.', 'Facebook मा गुनासो। हामीले जवाफ दिएनौँ।'),
    time: d('8:55 AM', 'बिहान ८:५५'), agent: 'editor', link: { to: 'replies' } },
  { id: 'n3', day: 'today', kind: 'action', biz: 'tara', icon: Link2Off, tone: 'danger', unread: true,
    title: d('Instagram needs re-login', 'Instagram मा फेरि लगइन चाहिन्छ'),
    detail: d('Posts to Instagram are paused until you sign in again.', 'फेरि लगइन नगरेसम्म Instagram पोस्ट रोकिन्छ।'),
    time: d('8:30 AM', 'बिहान ८:३०'), link: { to: 'hub' } },
  { id: 'n4', day: 'today', kind: 'action', biz: 'ipo', icon: ShieldAlert, tone: 'warn', unread: false,
    title: d('A line was blocked as investment advice', 'एउटा लाइन लगानी सल्लाह भनेर रोकियो'),
    detail: d('"Sure profit" was taken out of the IPO caption. Check the new line.', '"पक्का नाफा" IPO क्याप्सनबाट हटाइयो। नयाँ लाइन हेर्नुहोस्।'),
    time: d('8:22 AM', 'बिहान ८:२२'), agent: 'editor', link: { to: 'approve', id: 'a1' } },
  { id: 'n5', day: 'today', kind: 'system', biz: 'tara', icon: CalendarDays, tone: 'primary', unread: true,
    title: d('Planner made 5 posts for Dashain week', 'प्लानरले दशैँ हप्ताका ५ पोस्ट बनायो'),
    detail: d('3 are waiting in Approve. See the week in Calendar.', '३ वटा स्वीकृतिमा छन्। पात्रोमा हप्ता हेर्नुहोस्।'),
    time: d('8:10 AM', 'बिहान ८:१०'), agent: 'planner', link: { to: 'calendar' } },
  { id: 'n6', day: 'today', kind: 'system', biz: 'ipo', icon: CircleCheck, tone: 'success', unread: false,
    title: d('Posted: Result day — did you get it?', 'पोस्ट भयो: नतिजा — पर्‍यो कि परेन?'),
    detail: d('Went out on Facebook and TikTok.', 'Facebook र TikTok मा गयो।'),
    time: d('9:02 AM', 'बिहान ९:०२'), link: { to: 'done' } },
  { id: 'n7', day: 'yesterday', kind: 'action', biz: null, icon: Gauge, tone: 'warn', unread: false,
    title: d('80% of this month’s posts used', 'यो महिनाको ८०% पोस्ट प्रयोग भयो'),
    detail: d('[X] posts left (sample). Upgrade or buy a pack before you run out.', '[X] पोस्ट बाँकी (नमूना)। सकिनुअघि अपग्रेड वा प्याक किन्नुहोस्।'),
    time: d('6:40 PM', 'बेलुका ६:४०'), link: { to: 'plans' } },
  { id: 'n8', day: 'yesterday', kind: 'system', biz: 'hariyali', icon: MessageCircle, tone: 'success', unread: false,
    title: d('4 safe replies sent for you', '४ सुरक्षित जवाफ पठाइयो'),
    detail: d('Price and pick-up questions on Viber.', 'Viber मा मूल्य र लिने ठाउँका प्रश्न।'),
    time: d('5:15 PM', 'बेलुका ५:१५'), agent: 'writer', link: { to: 'replies' } },
  { id: 'n9', day: 'yesterday', kind: 'system', biz: null, icon: ChartColumn, tone: 'primary', unread: false,
    title: d('Your weekly report is ready', 'हप्ताको रिपोर्ट तयार छ'),
    detail: d('Reach went up [X]% (sample). Best time: 7 PM.', 'पहुँच [X]% बढ्यो (नमूना)। राम्रो समय: बेलुका ७।'),
    time: d('8:00 AM', 'बिहान ८:००'), link: { to: 'insights' } },
  { id: 'n10', day: 'yesterday', kind: 'system', biz: 'expense', icon: Sparkles, tone: 'primary', unread: false,
    title: d('Designer made a Reel cover in brand colours', 'डिजाइनरले ब्रान्ड रङमा रिल कभर बनायो'),
    detail: d('For “Track your Dashain spending”.', '“दशैँको खर्च हिसाब राख्नुहोस्” को लागि।'),
    time: d('7:45 AM', 'बिहान ७:४५'), agent: 'designer', link: { to: 'approve', id: 'a5' } },
  { id: 'n11', day: 'yesterday', kind: 'system', biz: null, icon: Receipt, tone: 'neutral', unread: false,
    title: d('Payment received', 'भुक्तानी प्राप्त भयो'),
    detail: d('Rs. [X] via eSewa for this month (sample). Receipt saved in Plan.', 'यो महिनाको रु. [X] eSewa बाट (नमूना)। रसिद प्लानमा छ।'),
    time: d('7:00 AM', 'बिहान ७:००'), link: { to: 'plans' } },
]

const TONES = {
  warn: 'bg-warn-soft text-warn', danger: 'bg-danger-soft text-danger', success: 'bg-success-soft text-success',
  primary: 'bg-primary-soft text-primary', neutral: 'bg-neutral-soft text-ink-2',
}

// What's in scope: one business + account-wide rows, or everything for "All businesses"
export const notifsFor = (scope, bizIds) =>
  NOTIFICATIONS.filter((n) => (n.biz ? (scope === 'all' ? bizIds.includes(n.biz) : n.biz === scope) : true))

export default function Notifications({ lang, phase, scope, bizIds, readIds, onRead, onOpen, onClose, onSettings, onRetry }) {
  const t = (o) => o[lang]
  const [tab, setTab] = useState('all')
  const offline = phase === 'offline'
  const isUnread = (n) => n.unread && !readIds.includes(n.id)

  const mine = notifsFor(scope, bizIds)
  const shown = mine.filter((n) => (tab === 'all' ? true : tab === 'action' ? n.kind === 'action' : n.kind === 'system'))
  const unread = mine.filter(isUnread)
  const count = (k) => mine.filter((n) => n.kind === k && isUnread(n)).length

  const groups = [['today', d('Today', 'आज')], ['yesterday', d('Yesterday', 'हिजो')]]
    .map(([id, label]) => ({ id, label, rows: shown.filter((n) => n.day === id) }))
    .filter((g) => g.rows.length)

  return (
    <div className="h-full flex flex-col bg-bg">
      <header className="bg-surface border-b border-line px-2 pt-2 pb-2 flex items-center gap-1">
        <IconButton icon={ArrowLeft} label={lang === 'en' ? 'Back' : 'पछाडि'} onClick={onClose} />
        <h1 className="flex-1 font-display font-extrabold text-[19px] leading-tight">
          {t(T.notifications)}
          {unread.length > 0 && <span className="sr-only">, {unread.length} {lang === 'en' ? 'unread' : 'नपढेको'}</span>}
        </h1>
        <button type="button" disabled={!unread.length || phase === 'loading' || phase === 'error'} onClick={() => onRead(unread.map((n) => n.id))}
          className="h-11 px-2.5 rounded-xl text-sm2 font-semibold text-primary flex items-center gap-1.5 hover:bg-primary-soft disabled:text-ink-2 disabled:opacity-50 disabled:hover:bg-transparent">
          <Icon as={CheckCheck} size={18} />{lang === 'en' ? 'Mark all read' : 'सबै पढियो'}
        </button>
        <IconButton icon={Settings2} label={lang === 'en' ? 'Notification settings' : 'सूचना सेटिङ'} onClick={onSettings} />
      </header>

      {offline && (
        <div role="status" className="flex items-center gap-2 px-4 py-2 bg-ink text-white text-sm2">
          <Icon as={WifiOff} size={16} />
          <span className="flex-1">{lang === 'en' ? 'Offline. Showing saved notifications.' : 'अफलाइन। सेभ भएका सूचना देखाइँदै।'}</span>
        </div>
      )}

      <div className="px-4 pt-3 pb-1 bg-bg">
        <Segmented label={t(T.notifications)} value={tab} onChange={setTab} options={[
          { id: 'all', label: <>{lang === 'en' ? 'All' : 'सबै'}<Count n={unread.length} /></> },
          { id: 'action', label: <>{lang === 'en' ? 'Needs action' : 'काम चाहिने'}<Count n={count('action')} /></> },
          { id: 'system', label: <>{lang === 'en' ? 'System' : 'सिस्टम'}<Count n={count('system')} /></> },
        ]} />
      </div>

      <main key={tab} className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-6 flex flex-col gap-4 motion-safe:animate-content-in">
        {phase === 'loading' ? <ListSkeleton /> : phase === 'error' ? (
          <Card className="mt-4">
            <div className="flex flex-col items-center text-center px-6 py-8 gap-3">
              <span className="h-16 w-16 rounded-full bg-danger-soft text-danger grid place-items-center"><Icon as={TriangleAlert} size={30} /></span>
              <h2 className="font-display text-h2 font-bold">{lang === 'en' ? 'Could not load notifications' : 'सूचना खुलेन'}</h2>
              <p className="text-sm2 text-ink-2">{lang === 'en' ? 'Your posts and replies are safe. Try again.' : 'तपाईंका पोस्ट र जवाफ सुरक्षित छन्। फेरि प्रयास गर्नुहोस्।'}</p>
              <Button icon={RefreshCw} onClick={onRetry}>{t(T.retry)}</Button>
            </div>
          </Card>
        ) : phase === 'empty' || groups.length === 0 ? (
          <Card className="mt-4">
            <div className="flex flex-col items-center text-center px-6 py-8 gap-3">
              <span className="h-16 w-16 rounded-full bg-neutral-soft text-ink-2 grid place-items-center"><Icon as={BellOff} size={30} /></span>
              <h2 className="font-display text-h2 font-bold">
                {tab === 'action' ? <span lang="ne">सबै काम सकियो</span> : (lang === 'en' ? 'No notifications yet' : 'अहिलेसम्म सूचना छैन')}
              </h2>
              <p className="text-sm2 text-ink-2 max-w-[260px]">
                {tab === 'action'
                  ? (lang === 'en' ? 'Nothing needs you right now. We will tell you when a post or reply needs a look.' : 'अहिले केही गर्नु पर्दैन। पोस्ट वा जवाफ हेर्नुपर्दा भन्छौँ।')
                  : (lang === 'en' ? 'Posts, replies and agent updates will show up here.' : 'पोस्ट, जवाफ र एजेन्टका खबर यहाँ आउँछन्।')}
              </p>
            </div>
          </Card>
        ) : groups.map((g) => (
          <section key={g.id} aria-labelledby={`ng-${g.id}`}>
            <h2 id={`ng-${g.id}`} className="text-[11px] font-semibold text-ink-2 uppercase tracking-wide mb-1.5 px-1">{t(g.label)}</h2>
            <Card as="ul" className="divide-y divide-line overflow-hidden">
              {g.rows.map((n) => (
                <li key={n.id}>
                  <Row n={n} lang={lang} unread={isUnread(n)} showBiz={scope === 'all'}
                    onClick={() => { onRead([n.id]); onOpen(n) }} />
                </li>
              ))}
            </Card>
          </section>
        ))}
      </main>
    </div>
  )
}

function Count({ n }) {
  if (!n) return null
  return <span className="min-w-5 h-5 px-1.5 rounded-full bg-primary text-white text-[11px] font-bold grid place-items-center">{n}</span>
}

function Row({ n, lang, unread, showBiz, onClick }) {
  const t = (o) => o[lang]
  const biz = n.biz ? bizById[n.biz] : null
  const meta = [t(n.time), n.agent ? t(T.agents[n.agent]) : null].filter(Boolean).join(' · ')
  return (
    <button type="button" onClick={onClick}
      className={cx('w-full text-left flex gap-3 px-3.5 py-3 min-h-[72px] transition-colors hover:bg-[#F8F9FB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40',
        unread && 'bg-primary-soft/40')}>
      <span className={cx('h-10 w-10 rounded-xl grid place-items-center shrink-0', TONES[n.tone])}><Icon as={n.icon} size={20} /></span>
      <span className="flex-1 min-w-0">
        <span className={cx('block text-body leading-snug text-ink', unread ? 'font-semibold' : 'font-medium')}>
          {unread && <span className="sr-only">{lang === 'en' ? 'Unread: ' : 'नपढेको: '}</span>}
          {t(n.title)}
        </span>
        <span className="block text-sm2 text-ink-2 mt-0.5 leading-snug">{t(n.detail)}</span>
        <span className="flex items-center flex-wrap gap-1.5 mt-1.5">
          {showBiz && biz && <BizTag biz={biz} lang={lang} />}
          <span className="text-xs2 text-ink-2">{meta}</span>
        </span>
      </span>
      <span className="flex flex-col items-end justify-between shrink-0 py-0.5">
        {unread ? <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" /> : <span className="h-2.5" />}
        <Icon as={ChevronRight} size={18} className="text-ink-2" />
      </span>
    </button>
  )
}

function ListSkeleton() {
  return (
    <div className="flex flex-col gap-2 mt-2" aria-label="Loading" role="status">
      <Skeleton className="h-3 w-16" />
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="flex gap-3 bg-surface border border-line rounded-2xl p-3.5">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <div className="flex-1 flex flex-col gap-2"><Skeleton className="h-4 w-4/5" /><Skeleton className="h-3 w-3/5" /><Skeleton className="h-3 w-1/3" /></div>
        </div>
      ))}
    </div>
  )
}
