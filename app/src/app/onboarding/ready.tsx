// Onboarding step 5/5: summary, then save the business. Prototype: › Ready
// (The prototype makes the first 3 AI posts here; that arrives with AI captions in weeks 6–7.)
import { router } from 'expo-router'
import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import { StepBar } from '@/components/onboarding-ui'
import { PostPreview } from '@/components/post-preview'
import { Button, ErrorText, Footer, Screen, Title } from '@/components/ui'
import { BUSINESS_TYPES, MODES } from '@/constants/business'
import { PALETTES, WEEK_DAYS } from '@/constants/nepal'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { useLang } from '@/lib/lang'
import { draftToBusinessRow, useOnboarding } from '@/lib/onboarding'
import { supabase } from '@/lib/supabase'

export default function Ready() {
  const { lang, tx, num } = useLang()
  const { draft } = useOnboarding()
  const { reloadBusiness } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const type = BUSINESS_TYPES.find((b) => b.id === draft.type)
  const mode = type ? MODES[type.mode] : null
  const days = WEEK_DAYS.filter((d) => draft.days.includes(d.id))
    .map((d) => d[lang])
    .join(', ')

  const save = async () => {
    setBusy(true)
    setError(null)
    const { error: err } = await supabase.from('businesses').insert(draftToBusinessRow(draft))
    if (err) {
      setBusy(false)
      setError(tx(`Could not save. ${err.message}`, `Save भएन। ${err.message}`))
      return
    }
    await reloadBusiness() // the root layout then allows the main tabs
    router.replace('/')
  }

  const rows: [string, string][] = [
    [tx('Business', 'व्यवसाय'), `${draft.name}${type ? ` · ${type.label[lang]}` : ''}`],
    [tx('District', 'जिल्ला'), draft.district || '—'],
    [tx('Mode', 'मोड'), mode ? mode.name[lang] : '—'],
    [tx('Posts', 'पोस्ट'), tx(`${draft.perWeek} a week · ${days}`, `हप्तामा ${num(draft.perWeek)} · ${days}`)],
    [tx('Approval', 'स्वीकृति'), draft.approval === 'each' ? tx('Each post', 'हरेक पोस्ट') : tx('Whole week at once', 'हप्ताभरिको एकैपटक')],
  ]

  return (
    <Screen>
      <StepBar step={5} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, gap: Space.md }} showsVerticalScrollIndicator={false}>
        <Title sub={tx('Check this, then start. You can change anything later in Hub.', 'यो हेर्नुहोस् अनि सुरु गर्नुहोस्। पछि हबमा जे पनि बदल्न सकिन्छ।')}>
          {tx(`${draft.name || 'Your business'} is ready`, `${draft.name || 'तपाईंको व्यवसाय'} तयार छ`)}
        </Title>

        <View style={styles.card}>
          {rows.map(([k, v]) => (
            <View key={k} style={styles.row}>
              <Text style={[Type.sm, { color: Colors.ink2, width: 90 }]}>{k}</Text>
              <Text style={[Type.body, { color: Colors.ink, fontWeight: '600', flex: 1 }]}>{v}</Text>
            </View>
          ))}
        </View>

        <PostPreview name={draft.name} colors={PALETTES[draft.palette]} headline={draft.about || tx('Your first post', 'तपाईंको पहिलो पोस्ट')} width={180} />

        <ErrorText>{error}</ErrorText>
        <Footer>
          <Button label={tx('Start using Content Hub', 'Content Hub सुरु गर्नुहोस्')} loading={busy} onPress={save} />
        </Footer>
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: Colors.line, borderRadius: Radius.lg, padding: Space.md, gap: Space.sm },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Space.sm },
})
