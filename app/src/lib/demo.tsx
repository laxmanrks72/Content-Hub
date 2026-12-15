// Demo state: the approval queue, replies, notifications, plan and business switcher, kept in
// memory and filled from SAMPLE data (lib/demo-data.ts). Real features (posting, scheduling,
// Facebook/Instagram, your own business) keep using Supabase; only parts without a backend yet
// live here. When a backend part is ready, swap its slice here for a query.
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'

import { useAuth } from './auth'
import {
  APPROVE_ITEMS, DONE_ITEMS, NOTIFICATIONS, PLANS, REPLIES, SAMPLE_BUSINESSES, myApproveItems,
  type ApproveItem, type Biz, type DoneItem, type L, type Reply,
} from './demo-data'
import { useLang } from './lang'

/** Turn off to hide every sample business and sample queue item. */
// Business switcher on Home (for people with 2+ businesses). Off for now: Home shows your own business only.
export const SHOW_SWITCHER = false
export const DEMO = true

export type Toast = { text: string; undo?: () => void; action?: string; onAction?: () => void; success?: boolean }

type DemoCtx = {
  bizList: Biz[]
  bizById: (id: string) => Biz
  selected: string // 'all' or a business id
  setSelected: (id: string) => void
  items: ApproveItem[]
  replies: Reply[]
  done: DoneItem[]
  readIds: string[]
  markRead: (ids: string[]) => void
  approve: (item: ApproveItem, when?: L) => void
  addDrafts: (drafts: Partial<ApproveItem>[]) => void
  sendReply: (r: Reply) => void
  skipReply: (r: Reply) => void
  sendAllSafe: (list: Reply[]) => void
  removeBiz: (b: Biz) => void
  addBiz: (b: Biz) => void
  planId: string
  setPlanId: (id: string) => void
  bizLimit: number
  used: number
  limitHit: boolean
  setLimitHit: (v: boolean) => void
  simple: boolean
  setSimple: (v: boolean) => void
  offline: boolean
  setOffline: (v: boolean) => void
  toast: Toast | null
  showToast: (t: Toast) => void
  hideToast: () => void
}

