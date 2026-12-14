// Onboarding step 2: phone number → SMS code (prototype: Onboarding.jsx › SignIn)
import { router } from 'expo-router'
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

import { Button, ErrorText, Footer, Screen, Title } from '@/components/ui'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useLang } from '@/lib/lang'
import { COUNTRY_CODES, isValidLocal, toE164 } from '@/lib/phone'
import { supabase } from '@/lib/supabase'

export default function SignIn() {
  const { tx } = useLang()
  const [code, setCode] = useState<string>('+977')
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const ok = isValidLocal(code, phone)

  const nextCode = () => {
    const i = COUNTRY_CODES.indexOf(code as (typeof COUNTRY_CODES)[number])
    setCode(COUNTRY_CODES[(i + 1) % COUNTRY_CODES.length])
  }

  const send = async () => {
    setBusy(true)
    setError(null)
    const e164 = toE164(code, phone)
    const { error: err } = await supabase.auth.signInWithOtp({ phone: e164 })
    setBusy(false)
    if (err) {
      setError(tx(`Could not send the code. ${err.message}`, `कोड पठाउन सकिएन। ${err.message}`))
      return
    }
    router.push({ pathname: '/verify', params: { phone: e164 } })
  }

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={tx('Back', 'पछाडि')} style={styles.back}>
          <Text style={{ fontSize: 22, color: Colors.ink }}>←</Text>
        </Pressable>
        <Title sub={tx('We will send a 6-digit code by SMS.', 'SMS मा ६ अंकको कोड पठाउँछौँ।')}>
          {tx('Sign in with your phone', 'फोन नम्बरबाट साइन इन')}
        </Title>

        <Text style={[Type.sm, styles.label]} nativeID="phoneLabel">
          {tx('Mobile number', 'मोबाइल नम्बर')}
        </Text>
        <View style={styles.field}>
          <Pressable onPress={nextCode} style={styles.cc} accessibilityRole="button" accessibilityLabel={tx(`Country code ${code}. Tap to change`, `देश कोड ${code}। बदल्न थिच्नुहोस्`)}>
            <Text style={[Type.body, { fontWeight: '600', color: Colors.ink }]}>{code} ▾</Text>
          </Pressable>
          <TextInput
            accessibilityLabelledBy="phoneLabel"
            value={phone}
            onChangeText={(t) => setPhone(t.replace(/[^\d ]/g, ''))}
            placeholder="98XXXXXXXX"
            placeholderTextColor={Colors.ink2}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            maxLength={14}
            style={styles.input}
            onSubmitEditing={() => ok && send()}
          />
        </View>
        <Text style={[Type.xs, { color: Colors.ink2, marginTop: 6 }]}>
          {tx('Working abroad? Tap the code to change country.', 'विदेशमा हुनुहुन्छ? देश बदल्न कोडमा थिच्नुहोस्।')}
        </Text>
        <ErrorText>{error}</ErrorText>

        <Footer>
          <Button label={tx('Send code', 'कोड पठाउनुहोस्')} disabled={!ok} loading={busy} onPress={send} />
          {/* Google sign-in comes in a later week (needs Google Cloud OAuth client). */}
        </Footer>
      </KeyboardAvoidingView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  back: { width: 44, height: 44, justifyContent: 'center', marginTop: Space.xs },
  label: { fontWeight: '600', color: Colors.ink, marginBottom: 6 },
  field: { flexDirection: 'row', height: 52, borderWidth: 1, borderColor: Colors.line, borderRadius: Radius.md, overflow: 'hidden' },
  cc: { backgroundColor: Colors.neutralSoft, paddingHorizontal: Space.md, justifyContent: 'center' },
  input: { flex: 1, paddingHorizontal: Space.md, fontSize: 17, color: Colors.ink },
})
