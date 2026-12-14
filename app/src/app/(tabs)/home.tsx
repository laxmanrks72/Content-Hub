import { StyleSheet, Text, View } from 'react-native'

import { ComingSoon } from '@/components/placeholder'
import { Screen } from '@/components/ui'
import { MODES } from '@/constants/business'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { useLang } from '@/lib/lang'

export default function Home() {
  const { lang, tx } = useLang()
  const { business } = useAuth()
  const mode = business ? MODES[business.mode] : null

  return (
    <Screen style={{ backgroundColor: Colors.bg, gap: Space.md }}>
      <View style={{ paddingTop: Space.lg }}>
        <Text style={[Type.h1, { color: Colors.ink }]}>{tx('Namaste 🙏', 'नमस्ते 🙏')}</Text>
        {mode && (
          <View style={[styles.badge, { backgroundColor: mode.color }]}>
            <Text style={styles.badgeText}>{mode.name[lang]}</Text>
          </View>
        )}
      </View>
      <ComingSoon title={tx('Posts waiting for your approval', 'तपाईंको स्वीकृति कुरिरहेका पोस्ट')} week={tx('Coming in weeks 10–11', 'हप्ता १०–११ मा आउँछ')} />
      <ComingSoon title={tx('Connect Facebook and Instagram', 'Facebook र Instagram जोड्नुहोस्')} week={tx('Coming in weeks 4–5', 'हप्ता ४–५ मा आउँछ')} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', marginTop: Space.sm, paddingHorizontal: Space.md, paddingVertical: 4, borderRadius: Radius.sm },
  badgeText: { color: '#fff', fontWeight: '700', fontSize: 12.5 },
})
