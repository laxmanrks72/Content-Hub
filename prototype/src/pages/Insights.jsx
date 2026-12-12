// Business mode — Insights (spec §6.9). Rendered inside Home's scroll area.
// Period 7/30/90 days · KPI tiles with deltas · reach bars · by-platform bars · top posts ·
// best time · weekly report (shareable image) · Reels extra for IPO Nepal (creator-style).
import { useMemo, useState } from 'react'
import {
  TrendingUp, TrendingDown, Users, Eye, Heart, FileText, Clock, Share2, Download, TriangleAlert, RefreshCw, Film, WifiOff, Sparkles, Bookmark,
} from 'lucide-react'
import { BizTag, Button, Card, Chip, Icon, PostThumb, Segmented, Sheet, Skeleton } from '../components/ui.jsx'
import { BUSINESSES, T, bizById } from '../data.js'

const cx = (...c) => c.filter(Boolean).join(' ')
const NE_DIGITS = '०१२३४५६७८९'
const neNum = (s) => String(s).replace(/\d/g, (d) => NE_DIGITS[d])
// 950 · 4.8k · 53k · 999k · 1.1M · 12M (never "1001k")
const fmtK = (n) => {
  const short = (v, unit) => `${v.toFixed(v < 10 ? 1 : 0).replace(/\.0$/, '')}${unit}`
  if (n >= 999500) return short(n / 1e6, 'M')
  if (n >= 1000) return short(n / 1e3, 'k')
  return String(n)
}

/* --------- sample numbers (deterministic per business + period) --------- */
const BASE = {
  tara: { followers: 4820, reach: 1900, eng: 6.1, posts: 1.0, platforms: { FB: 0.46, IG: 0.44, TT: 0.10 } },
  ipo: { followers: 38200, reach: 14500, eng: 4.3, posts: 1.6, platforms: { FB: 0.38, TT: 0.42, YT: 0.20 } },
  expense: { followers: 9100, reach: 3600, eng: 3.2, posts: 0.7, platforms: { FB: 0.30, IG: 0.25, TT: 0.45 } },
  hariyali: { followers: 1260, reach: 640, eng: 7.8, posts: 0.5, platforms: { FB: 0.62, Viber: 0.38 } },
}
const rand = (seed) => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 }
const PERIODS = { 7: { bars: 7, per: 1 }, 30: { bars: 15, per: 2 }, 90: { bars: 13, per: 7 } }
const DAY = [{ en: 'Sun', ne: 'आइत' }, { en: 'Mon', ne: 'सोम' }, { en: 'Tue', ne: 'मंगल' }, { en: 'Wed', ne: 'बुध' }, { en: 'Thu', ne: 'बिहि' }, { en: 'Fri', ne: 'शुक्र' }, { en: 'Sat', ne: 'शनि' }]

function build(ids, period) {
  const P = PERIODS[period]
  const r = rand(ids.join('').length * 31 + period)
  const sum = (k) => ids.reduce((a, id) => a + BASE[id][k], 0)
  const reachDay = sum('reach')
  const bars = [...Array(P.bars)].map((_, i) => {
    const wave = 0.75 + 0.35 * Math.sin(i * 1.3) + r() * 0.35
    const v = Math.round(reachDay * P.per * wave)
    const label = period === 7 ? DAY[(i + 1) % 7] : period === 30 ? { en: `${i * 2 + 1}`, ne: neNum(i * 2 + 1) } : { en: `W${i + 1}`, ne: `ह${neNum(i + 1)}` }
    return { v, label }
  })
  bars[bars.length - 3].v = Math.round(bars[bars.length - 3].v * 1.45) // a festival spike
  const reach = bars.reduce((a, b) => a + b.v, 0)
  const plat = {}
  ids.forEach((id) => Object.entries(BASE[id].platforms).forEach(([p, s]) => { plat[p] = (plat[p] || 0) + s * BASE[id].reach * period }))
  const followers = sum('followers')
  const gained = Math.round(followers * 0.004 * period * (0.8 + r() * 0.4))
  return {
    bars, reach,
    platforms: Object.entries(plat).map(([p, v]) => ({ p, v: Math.round(v) })).sort((a, b) => b.v - a.v),
    kpi: {
      followers: { v: followers, d: +(gained / followers * 100).toFixed(1), extra: gained },
      reach: { v: reach, d: period === 7 ? 18 : period === 30 ? 9 : 22 },
      eng: { v: +(ids.reduce((a, id) => a + BASE[id].eng, 0) / ids.length).toFixed(1), d: period === 30 ? -0.4 : 0.6 },
      posts: { v: Math.max(1, Math.round(sum('posts') * period)), d: period === 7 ? 2 : -1 },
    },
  }
}

