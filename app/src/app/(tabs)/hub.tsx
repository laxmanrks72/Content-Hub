import { ScrollView, StyleSheet, Text, View } from 'react-native'

import { ComingSoon } from '@/components/placeholder'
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

  return (
    <Screen style={{ backgroundColor: Colors.bg }}>
      <ScrollView contentContainerStyle={{ gap: Space.md, paddingBottom: Space.xl }} showsVerticalScrollIndicator={false}>
      <Text style={[Type.h1, { color: Colors.ink, paddingTop: Space.lg }]}>{tx('Hub', 'हब')}</Text>

      <View style={styles.card}>
        <Row label={tx('Phone', 'फोन')} value={session?.user.phone ? `+${session.user.phone}` : '—'} />
        <Row label={tx('Business', 'व्यवसाय')} value={business?.name || '—'} />
        <Row label={tx('Business type', 'व्यवसायको प्रकार')} value={type ? type.label[lang] : '—'} />
        <Row label={tx('Language', 'भाषा')} value={lang === 'ne' ? 'नेपाली' : 'English'} />
        <Button variant="secondary" label={lang === 'ne' ? 'Switch to English' : 'नेपालीमा बदल्नुहोस्'} onPress={() => setLang(lang === 'ne' ? 'en' : 'ne')} />
      </View>

      <SocialAccounts />
      <ComingSoon title={tx('Brand kit and content rules', 'Brand kit र content नियम')} week={tx('Editing comes later', 'बदल्ने सुविधा पछि आउँछ')} />

      <Button variant="ghost" label={tx('Sign out', 'साइन आउट')} onPress={signOut} />
      </ScrollView>
    </Screen>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={[Type.sm, { color: Colors.ink2 }]}>{label}</Text>
      <Text style={[Type.body, { color: Colors.ink, fontWeight: '600' }]}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Space.lg, gap: Space.md, borderWidth: 1, borderColor: Colors.line },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
})
