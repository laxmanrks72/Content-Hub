// Content Hub — shared components (Design System §4 / §11)
import { useEffect, useRef, useState } from 'react'
import { Loader2, X } from 'lucide-react'

// Icons: outline, 1.8px stroke, never emoji.
export function Icon({ as: C, size = 20, className = '', ...rest }) {
  return <C size={size} strokeWidth={1.8} aria-hidden="true" className={className} {...rest} />
}

const cx = (...c) => c.filter(Boolean).join(' ')

/* ---------- Button ---------- */
const BTN_VARIANTS = {
  primary: 'bg-primary text-white hover:bg-[#2741B8] active:bg-[#21379C]',
  secondary: 'bg-surface text-ink border border-line hover:bg-[#F8F9FB]',
  ghost: 'bg-transparent text-primary hover:bg-primary-soft',
  danger: 'bg-danger text-white hover:bg-[#AE2830]',
  success: 'bg-success text-white hover:bg-[#0B6847]',
}
const BTN_SIZES = {
  md: 'h-11 px-4 rounded-xl text-[15px] gap-2',          // 44px — Business / Creator / Enterprise
  lg: 'h-[54px] px-5 rounded-[14px] text-[19px] gap-2.5', // 52–58px — Simple mode
  compact: 'h-11 px-3.5 rounded-xl text-sm2 gap-1.5',      // still a 44px target
}
export function Button({ variant = 'primary', size = 'md', icon, loading, disabled, full, className, children, ...rest }) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        'inline-flex items-center justify-center font-semibold select-none transition-colors',
        BTN_VARIANTS[variant], BTN_SIZES[size], full && 'w-full',
        (disabled || loading) && 'opacity-45 cursor-not-allowed',
        className,
      )}
      {...rest}
    >
      {loading ? <Icon as={Loader2} size={18} className="motion-safe:animate-spin" /> : icon && <Icon as={icon} size={size === 'lg' ? 22 : 18} />}
      {children}
    </button>
  )
}

export function IconButton({ icon, label, dot, className, ...rest }) {
  return (
    <button type="button" aria-label={label} className={cx('relative h-11 w-11 grid place-items-center rounded-xl text-ink hover:bg-neutral-soft', className)} {...rest}>
      <Icon as={icon} size={22} />
      {dot && <span className="absolute top-2.5 right-2.5 h-2.5 w-2.5 rounded-full bg-danger ring-2 ring-surface" aria-hidden="true" />}
    </button>
  )
}

/* ---------- Status chips (text always carries the meaning) ---------- */
export const CHIP_TONES = {
  waiting: 'bg-warn-soft text-warn',
  needsYou: 'bg-warn-soft text-warn',
  approved: 'bg-success-soft text-success',
  posted: 'bg-primary-soft text-primary',
  drafting: 'bg-primary-soft text-primary',
  neutral: 'bg-neutral-soft text-ink-2',
  brand: 'bg-danger-soft text-brand-tag',
  danger: 'bg-danger-soft text-danger',
}
export function Chip({ tone = 'neutral', icon, className, children, style }) {
  return (
    <span style={style} className={cx('inline-flex items-center gap-1 h-6 px-2.5 rounded-full text-xs2 font-semibold whitespace-nowrap', CHIP_TONES[tone], className)}>
      {icon && <Icon as={icon} size={13} />}
      {children}
    </span>
  )
}

// Business tag: neutral pill with the business colour as a dot
export function BizTag({ biz, lang }) {
  return (
    <span className="inline-flex items-center gap-1.5 h-6 px-2 rounded-full bg-neutral-soft text-xs2 font-semibold text-ink max-w-[170px]">
      <span className="h-2 w-2 rounded-full shrink-0" style={{ background: biz.color }} aria-hidden="true" />
      <span className="truncate">{biz.name[lang]}</span>
    </span>
  )
}

export function PlatformBadge({ p }) {
  const names = { FB: 'Facebook', IG: 'Instagram', TT: 'TikTok', YT: 'YouTube', Viber: 'Viber', WA: 'WhatsApp' }
  return (
    <span aria-label={names[p]} title={names[p]} className="inline-grid place-items-center h-5 min-w-5 px-1 rounded-md border border-line text-[10px] font-bold text-ink-2 bg-surface">
      {p}
    </span>
  )
}

/* ---------- Card ---------- */
export function Card({ className, children, as: As = 'div', ...rest }) {
  return (
    <As className={cx('bg-surface border border-line rounded-2xl shadow-soft', className)} {...rest}>
      {children}
    </As>
  )
}

