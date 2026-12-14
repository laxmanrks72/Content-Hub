// Onboarding step 3/5: brand colours and tone. Prototype: › BrandKit
// Logo upload (Supabase Storage) and "learn from your Facebook page" come with weeks 4–5.
import { router } from 'expo-router'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'

import { Chip, Section, StepBar } from '@/components/onboarding-ui'
import { PostPreview } from '@/components/post-preview'
import { Button, Footer, Screen, Title } from '@/components/ui'
import { PALETTES, type Tone } from '@/constants/nepal'
import { Colors, Radius, Space } from '@/constants/theme'
import { useLang } from '@/lib/lang'
import { useOnboarding } from '@/lib/onboarding'

export default function Brand() {
  const { tx, num } = useLang()
  const { draft, set } = useOnboarding()

  const headline =
    draft.tone === 'formal'
      ? tx('Our Dashain offer', 'हाम्रो दशैँ अफर')
      : draft.tone === 'fun'
        ? tx('Dashain is here!', 'दशैँ आयो, रमाइलो गरौँ!')
        : tx('Celebrate Dashain with us', 'दशैँमा हामीसँगै')

  const tones: [Tone, string][] = [
    ['friendly', tx('Friendly', 'मिलनसार')],
    ['formal', tx('Formal', 'औपचारिक')],
    ['fun', tx('Fun', 'रमाइलो')],
  ]

  return (
    <Screen>
      <StepBar step={3} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, gap: Space.md }} showsVerticalScrollIndicator={false}>
        <Title sub={tx('Pick colours and how your posts should sound. You can change these later in Hub.', 'रङ र पोस्ट बोल्ने शैली छान्नुहोस्। पछि हबमा बदल्न सकिन्छ।')}>
          {tx('Your brand kit', 'तपाईंको ब्रान्ड किट')}
        </Title>

        <Section title={tx('Colours', 'रङ')}>
          <View style={{ flexDirection: 'row', gap: Space.sm }} accessibilityRole="radiogroup" accessibilityLabel={tx('Colour set', 'रङ सेट')}>
            {PALETTES.map((p, i) => (
              <Pressable
                key={p[0]}
                accessibilityRole="radio"
                accessibilityState={{ checked: draft.palette === i }}
                accessibilityLabel={tx(`Colour set ${i + 1}`, `रङ सेट ${num(i + 1)}`)}
                onPress={() => set({ palette: i })}
                style={[styles.swatch, { borderColor: draft.palette === i ? Colors.primary : Colors.line }]}>
                {p.map((c) => (
                  <View key={c} style={{ flex: 1, backgroundColor: c }} />
                ))}
              </Pressable>
            ))}
          </View>
        </Section>

        <Section title={tx('Tone', 'बोल्ने शैली')}>
          <View style={{ flexDirection: 'row', gap: 6 }} accessibilityRole="radiogroup">
            {tones.map(([id, label]) => (
              <Chip key={id} label={label} on={draft.tone === id} onPress={() => set({ tone: id })} />
            ))}
          </View>
        </Section>

        <PostPreview name={draft.name} colors={PALETTES[draft.palette]} headline={headline} sub={tx('Sample post', 'नमुना पोस्ट')} />

        <Footer>
          <Button label={tx('Looks good', 'ठिक छ')} onPress={() => router.push('/onboarding/rhythm')} />
        </Footer>
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  swatch: { flex: 1, height: 44, borderRadius: Radius.md, borderWidth: 2, overflow: 'hidden', flexDirection: 'row' },
})
