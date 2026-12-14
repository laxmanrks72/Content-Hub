// A simple 4:5 sample post in the business's colours, so people can see the brand kit.
// The real post images (templates per sector) come in week 9.
import { StyleSheet, Text, View } from 'react-native'

import { initials } from '@/lib/onboarding'

type Props = { name: string; colors: [string, string, string]; headline: string; sub?: string; width?: number }

export function PostPreview({ name, colors: [main, accent, bg], headline, sub, width = 200 }: Props) {
  const height = (width * 5) / 4
  return (
    <View style={[styles.post, { width, height, backgroundColor: bg }]} accessibilityLabel={`${headline}. ${sub ?? ''}`}>
      <View style={[styles.top, { backgroundColor: main }]}>
        <View style={[styles.logo, { backgroundColor: accent }]}>
          <Text style={{ color: main, fontWeight: '800', fontSize: 12 }}>{initials(name)}</Text>
        </View>
        <Text style={styles.name} numberOfLines={1}>
          {name || ' '}
        </Text>
      </View>
      <View style={{ flex: 1, padding: 14, justifyContent: 'center' }}>
        <Text style={[styles.headline, { color: main }]}>{headline}</Text>
        {sub ? <Text style={[styles.sub, { color: main }]}>{sub}</Text> : null}
      </View>
      <View style={[styles.cta, { backgroundColor: accent }]}>
        <Text style={{ color: main, fontWeight: '800', fontSize: 11 }}>Messenger</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  post: { borderRadius: 12, overflow: 'hidden', alignSelf: 'center', elevation: 2 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10 },
  logo: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  name: { color: '#fff', fontWeight: '700', fontSize: 12, flex: 1 },
  headline: { fontSize: 20, lineHeight: 28, fontWeight: '800' },
  sub: { fontSize: 12, marginTop: 6, opacity: 0.8 },
  cta: { margin: 12, marginTop: 0, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
})
