// Post render in the business's own colours (Review / Editor preview, Create previews).
// Photos are drawn placeholders, never real people.

const LIGHT = '#FBF7F2'

/* ---------- Drawn photo placeholder ---------- */
export function PhotoArt({ kind = 'person', biz, brightness = 100, zoom = 1, showFace = false, className = '', rounded = 0 }) {
  return (
    <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true"
      style={{ filter: `brightness(${brightness}%)`, borderRadius: rounded, display: 'block', width: '100%', height: '100%' }}>
      <g style={{ transform: `scale(${zoom})`, transformOrigin: '100px 100px', transition: 'transform 300ms ease' }}>
        {kind === 'person' && <Person biz={biz} />}
        {kind === 'product' && <Product />}
        {kind === 'graphic' && <Graphic biz={biz} />}
        {kind === 'app' && <AppShot biz={biz} />}
      </g>
      {showFace && kind === 'person' && (
        <g>
          <rect x="70" y="44" width="62" height="70" rx="8" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeDasharray="6 4" />
          <rect x="70" y="30" width="40" height="13" rx="4" fill="#FFFFFF" />
          <text x="90" y="40" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0E1726" fontFamily="Inter, sans-serif">Face</text>
        </g>
      )}
    </svg>
  )
}

function Person({ biz }) {
  return (
    <>
      <rect width="200" height="200" fill="#EADBE2" />
      <rect x="0" y="0" width="200" height="120" fill="#F3E8EC" />
      <circle cx="160" cy="40" r="22" fill={biz?.accent || '#E8B04B'} opacity="0.55" />
      <rect x="20" y="28" width="46" height="62" rx="23" fill="#FFFFFF" opacity="0.7" />
      {/* chair */}
      <rect x="40" y="128" width="120" height="80" rx="22" fill={biz?.color || '#7B2D5B'} opacity="0.9" />
      {/* shoulders */}
      <path d="M52 200 C56 150 80 136 100 136 C120 136 144 150 148 200 Z" fill="#FFFFFF" />
      <path d="M86 136 L100 158 L114 136" fill="none" stroke="#E6D3DB" strokeWidth="3" />
      {/* neck + head */}
      <rect x="91" y="108" width="18" height="26" rx="8" fill="#C68E6A" />
      <ellipse cx="100" cy="84" rx="27" ry="31" fill="#C68E6A" />
      {/* towel wrap */}
      <path d="M71 74 C72 50 128 50 129 74 C120 64 80 64 71 74 Z" fill="#FFFFFF" />
      <path d="M73 70 C86 60 114 60 127 70" fill="none" stroke="#EADBE2" strokeWidth="2" />
      {/* face mask + closed eyes */}
      <ellipse cx="100" cy="90" rx="21" ry="20" fill="#9CC9A8" opacity="0.55" />
      <path d="M86 84 q5 4 10 0 M104 84 q5 4 10 0" fill="none" stroke="#3B2A22" strokeWidth="2" strokeLinecap="round" />
      <path d="M93 102 q7 5 14 0" fill="none" stroke="#3B2A22" strokeWidth="2" strokeLinecap="round" />
    </>
  )
}

function Product() {
  const toms = [[62, 104, 22], [104, 98, 25], [146, 106, 21], [82, 132, 23], [126, 134, 24], [100, 70, 20], [56, 140, 16], [150, 142, 17]]
  return (
    <>
      <rect width="200" height="200" fill="#E9EFD9" />
      <rect x="0" y="150" width="200" height="50" fill="#C9D6A8" />
      <rect x="28" y="120" width="144" height="62" rx="6" fill="#A86B3C" />
      <rect x="28" y="140" width="144" height="5" fill="#8C5530" />
      <rect x="28" y="160" width="144" height="5" fill="#8C5530" />
      {toms.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill="#D8402F" />
          <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill="#FFFFFF" opacity="0.35" />
          <path d={`M${x - 6} ${y - r + 3} L${x} ${y - r - 3} L${x + 6} ${y - r + 3} M${x} ${y - r - 3} L${x} ${y - r + 5}`} stroke="#2F6B3A" strokeWidth="3" strokeLinecap="round" fill="none" />
        </g>
      ))}
    </>
  )
}