/* ---------- Avatar (business colour lives here, not in the shell) ---------- */
export function Avatar({ biz, size = 40, all }) {
  if (all) {
    return (
      <span className="grid place-items-center rounded-xl bg-ink text-white font-display font-extrabold" style={{ width: size, height: size, fontSize: size * 0.32 }} aria-hidden="true">
        All
      </span>
    )
  }
  return (
    <span className="grid place-items-center rounded-xl font-display font-extrabold shrink-0" style={{ width: size, height: size, background: biz.color, color: biz.accent, fontSize: size * 0.36 }} aria-hidden="true">
      {biz.initials}
    </span>
  )
}

/* ---------- Segmented control ---------- */
export function Segmented({ options, value, onChange, label }) {
  return (
    <div role="tablist" aria-label={label} className="flex p-1 bg-neutral-soft rounded-xl gap-1">
      {options.map((o) => {
        const active = o.id === value
        return (
          <button
            key={o.id} role="tab" aria-selected={active} type="button" onClick={() => onChange(o.id)}
            className={cx('flex-1 h-10 rounded-[10px] text-sm2 font-semibold inline-flex items-center justify-center gap-1.5 transition-colors',
              active ? 'bg-surface text-ink shadow-soft' : 'text-ink-2 hover:text-ink')}
          >
            {o.label}
            {o.count != null && (
              <span className={cx('min-w-5 h-5 px-1.5 rounded-full text-[11px] grid place-items-center', active ? 'bg-primary text-white' : 'bg-surface text-ink-2')}>{o.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Bottom navigation ---------- */
export function BottomNav({ items, active, onChange, accent = '#2F4FD8', large }) {
  return (
    <nav aria-label="Main" className="bg-surface border-t border-line px-2 pt-1.5 pb-5">
      <ul className="flex">
        {items.map((it) => {
          const on = it.id === active
          return (
            <li key={it.id} className="flex-1">
              <button
                type="button" onClick={() => onChange?.(it.id)} aria-current={on ? 'page' : undefined}
                className={cx('w-full flex flex-col items-center gap-0.5 rounded-xl', large ? 'h-[58px] text-[15px]' : 'h-12 text-[11px]', on ? 'font-semibold' : 'text-ink-2')}
                style={on ? { color: accent } : undefined}
              >
                <Icon as={it.icon} size={large ? 26 : 22} />
                <span className="leading-none">{it.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/* ---------- Bottom sheet ----------
   - opens with an iOS-style spring curve, closes with a quicker ease-in (stays mounted until the exit finishes)
   - backdrop fades in/out, rows can stagger in (use <SheetRow index>)
   - drag the handle/header down to dismiss (> 90px or a fast flick)
   - Esc / backdrop tap close; focus moves into the sheet          */
const SHEET_EXIT_MS = 220
export function Sheet({ open, onClose, title, children }) {
  const ref = useRef(null)
  const [mounted, setMounted] = useState(open)
  const [closing, setClosing] = useState(false)
  const [dragY, setDragY] = useState(0)
  const drag = useRef(null)

  useEffect(() => {
    if (open) { setMounted(true); setClosing(false); setDragY(0); return }
    if (!mounted) return
    setClosing(true)
    const id = setTimeout(() => { setMounted(false); setClosing(false); setDragY(0) }, SHEET_EXIT_MS)
    return () => clearTimeout(id)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    ref.current?.focus({ preventScroll: true })
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!mounted) return null

  const onDown = (e) => { drag.current = { y: e.clientY, t: performance.now() }; e.currentTarget.setPointerCapture(e.pointerId) }
  const onMove = (e) => { if (drag.current) setDragY(Math.max(0, e.clientY - drag.current.y)) }
  const onUp = (e) => {
    if (!drag.current) return
    const dy = e.clientY - drag.current.y
    const v = dy / Math.max(1, performance.now() - drag.current.t)
    drag.current = null
    if (dy > 90 || v > 0.6) onClose()
    else setDragY(0)
  }
  const dragging = !!drag.current

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <div aria-hidden="true" onClick={onClose}
        className={cx('absolute inset-0 bg-ink/45', closing ? 'motion-safe:animate-backdrop-out opacity-0' : 'motion-safe:animate-backdrop-in')}
        style={dragY ? { opacity: Math.max(0.2, 1 - dragY / 400) } : undefined} />
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
        className={cx('relative bg-surface rounded-t-3xl shadow-sheet max-h-[85%] overflow-y-auto no-scrollbar outline-none will-change-transform',
          closing ? (dragY ? '' : 'motion-safe:animate-sheet-out') : 'motion-safe:animate-sheet-in')}
        style={{
          transform: closing && dragY ? 'translateY(100%)' : dragY ? `translateY(${dragY}px)` : undefined,
          transition: dragging ? 'none' : `transform ${closing ? SHEET_EXIT_MS : 260}ms cubic-bezier(0.32,0.72,0,1)`,
        }}>
        <div className="sticky top-0 bg-surface pt-2.5 pb-2 px-5 z-10 touch-none cursor-grab active:cursor-grabbing"
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <div className="mx-auto h-1 w-10 rounded-full bg-line" aria-hidden="true" />
          <div className="flex items-center justify-between mt-2">
            <h2 className="font-display text-h2 font-bold">{title}</h2>
            <IconButton icon={X} label="Close" onClick={onClose} onPointerDown={(e) => e.stopPropagation()} />
          </div>
        </div>
        <div className="px-5 pb-8">{children}</div>
      </div>
    </div>
  )
}

// Wrap list rows in a sheet to make them stagger in
export function SheetRow({ index = 0, as: As = 'li', className, children }) {
  return (
    <As className={cx('motion-safe:animate-row-in', className)} style={{ animationDelay: `${60 + index * 35}ms`, animationFillMode: 'both' }}>
      {children}
    </As>
  )
}

/* ---------- Toast ---------- */
export function Toast({ children, action, onAction, tone = 'ink', icon }) {
  return (
    <div role="status" aria-live="polite"
      className={cx('flex items-center gap-3 pl-4 pr-2 min-h-12 rounded-2xl text-white text-sm2 shadow-sheet motion-safe:animate-toast',
        tone === 'success' ? 'bg-success' : 'bg-ink')}>
      {icon && <Icon as={icon} size={18} />}
      <span className="flex-1 py-2">{children}</span>
      {action && (
        <button type="button" onClick={onAction} className="h-10 px-3 rounded-lg font-semibold text-[#AFC0FF] hover:bg-white/10">{action}</button>
      )}
    </div>
  )
}

/* ---------- Skeleton ---------- */
export function Skeleton({ className }) {
  return <div className={cx('skeleton rounded-lg', className)} aria-hidden="true" />
}

/* ---------- Input ---------- */
export function TextField({ label, hint, error, prefix, id, ...rest }) {
  const fid = id || label.replace(/\s+/g, '-').toLowerCase()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fid} className="text-sm2 font-semibold text-ink">{label}</label>
      <div className={cx('flex items-center h-12 rounded-xl border bg-surface px-3 gap-2 focus-within:ring-2 focus-within:ring-primary/30',
        error ? 'border-danger' : 'border-line focus-within:border-primary')}>
        {prefix && <span className="text-ink-2 font-semibold text-body pr-2 border-r border-line">{prefix}</span>}
        <input id={fid} aria-invalid={!!error} aria-describedby={hint || error ? `${fid}-hint` : undefined}
          className="flex-1 bg-transparent outline-none text-body text-ink placeholder:text-ink-2/70" {...rest} />
      </div>
      {(hint || error) && <p id={`${fid}-hint`} className={cx('text-xs2', error ? 'text-danger' : 'text-ink-2')}>{error || hint}</p>}
    </div>
  )
}

/* ---------- Empty state ---------- */
export function EmptyState({ icon, title, body, action }) {
  return (
    <div className="flex flex-col items-center text-center px-6 py-8 gap-3">
      <span className="h-16 w-16 rounded-full bg-success-soft text-success grid place-items-center"><Icon as={icon} size={32} /></span>
      <h3 className="font-display text-h2 font-bold text-ink">{title}</h3>
      <p className="text-sm2 text-ink-2 max-w-[260px]">{body}</p>
      {action}
    </div>
  )
}

/* ---------- Post thumbnail (mini render in the business's own colours) ---------- */
export function PostThumb({ biz, headline, format, size = 72 }) {
  const isReel = /Reel|रिल/.test(format || '')
  const isCarousel = /Carousel|क्यारोसेल/.test(format || '')
  const w = isReel ? size * 0.66 : size
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} aria-hidden="true">
      {isCarousel && <div className="absolute rounded-lg" style={{ inset: 0, transform: 'translate(5px,-4px)', background: biz.accent, opacity: 0.55 }} />}
      <div className="absolute rounded-lg overflow-hidden flex flex-col justify-between p-1.5"
        style={{ top: 0, bottom: 0, left: (size - w) / 2, width: w, background: biz.color }}>
        <span className="block h-1.5 w-6 rounded-full" style={{ background: biz.accent }} />
        <span className="font-display font-extrabold leading-[1.05] text-white" style={{ fontSize: Math.max(8, size / 8.5) }}>{headline}</span>
        <span className="flex items-center justify-between">
          <span className="text-[7px] font-bold" style={{ color: biz.accent }}>{biz.initials}</span>
          {isReel && <span className="h-2 w-2 rotate-45 border-t-2 border-r-2 border-white/80" />}
        </span>
      </div>
    </div>
  )
}
