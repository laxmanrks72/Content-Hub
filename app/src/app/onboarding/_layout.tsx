// Onboarding after sign-in: type → details → brand → rhythm → ready.
// (Connecting Facebook/Instagram is added between details and brand in weeks 4–5.)
import { Stack } from 'expo-router'

import { OnboardingProvider } from '@/lib/onboarding'

export default function OnboardingLayout() {
  return (
    <OnboardingProvider>
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />
    </OnboardingProvider>
  )
}
