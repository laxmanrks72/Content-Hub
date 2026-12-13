// Business mode — Home (spec §6.2)
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  Search, Bell, ChevronDown, Check, CircleCheck, Clock, WifiOff, RefreshCw, TriangleAlert, Plus,
  House, CirclePlus, CalendarDays, ChartColumn, LayoutGrid, LineChart, Bot, MessageCircle, Send,
  ShieldCheck, Sparkles, PenLine, ChevronRight, CircleAlert, Undo2, MinusCircle, Settings2,
} from 'lucide-react'
import {
  Avatar, BizTag, BottomNav, Button, Card, Chip, EmptyState, Icon, IconButton, PlatformBadge, PostThumb,
  Segmented, Sheet, SheetRow, Skeleton, Toast,
} from '../components/ui.jsx'
import Create from './Create.jsx'
import Editor from './Editor.jsx'
import VideoStudio from './VideoStudio.jsx'
import Calendar from './Calendar.jsx'
import { Market, Ideas } from './Market.jsx'
import Replies from './Replies.jsx'
import Insights from './Insights.jsx'
import Hub, { AddBusiness } from './Hub.jsx'
import Notifications, { notifsFor } from './Notifications.jsx'
import Plans, { LimitSheet, PLANS } from './Plans.jsx'
import { AGENT_ACTIVITY, APPROVE_ITEMS, BUSINESSES, DONE_ITEMS, REPLIES, T, bizById } from '../data.js'

const NAVY = '#0E1726'
const NAVY_ACCENT = '#F2C14E'

