// Pieces shared by the onboarding screens: step bar with back button, chips, labelled inputs.
import { router } from 'expo-router'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native'

import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useLang } from '@/lib/lang'

/** Steps shown in the bar. Connecting pages (step 5) arrives in weeks 4–5. */
export const ONBOARDING_STEPS = 5

export function StepBar({ step, canGoBack = true }: { step: number; canGoBack?: boolean }) {
  const { tx, num } = useLang()
  return (
    <View style={styles.bar}>
      {canGoBack ? (
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={tx('Back', 'पछाडि')} style={styles.back}>
          <Text style={{ fontSize: 22, color: Colors.ink }}>←</Text>
        </Pressable>
      ) : (
        <View style={styles.back} />
      )}
      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityLabel={tx(`Step ${step} of ${ONBOARDING_STEPS}`, `${num(ONBOARDING_STEPS)} मध्ये ${num(step)} चरण`)}
        accessibilityValue={{ min: 1, max: ONBOARDING_STEPS, now: step }}>
        <View style={[styles.fill, { width: `${(step / ONBOARDING_STEPS) * 100}%` }]} />
      </View>
      <Text style={[Type.xs, { color: Colors.ink2, width: 34, textAlign: 'right' }]}>
        {num(step)}/{num(ONBOARDING_STEPS)}
      </Text>
    </View>
  )
}

export function Chip({ label, on, onPress, role = 'radio' }: { label: string; on: boolean; onPress: () => void; role?: 'radio' | 'checkbox' }) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={[styles.chip, on && styles.chipOn]}>
      <Text style={[Type.sm, { fontWeight: '600', color: on ? Colors.primary : Colors.ink }]}>{label}</Text>
    </Pressable>
  )
}

export function Field({ label, id, ...input }: TextInputProps & { label: string; id: string }) {
  return (
    <View>
      <Text nativeID={id} style={[Type.sm, styles.label]}>
        {label}
      </Text>
      <TextInput accessibilityLabelledBy={id} placeholderTextColor={Colors.ink2} {...input} style={[styles.input, input.multiline && styles.multi, input.style]} />
    </View>
  )
}

export function Section({ title, children, right }: { title: string; children: ReactNode; right?: ReactNode }) {
  return (
    <View style={styles.card}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Space.sm }}>
        <Text style={[Type.body, { fontWeight: '700', color: Colors.ink, flex: 1 }]}>{title}</Text>
        {right}
      </View>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: Space.sm, paddingTop: Space.xs, paddingBottom: Space.sm },
  back: { width: 44, height: 44, justifyContent: 'center' },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: Colors.neutralSoft, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 3 },
  chip: { height: 40, minWidth: 44, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: Colors.line, alignItems: 'center', justifyContent: 'center' },
  chipOn: { borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
  label: { fontWeight: '600', color: Colors.ink, marginBottom: 6 },
  input: { height: 48, borderWidth: 1, borderColor: Colors.line, borderRadius: Radius.md, paddingHorizontal: Space.md, fontSize: 15, color: Colors.ink, backgroundColor: Colors.surface },
  multi: { height: 72, paddingTop: Space.sm, textAlignVertical: 'top' },
  card: { borderWidth: 1, borderColor: Colors.line, borderRadius: Radius.lg, padding: Space.md, backgroundColor: Colors.surface },
})
