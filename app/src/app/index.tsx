// "/" sends each person to the right place: welcome, onboarding, or Home.
// Uses router.replace in an effect (not <Redirect>) because this screen is also where the
// stack lands right after sign-in / sign-out, while the navigator is still resetting.
import { router } from 'expo-router'
import { useEffect } from 'react'
import { ActivityIndicator, View } from 'react-native'

import { Colors } from '@/constants/theme'
import { useAuth } from '@/lib/auth'

export default function Index() {
  const { session, business } = useAuth()
  const target = !session ? '/welcome' : !business ? '/onboarding' : '/home'

  useEffect(() => {
    const id = setTimeout(() => router.replace(target), 0)
    return () => clearTimeout(id)
  }, [target])

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surface }}>
      <ActivityIndicator color={Colors.primary} />
    </View>
  )
}
