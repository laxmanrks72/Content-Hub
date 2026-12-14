// "From a template" (spec §6.3, prototype TemplatePicker): pick a template by occasion and
// size, add your photo and words, and "Use this" turns it into a 1080 px image for Create.
import * as ImagePicker from 'expo-image-picker'
import { router } from 'expo-router'
import { useRef, useState, type ComponentRef } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { captureRef } from 'react-native-view-shot'

import { Chip, Field } from '@/components/onboarding-ui'
import { PostCanvas, type Brand } from '@/components/post-canvas'
import { Button, ErrorText, Screen } from '@/components/ui'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { useLang } from '@/lib/lang'
import { initials } from '@/lib/onboarding'
import { OCC_LABEL, SIZES, templatesFor, type Occ, type Size, type Template } from '@/lib/templates'

const DEFAULT_BRAND: Brand = { main: Colors.primary, accent: '#F2C14E', bg: '#FFFFFF' }
const HEAD_MAX = 28

export default function TemplateScreen() {
  const { tx, lang } = useLang()
  const { business } = useAuth()
  const { width: screenW } = useWindowDimensions()
  const canvas = useRef<ComponentRef<typeof View>>(null)
  const [occ, setOcc] = useState<Occ | 'all'>('all')
  const [size, setSize] = useState<Size>('4:5')
  const [pick, setPick] = useState<Template | null>(null)
  const [head, setHead] = useState('')
  const [sub, setSub] = useState('')
  const [cta, setCta] = useState('')
  const [photo, setPhoto] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const brand = business?.brand?.colors ?? DEFAULT_BRAND
  const name = business?.name ?? ''
  const ini = initials(name)
  const ratio = SIZES[size].h / SIZES[size].w
  const list = templatesFor(business?.type).filter((x) => occ === 'all' || x.occ === occ)

  const choose = (tpl: Template) => {
    setPick(tpl)
    setHead(tpl.head[lang])
    setSub(tpl.sub[lang])
    setCta(tpl.cta[lang])
    setError(null)
  }

  const pickPhoto = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 })
    if (!r.canceled && r.assets[0]) setPhoto(r.assets[0].uri)
  }

  const use = async () => {
    if (!canvas.current) return
    setBusy(true)
    setError(null)
    try {
      const uri = await captureRef(canvas, { format: 'jpg', quality: 0.92, width: SIZES[size].w, height: SIZES[size].h, result: 'tmpfile' })
      const text = [head.trim(), sub.trim(), cta.trim()].filter(Boolean).join(lang === 'ne' ? '।\n' : '.\n') + (lang === 'ne' ? '।' : '.')
      router.navigate({ pathname: '/create', params: { offerText: text, offerPhoto: uri } })
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const back = () => (pick ? setPick(null) : router.back())
  const thumbW = (screenW - Space.lg * 2 - Space.sm) / 2 - 16
  const bigW = Math.min(screenW - Space.lg * 2, size === '4:5' ? 300 : 330)

  return (
    <Screen style={{ backgroundColor: Colors.bg }}>
      <Pressable onPress={back} accessibilityRole="button" accessibilityLabel={tx('Back', 'पछाडि')} style={styles.back}>
        <Text style={{ fontSize: 22, color: Colors.ink }}>←</Text>
      </Pressable>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ gap: Space.md, paddingBottom: Space.xl }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={[Type.h1, { color: Colors.ink }]} accessibilityRole="header">
            {pick ? pick.name[lang] : tx('From a template', 'Template बाट')}
          </Text>

          {!pick ? (
            <>
              <View style={styles.chips}>
                {(Object.keys(OCC_LABEL) as (Occ | 'all')[]).map((o) => (
                  <Chip key={o} label={OCC_LABEL[o][lang]} on={occ === o} onPress={() => setOcc(o)} />
                ))}
              </View>
              <View style={styles.chips}>
                {(Object.keys(SIZES) as Size[]).map((s) => (
                  <Chip key={s} label={s === '4:5' ? tx('4:5 · Feed', '४:५ · फिड') : tx('1:1 · Square', '१:१ · वर्ग')} on={size === s} onPress={() => setSize(s)} />
                ))}
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm }}>
                {list.map((x) => (
                  <Pressable key={x.id} onPress={() => choose(x)} accessibilityRole="button" accessibilityLabel={x.name[lang]} style={({ pressed }) => [styles.thumbBox, pressed && { borderColor: Colors.primary }]}>
                    <View style={{ borderRadius: 10, overflow: 'hidden' }}>
                      <PostCanvas w={thumbW} h={thumbW * ratio} layout={x.layout} brand={brand} initials={ini} name={name} headline={x.head[lang]} badge={x.badge?.[lang]} />
                    </View>
                    <Text style={[Type.xs, { fontWeight: '600', color: Colors.ink }]}>{x.name[lang]}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Uses your brand colours and name.', 'तपाईंको ब्रान्ड रङ र नाम प्रयोग हुन्छ।')}</Text>
            </>
          ) : (
            <>
              <View style={{ alignSelf: 'center', borderRadius: Radius.md, overflow: 'hidden' }}>
                <PostCanvas
                  ref={canvas}
                  w={bigW}
                  h={bigW * ratio}
                  layout={pick.layout}
                  brand={brand}
                  initials={ini}
                  name={name}
                  headline={head || ' '}
                  sub={sub}
                  cta={cta}
                  badge={pick.badge?.[lang]}
                  photo={photo}
                />
              </View>
              <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'center' }]}>
                {pick.name[lang]} · {size} · {tx('saved at 1080 px', '१०८० px मा बन्छ')}
              </Text>

              <View style={styles.form}>
                <Button variant="secondary" label={photo ? tx('Change photo', 'फोटो बदल्नुहोस्') : tx('Add your photo', 'आफ्नो फोटो थप्नुहोस्')} onPress={pickPhoto} />
                <View>
                  <Field id="tpl-head" label={tx('Headline', 'शीर्षक')} value={head} onChangeText={setHead} maxLength={HEAD_MAX} />
                  <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'right', marginTop: 4 }]}>
                    {head.length} / {HEAD_MAX}
                  </Text>
                </View>
                <Field id="tpl-sub" label={tx('Sub line', 'उप-लाइन')} value={sub} onChangeText={setSub} maxLength={50} />
                {pick.layout !== 'full' ? <Field id="tpl-cta" label={tx('Call to action', 'के गर्ने')} value={cta} onChangeText={setCta} maxLength={30} /> : null}
              </View>

              <ErrorText>{error}</ErrorText>
              <View style={{ flexDirection: 'row', gap: Space.sm }}>
                <Button variant="secondary" label={tx('Other template', 'अर्को template')} onPress={() => setPick(null)} style={{ flex: 1 }} />
                <Button label={tx('Use this', 'यो प्रयोग गर्नुहोस्')} disabled={!head.trim()} loading={busy} onPress={use} style={{ flex: 1 }} />
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  back: { width: 44, height: 44, justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm },
  thumbBox: { width: '48.5%', padding: 8, gap: 6, alignItems: 'center', borderRadius: Radius.lg, backgroundColor: Colors.neutralSoft, borderWidth: 2, borderColor: 'transparent' },
  form: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Space.lg, borderWidth: 1, borderColor: Colors.line, gap: Space.md },
})
