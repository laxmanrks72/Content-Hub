// Onboarding step 1/5: business type (sets the mode). Prototype: Onboarding.jsx › BusinessType
import { router } from 'expo-router'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import { StepBar } from '@/components/onboarding-ui'
import { Button, Footer, Screen, Title } from '@/components/ui'
import { BUSINESS_TYPES, MODES } from '@/constants/business'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { useLang } from '@/lib/lang'
import { useOnboarding } from '@/lib/onboarding'

export default function BusinessType() {
  const { lang, tx } = useLang()
  const { signOut } = useAuth()
  const { draft, set } = useOnboarding()

  const sel = BUSINESS_TYPES.find((b) => b.id === draft.type)
  const mode = sel ? MODES[sel.mode] : null

  return (
    <Screen>
      <StepBar step={1} canGoBack={false} />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <Title sub={tx('This sets how the app looks for you. You can change it later.', 'यसले एप कस्तो देखिने तय गर्छ। पछि बदल्न सकिन्छ।')}>
          {tx('What kind of business?', 'कस्तो व्यवसाय हो?')}
        </Title>

        <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel={tx('Business type', 'व्यवसायको प्रकार')}>
          {BUSINESS_TYPES.map((b) => {
            const on = draft.type === b.id
            return (
              <Pressable
                key={b.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                onPress={() => set({ type: b.id })}
                style={[styles.tile, on && styles.tileOn]}>
                <Text style={{ fontSize: 24 }}>{b.emoji}</Text>
                <Text style={[styles.tileText, on && { color: Colors.primary }]}>{b.label[lang]}</Text>
              </Pressable>
            )
          })}
        </View>

        {mode && (
          <View style={styles.mode} accessibilityLiveRegion="polite">
            <View style={[styles.dot, { backgroundColor: mode.color }]} />
            <Text style={[Type.sm, { color: Colors.ink, flex: 1 }]}>
              <Text style={{ fontWeight: '700' }}>{mode.name[lang]}</Text> · {mode.desc[lang]}
            </Text>
          </View>
        )}

        <Footer>
          <Button label={tx('Continue', 'अगाडि बढ्नुहोस्')} disabled={!draft.type} onPress={() => router.push('/onboarding/details')} />
          <Button variant="ghost" label={tx('Sign out', 'साइन आउट')} onPress={signOut} />
        </Footer>
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm },
  tile: {
    width: '31.5%',
    minHeight: 84,
    borderWidth: 2,
    borderColor: Colors.line,
    borderRadius: Radius.lg,
    padding: Space.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tileOn: { borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
  tileText: { fontSize: 12.5, lineHeight: 16, fontWeight: '600', textAlign: 'center', color: Colors.ink },
  mode: { marginTop: Space.md, flexDirection: 'row', alignItems: 'center', gap: Space.md, padding: Space.md, borderRadius: Radius.lg, backgroundColor: Colors.neutralSoft },
  dot: { width: 12, height: 12, borderRadius: 6 },
})
