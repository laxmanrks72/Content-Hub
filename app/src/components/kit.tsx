// The prototype's shared parts (prototype/src/components/ui.jsx) for React Native:
// icons, chips, cards, avatars, post thumbnails, segmented control, bottom sheet, toast.
import Feather from '@expo/vector-icons/Feather'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'
import { router } from 'expo-router'
import type { ReactNode } from 'react'
import {
  ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View,
  type StyleProp, type TextStyle, type ViewStyle,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { Colors, Radius, Space, Type } from '@/constants/theme'
import type { Biz, L } from '@/lib/demo-data'
import { useDemo } from '@/lib/demo'
import { useLang } from '@/lib/lang'

/* ---------- language helpers ---------- */
export function useT() {
  const { lang, tx, num } = useLang()
  return { lang, tx, num, t: (o: L) => o[lang] }
}

/* ---------- Icon: Feather (lucide's parent set); "mc:name" for MaterialCommunityIcons ---------- */
export function Icon({ name, size = 20, color = Colors.ink, style }: { name: string; size?: number; color?: string; style?: StyleProp<TextStyle> }) {
  if (name.startsWith('mc:')) return <MaterialCommunityIcons name={name.slice(3) as never} size={size} color={color} style={style} />
  return <Feather name={name as never} size={size} color={color} style={style} />
}

/* ---------- Button ---------- */
type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
const BTN_BG: Record<BtnVariant, string> = { primary: Colors.primary, secondary: Colors.surface, ghost: 'transparent', danger: Colors.danger, success: Colors.success }
const BTN_FG: Record<BtnVariant, string> = { primary: '#fff', secondary: Colors.ink, ghost: Colors.primary, danger: '#fff', success: '#fff' }

export function Btn({
  label, onPress, variant = 'primary', size = 'md', icon, loading, disabled, style, color,
}: {
  label: string; onPress?: () => void; variant?: BtnVariant; size?: 'md' | 'compact' | 'lg'; icon?: string
  loading?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle>; color?: string
}) {
  const off = disabled || loading
  const fg = BTN_FG[variant]
  const h = size === 'lg' ? 56 : 46
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: h, borderRadius: size === 'lg' ? 14 : Radius.md, paddingHorizontal: size === 'compact' ? 12 : 16,
          backgroundColor: color ?? BTN_BG[variant], flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
        },
        variant === 'secondary' && { borderWidth: 1, borderColor: Colors.line },
        off && { opacity: 0.45 },
        pressed && { opacity: 0.85 },
        style,
      ]}>
      {loading ? <ActivityIndicator color={fg} /> : icon ? <Icon name={icon} size={size === 'lg' ? 22 : 17} color={fg} /> : null}
      <Text style={[s.tight, { color: fg, fontSize: size === 'lg' ? 18 : size === 'compact' ? 13.5 : 15, fontWeight: '700' }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  )
}

export function IconBtn({ icon, label, onPress, dot, color = Colors.ink }: { icon: string; label: string; onPress?: () => void; dot?: boolean; color?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4} style={({ pressed }) => [s.iconBtn, pressed && { backgroundColor: Colors.neutralSoft }]}>
      <Icon name={icon} size={22} color={color} />
      {dot ? <View style={s.dot} /> : null}
    </Pressable>
  )
}

/* ---------- Chips ---------- */
export type Tone = 'waiting' | 'needsYou' | 'approved' | 'posted' | 'drafting' | 'neutral' | 'brand' | 'danger'
const TONE: Record<Tone, [string, string]> = {
  waiting: [Colors.warnSoft, Colors.warn], needsYou: [Colors.warnSoft, Colors.warn], approved: [Colors.successSoft, Colors.success],
  posted: [Colors.primarySoft, Colors.primary], drafting: [Colors.primarySoft, Colors.primary], neutral: [Colors.neutralSoft, Colors.ink2],
  brand: [Colors.dangerSoft, '#9B2C5E'], danger: [Colors.dangerSoft, Colors.danger],
}
export function Chip({ tone = 'neutral', icon, children, style }: { tone?: Tone; icon?: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const [bg, fg] = TONE[tone]
  return (
    <View style={s.row}>
    <View style={[s.chip, { backgroundColor: bg }, style]}>
      {icon ? <Icon name={icon} size={12} color={fg} /> : null}
      <Text style={[s.tight, { fontSize: 11.5, fontWeight: '700', color: fg }]} numberOfLines={1}>
        {children}
      </Text>
    </View>
    </View>
  )
}

export function SampleChip({ light }: { light?: boolean }) {
  const { tx } = useT()
  return light ? (
    <View style={{ paddingHorizontal: 8, height: 20, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center' }}>
      <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#fff' }}>{tx('Sample data', 'नमुना डाटा')}</Text>
    </View>
  ) : (
    <Chip tone="neutral">{tx('Sample data', 'नमुना डाटा')}</Chip>
  )
}

export function BizTag({ biz }: { biz: Biz }) {
  const { t } = useT()
  return (
    <View style={s.bizTag}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: biz.color }} />
      <Text style={{ fontSize: 11.5, fontWeight: '700', color: Colors.ink, maxWidth: 160 }} numberOfLines={1}>
        {t(biz.name)}
      </Text>
    </View>
  )
}

export function PlatformBadge({ p }: { p: string }) {
  const names: Record<string, string> = { FB: 'Facebook', IG: 'Instagram', TT: 'TikTok', YT: 'YouTube', Viber: 'Viber', WA: 'WhatsApp' }
  return (
    <View style={s.pBadge} accessibilityLabel={names[p] ?? p}>
      <Text style={{ fontSize: 10, fontWeight: '800', color: Colors.ink2 }}>{p}</Text>
    </View>
  )
}

/* ---------- Card ---------- */
export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress)
    return (
      <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.card, style, pressed && { backgroundColor: '#FBFCFD' }]}>
        {children}
      </Pressable>
    )
  return <View style={[s.card, style]}>{children}</View>
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: Colors.line }} />
}