export default function Home({ lang, scenario, onScenario, variant = 'multi', open = null }) {
  const single = variant === 'single'
  const t = (o) => o[lang]
  const [phase, setPhase] = useState(scenario) // default | loading | empty | offline | error | limit
  const [selected, setSelected] = useState(single ? 'tara' : 'all')
  const [tab, setTab] = useState('approve')
  const [items, setItems] = useState(scenario === 'empty' ? [] : APPROVE_ITEMS)
  const [replies, setReplies] = useState(scenario === 'empty' ? [] : REPLIES)
  const [done, setDone] = useState(DONE_ITEMS)
  const [switcher, setSwitcher] = useState(false)
  const [bizList, setBizList] = useState(BUSINESSES) // agency plan: add / remove in the switcher
  const [manage, setManage] = useState(false)
  const [removing, setRemoving] = useState(null)
  const [adding, setAdding] = useState(false)
  const [preview, setPreview] = useState(null)
  const [studio, setStudio] = useState(null) // business id for Video Studio (§6.5)
  const [editing, setEditing] = useState(null) // { item, note } — full Review / Editor (§6.4)
  const [toast, setToast] = useState(null)
  const [nav, setNav] = useState('home')
  const [notifOpen, setNotifOpen] = useState(open === 'notifs') // §6.11, from the bell
  const [readIds, setReadIds] = useState([])
  const [plans, setPlans] = useState(open === 'plans' ? 'plans' : null) // §6.12: null | 'plans' | 'packs' | 'pack-posts'
  const [limitOpen, setLimitOpen] = useState(false)
  const [planId, setPlanId] = useState(single ? 'basic' : 'agency')
  const [used, setUsed] = useState(12) // posts made this month (sample)
  const toastTimer = useRef()

  useEffect(() => () => { clearTimeout(toastTimer.current); clearTimeout(chooseTimer.current) }, [])

  const showToast = (tst) => {
    clearTimeout(toastTimer.current)
    setToast(tst)
    toastTimer.current = setTimeout(() => setToast(null), 4500)
  }

  const biz = selected === 'all' ? null : bizById[selected]
  const inScope = (x) => selected === 'all' || x.biz === selected
  const myItems = items.filter(inScope)
  const myReplies = replies.filter(inScope)
  const myDone = done.filter(inScope)
  const offline = phase === 'offline'

  const approve = (item) => {
    setItems((xs) => xs.filter((x) => x.id !== item.id))
    const doneItem = { id: 'd-' + item.id, biz: item.biz, title: item.title, state: 'approved', when: { en: `Goes out ${(item.out || item.due).en}`, ne: `${(item.out || item.due).ne} जान्छ` }, by: 'Rks', from: item }
    setDone((d) => [doneItem, ...d])
    setPreview(null)
    showToast({
      text: offline
        ? (lang === 'en' ? 'Saved. Will send when you are online.' : 'सेभ भयो। इन्टरनेट आएपछि पठाइन्छ।')
        : `${t(T.approvedToast)} ${t(item.out || item.due)}`,
      undo: () => {
        setItems((xs) => [item, ...xs.filter((x) => x.id !== item.id)].sort((a, b) => a.id.localeCompare(b.id)))
        setDone((d) => d.filter((x) => x.id !== doneItem.id))
        setToast(null)
      },
    })
  }

  const sendAllSafe = (list = myReplies.filter((r) => r.safe)) => {
    const ids = list.map((r) => r.id)
    const before = replies
    setReplies((rs) => rs.filter((r) => !ids.includes(r.id)))
    showToast({ text: lang === 'en' ? `${ids.length} replies sent` : `${ids.length} जवाफ पठाइयो`, undo: () => { setReplies(before); setToast(null) } })
  }

  // Pick a business: the highlight + check move first, then the sheet slides away
  const chooseTimer = useRef()
  const choose = (id) => {
    clearTimeout(chooseTimer.current)
    setSelected(id)
    setTab('approve')
    chooseTimer.current = setTimeout(() => setSwitcher(false), 320)
  }

  const sendToQueue = (drafts) => {
    const stamp = Date.now()
    const fresh = drafts.map((d, i) => ({
      id: `n${stamp}-${i}`, due: { en: 'Best time today 6:00 PM', ne: 'आज बेलुका ६:०० (राम्रो समय)' }, out: { en: 'today 6:00 PM', ne: 'आज बेलुका ६:००' }, ...d,
    }))
    setItems((xs) => [...fresh, ...xs])
    setUsed((u) => u + fresh.length)
    showToast({
      text: lang === 'en'
        ? `${fresh.length === 1 ? 'Draft' : `${fresh.length} drafts`} added to Approve`
        : `${fresh.length} ड्राफ्ट स्वीकृतिमा थपियो`,
      action: { en: 'See', ne: 'हेर्नुहोस्' },
      onAction: () => { setToast(null); setSelected((cur) => (cur === 'all' || cur === fresh[0].biz ? cur : 'all')); setTab('approve'); setNav('home') },
    })
  }

  const retry = () => {
    setPhase('loading')
    setTimeout(() => setPhase('default'), 1200)
  }

  const navItems = [
    { id: 'home', icon: House, label: t(T.nav.home) },
    { id: 'create', icon: CirclePlus, label: t(T.nav.create) },
    selected === 'ipo'
      ? { id: 'market', icon: LineChart, label: t(T.nav.market) }   // IPO Nepal only
      : { id: 'calendar', icon: CalendarDays, label: t(T.nav.calendar) },
    { id: 'insights', icon: ChartColumn, label: t(T.nav.insights) },
    { id: 'hub', icon: LayoutGrid, label: t(T.nav.hub) },
  ]

  const scopeName = biz ? t(biz.name) : t(T.allBusinesses)
  const bizIds = bizList.map((b) => b.id)
  const newCount = phase === 'empty' ? 0 : notifsFor(selected, bizIds).filter((n) => n.unread && !readIds.includes(n.id)).length
  const plansToast = () => setPlans('plans')

  // Notification deep links
  const openNotif = (n) => {
    const { to, id } = n.link
    setNotifOpen(false)
    if (to === 'plans') { plansToast(); return }
    if (to === 'approve') {
      const it = items.find((x) => x.id === id)
      setNav('home')
      if (it) { setTab('approve'); setPreview(it) } else {
        setTab('done')
        showToast({ text: lang === 'en' ? 'Already approved. It is in Done.' : 'पहिले नै स्वीकृत भयो। सकिएकोमा छ।' })
      }
      return
    }
    if (to === 'replies' || to === 'done') { setNav('home'); setTab(to); return }
    setNav(to) // hub · calendar · insights
  }

  return (
    <div className="relative h-full flex flex-col bg-bg">
      {/* ---------- Header ---------- */}
      <header className="bg-surface border-b border-line px-3 pt-2 pb-2 flex items-center gap-1">
        {single ? (
          <div className="flex items-center gap-2.5 min-w-0 flex-1 h-12 pl-1 pr-2">
            <Avatar biz={biz} size={38} />
            <span className="min-w-0">
              <span className="block text-xs2 text-ink-2 leading-tight">{t(biz.type)}</span>
              <span className="block font-display font-extrabold text-[16px] leading-tight text-ink truncate">{t(biz.name)}</span>
            </span>
          </div>
        ) : (
          <button type="button" onClick={() => setSwitcher(true)} aria-haspopup="dialog" aria-expanded={switcher}
            aria-label={`${t(T.switchBusiness)}: ${scopeName}`}
            className="group flex items-center gap-2.5 min-w-0 flex-1 h-12 pl-1 pr-2 rounded-xl hover:bg-neutral-soft active:scale-[0.98] transition-transform text-left">
            <span key={selected} className="motion-safe:animate-pop">{biz ? <Avatar biz={biz} size={38} /> : <Avatar all size={38} />}</span>
            <span className="min-w-0">
              <span className="block text-xs2 text-ink-2 leading-tight">{biz ? t(biz.type) : `${bizList.length} ${lang === 'en' ? 'businesses' : 'व्यवसाय'}`}</span>
              <span className="flex items-center gap-1 font-display font-extrabold text-[16px] leading-tight text-ink">
                <span key={selected} className="truncate motion-safe:animate-content-in">{scopeName}</span>
                <Icon as={ChevronDown} size={16} className={`shrink-0 text-ink-2 transition-transform duration-300 ${switcher ? 'rotate-180' : ''}`} />
              </span>
            </span>
          </button>
        )}
        <IconButton icon={Search} label={t(T.search)} />
        <IconButton icon={Bell} label={newCount ? `${t(T.notifications)} (${newCount} ${lang === 'en' ? 'new' : 'नयाँ'})` : t(T.notifications)}
          dot={newCount > 0} aria-haspopup="dialog" aria-expanded={notifOpen} onClick={() => setNotifOpen(true)} />
      </header>

      {offline && (
        <div role="status" className="flex items-center gap-2 px-4 py-2 bg-ink text-white text-sm2">
          <Icon as={WifiOff} size={16} />
          <span className="flex-1"><b>{t(T.offlineTitle)}.</b> {t(T.offlineSub)}</span>
        </div>
      )}

      {/* ---------- Scroll area ---------- */}
      <main key={`${selected}-${nav}`} className="flex-1 overflow-y-auto no-scrollbar px-4 pt-4 pb-6 flex flex-col gap-4 motion-safe:animate-content-in">
        {nav === 'create' ? (
          <Create lang={lang} phase={phase} scope={selected} used={used} onPlans={() => setPlans('plans')} onRetry={retry} onSend={sendToQueue} onToast={showToast} onVideo={setStudio} />
        ) : nav === 'calendar' ? (
          <Calendar lang={lang} phase={phase} scope={selected} doneIds={done.map((d) => d.from?.id).filter(Boolean)} onRetry={retry}
            onOpen={(p) => setEditing({ item: { ...p, due: p.time }, note: false })} onCreate={() => setNav('create')} onToast={showToast}
            onIdeas={() => setNav('ideas')} onMarket={() => setNav('market')} />
        ) : nav === 'hub' ? (
          <Hub lang={lang} phase={phase} scope={selected} single={single} businesses={bizList} onPlans={() => setPlans('plans')} onManage={() => { setManage(true); setSwitcher(true) }} onToast={showToast} />
        ) : nav === 'insights' ? (
          <Insights lang={lang} phase={phase} scope={selected} />
        ) : nav === 'market' && selected === 'ipo' ? (
          <Market lang={lang} phase={phase} doneIds={done.map((d) => d.from?.id).filter(Boolean)} onRetry={retry}
            onOpen={(it) => setEditing({ item: it, note: false })} onSend={sendToQueue} onToast={showToast} onCalendar={() => setNav('calendar')} />
        ) : nav === 'ideas' || nav === 'market' ? (
          <Ideas lang={lang} phase={phase} scope={selected} onRetry={retry} onSend={sendToQueue} onToast={showToast} onCalendar={() => setNav('calendar')} />
        ) : phase === 'loading' ? <HomeSkeleton /> : phase === 'error' ? (
          <Card className="mt-6 p-2">
            <div className="flex flex-col items-center text-center px-6 py-8 gap-3">
              <span className="h-16 w-16 rounded-full bg-danger-soft text-danger grid place-items-center"><Icon as={TriangleAlert} size={30} /></span>
              <h2 className="font-display text-h2 font-bold">{t(T.errorTitle)}</h2>
              <p className="text-sm2 text-ink-2">{t(T.errorSub)}</p>
              <Button icon={RefreshCw} onClick={retry}>{t(T.retry)}</Button>
            </div>
          </Card>
        ) : (
          <>
            {phase === 'limit' && (
              <div role="alert" className="rounded-2xl border border-[#F3D9A8] bg-warn-soft p-3.5 flex gap-3">
                <Icon as={CircleAlert} size={22} className="text-warn shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-warn text-body">{t(T.limitTitle)}</p>
                  <p className="text-sm2 text-[#6B4300] mt-0.5">{t(T.limitSub)}</p>
                  <div className="flex gap-2 mt-3">
                    <Button size="compact" onClick={() => setLimitOpen(true)}>{t(T.upgrade)}</Button>
                    <Button size="compact" variant="secondary" onClick={() => setPlans('pack-posts')}>{t(T.buyPack)}</Button>
                  </div>
                </div>
              </div>
            )}

            <SummaryCard lang={lang} biz={biz} needYou={myItems.length + myReplies.filter((r) => !r.safe).length} />

            <Segmented label="Home queue" value={tab} onChange={setTab} options={[
              { id: 'approve', label: t(T.approve), count: myItems.length },
              { id: 'replies', label: t(T.replies), count: myReplies.length },
              { id: 'done', label: t(T.done), count: myDone.length },
            ]} />

            {tab === 'approve' && (
              <>
                {myItems.length === 0 ? (
                  <Card>
                    <EmptyState icon={CircleCheck} title={<span lang="ne">सबै काम सकियो ✓</span>}
                      body={`${t(T.allDoneSub)} ${t(T.nextPostTime)}.`}
                      action={<Button variant="secondary" icon={Plus} onClick={() => setNav('create')}>{t(T.createSomething)}</Button>} />
                  </Card>
                ) : (
                  <ul className="flex flex-col gap-3" aria-label={t(T.approve)}>
                    {myItems.map((it) => (
                      <li key={it.id}>
                        <ApproveCard item={it} lang={lang} showBiz={!biz} onApprove={() => approve(it)} onOpen={() => setPreview(it)} />
                      </li>
                    ))}
                  </ul>
                )}

                <RepliesSummary lang={lang} replies={myReplies} onOpen={() => setTab('replies')} />
                <AgentActivity lang={lang} />
              </>
            )}

            {tab === 'replies' && <Replies lang={lang} replies={myReplies} scope={selected} offline={offline} onToast={showToast}
              onSendAll={sendAllSafe}
              onSend={(r) => {
                setReplies((rs) => rs.filter((x) => x.id !== r.id))
                showToast({ text: offline ? (lang === 'en' ? `Saved. Goes to ${r.who} when you are online.` : `सेभ भयो। इन्टरनेट आएपछि ${r.who} लाई जान्छ।`) : (lang === 'en' ? `Reply sent to ${r.who}` : `${r.who} लाई जवाफ पठाइयो`) })
              }}
              onSkip={(r) => {
                setReplies((rs) => rs.filter((x) => x.id !== r.id))
                showToast({ text: lang === 'en' ? 'Moved out of the list' : 'सूचीबाट हटाइयो', undo: () => { setReplies((rs) => [r, ...rs]); setToast(null) } })
              }} />}

            {tab === 'done' && <DoneList lang={lang} items={myDone} showBiz={!biz} />}
          </>
        )}
      </main>

      {toast && (
        <div className="absolute left-3 right-3 bottom-[88px] z-30">
          <Toast icon={toast.undo || toast.action ? CircleCheck : Check} action={toast.undo ? t(T.undo) : toast.action ? t(toast.action) : null} onAction={toast.undo || toast.onAction}>{toast.text}</Toast>
        </div>
      )}

      <BottomNav items={navItems} active={nav === 'ideas' ? 'calendar' : nav === 'calendar' && selected === 'ipo' ? 'market' : nav === 'market' && selected !== 'ipo' ? 'calendar' : nav} accent={biz?.id === 'ipo' ? NAVY : '#2F4FD8'}
        onChange={(id) => { if (['home', 'create', 'calendar', 'market', 'insights', 'hub'].includes(id)) { setNav(id); return } showToast({ text: lang === 'en' ? `${navItems.find((n) => n.id === id).label} screen is the next step of this prototype` : `${navItems.find((n) => n.id === id).label} स्क्रिन अर्को चरणमा बन्छ` }) }} />

      {/* ---------- Workspace switcher sheet ---------- */}
      <Sheet open={switcher} onClose={() => { setSwitcher(false); setManage(false) }} title={manage ? (lang === 'en' ? 'Manage businesses' : 'व्यवसाय मिलाउनुहोस्') : t(T.switchBusiness)}>
        <div className="flex items-center justify-between -mt-1 mb-2 text-xs2">
          <span className="text-ink-2">{lang === 'en' ? `Agency plan · ${bizList.length} of ${PLAN_LIMIT} businesses` : `एजेन्सी प्लान · ${PLAN_LIMIT} मध्ये ${bizList.length} व्यवसाय`}</span>
          <button type="button" onClick={() => setManage((m) => !m)} className="h-9 px-2 -mr-2 rounded-lg font-semibold text-primary hover:bg-primary-soft flex items-center gap-1">
            {manage ? <><Icon as={Check} size={15} />{lang === 'en' ? 'Done' : 'भयो'}</> : <><Icon as={Settings2} size={15} />{lang === 'en' ? 'Manage' : 'मिलाउनुहोस्'}</>}
          </button>
        </div>
        <SwitcherList key={`${manage}-${bizList.length}`} selected={manage ? null : selected}>
          {!manage && <SwitchRow id="all" index={0} selected={selected === 'all'} onClick={() => choose('all')}
            avatar={<Avatar all size={44} />} title={t(T.allBusinesses)} sub={`${bizList.length} ${lang === 'en' ? 'businesses' : 'व्यवसाय'}`} count={items.length} />}
          {bizList.map((b, i) => (manage ? (
            <SheetRow key={b.id} index={i}>
              <div className="flex items-center gap-3 px-2 py-2">
                <Avatar biz={b} size={44} />
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-body truncate">{t(b.name)}</span>
                  <span className="block text-xs2 text-ink-2">{t(b.type)}</span>
                </span>
                <button type="button" onClick={() => setRemoving(b)} disabled={bizList.length === 1}
                  aria-label={`${lang === 'en' ? 'Remove' : 'हटाउनुहोस्'} ${t(b.name)}`}
                  className="h-11 px-2.5 rounded-xl text-danger text-sm2 font-semibold flex items-center gap-1 hover:bg-danger-soft disabled:opacity-30">
                  <Icon as={MinusCircle} size={18} />{lang === 'en' ? 'Remove' : 'हटाउनुहोस्'}
                </button>
              </div>
            </SheetRow>
          ) : (
            <SwitchRow key={b.id} id={b.id} index={i + 1} selected={selected === b.id} onClick={() => choose(b.id)}
              avatar={<Avatar biz={b} size={44} />} title={t(b.name)} sub={t(b.type)} count={items.filter((x) => x.biz === b.id).length} />
          )))}
          <SheetRow index={bizList.length + 1} className="mt-2 pt-2 border-t border-line">
            {bizList.length < PLAN_LIMIT ? (
              <button type="button" onClick={() => { setSwitcher(false); setManage(false); setAdding(true) }}
                className="w-full h-14 flex items-center gap-3 px-2 rounded-xl text-primary font-semibold hover:bg-primary-soft">
                <span className="h-11 w-11 rounded-xl border-2 border-dashed border-primary/40 grid place-items-center"><Icon as={Plus} /></span>
                <span className="text-left">{t(T.addBusiness)}<span className="block text-[11px] font-normal text-ink-2">{lang === 'en' ? `${PLAN_LIMIT - bizList.length} left in your plan` : `प्लानमा ${PLAN_LIMIT - bizList.length} बाँकी`}</span></span>
              </button>
            ) : (
              <div className="flex items-center gap-3 px-2 py-2">
                <span className="h-11 w-11 rounded-xl bg-warn-soft text-warn grid place-items-center"><Icon as={CircleAlert} /></span>
                <span className="flex-1 text-sm2">{lang === 'en' ? `Plan full (${PLAN_LIMIT} businesses)` : `प्लान भरियो (${PLAN_LIMIT} व्यवसाय)`}<span className="block text-[11px] text-ink-2">{lang === 'en' ? 'Upgrade to add more' : 'थप्न प्लान बढाउनुहोस्'}</span></span>
                <Button size="compact" onClick={() => showToast({ text: lang === 'en' ? 'Plans & payment is the next screen (§6.12)' : 'प्लान र भुक्तानी अर्को स्क्रिन (§६.१२)' })}>{lang === 'en' ? 'Upgrade' : 'बढाउनुहोस्'}</Button>
              </div>
            )}
          </SheetRow>
        </SwitcherList>
      </Sheet>

      {/* ---------- Remove a business (confirm) ---------- */}
      <Sheet open={!!removing} onClose={() => setRemoving(null)} title={removing ? `${lang === 'en' ? 'Remove' : 'हटाउने:'} ${t(removing.name)}?` : ''}>
        {removing && (
          <div className="flex flex-col gap-3">
            <ul className="text-sm2 flex flex-col gap-1.5 list-disc pl-5 marker:text-ink-2">
              <li>{lang === 'en' ? 'Agents stop and scheduled posts are cancelled.' : 'एजेन्ट रोकिन्छ र तालिकाका पोस्ट रद्द हुन्छन्।'}</li>
              <li>{lang === 'en' ? 'Posts, rules and brand kit are kept for 30 days. Add it back to restore.' : 'पोस्ट, नियम र ब्रान्ड किट ३० दिन राखिन्छ। फेरि थपे फर्किन्छ।'}</li>
              <li>{lang === 'en' ? 'Social accounts are not deleted, only disconnected.' : 'सामाजिक खाता मेटिँदैन, जोडाइ मात्र छुट्छ।'}</li>
              <li>{lang === 'en' ? `Your plan frees 1 slot (${bizList.length - 1} of ${PLAN_LIMIT}).` : `प्लानमा १ ठाउँ खाली हुन्छ (${PLAN_LIMIT} मध्ये ${bizList.length - 1})।`}</li>
            </ul>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => setRemoving(null)}>{lang === 'en' ? 'Keep' : 'राख्नुहोस्'}</Button>
              <Button variant="danger" icon={MinusCircle} onClick={() => {
                const b = removing
                const idx = bizList.findIndex((x) => x.id === b.id)
                setBizList((l) => l.filter((x) => x.id !== b.id))
                if (selected === b.id) setSelected('all')
                setRemoving(null)
                showToast({ text: lang === 'en' ? `${b.name.en} removed` : `${b.name.ne} हटाइयो`, undo: () => { setBizList((l) => [...l.slice(0, idx), b, ...l.slice(idx)]); setToast(null) } })
              }}>{lang === 'en' ? 'Remove' : 'हटाउनुहोस्'}</Button>
            </div>
          </div>
        )}
      </Sheet>

      {/* ---------- Add a new business (full screen, from the switcher) ---------- */}
      {adding && (
        <div className="absolute inset-0 z-[45] bg-bg overflow-y-auto no-scrollbar px-4 pt-4 pb-6 motion-safe:animate-content-in">
          <AddBusiness lang={lang} offline={offline} onCancel={() => setAdding(false)}
            onDone={(b) => {
              bizById[b.id] = b
              setBizList((l) => [...l, b])
              setAdding(false)
              setSelected(b.id); setNav('hub')
              showToast({ text: lang === 'en' ? `${b.name.en} added. Planner starts tonight.` : `${b.name.ne} थपियो। प्लानर आज राति सुरु हुन्छ।` })
            }} />
        </div>
      )}

      {/* ---------- Quick review sheet (Open) ---------- */}
      <Sheet open={!!preview} onClose={() => setPreview(null)} title={preview ? t(bizById[preview.biz].name) : ''}>
        {preview && <QuickReview item={preview} lang={lang} onApprove={() => approve(preview)}
          onEdit={() => { setEditing({ item: preview, note: false }); setPreview(null) }}
          onChanges={() => { setEditing({ item: preview, note: true }); setPreview(null) }} />}
      </Sheet>

      {/* ---------- Video Studio (full screen, §6.5) ---------- */}
      {studio && (
        <div className="absolute inset-0 z-[45] motion-safe:animate-content-in">
          <VideoStudio lang={lang} bizId={studio} offline={offline} onClose={() => setStudio(null)}
            onApproveAll={(reels) => {
              setStudio(null)
              setDone((d) => [...reels.map((r) => ({ id: 'd-' + r.id, biz: r.biz, title: r.title, state: 'approved', when: { en: `Goes out ${r.out.en}`, ne: `${r.out.ne} जान्छ` }, by: 'Rks', from: r })), ...d])
              setNav('home'); setTab('done')
              showToast({ text: lang === 'en' ? `${reels.length} Reels approved and scheduled` : `${reels.length} रिल स्वीकृत र तालिकामा राखियो` })
            }} />
        </div>
      )}

      {/* ---------- Notifications (full screen, §6.11) ---------- */}
      {notifOpen && (
        <div className="absolute inset-0 z-[44] motion-safe:animate-content-in" role="dialog" aria-modal="true" aria-label={t(T.notifications)}>
          <Notifications lang={lang} phase={phase} scope={selected} bizIds={bizIds} readIds={readIds}
            onRead={(ids) => setReadIds((r) => [...new Set([...r, ...ids])])}
            onOpen={openNotif} onClose={() => setNotifOpen(false)} onRetry={retry}
            onSettings={() => {
              setNotifOpen(false); setNav('hub')
              showToast({ text: lang === 'en' ? 'Notification settings are in Hub → Notifications' : 'सूचना सेटिङ हब → सूचनामा छ' })
            }} />
        </div>
      )}

      {/* ---------- Limit reached sheet + Plans and payment (§6.12) ---------- */}
      <Sheet open={limitOpen} onClose={() => setLimitOpen(false)} title={t(T.limitTitle)}>
        <LimitSheet lang={lang} onUpgrade={() => { setLimitOpen(false); setPlans('plans') }} onPack={() => { setLimitOpen(false); setPlans('pack-posts') }} />
      </Sheet>
      {plans && (
        <div className="absolute inset-0 z-[46] motion-safe:animate-content-in" role="dialog" aria-modal="true" aria-label={lang === 'en' ? 'Plans and payment' : 'प्लान र भुक्तानी'}>
          <Plans key={plans} lang={lang} current={planId} offline={offline} start={plans} onClose={() => setPlans(null)} onToast={showToast}
            onPaid={(o) => {
              setPlans(null)
              if (o.kind === 'plan') setPlanId(o.id)
              if (phase === 'limit') setPhase('default')
              showToast({ text: o.kind === 'plan'
                ? (lang === 'en' ? `${PLANS.find((p) => p.id === o.id).name.en} plan is on. Drafts are running again.` : `${PLANS.find((p) => p.id === o.id).name.ne} प्लान चालु। ड्राफ्ट फेरि चल्दै।`)
                : (lang === 'en' ? `${o.name.en} added` : `${o.name.ne} थपियो`) })
            }} />
        </div>
      )}

      {/* ---------- Review / Editor (full screen, §6.4) ---------- */}
      {editing && (
        <div className="absolute inset-0 z-[45] motion-safe:animate-content-in">
          <Editor key={editing.item.id} lang={lang} item={editing.item} openNote={editing.note} scenario={offline ? 'offline' : 'default'}
            onBack={() => setEditing(null)} onApprove={(it) => { setEditing(null); approve(it) }} />
        </div>
      )}
    </div>
  )
}

