// The 5 main kinds of users, each with its own demo screen (all sample data).
// Used on the "See demos" page and in Hub → Try other views.
import { router, type Href } from 'expo-router'
import { Pressable, Text, View } from 'react-native'

import { Icon, useT } from '@/components/kit'
import { Colors } from '@/constants/theme'

export const DEMO_CATEGORIES: { href: Href; icon: string; color: string; en: string; ne: string; subEn: string; subNe: string }[] = [
  { href: '/simple', icon: 'mc:sprout-outline', color: '#2E6B3A', en: 'Simple mode (Farmer)', ne: 'सजिलो मोड (किसान)', subEn: 'Big text, 3 tabs, speak to make a post', subNe: 'ठूलो अक्षर, ३ ट्याब, बोलेर पोस्ट' },
  { href: '/local-shop', icon: 'mc:storefront-outline', color: '#7B2D5B', en: 'Small business', ne: 'साना व्यवसाय', subEn: 'Beauty salon, pharmacy, dairy', subNe: 'ब्युटी सैलुन, फार्मेसी, डेरी' },
  { href: '/creator', icon: 'mc:movie-open-play-outline', color: Colors.creator, en: 'Content creator', ne: 'कन्टेन्ट क्रिएटर', subEn: 'Reels, TikTok, Shorts, brand deals', subNe: 'रिल, टिकटक, सर्ट्स, ब्रान्ड डिल' },
  { href: '/enterprise', icon: 'mc:office-building-outline', color: Colors.enterprise, en: 'Big business', ne: 'ठूला व्यवसाय', subEn: 'Banks, hotel chains: branches and approvals', subNe: 'बैंक, होटल चेन: शाखा र स्वीकृति' },
  { href: '/politician', icon: 'mc:account-tie-voice-outline', color: '#14365C', en: 'Political figure', ne: 'राजनीतिक व्यक्तित्व', subEn: 'Hide hate comments, block trolls, notices', subNe: 'घृणा कमेन्ट लुकाउने, ट्रोल ब्लक, सूचना' },
]

export function DemoCategoryList({ bordered = true }: { bordered?: boolean }) {
  const { tx } = useT()
  return (
    <View>
      {DEMO_CATEGORIES.map((c, i) => (
        <Pressable key={c.en} onPress={() => router.push(c.href)} accessibilityRole="button"
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: bordered || i ? 1 : 0, borderColor: Colors.line, opacity: pressed ? 0.7 : 1 })}>
          <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: c.color, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={c.icon} size={22} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx(c.en, c.ne)}</Text>
            <Text style={{ fontSize: 12.5, color: Colors.ink2, marginTop: 1 }}>{tx(c.subEn, c.subNe)}</Text>
          </View>
          <Icon name="chevron-right" size={18} color={Colors.ink2} />
        </Pressable>
      ))}
    </View>
  )
}