/* ---------- Avatar (business colour lives here) ---------- */
export function Avatar({ biz, size = 40, all }: { biz?: Biz | null; size?: number; all?: boolean }) {
  if (all || !biz)
    return (
      <View style={[s.avatar, { width: size, height: size, backgroundColor: Colors.ink }]}>
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: size * 0.32 }}>All</Text>
      </View>
    )
  return (
    <View style={[s.avatar, { width: size, height: size, backgroundColor: biz.color }]}>
      <Text style={{ color: biz.accent, fontWeight: '800', fontSize: size * 0.36 }}>{biz.initials}</Text>
    </View>
  )
}

/* ---------- Post thumbnail (mini render in the business's own colours) ---------- */
export function PostThumb({ biz, headline, format, size = 72 }: { biz: Biz; headline: string; format?: string; size?: number }) {
  const isReel = /Reel|रिल|Story|स्टोरी|9:16/.test(format ?? '')
  const isCarousel = /Carousel|क्यारोसेल/.test(format ?? '')
  const w = isReel ? size * 0.66 : size
  return (
    <View style={{ width: size, height: size }}>
      {isCarousel ? <View style={[StyleSheet.absoluteFill, { borderRadius: 8, backgroundColor: biz.accent, opacity: 0.55, transform: [{ translateX: 5 }, { translateY: -4 }] }]} /> : null}
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: (size - w) / 2, width: w, borderRadius: 8, backgroundColor: biz.color, padding: 6, justifyContent: 'space-between', overflow: 'hidden' }}>
        <View style={{ height: 5, width: 22, borderRadius: 3, backgroundColor: biz.accent }} />
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: Math.max(8, size / 8.5), lineHeight: Math.max(9, size / 8) }} numberOfLines={4}>
          {headline}
        </Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 7, fontWeight: '800', color: biz.accent }}>{biz.initials}</Text>
          {isReel ? <Icon name="play" size={8} color="rgba(255,255,255,0.85)" /> : null}
        </View>
      </View>
    </View>
  )
}

/* ---------- Segmented control ---------- */
export function Segmented<T extends string | number>({
  options, value, onChange,
}: { options: { id: T; label: string; count?: number | null; sub?: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={s.seg} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.id === value
        return (
          <Pressable key={String(o.id)} onPress={() => onChange(o.id)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[s.segBtn, on && s.segOn]}>
            <Text style={[s.tight, { fontSize: 13, fontWeight: '700', color: on ? Colors.ink : Colors.ink2 }]} numberOfLines={1}>
              {o.label}
            </Text>
            {o.sub ? <Text style={{ fontSize: 10.5, fontWeight: '700', color: Colors.success }}>{o.sub}</Text> : null}
            {o.count != null ? (
              <Text style={[s.count, on ? { backgroundColor: Colors.primary, color: '#fff' } : { backgroundColor: Colors.surface, color: Colors.ink2 }]}>{o.count}</Text>
            ) : null}
          </Pressable>
        )
      })}
    </View>
  )
}

/** Pills that scroll sideways (filters, quick fixes). */
export function Pill({ label, on, onPress, icon, dark }: { label: string; on?: boolean; onPress?: () => void; icon?: string; dark?: boolean }) {
  const onBg = dark ? Colors.ink : Colors.primarySoft
  const onFg = dark ? '#fff' : Colors.primary
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      style={[s.pill, on ? { backgroundColor: onBg, borderColor: dark ? Colors.ink : Colors.primary } : null]}>
      {icon ? <Icon name={icon} size={14} color={on ? onFg : Colors.primary} /> : null}
      <Text style={[s.tight, { fontSize: 13, fontWeight: '700', color: on ? onFg : Colors.ink }]}>{label}</Text>
    </Pressable>
  )
}

