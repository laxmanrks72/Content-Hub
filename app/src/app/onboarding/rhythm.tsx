// Onboarding step 4/5: how often to post, which days, how to approve. Prototype: › Rhythm
import { router } from 'expo-router'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import { Chip, StepBar } from '@/components/onboarding-ui'
import { Button, Footer, Screen, Title } from '@/components/ui'
import { WEEK_DAYS } from '@/constants/nepal'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useLang } from '@/lib/lang'
import { useOnboarding, type Draft } from '@/lib/onboarding'

export default function Rhythm() {
  const { lang, tx, num } = useLang()
  const { draft, set } = useOnboarding()

  const toggleDay = (id: string) => set({ days: draft.days.includes(id) ? draft.days.filter((d) => d !== id) : [...draft.days, id] })

  const approvals: [Draft['approval'], string, string][] = [
    ['each', tx('Approve each post', 'हरेक पोस्ट स्वीकृत गर्ने'), tx('A notification for every post', 'हरेक पोस्टको सूचना')],
    ['weekly', tx('Approve the week in one go', 'हप्ताभरिको एकैपटक'), tx('Sunday morning, all posts together', 'आइतबार बिहान, सबै पोस्ट सँगै')],
  ]

  return (
    <Screen>
      <StepBar step={4} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, gap: Space.lg }} showsVerticalScrollIndicator={false}>
        <Title>{tx('How often should we post?', 'कति पटक पोस्ट गर्ने?')}</Title>

        <View>
          <Text style={[Type.sm, styles.label]}>{tx('Posts a week', 'हप्तामा पोस्ट')}</Text>
          <View style={{ flexDirection: 'row', gap: Space.sm }} accessibilityRole="radiogroup">
            {([3, 5, 7] as const).map((n) => {
              const on = draft.perWeek === n
              return (
                <Pressable key={n} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => set({ perWeek: n })} style={[styles.big, on && styles.on]}>
                  <Text style={{ fontSize: 22, fontWeight: '800', color: on ? Colors.primary : Colors.ink }}>{num(n)}</Text>
                  {n === 5 && <Text style={{ fontSize: 10.5, fontWeight: '600', color: Colors.success }}>{tx('Most chosen', 'धेरैले रोजेको')}</Text>}
                </Pressable>
              )
            })}
          </View>
        </View>

        <View>
          <Text style={[Type.sm, styles.label]}>{tx('Best days for you', 'तपाईंका राम्रा दिन')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {WEEK_DAYS.map((d) => (
              <Chip key={d.id} role="checkbox" label={d[lang]} on={draft.days.includes(d.id)} onPress={() => toggleDay(d.id)} />
            ))}
          </View>
          <Text style={[Type.xs, { color: Colors.ink2, marginTop: 6 }]}>{tx('We also pick the best time on each day.', 'हरेक दिनको राम्रो समय पनि हामी छान्छौँ।')}</Text>
        </View>

        <View accessibilityRole="radiogroup">
          <Text style={[Type.sm, styles.label]}>{tx('How do you want to approve?', 'कसरी स्वीकृत गर्ने?')}</Text>
          {approvals.map(([id, title, sub]) => {
            const on = draft.approval === id
            return (
              <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => set({ approval: id })} style={[styles.option, on && styles.on]}>
                <View style={[styles.radio, on && { borderColor: Colors.primary }]}>{on && <View style={styles.radioDot} />}</View>
                <View style={{ flex: 1 }}>
                  <Text style={[Type.body, { fontWeight: '700', color: Colors.ink }]}>{title}</Text>
                  <Text style={[Type.xs, { color: Colors.ink2 }]}>{sub}</Text>
                </View>
              </Pressable>
            )
          })}
        </View>

        <Footer>
          <Button label={tx('Continue', 'अगाडि बढ्नुहोस्')} disabled={!draft.days.length} onPress={() => router.push('/onboarding/ready')} />
        </Footer>
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  label: { fontWeight: '600', color: Colors.ink, marginBottom: Space.sm },
  big: { flex: 1, height: 64, borderRadius: Radius.lg, borderWidth: 2, borderColor: Colors.line, alignItems: 'center', justifyContent: 'center' },
  on: { borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
  option: { flexDirection: 'row', alignItems: 'center', gap: Space.md, borderWidth: 2, borderColor: Colors.line, borderRadius: Radius.lg, padding: Space.md, marginBottom: Space.sm },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: Colors.ink2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: Colors.primary },
})
