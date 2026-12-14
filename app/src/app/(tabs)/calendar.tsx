import { Text } from 'react-native'

import { ComingSoon } from '@/components/placeholder'
import { Screen } from '@/components/ui'
import { Colors, Space, Type } from '@/constants/theme'
import { useLang } from '@/lib/lang'

export default function Calendar() {
  const { tx } = useLang()
  return (
    <Screen style={{ backgroundColor: Colors.bg, gap: Space.md }}>
      <Text style={[Type.h1, { color: Colors.ink, paddingTop: Space.lg }]}>{tx('Calendar', 'पात्रो')}</Text>
      <ComingSoon title={tx('Week and month view, festivals', 'हप्ता र महिना, चाडपर्व')} week={tx('Coming in week 12', 'हप्ता १२ मा आउँछ')} />
    </Screen>
  )
}
