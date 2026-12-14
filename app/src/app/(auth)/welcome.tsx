// Onboarding step 1: welcome + language (prototype: Onboarding.jsx › Welcome)
import { router } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { Button, Footer, Screen } from '@/components/ui'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useLang, type Lang } from '@/lib/lang'
import { isSupabaseConfigured } from '@/lib/supabase'

export default function Welcome() {
  const { lang, setLang, tx } = useLang()

  return (
    <Screen>
      <View style={styles.langRow} accessibilityRole="radiogroup" accessibilityLabel="Language / भाषा">
        {(
          [
            ['ne', 'नेपाली'],
            ['en', 'English'],
          ] as [Lang, string][]
        ).map(([id, label]) => (
          <Pressable
            key={id}
            accessibilityRole="radio"
            accessibilityState={{ checked: lang === id }}
            onPress={() => setLang(id)}
            style={[styles.langBtn, lang === id && styles.langOn]}>
            <Text style={[Type.sm, { fontWeight: '600', color: lang === id ? Colors.ink : Colors.ink2 }]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.hero}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>CH</Text>
        </View>
        <Text style={styles.headNe}>तपाईंको व्यवसायको पोस्ट, हामी बनाउँछौँ।</Text>
        <Text style={styles.headEn}>Posts for your business, made for you. You just approve.</Text>
        <View style={{ gap: 10, marginTop: Space.sm }}>
          {[
            tx('Photo, a line or your voice is enough', 'फोटो, एक लाइन वा आवाज भए पुग्छ'),
            tx('Nepali and English captions', 'नेपाली र अंग्रेजी क्याप्सन'),
            tx('Facebook and Instagram', 'Facebook र Instagram'),
          ].map((x) => (
            <Text key={x} style={[Type.body, { color: Colors.ink }]}>
              <Text style={{ color: Colors.success, fontWeight: '800' }}>✓ </Text>
              {x}
            </Text>
          ))}
        </View>
      </View>

      {!isSupabaseConfigured && (
        <Text style={styles.devNote}>
          {tx(
            'Developer note: app/.env is missing the Supabase keys, so sign-in will not work yet.',
            'Developer note: app/.env मा Supabase key छैन, त्यसैले login अझै चल्दैन।',
          )}
        </Text>
      )}

      <Footer>
        <Button label={tx('Get started', 'सुरु गर्नुहोस्')} onPress={() => router.push('/sign-in')} />
        <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'center' }]}>
          {tx('Nothing goes out without your approval', 'तपाईंको स्वीकृति बिना केही पनि जाँदैन')}
        </Text>
      </Footer>
    </Screen>
  )
}

const styles = StyleSheet.create({
  langRow: { flexDirection: 'row', alignSelf: 'flex-end', marginTop: Space.md, padding: 4, gap: 4, backgroundColor: Colors.neutralSoft, borderRadius: Radius.md },
  langBtn: { height: 36, paddingHorizontal: Space.md, borderRadius: Radius.sm, justifyContent: 'center' },
  langOn: { backgroundColor: Colors.surface, elevation: 1 },
  hero: { flex: 1, justifyContent: 'center', gap: Space.lg },
  logo: { width: 64, height: 64, borderRadius: Radius.lg, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: '#fff', fontWeight: '800', fontSize: 22 },
  headNe: { fontSize: 30, lineHeight: 42, fontWeight: '800', color: Colors.ink },
  headEn: { fontSize: 19, lineHeight: 25, fontWeight: '700', color: Colors.ink2 },
  devNote: { ...Type.xs, color: Colors.warn, backgroundColor: Colors.warnSoft, padding: Space.sm, borderRadius: Radius.sm },
})
