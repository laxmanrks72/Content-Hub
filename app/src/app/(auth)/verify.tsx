// Onboarding step 2b: enter the 6-digit SMS code.
import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput } from 'react-native'

import { Button, ErrorText, Footer, Screen, Title } from '@/components/ui'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useLang } from '@/lib/lang'
import { supabase } from '@/lib/supabase'

const RESEND_SECONDS = 30

export default function Verify() {
  const { tx, num } = useLang()
  const { phone = '' } = useLocalSearchParams<{ phone: string }>()
  const [otp, setOtp] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [wait, setWait] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (wait === 0) return
    const id = setTimeout(() => setWait((w) => w - 1), 1000)
    return () => clearTimeout(id)
  }, [wait])

  const verify = async (token = otp) => {
    if (token.length !== 6) return
    setBusy(true)
    setError(null)
    const { error: err } = await supabase.auth.verifyOtp({ phone, token, type: 'sms' })
    setBusy(false)
    // On success the root layout sees the new session and moves on by itself.
    if (err) setError(tx('That code is wrong or expired. Try again.', 'कोड मिलेन वा पुरानो भयो। फेरि प्रयास गर्नुहोस्।'))
  }

  const resend = async () => {
    setError(null)
    const { error: err } = await supabase.auth.signInWithOtp({ phone })
    if (err) setError(err.message)
    else setWait(RESEND_SECONDS)
  }

  const secs = String(wait).padStart(2, '0')
  return (
    <Screen>
      <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={tx('Back', 'पछाडि')} style={styles.back}>
        <Text style={{ fontSize: 22, color: Colors.ink }}>←</Text>
      </Pressable>
      <Title sub={tx(`We sent a 6-digit code to ${phone}.`, `${phone} मा ६ अंकको कोड पठायौँ।`)}>{tx('Enter the code', 'कोड हाल्नुहोस्')}</Title>

      {/* One input with wide letter spacing: works with Android SMS autofill and paste. */}
      <TextInput
        autoFocus
        value={otp}
        onChangeText={(t) => {
          const v = t.replace(/\D/g, '').slice(0, 6)
          setOtp(v)
          if (v.length === 6) verify(v)
        }}
        keyboardType="number-pad"
        autoComplete="sms-otp"
        textContentType="oneTimeCode"
        maxLength={6}
        accessibilityLabel={tx('6-digit code', '६ अंकको कोड')}
        placeholder="••••••"
        placeholderTextColor={Colors.line}
        style={styles.otp}
      />

      <ErrorText>{error}</ErrorText>

      <Text style={[Type.xs, { color: Colors.ink2, marginTop: Space.md }]}>
        {wait > 0 ? tx(`Resend in 0:${secs}`, `०:${num(secs)} मा फेरि पठाउन सकिन्छ`) : null}
      </Text>
      {wait === 0 && <Button variant="ghost" label={tx('Resend code', 'फेरि पठाउनुहोस्')} onPress={resend} style={{ alignSelf: 'flex-start', paddingHorizontal: 0 }} />}

      <Footer>
        <Button label={tx('Verify', 'पुष्टि गर्नुहोस्')} disabled={otp.length !== 6} loading={busy} onPress={() => verify()} />
        <Button variant="ghost" label={tx('Change number', 'नम्बर बदल्नुहोस्')} onPress={() => router.back()} />
      </Footer>
    </Screen>
  )
}

const styles = StyleSheet.create({
  back: { width: 44, height: 44, justifyContent: 'center', marginTop: Space.xs },
  otp: {
    height: 60,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.md,
    textAlign: 'center',
    fontSize: 28,
    letterSpacing: 14,
    fontWeight: '600',
    color: Colors.ink,
  },
})