const TOP = [
  { biz: 'tara', title: { en: 'Thank you, 500 happy clients', ne: '५०० खुसी ग्राहक, धन्यवाद' }, headline: 'Thank you', format: 'Single image', reach: 6400, saves: 212, why: { en: 'Faces + thank-you posts do well', ne: 'अनुहार र धन्यवाद पोस्ट राम्रो चल्छ' } },
  { biz: 'tara', title: { en: 'Before / after: keratin', ne: 'अघि / पछि: केराटिन' }, headline: 'Before / after', format: 'Reel', reach: 5100, saves: 340, why: { en: 'Reels got 2× reach', ne: 'रिलको पहुँच दोब्बर' } },
  { biz: 'ipo', title: { en: 'Result day: did you get it?', ne: 'नतिजा: पर्‍यो कि परेन?' }, headline: 'Result day', format: 'Single image', reach: 41200, saves: 980, why: { en: 'Posted 2 min after result', ne: 'नतिजा आएको २ मिनेटमा पोस्ट' } },
  { biz: 'ipo', title: { en: 'ASBA: 3 common mistakes', ne: 'ASBA: ३ सामान्य गल्ती' }, headline: 'ASBA mistakes', format: 'Reel', reach: 28700, saves: 1430, why: { en: 'How-to Reels are saved most', ne: 'कसरी-गर्ने रिल धेरै सेभ हुन्छ' } },
  { biz: 'expense', title: { en: 'Dashain budget planner', ne: 'दशैँ बजेट योजना' }, headline: 'Dashain budget', format: 'Carousel', reach: 9800, saves: 760, why: { en: 'Festival + money tip', ne: 'चाड र पैसाको टिप' } },
  { biz: 'hariyali', title: { en: 'Fresh tomatoes — Rs. [X]/kg', ne: 'ताजा गोलभेडा — रु. [X]/केजी' }, headline: 'Fresh tomatoes', format: 'Single image', reach: 1900, saves: 48, why: { en: 'Price in the photo', ne: 'फोटोमै मूल्य' } },
]
const REELS = [
  { title: { en: 'ASBA: 3 common mistakes', ne: 'ASBA: ३ सामान्य गल्ती' }, views: 28700, watch: '0:31', len: '0:45', gained: 410 },
  { title: { en: 'How to check result', ne: 'नतिजा कसरी हेर्ने' }, views: 19300, watch: '0:22', len: '0:30', gained: 260 },
  { title: { en: 'IPO vs FPO in 30 sec', ne: '३० सेकेन्डमा IPO र FPO' }, views: 11800, watch: '0:17', len: '0:30', gained: 95 },
]
const BEST = { tara: [{ en: 'Fri', ne: 'शुक्र' }, { en: '6:15 PM', ne: 'बेलुका ६:१५' }], ipo: [{ en: 'Weekdays', ne: 'हप्ताको दिन' }, { en: '8:00 AM', ne: 'बिहान ८:००' }], expense: [{ en: 'Sun', ne: 'आइत' }, { en: '8:00 PM', ne: 'बेलुका ८:००' }], hariyali: [{ en: 'Tue', ne: 'मंगल' }, { en: '7:00 PM', ne: 'बेलुका ७:००' }] }
// hourly activity of followers (0–1), 6 AM to 11 PM
const HOURS = [0.2, 0.35, 0.5, 0.4, 0.3, 0.32, 0.38, 0.35, 0.3, 0.34, 0.45, 0.62, 0.86, 1, 0.9, 0.7, 0.45, 0.25]

