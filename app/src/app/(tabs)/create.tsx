import { Text } from 'react-native'

import { ComingSoon } from '@/components/placeholder'
import { Screen } from '@/components/ui'
import { Colors, Space, Type } from '@/constants/theme'
import { useLang } from '@/lib/lang'

export default function Create() {
  const { tx } = useLang()
  return (
    <Screen style={{ backgroundColor: Colors.bg, gap: Space.md }}>
      <Text style={[Type.h1, { color: Colors.ink, paddingTop: Space.lg }]}>{tx('Create a post', 'पोस्ट बनाउनुहोस्')}</Text>
      <ComingSoon title={tx('A line, a photo, your voice or an offer', 'एक लाइन, फोटो, आवाज वा अफर')} week={tx('Coming in weeks 6–9', 'हप्ता ६–९ मा आउँछ')} />
    </Screen>
  )
}
