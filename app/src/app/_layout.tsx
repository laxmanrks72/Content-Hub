// Root: decides which part of the app a person can see.
//   not signed in        → (auth): welcome, phone number, OTP code
//   signed in, no business → onboarding
//   signed in + business → (tabs): Home, Create, पात्रो, Hub
import * as Notifications from 'expo-notifications'
import { router, Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { ToastHost } from '@/components/kit'
import { AuthProvider, useAuth } from '@/lib/auth'
import { DemoProvider } from '@/lib/demo'
import { LangProvider } from '@/lib/lang'
import { registerPush } from '@/lib/push'

SplashScreen.preventAutoHideAsync()

function RootStack() {
  const { loading, session, business } = useAuth()

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync()
  }, [loading])

  // Once someone is in with a business, ask for notifications and save this phone's token.
  const userId = session?.user.id
  const ready = !!business
  useEffect(() => {
    if (userId && ready) registerPush(userId)
  }, [userId, ready])

  // Tapping a "posted" or "failed" notification opens the calendar.
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(() => router.navigate('/calendar'))
    return () => sub.remove()
  }, [])

  if (loading) return null

  const signedIn = !!session
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="meta-connected" />
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !business}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !!business}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="offer" />
        <Stack.Screen name="template" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="plans" />
        <Stack.Screen name="review/[id]" />
        <Stack.Screen name="add-business" />
        <Stack.Screen name="market" />
        <Stack.Screen name="ideas" />
        <Stack.Screen name="studio/[kind]" />
        <Stack.Screen name="simple" />
        <Stack.Screen name="local-shop" />
        <Stack.Screen name="enterprise" />
        <Stack.Screen name="creator" />
        <Stack.Screen name="politician" />
        <Stack.Screen name="demos" />
      </Stack.Protected>
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <LangProvider>
        <AuthProvider>
          <DemoProvider>
            <StatusBar style="dark" />
            <RootStack />
            <ToastHost />
          </DemoProvider>
        </AuthProvider>
      </LangProvider>
    </SafeAreaProvider>
  )
}
