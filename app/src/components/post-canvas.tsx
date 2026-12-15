// Post image in the business's brand colours, the three layouts from the prototype's
// PostCanvas: frame (festive border around the photo), split (photo on top, words below),
// full (photo with a colour band). Drawn at preview size, saved at 1080 px by view-shot.
import { Image } from 'expo-image'
import type { ComponentRef, Ref } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import type { Layout } from '@/lib/templates'

export type Brand = { main: string; accent: string; bg: string }

type Props = {
  w: number
  h: number
  layout: Layout
  brand: Brand
  initials: string
  name: string
  headline: string
  sub?: string
  cta?: string
  badge?: string
  photo?: string | null
  /** 0.8 small, 1 medium, 1.2 large headline (editor Text sheet) */
  textScale?: number
  ref?: Ref<ComponentRef<typeof View>>
}

export function PostCanvas({ w, h, layout, brand, initials, name, headline, sub, cta, badge, photo, textScale = 1, ref }: Props) {
  const k = Math.min(w, h * 0.85) / 300
  const fg = '#FFFFFF'
  const hl = { fontSize: 27 * k * textScale, lineHeight: 30 * k * textScale, fontWeight: '800' as const, color: fg }
  const subStyle = { fontSize: 12.5 * k, lineHeight: 16 * k, color: fg, opacity: 0.85, marginTop: 4 * k }

  const photoEl =
    photo ? (
      <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} contentFit="cover" />
    ) : (
      // No photo: a calm block in the brand colours with the business initials.
      <View style={[StyleSheet.absoluteFill, { backgroundColor: brand.bg, alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ fontSize: 64 * k, fontWeight: '900', color: brand.main, opacity: 0.18 }}>{initials}</Text>
      </View>
    )

  const logoEl = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 * k, flexShrink: 1 }}>
      <View style={{ width: 20 * k, height: 20 * k, borderRadius: 5 * k, backgroundColor: brand.accent, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 8 * k, fontWeight: '800', color: brand.main }}>{initials}</Text>
      </View>
      <Text style={{ fontSize: 10 * k, fontWeight: '700', color: fg, flexShrink: 1 }} numberOfLines={1}>
        {name}
      </Text>
    </View>
  )

  const badgeEl = (pos: object) =>
    badge ? (
      <View style={[{ position: 'absolute', right: 12 * k, width: 62 * k, height: 62 * k, borderRadius: 31 * k, backgroundColor: brand.accent, alignItems: 'center', justifyContent: 'center', padding: 4 * k, zIndex: 2 }, pos]}>
        <Text style={{ fontSize: 13 * k, fontWeight: '800', color: brand.main, textAlign: 'center' }} numberOfLines={2} adjustsFontSizeToFit>
          {badge}
        </Text>
      </View>
    ) : null

  let body
  if (layout === 'split') {
    body = (
      <View style={{ flex: 1, backgroundColor: brand.main }}>
        <View style={{ height: '56%', overflow: 'hidden' }}>
          {photoEl}
          {badgeEl({ top: 12 * k })}
        </View>
        <View style={{ flex: 1, padding: 14 * k, justifyContent: 'space-between' }}>
          <View>
            <Text style={hl} numberOfLines={2} adjustsFontSizeToFit>
              {headline}
            </Text>
            {sub ? <Text style={subStyle} numberOfLines={2}>{sub}</Text> : null}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 * k }}>
            {logoEl}
            {cta ? (
              <Text style={{ fontSize: 10.5 * k, fontWeight: '700', color: brand.main, backgroundColor: brand.accent, paddingHorizontal: 10 * k, paddingVertical: 5 * k, borderRadius: 20 * k, overflow: 'hidden' }} numberOfLines={1}>
                {cta}
              </Text>
            ) : null}
          </View>
        </View>
      </View>
    )
  } else if (layout === 'full') {
    body = (
      <View style={{ flex: 1, backgroundColor: brand.main }}>
        {photoEl}
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: brand.main, opacity: 0.95, padding: 14 * k }}>
          <Text style={hl} numberOfLines={2} adjustsFontSizeToFit>
            {headline}
          </Text>
          {sub ? <Text style={subStyle} numberOfLines={2}>{sub}</Text> : null}
          <View style={{ marginTop: 8 * k }}>
            {logoEl}
          </View>
        </View>
        {badgeEl({ top: 12 * k })}
      </View>
    )
  } else {
    const dots = [0, 1, 2, 3, 4, 5, 6, 7, 8]
    body = (
      <View style={{ flex: 1, backgroundColor: brand.main, padding: 14 * k, gap: 10 * k }}>
        {dots.map((i) => (
          <View key={i} style={{ position: 'absolute', left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, width: 6 * k, height: 6 * k, borderRadius: 3 * k, backgroundColor: brand.accent, opacity: 0.35 }} />
        ))}
        <View>
          <Text style={hl} numberOfLines={2} adjustsFontSizeToFit>
            {headline}
          </Text>
          {sub ? <Text style={subStyle} numberOfLines={2}>{sub}</Text> : null}
        </View>
        <View style={{ flex: 1, borderRadius: 12 * k, borderWidth: 3 * k, borderColor: brand.accent, overflow: 'hidden' }}>
          {photoEl}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 * k }}>
          {logoEl}
          {cta ? (
            <Text style={{ fontSize: 10 * k, fontWeight: '600', color: fg, opacity: 0.85, flexShrink: 1 }} numberOfLines={1}>
              {cta}
            </Text>
          ) : null}
        </View>
        {badgeEl({ top: '40%' })}
      </View>
    )
  }

  return (
    <View ref={ref} collapsable={false} style={{ width: w, height: h, overflow: 'hidden' }}>
      {body}
    </View>
  )
}
