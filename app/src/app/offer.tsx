// Offer post: a form, a live preview card in the business's brand colours, and
// "Use this" which turns the card into a photo and hands text + photo back to Create.
import { router } from 'expo-router'
import { useRef, useState, type ComponentRef } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { captureRef } from 'react-native-view-shot'

import { Chip, Field } from '@/components/onboarding-ui'
import { Button, ErrorText, Screen } from '@/components/ui'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { useLang } from '@/lib/lang'
import { discountPercent, money, OCCASIONS, offerIsReady, offerText, UNTIL_LABEL, type Offer, type Until } from '@/lib/offer'
import { neNum } from '@/lib/phone'

const DEFAULT_COLORS = { main: Colors.primary, accent: '#F2C14E', bg: '#FFFFFF' }

export default function OfferScreen() {
  const { tx, lang } = useLang()
  const { business } = useAuth()
  const card = useRef<ComponentRef<typeof View>>(null)
  const [offer, setOffer] = useState<Offer>({ product: '', price: '', oldPrice: '', percent: '', until: '1w', occasion: 'dashain' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = (patch: Partial<Offer>) => setOffer((o) => ({ ...o, ...patch }))
  const colors = business?.brand?.colors ?? DEFAULT_COLORS
  const pct = discountPercent(offer)
  const ready = offerIsReady(offer)

  const use = async () => {
    if (!business || !card.current) return
    setBusy(true)
    setError(null)
    try {
      const uri = await captureRef(card, { format: 'jpg', quality: 0.92, width: 1080, height: 1080, result: 'tmpfile' })
      const text = offerText(offer, business, lang)
      router.navigate({ pathname: '/create', params: { offerText: text, offerPhoto: uri } })
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Screen style={{ backgroundColor: Colors.bg }}>
      <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={tx('Back', 'पछाडि')} style={styles.back}>
        <Text style={{ fontSize: 22, color: Colors.ink }}>←</Text>
      </Pressable>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ gap: Space.md, paddingBottom: Space.xl }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={[Type.h1, { color: Colors.ink }]} accessibilityRole="header">
            {tx('Offer builder', 'अफर बनाउने')}
          </Text>

          {/* The card that becomes the photo. Square, brand colours, big readable text. */}
          <View ref={card} collapsable={false} style={[styles.card, { backgroundColor: colors.main }]}>
            <Text style={[styles.badge, { backgroundColor: colors.accent, color: colors.main }]}>{(() => { const o = OCCASIONS.find((x) => x.id === offer.occasion)!; return lang === 'ne' ? `${o.ne} अफर` : `${o.en.toUpperCase()} OFFER` })()}</Text>
            <Text style={[styles.product, { color: colors.bg }]} numberOfLines={3} adjustsFontSizeToFit>
              {offer.product.trim() || tx('Your product', 'तपाईंको सामान')}
            </Text>
            {pct ? (
              <Text style={[styles.pct, { color: colors.accent }]}>
                {lang === 'ne' ? `${neNum(pct)}% छुट` : `${pct}% OFF`}
              </Text>
            ) : null}
            {offer.price ? (
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10 }}>
                <Text style={[styles.price, { color: colors.bg }]}>{money(offer.price, lang)}</Text>
                {offer.oldPrice ? <Text style={[styles.old, { color: colors.bg }]}>{money(offer.oldPrice, lang)}</Text> : null}
              </View>
            ) : null}
            <View style={{ flex: 1 }} />
            <Text style={[styles.until, { color: colors.accent }]}>⏰ {tx('Valid', 'अवधि')}: {UNTIL_LABEL[offer.until][lang]}</Text>
            <Text style={[styles.biz, { color: colors.bg }]} numberOfLines={1}>
              {business?.name}
              {business?.phone ? `  ·  ${lang === 'ne' ? neNum(business.phone) : business.phone}` : ''}
            </Text>
          </View>

          <View style={styles.form}>
            <View>
              <Text style={[Type.sm, { fontWeight: '600', color: Colors.ink, marginBottom: 6 }]}>{tx('Occasion', 'अवसर')}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm }}>
                {OCCASIONS.map((o) => (
                  <Chip key={o.id} label={tx(o.en, o.ne)} on={offer.occasion === o.id} onPress={() => set({ occasion: o.id })} />
                ))}
              </View>
            </View>
            <Field id="offer-product" label={tx('Product or service', 'सामान वा सेवा')} placeholder={tx('e.g. Winter jackets', 'जस्तै: जाडोको ज्याकेट')} value={offer.product} onChangeText={(v) => set({ product: v })} maxLength={60} />
            <View style={{ flexDirection: 'row', gap: Space.md }}>
              <View style={{ flex: 1 }}>
                <Field id="offer-price" label={tx('Offer price (Rs.)', 'अफर मूल्य (रु.)')} keyboardType="number-pad" value={offer.price} onChangeText={(v) => set({ price: v.replace(/[^\d]/g, '') })} maxLength={8} />
              </View>
              <View style={{ flex: 1 }}>
                <Field id="offer-old" label={tx('Old price (optional)', 'पुरानो मूल्य (चाहे)')} keyboardType="number-pad" value={offer.oldPrice} onChangeText={(v) => set({ oldPrice: v.replace(/[^\d]/g, '') })} maxLength={8} />
              </View>
            </View>
            {!offer.oldPrice ? (
              <Field id="offer-pct" label={tx('Or discount % (optional)', 'वा छुट % (चाहे)')} keyboardType="number-pad" value={offer.percent} onChangeText={(v) => set({ percent: v.replace(/[^\d]/g, '') })} maxLength={2} />
            ) : null}
            <View>
              <Text style={[Type.sm, { fontWeight: '600', color: Colors.ink, marginBottom: 6 }]}>{tx('Valid', 'अवधि')}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm }}>
                {(Object.keys(UNTIL_LABEL) as Until[]).map((u) => (
                  <Chip key={u} label={UNTIL_LABEL[u][lang]} on={offer.until === u} onPress={() => set({ until: u })} />
                ))}
              </View>
            </View>
          </View>

          <ErrorText>{error}</ErrorText>
          <Button label={tx('Use this offer', 'यो अफर प्रयोग गर्नुहोस्')} disabled={!ready} loading={busy} onPress={use} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  card: { width: '100%', aspectRatio: 1, borderRadius: Radius.lg, padding: 24, gap: 6, overflow: 'hidden' },
  badge: { alignSelf: 'flex-start', fontSize: 13, fontWeight: '800', letterSpacing: 1, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, overflow: 'hidden' },
  product: { fontSize: 34, lineHeight: 42, fontWeight: '800', marginTop: 10 },
  pct: { fontSize: 44, lineHeight: 52, fontWeight: '900' },
  price: { fontSize: 30, fontWeight: '800' },
  old: { fontSize: 18, textDecorationLine: 'line-through', opacity: 0.75 },
  until: { fontSize: 16, fontWeight: '700' },
  biz: { fontSize: 15, fontWeight: '600', opacity: 0.9 },
  back: { width: 44, height: 44, justifyContent: 'center' },
  form: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Space.lg, borderWidth: 1, borderColor: Colors.line, gap: Space.md },
})