function Graphic({ biz }) {
  const pts = [[20, 150], [45, 132], [70, 140], [95, 104], [120, 112], [145, 76], [180, 60]]
  return (
    <>
      <rect width="200" height="200" fill="#16223A" />
      {[50, 90, 130, 170].map((y) => <line key={y} x1="10" x2="190" y1={y} y2={y} stroke="#FFFFFF" opacity="0.08" />)}
      {[[30, 120, 30], [55, 110, 26], [80, 118, 22], [105, 90, 28], [130, 96, 22], [155, 66, 30]].map(([x, y, h], i) => (
        <rect key={i} x={x - 5} y={y} width="10" height={h} rx="2" fill={i % 3 === 2 ? '#E5626A' : '#4CC38A'} opacity="0.85" />
      ))}
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={biz?.accent || '#F2C14E'} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="180" cy="60" r="6" fill={biz?.accent || '#F2C14E'} />
    </>
  )
}

function AppShot({ biz }) {
  return (
    <>
      <rect width="200" height="200" fill="#DDF1EE" />
      <rect x="58" y="18" width="84" height="170" rx="14" fill="#0E1726" />
      <rect x="64" y="26" width="72" height="154" rx="9" fill="#FFFFFF" />
      <rect x="64" y="26" width="72" height="40" rx="9" fill={biz?.color || '#0F766E'} />
      <rect x="72" y="36" width="34" height="6" rx="3" fill="#FFFFFF" opacity="0.7" />
      <rect x="72" y="48" width="48" height="10" rx="3" fill="#FFFFFF" />
      {[78, 98, 118, 138, 158].map((y, i) => (
        <g key={y}>
          <circle cx="77" cy={y + 5} r="5" fill={biz?.accent || '#99F6E4'} />
          <rect x="86" y={y + 1} width="28" height="4" rx="2" fill="#0E1726" opacity="0.7" />
          <rect x="86" y={y + 7} width="18" height="3" rx="1.5" fill="#0E1726" opacity="0.3" />
          <rect x="118" y={y + 2} width="12" height="5" rx="2" fill={i === 1 ? '#C8323A' : '#0E7A55'} opacity="0.8" />
        </g>
      ))}
    </>
  )
}

/* ---------- Post canvas ----------
   layout: frame (festive) | split (call to action) | full (photo with band)
   colorKey: main | accent | light  — only brand-kit colours           */