/* ================= pieces ================= */

function SummaryCard({ lang, biz, needYou }) {
  const t = (o) => o[lang]
  const bg = biz ? biz.color : NAVY
  const accent = biz ? biz.accent : NAVY_ACCENT
  return (
    <section aria-label={t(T.todayToReview)} className="rounded-2xl p-4 text-white shadow-soft" style={{ background: bg }}>
      <div className="flex items-center justify-between">
        <p className="text-sm2 text-white/80" lang="ne">{T.todayToReview.ne}{lang === 'en' && <span lang="en" className="text-white/60"> · {T.todayToReview.en}</span>}</p>
        <span className="text-[10.5px] font-semibold px-2 h-5 grid place-items-center rounded-full bg-white/15">{t(T.sampleData)}</span>
      </div>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="font-display font-extrabold text-[40px] leading-none" style={{ color: accent }}>{needYou}</span>
        <span className="font-display font-bold text-h2">{t(T.needYou)}</span>
      </p>
      <dl className="mt-4 grid grid-cols-3 gap-2">
        {[[T.scheduled, 6], [T.postedToday, 2], [T.agentsOn, '4/4']].map(([k, v]) => (
          <div key={k.en} className="rounded-xl bg-white/10 px-2.5 py-2">
            <dt className="text-[11px] text-white/75 leading-tight">{t(k)}</dt>
            <dd className="font-display font-extrabold text-[19px] leading-tight mt-0.5">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 flex items-center gap-1.5 text-xs2 text-white/80">
        <Icon as={Bot} size={15} />
        {t(T.lastRun)} {lang === 'en' ? '8:22 AM' : 'बिहान ८:२२'} · {t(T.nextRun)} {lang === 'en' ? '2:00 PM' : 'दिउँसो २:००'}
      </p>
    </section>
  )
}

function ApproveCard({ item, lang, showBiz, onApprove, onOpen }) {
  const t = (o) => o[lang]
  const biz = bizById[item.biz]
  return (
    <Card className="p-3">
      <div className="flex gap-3">
        <PostThumb biz={biz} headline={t(item.headline)} format={item.format.en} size={76} />
        <div className="min-w-0 flex-1 flex flex-col gap-1.5">
          {showBiz && <BizTag biz={biz} lang={lang} />}
          <h3 className="text-body font-semibold text-ink leading-snug line-clamp-2">{t(item.title)}</h3>
          <div className="flex flex-wrap items-center gap-1.5">
            <Chip tone={item.urgent ? 'waiting' : 'neutral'} icon={Clock}>{t(item.due)}</Chip>
            <span className="text-xs2 text-ink-2">{t(item.format)}</span>
          </div>
          <div className="flex gap-1" aria-label="Platforms">{item.platforms.map((p) => <PlatformBadge key={p} p={p} />)}</div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-[1fr_1.4fr] gap-2">
        <Button size="compact" variant="secondary" onClick={onOpen} aria-label={`${t(T.open)}: ${t(item.title)}`}>{t(T.open)}</Button>
        <Button size="compact" variant="primary" icon={Check} onClick={onApprove} aria-label={`${t(T.approve)}: ${t(item.title)}`}>{t(T.approveBtn)}</Button>
      </div>
    </Card>
  )
}

function RepliesSummary({ lang, replies, onOpen }) {
  const t = (o) => o[lang]
  const safe = replies.filter((r) => r.safe).length
  const needs = replies.length - safe
  return (
    <Card as="button" type="button" onClick={onOpen} className="p-4 flex items-center gap-3 text-left w-full hover:bg-[#FBFCFD]">
      <span className="h-11 w-11 rounded-xl bg-primary-soft text-primary grid place-items-center shrink-0"><Icon as={MessageCircle} /></span>
      <span className="flex-1 min-w-0">
        <span className="block font-semibold text-body">{replies.length} {lang === 'en' && replies.length === 1 ? 'reply waiting' : t(T.repliesWaiting)}</span>
        <span className="flex flex-wrap gap-1.5 mt-1">
          <Chip tone="approved">{safe} {lang === 'en' ? (safe === 1 ? 'safe draft' : 'safe drafts') : 'सुरक्षित ड्राफ्ट'}</Chip>
          {needs > 0 && <Chip tone="needsYou">{needs} {lang === 'en' ? 'needs you' : 'तपाईं चाहिन्छ'}</Chip>}
        </span>
      </span>
      <Icon as={ChevronRight} className="text-ink-2" />
    </Card>
  )
}

function AgentActivity({ lang }) {
  const t = (o) => o[lang]
  const icons = { planner: CalendarDays, writer: PenLine, designer: Sparkles, editor: ShieldCheck }
  return (
    <section aria-labelledby="agent-h">
      <div className="flex items-center justify-between mb-2">
        <h2 id="agent-h" className="font-display text-[16px] font-extrabold">{t(T.agentActivity)}</h2>
        <span className="text-xs2 text-ink-2">{lang === 'en' ? 'Today' : 'आज'}</span>
      </div>
      <Card as="ul" className="divide-y divide-line">
        {AGENT_ACTIVITY.map((a) => (
          <li key={a.agent} className="flex gap-3 px-3.5 py-3">
            <span className="h-9 w-9 rounded-lg bg-neutral-soft text-ink-2 grid place-items-center shrink-0"><Icon as={icons[a.agent]} size={18} /></span>
            <span className="flex-1 min-w-0">
              <span className="block text-sm2 font-semibold">{t(T.agents[a.agent])}</span>
              <span className="block text-sm2 text-ink-2">{t(a.text)}</span>
            </span>
            <span className="text-xs2 text-ink-2 whitespace-nowrap">{t(a.time)}</span>
          </li>
        ))}
      </Card>
    </section>
  )
}

function DoneList({ lang, items, showBiz }) {
  const t = (o) => o[lang]
  return (
    <Card as="ul" className="divide-y divide-line">
      {items.map((d) => {
        const b = bizById[d.biz]
        return (
          <li key={d.id} className="flex gap-3 p-3">
            <PostThumb biz={b} headline={d.from ? t(d.from.headline) : '✓'} format={d.from?.format.en} size={52} />
            <div className="min-w-0 flex-1">
              {showBiz && <BizTag biz={b} lang={lang} />}
              <p className="text-sm2 font-semibold mt-1 line-clamp-2">{t(d.title)}</p>
              <p className="text-xs2 text-ink-2 mt-0.5">{t(d.when)}</p>
              <p className="text-xs2 text-ink-2">{t(T.approvedBy)} {d.by}</p>
            </div>
            <Chip tone={d.state === 'posted' ? 'posted' : 'approved'} icon={d.state === 'posted' ? Send : Check}>{d.state === 'posted' ? t(T.posted) : t(T.approved)}</Chip>
          </li>
        )
      })}
    </Card>
  )
}

/* Switcher list with one highlight that glides from the old row to the new one
   (spring curve, slight stretch while moving), instead of each row fading its own background. */
function SwitcherList({ selected, children }) {
  const listRef = useRef(null)
  const [box, setBox] = useState(null)       // { y, h }
  const [moving, setMoving] = useState(false)
  const first = useRef(true)

  useLayoutEffect(() => {
    const el = listRef.current?.querySelector(`[data-switch-id="${selected}"]`)?.closest("li")
    if (!el) return
    const next = { y: el.offsetTop, h: el.offsetHeight }
    setBox(next)
    if (first.current) { first.current = false; return }
    setMoving(true)
    const id = setTimeout(() => setMoving(false), 340)
    return () => clearTimeout(id)
  }, [selected])

  return (
    <ul ref={listRef} className="relative flex flex-col gap-1">
      {box && (
        <li aria-hidden="true" className="pointer-events-none absolute left-0 right-0 top-0 rounded-xl bg-primary-soft ring-1 ring-primary/15 motion-safe:animate-fade-in"
          style={{
            height: box.h,
            transform: `translateY(${box.y}px) scaleX(${moving ? 0.97 : 1})`,
            transition: 'transform 340ms cubic-bezier(0.32, 0.72, 0, 1), height 340ms cubic-bezier(0.32, 0.72, 0, 1)',
            animationDelay: '120ms', animationFillMode: 'both',
          }} />
      )}
      {children}
    </ul>
  )
}

const PLAN_LIMIT = 5 // Agency plan (sample)

function SwitchRow({ id, index, selected, onClick, avatar, title, sub, count }) {
  return (
    <SheetRow index={index}>
      <button type="button" data-switch-id={id} onClick={onClick} aria-current={selected || undefined}
        className={`w-full flex items-center gap-3 px-2 py-2 rounded-xl text-left transition-[background-color,transform] duration-200 active:scale-[0.98] ${selected ? '' : 'hover:bg-neutral-soft'}`}>
        {avatar}
        <span className="flex-1 min-w-0">
          <span className="block font-semibold text-body truncate">{title}</span>
          <span className="block text-xs2 text-ink-2">{sub}</span>
        </span>
        {count > 0 && <span className="min-w-6 h-6 px-2 rounded-full bg-warn-soft text-warn text-xs2 font-bold grid place-items-center" aria-label={`${count} waiting`}>{count}</span>}
        <span className="w-6 grid place-items-center">
          {selected && <Icon as={Check} className="text-primary motion-safe:animate-pop" />}
        </span>
      </button>
    </SheetRow>
  )
}

function QuickReview({ item, lang, onApprove, onChanges, onEdit }) {
  const t = (o) => o[lang]
  const biz = bizById[item.biz]
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-center py-2 bg-neutral-soft rounded-2xl">
        <PostThumb biz={biz} headline={t(item.headline)} format={item.format.en} size={200} />
      </div>
      <div className="flex flex-wrap gap-1.5 items-center">
        <Chip tone="waiting">{lang === 'en' ? 'Waiting' : 'पर्खँदै'}</Chip>
        <Chip tone="neutral">v1</Chip>
        <Chip tone="neutral" icon={Clock}>{t(item.due)}</Chip>
        {item.platforms.map((p) => <PlatformBadge key={p} p={p} />)}
      </div>
      <h3 className="font-display text-h2 font-bold">{t(item.title)}</h3>
      <p className="text-body text-ink">{t(item.caption)}</p>
      <div className="rounded-xl bg-success-soft p-3 flex gap-2 text-sm2 text-success font-semibold">
        <Icon as={ShieldCheck} size={18} className="shrink-0" />{t(T.checks)}
      </div>
      <Button variant="secondary" icon={PenLine} full onClick={onEdit}>{lang === 'en' ? 'Edit in full editor' : 'पूरा एडिटरमा बदल्नुहोस्'}</Button>
      <p className="text-xs2 text-ink-2 text-center">{t(T.nothingOut)}</p>
      <div className="grid grid-cols-2 gap-2 sticky bottom-0 bg-surface pt-2">
        <Button variant="secondary" icon={Undo2} onClick={onChanges}>{t(T.requestChanges)}</Button>
        <Button icon={Check} onClick={onApprove}>{t(T.approve)}</Button>
      </div>
    </div>
  )
}

function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-[168px] rounded-2xl" />
      <Skeleton className="h-12 rounded-xl" />
      {[0, 1, 2].map((i) => (
        <Card key={i} className="p-3">
          <div className="flex gap-3">
            <Skeleton className="h-[76px] w-[76px]" />
            <div className="flex-1 flex flex-col gap-2 pt-1">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
          <div className="mt-3 grid grid-cols-[1fr_1.4fr] gap-2"><Skeleton className="h-11" /><Skeleton className="h-11" /></div>
        </Card>
      ))}
    </div>
  )
}