/* ---------- Bottom sheet ---------- */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const insets = useSafeAreaInsets()
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={s.backdrop} onPress={onClose} accessibilityLabel="Close" />
        <View style={[s.sheet, { paddingBottom: Math.max(insets.bottom, 12) + 12 }]}>
          <View style={{ alignItems: 'center', paddingTop: 10 }}>
            <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.line }} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: Space.xl, paddingTop: 6 }}>
            <Text style={[Type.h2, { flex: 1, color: Colors.ink }]} numberOfLines={2} accessibilityRole="header">
              {title}
            </Text>
            <IconBtn icon="x" label="Close" onPress={onClose} />
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: Space.xl, paddingTop: Space.sm }} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

/* ---------- Toast (one for the whole app, from the demo store) ---------- */
export function ToastHost() {
  const { toast, hideToast } = useDemo()
  const { tx } = useT()
  const insets = useSafeAreaInsets()
  if (!toast) return null
  const action = toast.undo ? tx('Undo', 'फिर्ता') : toast.action
  return (
    <View pointerEvents="box-none" style={[s.toastWrap, { bottom: insets.bottom + 92 }]}>
      <View style={[s.toast, toast.success && { backgroundColor: Colors.success }]} accessibilityLiveRegion="polite">
        <Icon name={toast.undo ? 'check-circle' : 'check'} size={18} color="#fff" />
        <Text style={{ flex: 1, color: '#fff', fontSize: 13.5, paddingVertical: 10 }}>{toast.text}</Text>
        {action ? (
          <Pressable onPress={toast.undo ?? toast.onAction} accessibilityRole="button" style={{ height: 40, paddingHorizontal: 12, justifyContent: 'center' }}>
            <Text style={{ color: '#AFC0FF', fontWeight: '700' }}>{action}</Text>
          </Pressable>
        ) : (
          <Pressable onPress={hideToast} accessibilityLabel="Close" style={{ height: 40, width: 36, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="x" size={16} color="rgba(255,255,255,0.7)" />
          </Pressable>
        )}
      </View>
    </View>
  )
}

/* ---------- Empty state ---------- */
export function EmptyState({ icon, title, body, action, tone = 'success' }: { icon: string; title: string; body?: string; action?: ReactNode; tone?: 'success' | 'neutral' | 'primary' }) {
  const bg = tone === 'success' ? Colors.successSoft : tone === 'primary' ? Colors.primarySoft : Colors.neutralSoft
  const fg = tone === 'success' ? Colors.success : tone === 'primary' ? Colors.primary : Colors.ink2
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: 24, paddingVertical: 28, gap: 10 }}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={30} color={fg} />
      </View>
      <Text style={[Type.h2, { color: Colors.ink, textAlign: 'center' }]}>{title}</Text>
      {body ? <Text style={[Type.sm, { color: Colors.ink2, textAlign: 'center', maxWidth: 270 }]}>{body}</Text> : null}
      {action}
    </View>
  )
}

/* ---------- Full-screen page shell: header with back, title, right side ---------- */
export function Page({
  title, sub, right, children, footer, onBack, scroll = true, left, nav,
}: {
  title: string; sub?: string; right?: ReactNode; children: ReactNode; footer?: ReactNode; onBack?: () => void; scroll?: boolean; left?: ReactNode; nav?: ReactNode
}) {
  const insets = useSafeAreaInsets()
  const { tx } = useT()
  const { offline } = useDemo()
  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg, paddingTop: insets.top }}>
      <View style={s.header}>
        <IconBtn icon="arrow-left" label={tx('Back', 'पछाडि')} onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/home')))} />
        {left}
        <View style={{ flex: 1, minWidth: 0 }}>
          {sub ? (
            <Text style={[Type.xs, { color: Colors.ink2 }]} numberOfLines={1}>
              {sub}
            </Text>
          ) : null}
          <Text style={{ fontSize: sub ? 16 : 19, fontWeight: '800', color: Colors.ink }} numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
        </View>
        {right}
      </View>
      {offline ? <OfflineBar /> : null}
      {scroll ? (
        <ScrollView contentContainerStyle={{ padding: Space.lg, gap: Space.lg, paddingBottom: Space.xxl + (footer || nav ? 0 : insets.bottom) }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>{children}</View>
      )}
      {footer ? <View style={[s.footer, { paddingBottom: Math.max(insets.bottom, 10) + 8 }]}>{footer}</View> : null}
      {nav}
    </View>
  )
}