export function PostCanvas({
  biz, w, h, layout = 'frame', headline, sub, badge, cta, colorKey = 'main', textSize = 'M', textPos = 'top',
  kind = 'person', brightness = 100, zoom = 1, aiLabel = false, shimmer = false,
}) {
  const k = Math.min(w, h * 0.85) / 300
  const ts = { S: 0.85, M: 1, L: 1.2 }[textSize]
  const bg = colorKey === 'accent' ? biz.accent : colorKey === 'light' ? LIGHT : biz.color
  const onDark = colorKey === 'main'
  const fg = onDark ? '#FFFFFF' : biz.color
  const hi = onDark ? biz.accent : biz.color
  const hl = { fontSize: 27 * k * ts, lineHeight: 1.08 }
  const photo = <PhotoArt kind={kind} biz={biz} brightness={brightness} zoom={zoom} />

  const Logo = ({ light }) => (
    <span className="inline-flex items-center gap-1 font-display font-extrabold" style={{ fontSize: 10 * k, color: light ? '#FFFFFF' : fg }}>
      <span className="grid place-items-center rounded-md" style={{ width: 18 * k, height: 18 * k, background: light ? biz.accent : onDark ? biz.accent : biz.color, color: light ? biz.color : onDark ? biz.color : '#FFFFFF', fontSize: 8 * k }}>{biz.initials}</span>
    </span>
  )
  const Badge = () => badge ? (
    <span className="absolute z-10 grid place-items-center rounded-full font-display font-extrabold text-center leading-none shadow-soft"
      style={{
        right: 12 * k, width: 62 * k, height: 62 * k, background: onDark ? biz.accent : biz.color, color: onDark ? biz.color : '#FFFFFF', fontSize: 15 * k, padding: 4 * k,
        ...(layout === 'frame' ? { top: '40%' } : layout === 'full' && textPos === 'top' ? { bottom: 12 * k } : { top: 12 * k }),
      }}>
      {badge}
    </span>
  ) : null
  const AiTag = () => aiLabel ? (
    <span className="absolute z-10 font-semibold rounded-full bg-black/55 text-white" style={{ left: 8 * k, top: 8 * k, fontSize: 9 * k, padding: `${2 * k}px ${7 * k}px` }}>AI image</span>
  ) : null

  let body
  if (layout === 'split') {
    body = (
      <div className="absolute inset-0 flex flex-col" style={{ background: bg }}>
        <div className="relative" style={{ height: '56%' }}>{photo}<Badge /></div>
        <div className="flex-1 flex flex-col justify-between" style={{ padding: 14 * k }}>
          <div>
            <p className="font-display font-extrabold" style={{ ...hl, color: fg }}>{headline}</p>
            {sub && <p style={{ fontSize: 12 * k, color: fg, opacity: 0.8, marginTop: 4 * k }}>{sub}</p>}
          </div>
          <div className="flex items-center justify-between">
            {cta && <span className="font-semibold rounded-full" style={{ fontSize: 11 * k, padding: `${6 * k}px ${12 * k}px`, background: hi, color: onDark ? biz.color : '#FFFFFF' }}>{cta}</span>}
            <Logo />
          </div>
        </div>
      </div>
    )
  } else if (layout === 'full') {
    body = (
      <div className="absolute inset-0" style={{ background: bg }}>
        <div className="absolute inset-0">{photo}</div>
        <div className={`absolute left-0 right-0 ${textPos === 'top' ? 'top-0' : 'bottom-0'}`} style={{ background: onDark ? biz.color : colorKey === 'accent' ? biz.accent : LIGHT, padding: 14 * k, opacity: 0.94 }}>
          <p className="font-display font-extrabold" style={{ ...hl, color: fg }}>{headline}</p>
          <div className="flex items-center justify-between" style={{ marginTop: 6 * k }}>
            {sub ? <p style={{ fontSize: 12 * k, color: fg, opacity: 0.85 }}>{sub}</p> : <span />}
            <Logo />
          </div>
        </div>
        <Badge />
      </div>
    )
  } else {
    body = (
      <div className="absolute inset-0 flex flex-col" style={{ background: bg, padding: 14 * k, gap: 10 * k }}>
        {/* festive dots (brand accent, no gradients) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
          {[...Array(9)].map((_, i) => <circle key={i} cx={`${(i * 37) % 100}%`} cy={`${(i * 53) % 100}%`} r={3 * k} fill={hi} opacity="0.35" />)}
        </svg>
        <div className={`relative flex flex-col ${textPos === 'top' ? 'order-1' : 'order-3'}`}>
          <p className="font-display font-extrabold" style={{ ...hl, color: fg }}>{headline}</p>
          {sub && <p style={{ fontSize: 12 * k, color: fg, opacity: 0.85, marginTop: 3 * k }}>{sub}</p>}
        </div>
        <div className="relative flex-1 min-h-0 order-2 overflow-hidden" style={{ borderRadius: 12 * k, border: `${3 * k}px solid ${hi}` }}>{photo}</div>
        <div className={`relative flex items-center justify-between ${textPos === 'top' ? 'order-3' : 'order-0'}`}>
          <Logo />
          {cta && <span className="font-semibold" style={{ fontSize: 10 * k, color: fg, opacity: 0.85 }}>{cta}</span>}
        </div>
        <Badge />
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden" style={{ width: w, height: h, transition: 'width 320ms cubic-bezier(0.32,0.72,0,1), height 320ms cubic-bezier(0.32,0.72,0,1)' }}>
      {body}
      <AiTag />
      {shimmer && <div className="absolute inset-0 skeleton opacity-90" aria-hidden="true" />}
    </div>
  )
}
