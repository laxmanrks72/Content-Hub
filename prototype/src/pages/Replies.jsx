// Business mode — Replies (spec §6.8). Rendered as Home's "Replies" tab.
// Tabs All · Comments · Messages · Bookings/Orders · "n safe replies — Send all" · reply cards
// (Send / Edit / Skip) · booking uses real free slots · order confirms quantity · needs-you cards.
import { useState } from 'react'
import {
  ShieldCheck, Send, Sparkles, PenLine, CircleAlert, CircleCheck, Minus, Plus, CalendarCheck, Stethoscope, Undo2, MessageSquareWarning, Scale, X,
} from 'lucide-react'
import { BizTag, Button, Card, Chip, EmptyState, Icon, PlatformBadge } from '../components/ui.jsx'
import { T, bizById } from '../data.js'

const cx = (...c) => c.filter(Boolean).join(' ')
const NE_DIGITS = '०१२३४५६७८९'
const neNum = (n) => String(n).replace(/\d/g, (d) => NE_DIGITS[d])

const REASONS = {
  complaint: { icon: MessageSquareWarning, en: 'Complaint', ne: 'गुनासो', why: { en: 'Unhappy customer. A real person should answer.', ne: 'असन्तुष्ट ग्राहक। मान्छेले नै जवाफ दिनुपर्छ।' } },
  medical: { icon: Stethoscope, en: 'Health question', ne: 'स्वास्थ्य प्रश्न', why: { en: 'Health or medicine question. AI never gives a dose or health advice.', ne: 'स्वास्थ्य वा औषधिको प्रश्न। AI ले कहिल्यै मात्रा वा स्वास्थ्य सल्लाह दिँदैन।' } },
  refund: { icon: Undo2, en: 'Refund', ne: 'पैसा फिर्ता', why: { en: 'Money back. Only you can promise a refund.', ne: 'पैसा फिर्ता। तपाईंले मात्र वाचा गर्न सक्नुहुन्छ।' } },
  advice: { icon: Scale, en: 'Investment advice', ne: 'लगानी सल्लाह', why: { en: 'Asks what to buy. AI never gives buy or sell advice.', ne: 'के किन्ने भनेर सोध्यो। AI ले किन्ने-बेच्ने सल्लाह दिँदैन।' } },
}