export default function Insights({ lang, phase, scope }) {
  const tx = (en, ne) => (lang === 'en' ? en : ne)
  const t = (o) => o[lang]
  const num = (n) => (lang === 'en' ? String(n) : neNum(n))
  const k = (n) => num(fmtK(n))
  const [period, setPeriod] = useState(7)
  const [hover, setHover] = useState(null)
  const [share, setShare] = useState(false)
  const ids = scope === 'all' ? BUSINESSES.map((b) => b.id) : [scope]
  const data = useMemo(() => build(ids, period), [ids.join(), period])

  if (phase === 'loading') {
    return (
      <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-8 w-32" /><Skeleton className="h-11 rounded-xl" />
        <div className="grid grid-cols-2 gap-2.5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[92px] rounded-2xl" />)}</div>
        <Skeleton className="h-[200px] rounded-2xl" />
      </div>
    )
  }
  if (phase === 'error') {
    return (
      <Card className="mt-6 p-2">
        <div className="flex flex-col items-center text-center px-6 py-8 gap-3">
          <span className="h-16 w-16 rounded-full bg-danger-soft text-danger grid place-items-center"><Icon as={TriangleAlert} size={30} /></span>
          <h2 className="font-display text-h2 font-bold">{tx('Could not load insights', 'नतिजा लोड भएन')}</h2>
          <p className="text-sm2 text-ink-2">{t(T.errorSub)}</p>
          <Button icon={RefreshCw}>{t(T.retry)}</Button>
        </div>
      </Card>
    )
  }
  const newBiz = phase === 'empty'
  const max = Math.max(...data.bars.map((b) => b.v))
  const platMax = data.platforms[0]?.v || 1
  const top = TOP.filter((p) => ids.includes(p.biz)).sort((a, b) => b.reach - a.reach).slice(0, 3)
  const best = BEST[scope === 'all' ? 'tara' : scope]
  const periodLabel = tx(`last ${period} days`, `पछिल्लो ${neNum(period)} दिन`)

  const KPIS = [
    { id: 'followers', icon: Users, label: tx('Followers', 'फलोअर'), value: k(data.kpi.followers.v), d: data.kpi.followers.d, unit: '%', note: `+${k(data.kpi.followers.extra)}` },
    { id: 'reach', icon: Eye, label: tx('Reach', 'पहुँच'), value: k(data.kpi.reach.v), d: data.kpi.reach.d, unit: '%' },
    { id: 'eng', icon: Heart, label: tx('Engagement', 'अन्तरक्रिया'), value: `${num(data.kpi.eng.v)}%`, d: data.kpi.eng.d, unit: tx(' pts', ' अंक') },
    { id: 'posts', icon: FileText, label: tx('Posts', 'पोस्ट'), value: num(data.kpi.posts.v), d: data.kpi.posts.d, unit: '' },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-h1 font-extrabold leading-tight">{tx('Insights', 'नतिजा')}</h1>
          <p className="text-xs2 text-ink-2">{periodLabel} · {tx('vs the period before', 'अघिल्लो अवधिसँग तुलना')}</p>
        </div>
        <Chip tone="neutral">{tx('Sample data', 'नमुना डाटा')}</Chip>
      </div>

      <Segmented label={tx('Period', 'अवधि')} value={period} onChange={(v) => { setPeriod(v); setHover(null) }}
        options={[7, 30, 90].map((p) => ({ id: p, label: tx(`${p} days`, `${neNum(p)} दिन`) }))} />

      {phase === 'offline' && (
        <div className="rounded-xl bg-warn-soft px-3 py-2 flex items-center gap-2 text-xs2 text-warn">
          <Icon as={WifiOff} size={16} className="shrink-0" />{tx('Showing numbers saved this morning.', 'आज बिहान सेभ गरिएका अंक।')}
        </div>
      )}

      {newBiz ? (
        <Card className="p-5 flex flex-col items-center text-center gap-2">
          <span className="h-14 w-14 rounded-full bg-primary-soft text-primary grid place-items-center"><Icon as={Sparkles} size={26} /></span>
          <h3 className="font-display text-h2 font-bold">{tx('Numbers come after your first posts', 'पहिलो पोस्टपछि अंक आउँछ')}</h3>
          <p className="text-sm2 text-ink-2 max-w-[260px]">{tx('We need about 7 days of posts to show reach and the best time.', 'पहुँच र राम्रो समय देखाउन करिब ७ दिनका पोस्ट चाहिन्छ।')}</p>
        </Card>
      ) : (
        <>
          {/* KPI tiles */}
          <ul className="grid grid-cols-2 gap-2.5" aria-label={tx('Key numbers', 'मुख्य अंक')}>
            {KPIS.map((x) => {
              const up = x.d >= 0
              return (
                <li key={x.id}>
                  <Card className="p-3 h-full">
                    <p className="text-xs2 text-ink-2 flex items-center gap-1.5"><Icon as={x.icon} size={14} />{x.label}</p>
                    <p className="font-display font-extrabold text-[24px] leading-tight mt-1">{x.value}</p>
                    <p className={cx('text-xs2 font-semibold flex items-center gap-1 mt-0.5', up ? 'text-success' : 'text-danger')}>
                      <Icon as={up ? TrendingUp : TrendingDown} size={14} />
                      <span>{up ? '+' : '−'}{num(Math.abs(x.d))}{x.unit}</span>
                      {x.note && <span className="text-ink-2 font-normal">· {x.note}</span>}
                    </p>
                  </Card>
                </li>
              )
            })}
          </ul>

          {/* Reach bars */}
          <Card className="p-3.5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display font-extrabold text-[15px]">{tx('Reach', 'पहुँच')}</h2>
              <span className="text-xs2 text-ink-2">{period === 90 ? tx('per week', 'प्रति हप्ता') : period === 30 ? tx('per 2 days', 'प्रति २ दिन') : tx('per day', 'प्रति दिन')}</span>
            </div>
            <div className="relative mt-3 h-[132px]" onMouseLeave={() => setHover(null)}>
              {[0.5, 1].map((g) => (
                <div key={g} className="absolute left-0 right-0 border-t border-dashed border-line" style={{ bottom: `${g * 100}%` }}>
                  <span className="absolute -top-2.5 right-0 bg-surface pl-1 text-[10px] text-ink-2">{k(Math.round(max * g))}</span>
                </div>
              ))}
              <div className="absolute inset-0 pr-7 flex items-end gap-[2px] border-b border-ink-2/40" role="img"
                aria-label={`${tx('Reach', 'पहुँच')}: ${data.bars.map((b) => `${t(b.label)} ${fmtK(b.v)}`).join(', ')}`}>
                {data.bars.map((b, i) => (
                  <div key={i} className="flex-1 h-full flex items-end relative cursor-default" onMouseEnter={() => setHover(i)} onClick={() => setHover(i)}>
                    <div className={cx('w-full max-w-[22px] mx-auto rounded-t-[4px] transition-colors', hover === i ? 'bg-[#1E3BB8]' : 'bg-primary')}
                      style={{ height: `${(b.v / max) * 100}%` }} />
                    {hover === i && (
                      <div className="absolute z-10 mb-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink text-white text-[11px] px-2 py-1 pointer-events-none"
                        style={{ bottom: `${(b.v / max) * 100}%` }}>
                        <b>{k(b.v)}</b> · {t(b.label)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="pr-7 mt-1 flex gap-[2px] text-[10px] text-ink-2" aria-hidden="true">
              {data.bars.map((b, i) => <span key={i} className="flex-1 text-center truncate">{period === 30 && i % 2 ? '' : t(b.label)}</span>)}
            </div>
            <p className="mt-2 text-xs2 text-ink-2 flex items-center gap-1.5"><Icon as={Sparkles} size={13} className="text-primary" />{tx(`Best: ${data.bars.find((b) => b.v === max).label.en}. Festival posts lift reach.`, `सबैभन्दा राम्रो: ${data.bars.find((b) => b.v === max).label.ne}। चाडका पोस्टले पहुँच बढाउँछ।`)}</p>
          </Card>

          {/* By platform */}
          <Card className="p-3.5">
            <h2 className="font-display font-extrabold text-[15px]">{tx('By platform', 'प्लेटफर्म अनुसार')}</h2>
            <ul className="mt-2.5 flex flex-col gap-2">
              {data.platforms.map((p) => (
                <li key={p.p} className="grid grid-cols-[52px_1fr_44px] items-center gap-2 text-sm2">
                  <span className="font-semibold">{p.p}</span>
                  <span className="h-3 rounded-r-[4px] bg-neutral-soft overflow-hidden">
                    <span className="block h-full bg-primary rounded-r-[4px]" style={{ width: `${(p.v / platMax) * 100}%` }} />
                  </span>
                  <span className="text-right text-xs2 font-semibold">{k(p.v)}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Creator-style extra: Reels (IPO Nepal) */}
          {scope === 'ipo' && (
            <Card className="p-3.5">
              <h2 className="font-display font-extrabold text-[15px] flex items-center gap-1.5"><Icon as={Film} size={16} className="text-primary" />{tx('Reels', 'रिल')}</h2>
              <table className="mt-2 w-full text-sm2">
                <thead>
                  <tr className="text-[11px] text-ink-2 text-left">
                    <th className="font-semibold pb-1">{tx('Reel', 'रिल')}</th>
                    <th className="font-semibold pb-1 text-right">{tx('Views', 'हेराइ')}</th>
                    <th className="font-semibold pb-1 text-right">{tx('Watched', 'हेरेको')}</th>
                    <th className="font-semibold pb-1 text-right">{tx('New', 'नयाँ')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {REELS.map((r) => (
                    <tr key={r.title.en}>
                      <td className="py-2 pr-2 font-semibold leading-snug">{t(r.title)}</td>
                      <td className="py-2 text-right">{k(r.views)}</td>
                      <td className="py-2 text-right whitespace-nowrap">{num(r.watch)}<span className="text-ink-2">/{num(r.len)}</span></td>
                      <td className="py-2 text-right text-success font-semibold">+{num(r.gained)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-1 text-[11px] text-ink-2">{tx('Watched = average watch time. New = followers gained from the clip.', 'हेरेको = औसत हेरेको समय। नयाँ = क्लिपबाट थपिएका फलोअर।')}</p>
            </Card>
          )}

          {/* Top posts */}
          <section aria-labelledby="top-h">
            <h2 id="top-h" className="font-display font-extrabold text-[16px] mb-2">{tx('Top posts', 'राम्रा पोस्ट')}</h2>
            <Card as="ol" className="divide-y divide-line">
              {top.map((p, i) => (
                <li key={p.title.en} className="flex gap-3 p-3 items-center">
                  <span className="w-4 text-center font-display font-extrabold text-ink-2">{num(i + 1)}</span>
                  <PostThumb biz={bizById[p.biz]} headline={p.headline} format={p.format} size={48} />
                  <div className="flex-1 min-w-0">
                    {scope === 'all' && <BizTag biz={bizById[p.biz]} lang={lang} />}
                    <p className="text-sm2 font-semibold line-clamp-1 mt-0.5">{t(p.title)}</p>
                    <p className="text-xs2 text-ink-2 flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5"><Icon as={Eye} size={12} />{k(p.reach)}</span>
                      <span className="inline-flex items-center gap-0.5"><Icon as={Bookmark} size={12} />{k(p.saves)}</span>
                    </p>
                    <p className="text-[11px] text-primary truncate">{t(p.why)}</p>
                  </div>
                </li>
              ))}
            </Card>
          </section>

          {/* Best time */}
          <Card className="p-3.5">
            <div className="flex items-center gap-2">
              <span className="h-10 w-10 rounded-xl bg-primary-soft text-primary grid place-items-center shrink-0"><Icon as={Clock} size={20} /></span>
              <div className="flex-1">
                <p className="text-xs2 text-ink-2">{tx('Best time to post', 'पोस्ट गर्ने राम्रो समय')}</p>
                <p className="font-display font-extrabold text-[17px]">{t(best[0])} · {t(best[1])}</p>
              </div>
            </div>
            <div className="mt-3 flex items-end gap-[2px] h-10" role="img" aria-label={tx('Followers are most active between 6 and 8 PM', 'फलोअर बेलुका ६ देखि ८ बजे सबैभन्दा सक्रिय')}>
              {HOURS.map((h, i) => (
                <span key={i} className={cx('flex-1 rounded-t-[3px]', h >= 0.86 ? 'bg-primary' : 'bg-primary-soft')} style={{ height: `${h * 100}%` }} />
              ))}
            </div>
            <div className="flex justify-between text-[10px] text-ink-2 mt-1" aria-hidden="true">
              <span>{tx('6 AM', 'बिहान ६')}</span><span>{tx('12 PM', 'दिउँसो १२')}</span><span>{tx('6 PM', 'बेलुका ६')}</span><span>{tx('11 PM', 'राति ११')}</span>
            </div>
          </Card>

          {/* Weekly report */}
          <Card className="p-3.5 bg-[linear-gradient(135deg,#F5F7FF,#FFFFFF)]">
            <h2 className="font-display font-extrabold text-[15px]">{tx('Weekly report', 'साप्ताहिक रिपोर्ट')}</h2>
            <ul className="mt-2 text-sm2 flex flex-col gap-1.5 list-disc pl-5 marker:text-primary">
              <li>{tx(`Reach went up ${data.kpi.reach.d}%. Festival posts helped most.`, `पहुँच ${neNum(data.kpi.reach.d)}% बढ्यो। चाडका पोस्टले धेरै मद्दत गरे।`)}</li>
              <li>{tx(`${fmtK(data.kpi.followers.extra)} new followers.`, `${neNum(fmtK(data.kpi.followers.extra))} नयाँ फलोअर।`)}</li>
              <li>{tx('Next week: post one more tips Reel.', 'अर्को हप्ता: एउटा टिप्स रिल थप्नुहोस्।')}</li>
            </ul>
            <Button variant="secondary" size="compact" icon={Share2} full className="mt-3" onClick={() => setShare(true)}>{tx('Share as image', 'फोटोको रूपमा सेयर')}</Button>
          </Card>
        </>
      )}

      <Sheet open={share} onClose={() => setShare(false)} title={tx('Share weekly report', 'साप्ताहिक रिपोर्ट सेयर')}>
        <div className="flex flex-col gap-3">
          <div className="mx-auto w-[240px] aspect-[4/5] rounded-2xl p-4 text-white flex flex-col"
            style={{ background: scope === 'all' ? '#2F4FD8' : bizById[scope].color }} aria-label={tx('Report image preview', 'रिपोर्ट फोटोको झलक')}>
            <p className="text-[11px] opacity-80">{scope === 'all' ? tx('All businesses', 'सबै व्यवसाय') : t(bizById[scope].name)}</p>
            <p className="font-display font-extrabold text-[18px] leading-tight mt-0.5 first-letter:uppercase">{periodLabel}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 flex-1 content-start">
              {KPIS.map((x) => (
                <div key={x.id} className="rounded-xl bg-white/15 p-2">
                  <p className="text-[10px] opacity-80">{x.label}</p>
                  <p className="font-display font-extrabold text-[17px] leading-tight">{x.value}</p>
                  <p className="text-[10px]">{x.d >= 0 ? '▲' : '▼'} {num(Math.abs(x.d))}{x.unit}</p>
                </div>
              ))}
            </div>
            <p className="text-[10px] opacity-70">Content Hub · {tx('Sample data', 'नमुना डाटा')}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" icon={Download} onClick={() => setShare(false)}>{tx('Save image', 'फोटो सेभ')}</Button>
            <Button icon={Share2} onClick={() => setShare(false)}>{tx('Share', 'सेयर')}</Button>
          </div>
        </div>
      </Sheet>
    </div>
  )
}
