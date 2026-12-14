// Offer posts (week 8, without AI): fill product, price and how long; get ready-made text.
// Only uses what the owner typed, so nothing is invented.
import { neNum } from './phone'

export type Until = '3d' | '1w' | 'stock'
export type Occasion = 'dashain' | 'tihar' | 'wedding' | 'new' | 'sale'

// Same occasions as the prototype's Offer builder.
export const OCCASIONS: { id: Occasion; en: string; ne: string }[] = [
  { id: 'dashain', en: 'Dashain', ne: 'दशैँ' },
  { id: 'tihar', en: 'Tihar', ne: 'तिहार' },
  { id: 'wedding', en: 'Wedding season', ne: 'बिहे सिजन' },
  { id: 'new', en: 'New service', ne: 'नयाँ सेवा' },
  { id: 'sale', en: 'Sale', ne: 'सेल' },
]

export type Offer = {
  product: string
  price: string // new price, digits only
  oldPrice: string // optional
  percent: string // optional, used when there is no old price
  until: Until
  occasion: Occasion
}

export const UNTIL_LABEL: Record<Until, { en: string; ne: string }> = {
  '3d': { en: '3 days', ne: '३ दिन' },
  '1w': { en: '1 week', ne: '१ हप्ता' },
  stock: { en: 'While stock lasts', ne: 'स्टक रहुन्जेल' },
}

const digits = (s: string) => s.replace(/[^\d]/g, '')
const fmtNum = (n: number) => n.toLocaleString('en-IN')

/** Discount percent from old/new price, else the typed percent, else null. */
export function discountPercent(o: Offer): number | null {
  const now = Number(digits(o.price))
  const old = Number(digits(o.oldPrice))
  if (now > 0 && old > now) return Math.round(((old - now) / old) * 100)
  const p = Number(digits(o.percent))
  return p > 0 && p < 100 ? p : null
}

export function offerIsReady(o: Offer) {
  return o.product.trim().length > 0 && (Number(digits(o.price)) > 0 || discountPercent(o) !== null)
}

/** Money in the post's language: रु. १,२०० / Rs. 1,200 */
export function money(value: string, lang: 'ne' | 'en') {
  const n = Number(digits(value))
  if (!n) return ''
  return lang === 'ne' ? `रु. ${neNum(fmtNum(n))}` : `Rs. ${fmtNum(n)}`
}

export function offerText(
  o: Offer,
  biz: { name: string; district: string | null; phone: string | null },
  lang: 'ne' | 'en',
): string {
  const product = o.product.trim()
  const pct = discountPercent(o)
  const price = money(o.price, lang)
  const old = money(o.oldPrice, lang)
  const until = UNTIL_LABEL[o.until][lang]
  const occ = OCCASIONS.find((x) => x.id === o.occasion) ?? OCCASIONS[4]
  const place = biz.district ? (lang === 'ne' ? `${biz.name}, ${biz.district}` : `${biz.name}, ${biz.district}`) : biz.name

  if (lang === 'ne') {
    const pctNe = pct ? `${neNum(pct)}% छुट` : ''
    const head = `🎉 ${occ.ne} अफर! ${product}${pctNe ? ` मा ${pctNe}` : ''}`
    const priceLine = price ? `अब मात्र ${price}${old ? ` (पहिले ${old})` : ''}।` : ''
    const call = biz.phone ? `आजै ${place} मा आउनुहोस् वा ${neNum(biz.phone)} मा फोन गर्नुहोस्।` : `आजै ${place} मा आउनुहोस्।`
    return [head, priceLine, `⏰ अवधि: ${until}।`, call].filter(Boolean).join('\n')
  }
  const head = `🎉 ${occ.en} offer! ${product}${pct ? ` – ${pct}% off` : ''}`
  const priceLine = price ? `Now only ${price}${old ? ` (was ${old})` : ''}.` : ''
  const call = biz.phone ? `Visit ${place} or call ${biz.phone}.` : `Visit ${place} today.`
  return [head, priceLine, `⏰ Valid: ${until}.`, call].filter(Boolean).join('\n')
}
