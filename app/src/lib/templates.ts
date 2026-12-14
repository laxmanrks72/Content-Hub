// Post image templates (week 9). Four layouts from the prototype's PostCanvas, and a sector
// pack per business type: the starting headline, sub line and call to action, which the
// owner then changes. Only placeholders the owner fills in; nothing is invented about them.

export type Layout = 'frame' | 'split' | 'full'
export type Occ = 'offer' | 'festival' | 'product' | 'tip'
export type Size = '1:1' | '4:5'
export type L = { en: string; ne: string }

export type Template = {
  id: string
  occ: Occ
  layout: Layout
  name: L
  head: L
  sub: L
  cta: L
  badge?: L
}

export const SIZES: Record<Size, { w: number; h: number }> = {
  '1:1': { w: 1080, h: 1080 },
  '4:5': { w: 1080, h: 1350 },
}

export const OCC_LABEL: Record<Occ | 'all', L> = {
  all: { en: 'All', ne: 'सबै' },
  offer: { en: 'Offer', ne: 'अफर' },
  festival: { en: 'Festival', ne: 'चाड' },
  product: { en: 'Product', ne: 'सामान' },
  tip: { en: 'Tip', ne: 'टिप' },
}

const t = (en: string, ne: string): L => ({ en, ne })

// The same four templates for everyone, with words that suit each sector.
type Pack = { offer: [L, L]; product: [L, L]; tip: [L, L]; cta: L }

const PACKS: Record<string, Pack> = {
  shop: {
    offer: [t('Big sale this week', 'यो हप्ता ठूलो सेल'), t('Come and see the new stock', 'नयाँ सामान हेर्न आउनुहोस्')],
    product: [t('New stock arrived', 'नयाँ सामान आयो'), t('Limited pieces', 'थोरै मात्र')],
    tip: [t('How to pick the right size', 'सही साइज कसरी छान्ने'), t('Ask us in the shop', 'पसलमा सोध्नुहोस्')],
    cta: t('Visit us today', 'आजै आउनुहोस्'),
  },
  restaurant: {
    offer: [t('Lunch special', 'दिउँसोको विशेष खाना'), t('Every day, 12 to 3', 'हरेक दिन १२ देखि ३')],
    product: [t('New on the menu', 'मेनुमा नयाँ'), t('Fresh, made today', 'आजै बनेको ताजा')],
    tip: [t('Book your table', 'टेबल बुक गर्नुहोस्'), t('For family and office parties', 'परिवार र अफिस पार्टीका लागि')],
    cta: t('Call to order', 'अर्डरका लागि फोन गर्नुहोस्'),
  },
  salon: {
    offer: [t('Facial offer this week', 'यो हप्ता फेसियल अफर'), t('Book your time', 'आफ्नो समय बुक गर्नुहोस्')],
    product: [t('Bridal bookings open', 'ब्राइडल बुकिङ खुला'), t('Wedding season', 'बिहे सिजन')],
    tip: [t('Winter skin care tip', 'जाडोमा छाला हेरचाह'), t('Drink warm water', 'मनतातो पानी पिउनुहोस्')],
    cta: t('Book on Messenger', 'Messenger मा बुक गर्नुहोस्'),
  },
  farm: {
    offer: [t('Fresh from the farm', 'खेतबाट सिधै ताजा'), t('Good price today', 'आज राम्रो मूल्य')],
    product: [t('New harvest ready', 'नयाँ बाली तयार'), t('Order before it runs out', 'सकिनुअघि अर्डर गर्नुहोस्')],
    tip: [t('See you at the haat bazaar', 'हाटबजारमा भेटौँ'), t('Fresh vegetables every week', 'हरेक हप्ता ताजा तरकारी')],
    cta: t('Call to order', 'अर्डरका लागि फोन गर्नुहोस्'),
  },
  school: {
    offer: [t('Admission open', 'भर्ना खुला'), t('Limited seats', 'सिट सीमित')],
    product: [t('New class starting', 'नयाँ कक्षा सुरु'), t('Morning and evening batches', 'बिहान र बेलुकाको समूह')],
    tip: [t('3 study tips for exams', 'परीक्षाका ३ टिप'), t('From our teachers', 'हाम्रा शिक्षकबाट')],
    cta: t('Call to join', 'भर्नाका लागि फोन गर्नुहोस्'),
  },
}
const DEFAULT_PACK: Pack = {
  offer: [t('Special offer this week', 'यो हप्ता विशेष अफर'), t('Do not miss it', 'नछुटाउनुहोस्')],
  product: [t('Now available', 'अब उपलब्ध'), t('Ask us for details', 'थप जानकारी सोध्नुहोस्')],
  tip: [t('3 quick tips', '३ छोटा टिप'), t('From our team', 'हाम्रो टिमबाट')],
  cta: t('Message us', 'म्यासेज गर्नुहोस्'),
}
const PACK_FOR: Record<string, string> = { shop: 'shop', pharmacy: 'shop', dairy: 'farm', farm: 'farm', restaurant: 'restaurant', hotel: 'restaurant', salon: 'salon', school: 'school' }

export function templatesFor(type: string | null | undefined): Template[] {
  const p = PACKS[PACK_FOR[type ?? ''] ?? ''] ?? DEFAULT_PACK
  return [
    { id: 'offer', occ: 'offer', layout: 'frame', name: t('Offer frame', 'अफर फ्रेम'), head: p.offer[0], sub: p.offer[1], cta: p.cta, badge: t('Offer', 'अफर') },
    { id: 'fest', occ: 'festival', layout: 'full', name: t('Festival greeting', 'चाडको शुभकामना'), head: t('Happy festival!', 'चाडपर्वको शुभकामना!'), sub: t('Best wishes from all of us', 'हामी सबैको तर्फबाट शुभकामना'), cta: t('', '') },
    { id: 'prod', occ: 'product', layout: 'split', name: t('New arrival', 'नयाँ आगमन'), head: p.product[0], sub: p.product[1], cta: p.cta, badge: t('New', 'नयाँ') },
    { id: 'tip', occ: 'tip', layout: 'split', name: t('Quick tip', 'छोटो टिप'), head: p.tip[0], sub: p.tip[1], cta: p.cta },
  ]
}
