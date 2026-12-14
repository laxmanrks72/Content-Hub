// Business types and the app mode each one gets (prototype: Onboarding.jsx TYPES / MODES).
// Keep ids in sync with the check constraint on businesses.type in supabase/migrations.
import { Colors } from './theme'

type L = { en: string; ne: string }
export type Mode = 'simple' | 'business' | 'creator' | 'enterprise'

export const BUSINESS_TYPES: { id: string; emoji: string; label: L; mode: Mode }[] = [
  { id: 'shop', emoji: '🏪', label: { en: 'Shop', ne: 'पसल' }, mode: 'business' },
  { id: 'restaurant', emoji: '🍽️', label: { en: 'Restaurant', ne: 'रेस्टुरेन्ट' }, mode: 'business' },
  { id: 'salon', emoji: '✂️', label: { en: 'Beauty salon', ne: 'ब्युटी सैलुन' }, mode: 'business' },
  { id: 'pharmacy', emoji: '💊', label: { en: 'Pharmacy', ne: 'फार्मेसी' }, mode: 'business' },
  { id: 'dairy', emoji: '🥛', label: { en: 'Dairy', ne: 'डेरी' }, mode: 'business' },
  { id: 'farm', emoji: '🌱', label: { en: 'Farm / Krishi', ne: 'कृषि' }, mode: 'simple' },
  { id: 'school', emoji: '🎓', label: { en: 'School / Coaching', ne: 'स्कुल / कोचिङ' }, mode: 'business' },
  { id: 'hotel', emoji: '🏨', label: { en: 'Hotel', ne: 'होटल' }, mode: 'business' },
  { id: 'bank', emoji: '🏦', label: { en: 'Bank / Co-op', ne: 'बैंक / सहकारी' }, mode: 'enterprise' },
  { id: 'creator', emoji: '🎬', label: { en: 'Creator', ne: 'क्रिएटर' }, mode: 'creator' },
  { id: 'app', emoji: '📱', label: { en: 'App / Startup', ne: 'एप / स्टार्टअप' }, mode: 'business' },
  { id: 'other', emoji: '🔷', label: { en: 'Other', ne: 'अन्य' }, mode: 'business' },
]

export const MODES: Record<Mode, { name: L; desc: L; color: string }> = {
  simple: { name: { en: 'Simple mode', ne: 'सरल मोड' }, desc: { en: 'Nepali first, big buttons, 3 tabs', ne: 'नेपाली, ठूला बटन, ३ ट्याब' }, color: Colors.simple },
  business: { name: { en: 'Business mode', ne: 'बिजनेस मोड' }, desc: { en: 'Offers, bookings, auto-post', ne: 'अफर, बुकिङ, आफैँ पोस्ट' }, color: Colors.business },
  creator: { name: { en: 'Creator mode', ne: 'क्रिएटर मोड' }, desc: { en: 'Video Studio, Reels, subtitles', ne: 'भिडियो स्टुडियो, रिल, सबटाइटल' }, color: Colors.creator },
  enterprise: { name: { en: 'Enterprise mode', ne: 'इन्टरप्राइज मोड' }, desc: { en: 'Branches, approval chain, audit', ne: 'शाखा, स्वीकृति क्रम, अडिट' }, color: Colors.enterprise },
}
