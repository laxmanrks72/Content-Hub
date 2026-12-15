// Small shared building blocks, styled like the prototype.
import type { ReactNode } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type PressableProps, type ViewStyle } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Colors, Radius, Space, Type } from '@/constants/theme'

export function Screen({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={[styles.screen, style]}>{children}</View>
    </SafeAreaView>
  )
}

export function Title({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <View style={{ paddingTop: Space.sm, paddingBottom: Space.lg }}>
      <Text style={[Type.h1, { color: Colors.ink }]} accessibilityRole="header">
        {children}
      </Text>
      {sub ? <Text style={[Type.body, { color: Colors.ink2, marginTop: 6 }]}>{sub}</Text> : null}
    </View>
  )
}

type ButtonProps = Omit<PressableProps, 'children'> & {
  label: string
  variant?: 'primary' | 'secondary' | 'ghost'
  loading?: boolean
}

export function Button({ label, variant = 'primary', loading, disabled, style, ...rest }: ButtonProps) {
  const off = disabled || loading
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      style={(state) => [
        styles.btn,
        variant === 'primary' && styles.btnPrimary,
        variant === 'secondary' && styles.btnSecondary,
        variant === 'ghost' && styles.btnGhost,
        off && { opacity: 0.45 },
        state.pressed && { opacity: 0.85 },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#fff' : Colors.primary} />
      ) : (
        <Text style={[styles.btnText, { color: variant === 'primary' ? '#fff' : Colors.primary }]}>{label}</Text>
      )}
    </Pressable>
  )
}

export function Footer({ children }: { children: ReactNode }) {
  return <View style={styles.footer}>{children}</View>
}

export function ErrorText({ children }: { children?: string | null }) {
  if (!children) return null
  return (
    <Text accessibilityLiveRegion="polite" style={[Type.sm, styles.error]}>
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  screen: { flex: 1, paddingHorizontal: Space.xl, paddingBottom: Space.xl },
  btn: { height: 52, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Space.lg },
  btnPrimary: { backgroundColor: Colors.primary },
  btnSecondary: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.line },
  btnGhost: { backgroundColor: 'transparent', height: 44 },
  btnText: { fontSize: 16, fontWeight: '700', includeFontPadding: false, textAlignVertical: 'center' },
  footer: { marginTop: 'auto', paddingTop: Space.lg, gap: Space.sm },
  error: { color: Colors.danger, backgroundColor: Colors.dangerSoft, padding: Space.md, borderRadius: Radius.sm, marginTop: Space.md },
})
