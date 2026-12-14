// Root: decides which part of the app a person can see.
//   not signed in        → (auth): welcome, phone number, OTP code
//   signed in, no business → onboarding
//   signed in + business → (tabs): Home, Create, पात्रो, Hub
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { AuthProvider, useAuth } from '@/lib/auth'
import { LangProvider } from '@/lib/lang'

SplashScreen.preventAutoHideAsync()

function RootStack() {
  const { loading, session, business } = useAuth()

  useEffect(() => {
    if (!loading) SplashScreen.hideAsync()
  }, [loading])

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
      </Stack.Protected>
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <LangProvider>
        <AuthProvider>
          <StatusBar style="dark" />
          <RootStack />
        </AuthProvider>
      </LangProvider>
    </SafeAreaProvider>
  )
}
