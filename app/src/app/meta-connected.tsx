// Facebook login sends people back to contenthub://meta-connected?status=...
// On Android that link can open the app directly (not through the browser session), so this
// route has to exist. It passes the result on to Hub, which shows it.
import { router, useLocalSearchParams } from 'expo-router'
import { useEffect } from 'react'
import { ActivityIndicator, View } from 'react-native'

import { Colors } from '@/constants/theme'
import { useAuth } from '@/lib/auth'

export default function MetaConnected() {
  const { session, business } = useAuth()
  const params = useLocalSearchParams<{ status?: string; pages?: string; instagram?: string; reason?: string }>()
  const { status = 'error', pages = '0', instagram = '0', reason = '' } = params

  useEffect(() => {
    const id = setTimeout(() => {
      if (session && business) {
        router.replace({ pathname: '/hub', params: { connect: status, pages, instagram, reason } })
      } else {
        router.replace('/')
      }
    }, 0)
    return () => clearTimeout(id)
  }, [session, business, status, pages, instagram, reason])

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surface }}>
      <ActivityIndicator color={Colors.primary} />
    </View>
  )
}