export default function Replies({ lang, replies, scope, offline, onSend, onSendAll, onSkip, onToast }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const num = (n) => (lang === 'en' ? n : neNum(n))
  const [tab, setTab] = useState('all')

  const isOrder = (r) => r.tag === 'booking' || r.tag === 'order'
  const TABS = [
    { id: 'all', label: tx('All', 'सबै'), f: () => true },
    { id: 'comment', label: tx('Comments', 'कमेन्ट'), f: (r) => r.kind === 'comment' },
    { id: 'message', label: tx('Messages', 'म्यासेज'), f: (r) => r.kind === 'message' && !isOrder(r) },
    { id: 'orders', label: scope === 'hariyali' ? tx('Orders', 'अर्डर') : scope === 'tara' ? tx('Bookings', 'बुकिङ') : tx('Bookings/Orders', 'बुकिङ/अर्डर'), f: isOrder },
  ]
  const list = replies.filter(TABS.find((x) => x.id === tab).f)
  const safe = list.filter((r) => r.safe)

  if (replies.length === 0) {
    return <Card><EmptyState icon={CircleCheck} title={t(T.noReplies)} body={tx('New comments and messages will appear here with a draft answer.', 'नयाँ कमेन्ट र म्यासेज ड्राफ्ट जवाफसहित यहाँ आउँछन्।')} /></Card>
  }

  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" aria-label={tx('Reply type', 'जवाफको प्रकार')} className="flex gap-1 overflow-x-auto -mx-1 px-1 pb-0.5 [scrollbar-width:none]">
        {TABS.map((x) => {
          const n = replies.filter(x.f).length
          const on = tab === x.id
          return (
            <button key={x.id} role="tab" type="button" aria-selected={on} onClick={() => setTab(x.id)}
              className={cx('h-10 px-2.5 rounded-full text-[13px] font-semibold whitespace-nowrap flex items-center gap-1 border transition-colors shrink-0',
                on ? 'bg-ink text-white border-ink' : 'bg-surface text-ink border-line hover:bg-neutral-soft')}>
              {x.label}
              <span className={cx('min-w-5 h-5 px-1 rounded-full text-[11px] grid place-items-center', on ? 'bg-white/20' : 'bg-neutral-soft text-ink-2')}>{num(n)}</span>
            </button>
          )
        })}
      </div>

      {safe.length > 0 && (
        <div className="rounded-2xl bg-success-soft border border-[#BFE3D3] p-3 flex items-center gap-3">
          <Icon as={ShieldCheck} className="text-success shrink-0" />
          <p className="flex-1 text-sm2 font-semibold text-success leading-snug">
            {num(safe.length)} {t(T.safeReplies)}
            <span className="block text-[11px] font-normal">{tx('Checked: no prices changed, no promises', 'जाँचियो: मूल्य फेरिएको छैन, वाचा छैन')}</span>
          </p>
          <Button size="compact" variant="success" icon={Send} onClick={() => onSendAll(safe)}>{t(T.sendAll)}</Button>
        </div>
      )}

      {list.length === 0 && (
        <p className="text-sm2 text-ink-2 text-center py-6">{tx('Nothing here right now.', 'अहिले यहाँ केही छैन।')}</p>
      )}

      <ul className="flex flex-col gap-3">
        {list.map((r, i) => (
          <li key={r.id} className="animate-row-in" style={{ animationDelay: `${i * 35}ms` }}>
            <ReplyCard r={r} lang={lang} tx={tx} t={t} num={num} showBiz={scope === 'all'} offline={offline}
              onSend={onSend} onSkip={onSkip} onToast={onToast} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function ReplyCard({ r, lang, tx, t, num, showBiz, offline, onSend, onSkip }) {
  const [slot, setSlot] = useState(r.booking?.asked ?? 0)
  const [qty, setQty] = useState(r.order?.qty ?? 1)
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(null) // user's own text, overrides the AI draft
  const needs = !r.safe
  const reason = needs ? REASONS[r.reason || 'complaint'] : null

  // Booking / order drafts follow the picked slot and quantity
  let draft = r.draft ? t(r.draft) : ''
  if (r.booking) {
    const b = r.booking
    draft = slot === b.asked
      ? tx(`Yes! ${b.day.en} ${b.slots[slot].en} is free. Shall we book your ${b.service.en}?`, `छ! ${b.day.ne} ${b.slots[slot].ne} खाली छ। तपाईंको ${b.service.ne} बुक गरौँ?`)
      : tx(`Sorry, ${b.slots[b.asked].en} is taken. ${b.day.en} ${b.slots[slot].en} is free. Shall we book it?`, `माफ गर्नुहोस्, ${b.slots[b.asked].ne} भरिइसक्यो। ${b.day.ne} ${b.slots[slot].ne} खाली छ। बुक गरौँ?`)
  }
  if (r.order) {
    const o = r.order
    draft = tx(`Confirmed: ${qty} ${o.unit.en} ${o.item.en}, Rs. ${qty * o.price}. Pick up tomorrow at the haat bazaar.`,
      `पक्का: ${neNum(qty)} ${o.unit.ne} ${o.item.ne}, रु. ${neNum(qty * o.price)}। भोलि हाटबजारमा लिनुहोस्।`)
  }
  const finalText = text ?? draft
  const startEdit = (seed) => { setText(seed ?? finalText); setEditing(true) }
  const send = () => onSend(r, finalText)

  return (
    <Card className={cx('p-3.5', needs && 'border-[#F3D9A6]')}>
      <div className="flex items-center gap-2 flex-wrap">
        <PlatformBadge p={r.platform} />
        <span className="font-semibold text-sm2">{r.who}</span>
        <span className="text-xs2 text-ink-2">· {r.kind === 'comment' ? tx('comment', 'कमेन्ट') : tx('message', 'म्यासेज')} · {t(r.time)}</span>
        <span className="ml-auto">
          <Chip tone={needs ? 'needsYou' : r.tag === 'question' ? 'neutral' : 'brand'}>{needs ? t(T.tags.complaint) : t(T.tags[r.tag])}</Chip>
        </span>
      </div>
      {showBiz && <div className="mt-2"><BizTag biz={bizById[r.biz]} lang={lang} /></div>}
      <p className="mt-2 text-body">“{t(r.msg)}”</p>

      {/* Booking: real free slots from the calendar */}
      {r.booking && (
        <div className="mt-2.5">
          <p className="text-[11px] font-semibold text-ink-2 flex items-center gap-1"><Icon as={CalendarCheck} size={13} />{tx(`Free on ${r.booking.day.en} (from your calendar)`, `${r.booking.day.ne} खाली समय (पात्रो अनुसार)`)}</p>
          <div className="mt-1.5 flex gap-1.5" role="radiogroup" aria-label={tx('Free slots', 'खाली समय')}>
            {r.booking.slots.map((s, i) => (
              <button key={s.en} type="button" role="radio" aria-checked={slot === i} onClick={() => { setSlot(i); setText(null) }}
                className={cx('h-10 flex-1 rounded-xl text-sm2 font-semibold border transition-colors',
                  slot === i ? 'bg-primary text-white border-primary' : 'bg-surface border-line hover:bg-neutral-soft')}>
                {t(s).replace(/^(बिहान|दिउँसो|बेलुका) /, '')}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Order: confirm quantity */}
      {r.order && (
        <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-neutral-soft px-2.5 py-1.5">
          <span className="text-sm2 flex-1">{tx('Quantity', 'परिमाण')} · {t(r.order.item)}</span>
          <button type="button" aria-label={tx('Less', 'घटाउनुहोस्')} disabled={qty <= 1} onClick={() => { setQty(qty - 1); setText(null) }}
            className="h-9 w-9 rounded-lg bg-surface border border-line grid place-items-center disabled:opacity-40"><Icon as={Minus} size={16} /></button>
          <span className="w-14 text-center font-display font-extrabold" aria-live="polite">{num(qty)} {t(r.order.unit)}</span>
          <button type="button" aria-label={tx('More', 'बढाउनुहोस्')} onClick={() => { setQty(qty + 1); setText(null) }}
            className="h-9 w-9 rounded-lg bg-surface border border-line grid place-items-center"><Icon as={Plus} size={16} /></button>
        </div>
      )}

      {needs && !editing && (
        <div className="mt-2 rounded-xl bg-warn-soft p-2.5">
          <p className="text-sm2 font-semibold text-warn flex items-center gap-1.5"><Icon as={reason.icon} size={15} />{t(reason)} · {tx('please answer yourself', 'आफैँ जवाफ दिनुहोस्')}</p>
          <p className="text-xs2 text-[#6B4300] mt-1">{t(reason.why)} {tx('No draft was written.', 'ड्राफ्ट लेखिएको छैन।')}</p>
          {r.safeLine && (
            <div className="mt-2 rounded-lg bg-surface/70 px-2.5 py-2">
              <p className="text-[11px] font-semibold text-ink-2">{tx('Suggested safe line', 'सुझाव गरिएको सुरक्षित वाक्य')}</p>
              <p className="text-sm2 mt-0.5">“{t(r.safeLine)}”</p>
              <button type="button" onClick={() => startEdit(t(r.safeLine))} className="mt-1 h-9 -ml-1 px-1 text-sm2 font-semibold text-primary">{tx('Use this line', 'यही प्रयोग गर्नुहोस्')}</button>
            </div>
          )}
          <Button size="compact" variant="secondary" className="mt-2.5" icon={PenLine} full onClick={() => startEdit('')}>{t(T.writeOwn)}</Button>
        </div>
      )}

      {!needs && !editing && (
        <div className="mt-2 rounded-xl bg-[#F5F7FF] border border-primary-soft p-2.5">
          <p className="text-[11px] font-semibold text-primary flex items-center gap-1"><Icon as={text != null ? PenLine : Sparkles} size={13} />{text != null ? tx('Your edit', 'तपाईंको सम्पादन') : tx('AI draft', 'AI ड्राफ्ट')}</p>
          <p className="text-sm2 mt-0.5">{finalText}</p>
        </div>
      )}

      {editing && (
        <div className="mt-2">
          <label htmlFor={`rp-${r.id}`} className="sr-only">{tx('Your reply', 'तपाईंको जवाफ')}</label>
          <textarea id={`rp-${r.id}`} value={text ?? ''} onChange={(e) => setText(e.target.value)} rows={3} autoFocus
            placeholder={tx('Write your reply…', 'जवाफ लेख्नुहोस्…')}
            className="w-full rounded-xl border border-line bg-surface p-2.5 text-sm2 resize-none focus:outline-none focus:ring-2 focus:ring-primary" />
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button size="compact" variant="secondary" icon={X} onClick={() => { setEditing(false); if (needs || !text) setText(null) }}>{tx('Cancel', 'रद्द')}</Button>
            {needs
              ? <Button size="compact" icon={Send} disabled={!text?.trim()} onClick={send}>{t(T.send)}</Button>
              : <Button size="compact" icon={CircleCheck} disabled={!text?.trim()} onClick={() => setEditing(false)}>{tx('Done', 'भयो')}</Button>}
          </div>
        </div>
      )}

      {!needs && !editing && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Button size="compact" variant="ghost" onClick={() => onSkip(r)}>{t(T.skip)}</Button>
          <Button size="compact" variant="secondary" icon={PenLine} onClick={() => startEdit()}>{t(T.edit)}</Button>
          <Button size="compact" icon={Send} onClick={send}>{offline ? tx('Queue', 'लाइनमा') : t(T.send)}</Button>
        </div>
      )}
      {needs && !editing && (
        <button type="button" onClick={() => onSkip(r)} className="mt-1.5 w-full h-9 text-xs2 text-ink-2 flex items-center justify-center gap-1 hover:text-ink">
          <Icon as={CircleAlert} size={13} />{tx('Answered somewhere else? Mark done', 'अन्त जवाफ दिनुभयो? सकियो भन्नुहोस्')}
        </button>
      )}
    </Card>
  )
}