const Ctx = createContext<DemoCtx | null>(null)

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || '?'
  )
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const { business } = useAuth()
  const { lang } = useLang()
  const me: Biz | null = useMemo(
    () =>
      business
        ? {
            id: 'me',
            real: true,
            name: { en: business.name, ne: business.name },
            type: { en: 'Your business', ne: 'तपाईंको व्यवसाय' },
            initials: initials(business.name),
            color: business.brand?.colors?.main ?? '#2F4FD8',
            accent: business.brand?.colors?.accent ?? '#F2C14E',
          }
        : null,
    [business],
  )

  const [samples, setSamples] = useState<Biz[]>(DEMO ? SAMPLE_BUSINESSES : [])
  const bizList = useMemo(() => (me ? [me, ...samples] : samples), [me, samples])
  const [selected, setSelected] = useState(SHOW_SWITCHER ? 'all' : 'me')
  const [items, setItems] = useState<ApproveItem[]>(DEMO ? APPROVE_ITEMS : [])
  const [replies, setReplies] = useState<Reply[]>(DEMO ? REPLIES : [])
  const [done, setDone] = useState<DoneItem[]>(DEMO ? DONE_ITEMS : [])
  const [readIds, setReadIds] = useState<string[]>([])
  const [planId, setPlanId] = useState('agency')
  const [used, setUsed] = useState(12)
  const [limitHit, setLimitHit] = useState(false)
  const [simple, setSimple] = useState(false)
  const [offline, setOffline] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // Add the two sample drafts for the person's own business once we know its name.
  const meName = business?.name
  // (state set during render when the name changes: React's pattern for derived state)
  const [seenName, setSeenName] = useState<string | undefined>(undefined)
  if (DEMO && meName && meName !== seenName) {
    setSeenName(meName)
    setItems((xs) => [...myApproveItems(meName), ...xs.filter((x) => x.biz !== 'me')])
  }

  const showToast = useCallback((t: Toast) => {
    clearTimeout(timer.current)
    setToast(t)
    timer.current = setTimeout(() => setToast(null), 4500)
  }, [])
  const hideToast = useCallback(() => setToast(null), [])

  const bizById = useCallback(
    (id: string) => bizList.find((b) => b.id === id) ?? SAMPLE_BUSINESSES.find((b) => b.id === id) ?? me ?? SAMPLE_BUSINESSES[0],
    [bizList, me],
  )

  const tx = (en: string, ne: string) => (lang === 'en' ? en : ne)

  const approve = (item: ApproveItem, when?: L) => {
    const out = when ?? item.out ?? item.due
    setItems((xs) => xs.filter((x) => x.id !== item.id))
    const doneItem: DoneItem = {
      id: 'd-' + item.id, biz: item.biz, title: item.title, state: 'approved',
      when: { en: `Goes out ${out.en}`, ne: `${out.ne} जान्छ` }, by: 'Rks', from: item,
    }
    setDone((dd) => [doneItem, ...dd.filter((x) => x.id !== doneItem.id)])
    showToast({
      text: offline ? tx('Saved. Will send when you are online.', 'सेभ भयो। इन्टरनेट आएपछि पठाइन्छ।') : `${tx('Approved · goes out', 'स्वीकृत भयो · जान्छ')} ${out[lang]}`,
      undo: () => {
        setItems((xs) => [item, ...xs.filter((x) => x.id !== item.id)])
        setDone((dd) => dd.filter((x) => x.id !== doneItem.id))
        setToast(null)
      },
    })
  }

  const addDrafts = (drafts: Partial<ApproveItem>[]) => {
    const stamp = Date.now()
    const fresh = drafts.map(
      (x, i) =>
        ({
          id: `n${stamp}-${i}`,
          biz: 'me',
          platforms: ['FB', 'IG'],
          format: { en: 'Single image · 4:5', ne: 'एक फोटो · ४:५' },
          title: { en: 'New post', ne: 'नयाँ पोस्ट' },
          headline: { en: 'New post', ne: 'नयाँ पोस्ट' },
          caption: { en: '', ne: '' },
          due: { en: 'Best time today 6:00 PM', ne: 'आज बेलुका ६:०० (राम्रो समय)' },
          out: { en: 'today 6:00 PM', ne: 'आज बेलुका ६:००' },
          ...x,
        }) as ApproveItem,
    )
    setItems((xs) => [...fresh, ...xs])
    setUsed((u) => u + fresh.length)
    showToast({
      text: tx(`${fresh.length === 1 ? 'Draft' : `${fresh.length} drafts`} added to Approve`, `${fresh.length} ड्राफ्ट स्वीकृतिमा थपियो`),
    })
  }

  const sendReply = (r: Reply) => {
    setReplies((rs) => rs.filter((x) => x.id !== r.id))
    showToast({
      text: offline
        ? tx(`Saved. Goes to ${r.who} when you are online.`, `सेभ भयो। इन्टरनेट आएपछि ${r.who} लाई जान्छ।`)
        : tx(`Reply sent to ${r.who}`, `${r.who} लाई जवाफ पठाइयो`),
    })
  }
  const skipReply = (r: Reply) => {
    setReplies((rs) => rs.filter((x) => x.id !== r.id))
    showToast({ text: tx('Moved out of the list', 'सूचीबाट हटाइयो'), undo: () => { setReplies((rs) => [r, ...rs]); setToast(null) } })
  }
  const sendAllSafe = (list: Reply[]) => {
    const ids = list.map((r) => r.id)
    const before = replies
    setReplies((rs) => rs.filter((r) => !ids.includes(r.id)))
    showToast({ text: tx(`${ids.length} replies sent`, `${ids.length} जवाफ पठाइयो`), undo: () => { setReplies(before); setToast(null) } })
  }

  const removeBiz = (b: Biz) => {
    const idx = samples.findIndex((x) => x.id === b.id)
    setSamples((l) => l.filter((x) => x.id !== b.id))
    if (selected === b.id) setSelected('all')
    showToast({
      text: tx(`${b.name.en} removed`, `${b.name.ne} हटाइयो`),
      undo: () => { setSamples((l) => [...l.slice(0, idx), b, ...l.slice(idx)]); setToast(null) },
    })
  }
  const addBiz = (b: Biz) => {
    setSamples((l) => [...l, b])
    setSelected(b.id)
    showToast({ text: tx(`${b.name.en} added. Planner starts tonight.`, `${b.name.ne} थपियो। प्लानर आज राति सुरु हुन्छ।`) })
  }

  const markRead = (ids: string[]) => setReadIds((r) => [...new Set([...r, ...ids])])
  const bizLimit = PLANS.find((p) => p.id === planId)?.bizLimit ?? 1

  const value: DemoCtx = {
    bizList, bizById, selected, setSelected, items, replies, done, readIds, markRead, approve, addDrafts,
    sendReply, skipReply, sendAllSafe, removeBiz, addBiz, planId, setPlanId, bizLimit, used, limitHit, setLimitHit,
    simple, setSimple, offline, setOffline, toast, showToast, hideToast,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useDemo() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useDemo must be used inside <DemoProvider>')
  return v
}

/** Notifications in scope: one business + account-wide rows, or all for "All businesses". */
export function notifsFor(scope: string, bizIds: string[]) {
  return NOTIFICATIONS.filter((n) => (n.biz ? (scope === 'all' ? bizIds.includes(n.biz) : n.biz === scope) : true))
}
