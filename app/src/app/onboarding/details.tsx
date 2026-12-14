// Onboarding step 2/5: name, district, phone, one line about the business. Prototype: › Details
import { router } from 'expo-router'
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native'

import { Chip, Field, StepBar } from '@/components/onboarding-ui'
import { Button, Footer, Screen, Title } from '@/components/ui'
import { DISTRICTS } from '@/constants/nepal'
import { Colors, Space, Type } from '@/constants/theme'
import { useLang } from '@/lib/lang'
import { useOnboarding } from '@/lib/onboarding'

export default function Details() {
  const { tx } = useLang()
  const { draft, set } = useOnboarding()

  const q = draft.district.trim().toLowerCase()
  const exact = DISTRICTS.find((d) => d.toLowerCase() === q)
  const matches = q && !exact ? DISTRICTS.filter((d) => d.toLowerCase().includes(q)).slice(0, 6) : []

  return (
    <Screen>
      <StepBar step={2} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, gap: Space.lg }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Title>{tx('About your business', 'व्यवसायको बारेमा')}</Title>

          <Field
            id="biz-name"
            label={tx('Business name', 'व्यवसायको नाम')}
            value={draft.name}
            onChangeText={(name) => set({ name })}
            placeholder={tx('Your business name', 'तपाईंको व्यवसायको नाम')}
            maxLength={60}
            autoCapitalize="words"
          />

          <View>
            <Field
              id="biz-district"
              label={tx('District', 'जिल्ला')}
              value={draft.district}
              onChangeText={(district) => set({ district })}
              placeholder={tx('Start typing, e.g. Kaski', 'टाइप गर्नुहोस्, जस्तै Kaski')}
              autoCapitalize="words"
              autoCorrect={false}
            />
            {matches.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: Space.sm }}>
                {matches.map((d) => (
                  <Chip key={d} label={d} on={false} onPress={() => set({ district: d })} />
                ))}
              </View>
            )}
          </View>

          <Field
            id="biz-phone"
            label={tx('Business phone (optional)', 'व्यवसायको फोन (ऐच्छिक)')}
            value={draft.phone}
            onChangeText={(phone) => set({ phone: phone.replace(/[^\d\- +]/g, '') })}
            placeholder="01-XXXXXXX"
            keyboardType="phone-pad"
            maxLength={20}
          />

          <Field
            id="biz-about"
            label={tx('In one line, what do you do?', 'एक लाइनमा, के गर्नुहुन्छ?')}
            value={draft.about}
            onChangeText={(about) => set({ about })}
            placeholder={tx('Facials, hair and bridal makeup in Baneshwor', 'बानेश्वरमा फेसियल, कपाल र ब्राइडल मेकअप')}
            multiline
            maxLength={160}
          />
          <Text style={[Type.xs, { color: Colors.ink2, marginTop: -Space.sm }]}>
            {tx('AI uses this line to write your posts.', 'AI ले यही लाइन हेरेर पोस्ट लेख्छ।')}
          </Text>

          <Footer>
            <Button label={tx('Continue', 'अगाडि बढ्नुहोस्')} disabled={!draft.name.trim()} onPress={() => router.push('/onboarding/brand')} />
          </Footer>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  )
}
