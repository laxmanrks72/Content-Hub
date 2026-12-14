// How the post will look on Facebook or Instagram (spec §6.4 "Platform preview").
// A simple look-alike of each app's post card, built from the owner's own text and photo.
import { Image } from 'expo-image'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useLang } from '@/lib/lang'
import type { SocialAccount } from '@/lib/social'

export function PlatformPreview({ accounts, text, photo }: { accounts: SocialAccount[]; text: string; photo: string | null }) {
  const { tx } = useLang()
  const platforms = [...new Set(accounts.map((a) => a.platform))]
  const [chosen, setChosen] = useState<'facebook' | 'instagram'>('facebook')
  // Show the photo at its own shape, as both apps do for 1:1 and 4:5.
  const [ratio, setRatio] = useState(1)
  const show = platforms.includes(chosen) ? chosen : platforms[0]
  const acc = accounts.find((a) => a.platform === show)
  if (!acc || (!text.trim() && !photo)) return null

  const avatar = acc.picture_url ? (
    <Image source={{ uri: acc.picture_url }} style={styles.avatar} />
  ) : (
    <View style={[styles.avatar, { backgroundColor: Colors.primarySoft }]} />
  )

  return (
    <View style={{ gap: Space.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={[Type.sm, { fontWeight: '700', color: Colors.ink }]}>{tx('Preview', 'झलक')}</Text>
        {platforms.length > 1 ? (
          <View style={styles.segmented}>
            {platforms.map((p) => (
              <Pressable key={p} onPress={() => setChosen(p)} accessibilityRole="tab" accessibilityState={{ selected: show === p }} style={[styles.seg, show === p && styles.segOn]}>
                <Text style={[Type.xs, { fontWeight: '700', color: show === p ? Colors.ink : Colors.ink2 }]}>{p === 'facebook' ? 'Facebook' : 'Instagram'}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.card}>
        <View style={styles.head}>
          {avatar}
          <View style={{ flex: 1 }}>
            <Text style={[Type.sm, { fontWeight: '700', color: '#050505' }]} numberOfLines={1}>
              {show === 'instagram' ? (acc.username ?? acc.name) : acc.name}
            </Text>
            {show === 'facebook' ? <Text style={{ fontSize: 11, color: '#65676B' }}>{tx('Just now · 🌐', 'भर्खरै · 🌐')}</Text> : null}
          </View>
          <Text style={{ color: '#65676B', fontSize: 18 }}>···</Text>
        </View>

        {show === 'facebook' && text.trim() ? (
          <Text style={[Type.sm, styles.fbText]} numberOfLines={6}>
            {text.trim()}
          </Text>
        ) : null}

        {photo ? (
          <Image
            source={{ uri: photo }}
            style={{ width: '100%', aspectRatio: Math.max(ratio, 0.8) }}
            contentFit="cover"
            onLoad={(e) => e.source.width && e.source.height && setRatio(e.source.width / e.source.height)}
          />
        ) : null}

        {show === 'facebook' ? (
          <View style={styles.fbBar}>
            {[tx('👍 Like', '👍 लाइक'), tx('💬 Comment', '💬 कमेन्ट'), tx('↗ Share', '↗ सेयर')].map((x) => (
              <Text key={x} style={{ fontSize: 12, color: '#65676B', fontWeight: '600' }}>
                {x}
              </Text>
            ))}
          </View>
        ) : (
          <View style={{ padding: Space.md, gap: 6 }}>
            <Text style={{ fontSize: 18, letterSpacing: 6 }}>♡ 💬 ➤</Text>
            {text.trim() ? (
              <Text style={[Type.sm, { color: '#050505' }]} numberOfLines={3}>
                <Text style={{ fontWeight: '700' }}>{acc.username ?? acc.name} </Text>
                {text.trim()}
              </Text>
            ) : null}
            {!photo ? <Text style={[Type.xs, { color: Colors.danger }]}>{tx('Instagram needs a photo.', 'Instagram मा फोटो चाहिन्छ।')}</Text> : null}
          </View>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#FFFFFF', borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.line, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: Space.sm, padding: Space.md },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  fbText: { color: '#050505', paddingHorizontal: Space.md, paddingBottom: Space.sm },
  fbBar: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#E4E6EB' },
  segmented: { flexDirection: 'row', padding: 3, gap: 3, backgroundColor: Colors.neutralSoft, borderRadius: 10 },
  seg: { paddingHorizontal: 10, height: 30, borderRadius: 8, justifyContent: 'center' },
  segOn: { backgroundColor: Colors.surface },
})
