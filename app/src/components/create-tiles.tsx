// Create landing, as in the prototype (spec §6.3): "Quick start" tiles in the business colour,
// then "From video" and "More ways" cards. Voice, idea, carousel, story, repurpose and video
// run on sample data for now (components/studios.tsx).
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useLang } from '@/lib/lang'

export type CreateFlow = 'photo' | 'line' | 'voice' | 'offer' | 'idea' | 'template' | 'carousel' | 'story' | 'repurpose' | 'video'

type Tile = { id: CreateFlow; icon: string; en: string; ne: string; subEn?: string; subNe?: string; soon?: boolean }

const QUICK: Tile[] = [
  { id: 'photo', icon: '📷', en: 'From photo', ne: 'फोटोबाट पोस्ट' },
  { id: 'line', icon: '✍️', en: 'From a line', ne: 'एक लाइनबाट' },
  { id: 'voice', icon: '🎤', en: 'By voice', ne: 'बोलेर' },
]

const MORE: Tile[] = [
  { id: 'offer', icon: '🏷️', en: 'Offer builder', ne: 'अफर बनाउने', subEn: 'Dashain, Tihar, sale', subNe: 'दशैँ, तिहार, सेल' },
  { id: 'idea', icon: '💡', en: 'From an idea', ne: 'Idea बाट', subEn: 'Planner suggestions', subNe: 'प्लानरका सुझाव' },
  { id: 'template', icon: '🖼️', en: 'From a template', ne: 'Template बाट', subEn: 'By occasion and size', subNe: 'अवसर र साइज अनुसार' },
  { id: 'carousel', icon: '🎞️', en: 'Carousel', ne: 'क्यारोसेल', subEn: 'Slide by slide', subNe: 'स्लाइड-स्लाइड' },
  { id: 'story', icon: '📱', en: 'Story', ne: 'स्टोरी', subEn: '9:16 quick formats', subNe: '९:१६ छिटो ढाँचा' },
  { id: 'repurpose', icon: '🔁', en: 'Repurpose', ne: 'पुरानो पोस्टबाट', subEn: 'New take on a top post', subNe: 'राम्रो पोस्टको नयाँ रूप' },
]

export function CreateTiles({ color, onOpen }: { color: string; onOpen: (f: CreateFlow) => void }) {
  const { tx, lang } = useLang()
  const soon = tx('Soon', 'छिट्टै')
  return (
    <View style={{ gap: Space.lg }}>
      <View>
        <Text style={styles.section}>{tx('Quick start', 'छिटो सुरु')}</Text>
        <View style={{ flexDirection: 'row', gap: Space.sm }}>
          {QUICK.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => onOpen(t.id)}
              disabled={t.soon}
              accessibilityRole="button"
              accessibilityState={{ disabled: !!t.soon }}
              accessibilityLabel={tx(t.en, t.ne) + (t.soon ? `, ${soon}` : '')}
              style={({ pressed }) => [styles.quick, { backgroundColor: color, opacity: t.soon ? 0.55 : pressed ? 0.9 : 1 }]}>
              <View style={styles.quickIcon}>
                <Text style={{ fontSize: 20 }}>{t.icon}</Text>
              </View>
              <View>
                <Text style={[Type.sm, { color: '#fff', fontWeight: '700' }]} numberOfLines={2}>
                  {tx(t.en, t.ne)}
                </Text>
                <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)' }} numberOfLines={1}>
                  {t.soon ? soon : lang === 'en' ? t.ne : t.en}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <Pressable onPress={() => onOpen('video')} accessibilityRole="button" style={({ pressed }) => [styles.video, pressed && { opacity: 0.85 }]}>
        <View style={styles.videoIcon}>
          <Text style={{ fontSize: 22 }}>🎬</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[Type.body, { fontWeight: '700', color: Colors.ink }]}>
            {tx('From video', 'भिडियोबाट')} <Text style={styles.newTag}> {tx('New', 'नयाँ')} </Text>
          </Text>
          <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Upload a video → AI makes Reels with subtitles. You edit and approve.', 'भिडियो अपलोड → AI ले सबटाइटलसहित रिल बनाउँछ। तपाईं मिलाएर स्वीकृत गर्नुहोस्।')}</Text>
        </View>
        <Text style={{ fontSize: 20, color: Colors.ink2 }}>›</Text>
      </Pressable>

      <View>
        <Text style={styles.section}>{tx('More ways', 'अरू तरिका')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm }}>
          {MORE.map((t) => (
            <Pressable
              key={t.id}
              onPress={() => onOpen(t.id)}
              disabled={t.soon}
              accessibilityRole="button"
              accessibilityState={{ disabled: !!t.soon }}
              accessibilityLabel={tx(t.en, t.ne) + (t.soon ? `, ${soon}` : '')}
              style={({ pressed }) => [styles.more, { opacity: t.soon ? 0.55 : pressed ? 0.85 : 1 }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={styles.moreIcon}>
                  <Text style={{ fontSize: 17 }}>{t.icon}</Text>
                </View>
                {t.soon ? <Text style={styles.soon}>{soon}</Text> : null}
              </View>
              <View>
                <Text style={[Type.sm, { fontWeight: '700', color: Colors.ink }]}>{tx(t.en, t.ne)}</Text>
                <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx(t.subEn ?? '', t.subNe ?? '')}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'center' }]}>
        🛡️ {tx('Nothing goes out without your approval.', 'तपाईंको स्वीकृति बिना केही पनि पोस्ट हुँदैन।')}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  section: { fontSize: 16, fontWeight: '800', color: Colors.ink, marginBottom: Space.sm },
  quick: { flex: 1, height: 112, borderRadius: Radius.xl, padding: Space.md, justifyContent: 'space-between' },
  quickIcon: { width: 40, height: 40, borderRadius: Radius.md, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  more: { width: '48.5%', minHeight: 92, padding: Space.md, gap: Space.sm, borderRadius: Radius.lg, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.line },
  moreIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  video: { flexDirection: 'row', alignItems: 'center', gap: Space.md, padding: Space.md, borderRadius: Radius.lg, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.line },
  videoIcon: { width: 48, height: 48, borderRadius: Radius.md, backgroundColor: Colors.ink, alignItems: 'center', justifyContent: 'center' },
  newTag: { fontSize: 11, fontWeight: '700', color: Colors.primary, backgroundColor: Colors.primarySoft },
  soon: { fontSize: 10.5, fontWeight: '700', color: Colors.ink2, backgroundColor: Colors.neutralSoft, paddingHorizontal: 8, height: 20, lineHeight: 20, borderRadius: 10, overflow: 'hidden' },
})