/** Bottom navbar for a mode's own screens (Small business, Creator, Big business, Political figure). */
export function BottomNav<T extends string>({ items, value, onChange, accent = Colors.primary }: { items: { id: T; icon: string; label: string }[]; value: T; onChange: (v: T) => void; accent?: string }) {
  const insets = useSafeAreaInsets()
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: Colors.surface, borderTopWidth: 1, borderColor: Colors.line, paddingBottom: insets.bottom }}>
      {items.map((it) => {
        const on = it.id === value
        return (
          <Pressable key={it.id} onPress={() => onChange(it.id)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ flex: 1, height: 66, alignItems: 'center', justifyContent: 'center', gap: 3 }}>
            <View style={{ paddingHorizontal: 16, paddingVertical: 3, borderRadius: 14, backgroundColor: on ? Colors.primarySoft : 'transparent' }}>
              <Icon name={it.icon} size={22} color={on ? accent : Colors.ink2} />
            </View>
            <Text style={[s.tight, { fontSize: 11.5, fontWeight: on ? '800' : '600', color: on ? accent : Colors.ink2 }]} numberOfLines={1}>{it.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export function OfflineBar({ text }: { text?: string }) {
  const { tx } = useT()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: Colors.ink }}>
      <Icon name="wifi-off" size={16} color="#fff" />
      <Text style={{ color: '#fff', fontSize: 13, flex: 1 }}>
        {text ?? tx('You are offline. Showing saved posts; approvals send when you are back.', 'इन्टरनेट छैन। सेभ भएका पोस्ट देखाउँदै; इन्टरनेट आएपछि पठाइन्छ।')}
      </Text>
    </View>
  )
}

export function H2({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Space.sm }}>
      <Text style={{ fontSize: 16, fontWeight: '800', color: Colors.ink }} accessibilityRole="header">
        {children}
      </Text>
      {right}
    </View>
  )
}

/** Round icon tile used in rows (notifications, packs, settings). */
export function IconTile({ name, bg = Colors.primarySoft, fg = Colors.primary, size = 40 }: { name: string; bg?: string; fg?: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: 12, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={size * 0.5} color={fg} />
    </View>
  )
}

/** Small outlined link button for page headers (Calendar, Market, Ideas). */
export function HeadLink({ icon, label, onPress }: { icon: string; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ height: 40, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.surface, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Icon name={icon} size={16} color={Colors.primary} />
      <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{label}</Text>
    </Pressable>
  )
}

/** Soft warning line (offline etc.). */
export function Note({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={{ borderRadius: 12, backgroundColor: Colors.warnSoft, paddingHorizontal: 12, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Icon name={icon} size={16} color={Colors.warn} />
      <Text style={[Type.xs, { flex: 1, color: Colors.warn }]}>{text}</Text>
    </View>
  )
}

export const s = StyleSheet.create({
  row: { flexDirection: 'row' },
  tight: { includeFontPadding: false, textAlignVertical: 'center' },
  iconBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 10, right: 10, width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.danger, borderWidth: 2, borderColor: Colors.surface },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 24, paddingHorizontal: 9, borderRadius: 12 },
  bizTag: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 24, paddingHorizontal: 8, borderRadius: 12, backgroundColor: Colors.neutralSoft, alignSelf: 'flex-start' },
  pBadge: { height: 20, minWidth: 20, paddingHorizontal: 4, borderRadius: 6, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.line },
  avatar: { borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  seg: { flexDirection: 'row', padding: 4, gap: 4, backgroundColor: Colors.neutralSoft, borderRadius: Radius.md },
  segBtn: { flex: 1, minHeight: 40, borderRadius: 10, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 4 },
  segOn: { backgroundColor: Colors.surface, elevation: 1 },
  count: { includeFontPadding: false, textAlignVertical: 'center', minWidth: 20, height: 20, lineHeight: 20, paddingHorizontal: 6, borderRadius: 10, fontSize: 11, fontWeight: '700', textAlign: 'center', overflow: 'hidden' },
  pill: { height: 38, paddingHorizontal: 13, borderRadius: 19, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.surface, flexDirection: 'row', alignItems: 'center', gap: 6 },
  backdrop: { flex: 1, backgroundColor: 'rgba(14,23,38,0.45)' },
  sheet: { backgroundColor: Colors.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '88%' },
  toastWrap: { position: 'absolute', left: 12, right: 12, zIndex: 50 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 16, paddingRight: 6, minHeight: 48, borderRadius: 16, backgroundColor: Colors.ink, elevation: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 8, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.line },
  footer: { backgroundColor: Colors.surface, borderTopWidth: 1, borderTopColor: Colors.line, paddingHorizontal: Space.lg, paddingTop: 10 },
})
