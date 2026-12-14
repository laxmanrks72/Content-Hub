// Hub, as in the prototype's business settings: header with the business avatar, then
// sections (social accounts, posting mode, brand kit, language, account). Parts that come
// later (agents, content rules) are shown as "Soon" so the layout matches.
import type { ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import { SocialAccounts } from '@/components/social-accounts'
import { Button, Screen } from '@/components/ui'
import { BUSINESS_TYPES } from '@/constants/business'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { useLang } from '@/lib/lang'

export default function Hub() {
  const { lang, setLang, tx } = useLang()
  const { session, business, signOut } = useAuth()
  const type = BUSINESS_TYPES.find((b) => b.id === business?.type)
  const colors = business?.brand?.colors
  const main = colors?.main ?? Colors.primary
  const initials = (business?.name ?? '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

  return (
    <Screen style={{ backgroundColor: Colors.bg }}>
      <ScrollView contentContainerStyle={{ gap: Space.md, paddingBottom: Space.xl }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingTop: Space.lg }}>
          <Text style={[Type.h1, { color: Colors.ink }]} accessibilityRole="header">
            {tx('Hub', 'हब')}
          </Text>
          <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Business, accounts and settings', 'व्यवसाय, खाता र सेटिङ')}</Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.sm }}>
          <View style={[styles.avatar, { backgroundColor: main }]}>
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>{initials}</Text>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontSize: 19, fontWeight: '800', color: Colors.ink }} numberOfLines={1}>
              {business?.name || '—'}
            </Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>
              {type ? `${type.emoji} ${type.label[lang]}` : ''}
              {business?.district ? ` · ${business.district}` : ''}
            </Text>
          </View>
        </View>

        <SocialAccounts />

        <Section icon="📤" title={tx('Posting mode', 'पोस्ट गर्ने तरिका')}>
          <View style={{ flexDirection: 'row', gap: Space.sm }}>
            <Choice on={false} soon title={tx('Share yourself', 'आफैँ सेयर')} sub={tx('We prepare it, you tap Share', 'हामी तयार गर्छौँ, तपाईं सेयर थिच्नुहुन्छ')} />
            <Choice on title={tx('Auto-post', 'आफैँ पोस्ट')} sub={tx('Goes out at the time you chose', 'तोकेको समयमा आफैँ जान्छ')} />
          </View>
        </Section>

        <Section icon="🎨" title={tx('Brand kit', 'ब्रान्ड किट')} soon={tx('Editing soon', 'सम्पादन छिट्टै')}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {[colors?.main, colors?.accent, colors?.bg].filter(Boolean).map((c) => (
                <View key={c} style={[styles.swatch, { backgroundColor: c }]} />
              ))}
            </View>
            <Text style={[Type.sm, { color: Colors.ink2, flex: 1 }]}>
              {business?.brand?.tone ? `${tx('Tone', 'शैली')}: ${business.brand.tone}` : tx('Colours used on your offer cards', 'अफर कार्डमा यही रङ प्रयोग हुन्छ')}
            </Text>
          </View>
        </Section>

        <Section icon="🌐" title={tx('App language', 'एपको भाषा')}>
          <View style={styles.segmented}>
            {(['ne', 'en'] as const).map((l) => (
              <Pressable key={l} onPress={() => setLang(l)} accessibilityRole="tab" accessibilityState={{ selected: lang === l }} style={[styles.seg, lang === l && styles.segOn]}>
                <Text style={[Type.sm, { fontWeight: '600', color: lang === l ? Colors.ink : Colors.ink2 }]}>{l === 'ne' ? 'नेपाली' : 'English'}</Text>
              </Pressable>
            ))}
          </View>
        </Section>

        <Section icon="🤖" title={tx('Agents', 'एजेन्ट')} soon={tx('Soon', 'छिट्टै')}>
          <Text style={[Type.sm, { color: Colors.ink2 }]}>
            {tx('Planner, Writer and Editor will prepare posts for you to approve.', 'प्लानर, लेखक र एडिटरले पोस्ट तयार गर्छन्, तपाईं स्वीकृत गर्नुहुन्छ।')}
          </Text>
        </Section>

        <Section icon="🛡️" title={tx('Content rules', 'सामग्री नियम')} soon={tx('Soon', 'छिट्टै')}>
          <Text style={[Type.sm, { color: Colors.ink2 }]}>{tx('Rules every draft is checked against.', 'हरेक ड्राफ्ट जाँच्ने नियम।')}</Text>
        </Section>

        <Section icon="👤" title={tx('Account', 'खाता')}>
          <View style={styles.row}>
            <Text style={[Type.sm, { color: Colors.ink2 }]}>{tx('Phone', 'फोन')}</Text>
            <Text style={[Type.body, { color: Colors.ink, fontWeight: '600' }]}>{session?.user.phone ? `+${session.user.phone}` : '—'}</Text>
          </View>
          <Button variant="ghost" label={tx('Sign out', 'साइन आउट')} onPress={signOut} />
        </Section>
      </ScrollView>
    </Screen>
  )
}

function Section({ icon, title, soon, children }: { icon: string; title: string; soon?: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.sm, marginBottom: Space.sm }}>
        <Text style={{ fontSize: 15 }}>{icon}</Text>
        <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink, flex: 1 }}>{title}</Text>
        {soon ? <Text style={styles.soon}>{soon}</Text> : null}
      </View>
      {children}
    </View>
  )
}

function Choice({ on, soon, title, sub }: { on: boolean; soon?: boolean; title: string; sub: string }) {
  return (
    <View style={[styles.choice, on && { borderColor: Colors.primary, backgroundColor: Colors.primarySoft }, soon && { opacity: 0.55 }]} accessibilityState={{ selected: on, disabled: soon }}>
      <Text style={[Type.sm, { fontWeight: '700', color: on ? Colors.primary : Colors.ink }]}>{title}</Text>
      <Text style={[Type.xs, { color: Colors.ink2, marginTop: 2 }]}>{sub}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  avatar: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: 14, borderWidth: 1, borderColor: Colors.line },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  choice: { flex: 1, padding: Space.md, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.line },
  swatch: { width: 28, height: 28, borderRadius: 8, borderWidth: 1, borderColor: Colors.line },
  soon: { fontSize: 10.5, fontWeight: '700', color: Colors.ink2, backgroundColor: Colors.neutralSoft, paddingHorizontal: 8, height: 20, lineHeight: 20, borderRadius: 10, overflow: 'hidden' },
  segmented: { flexDirection: 'row', padding: 4, gap: 4, backgroundColor: Colors.neutralSoft, borderRadius: Radius.md },
  seg: { flex: 1, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: Colors.surface, elevation: 1 },
})
