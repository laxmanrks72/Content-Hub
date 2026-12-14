// "Connect your pages" card: list connected Facebook Pages / Instagram accounts, connect more, remove.
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { useCallback, useState } from 'react'
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native'

import { Button, ErrorText } from '@/components/ui'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { useLang } from '@/lib/lang'
import { connectMeta, disconnect, listAccounts, type ConnectResult, type SocialAccount } from '@/lib/social'

const BRAND = { facebook: '#1877F2', instagram: '#C13584' } as const

export function SocialAccounts({ compact = false }: { compact?: boolean }) {
  const { tx, num } = useLang()
  const { business } = useAuth()
  const [accounts, setAccounts] = useState<SocialAccount[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!business) return
    try {
      setAccounts(await listAccounts(business.id))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setAccounts([])
    }
  }, [business])

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load]),
  )

  // When Facebook sends people back by opening the app directly (Android), the result arrives
  // as Hub route params (see app/meta-connected.tsx) instead of from connectMeta().
  const link = useLocalSearchParams<{ connect?: string; pages?: string; instagram?: string; reason?: string }>()
  const linkResult: ConnectResult | null =
    link.connect === 'ok'
      ? { status: 'ok', pages: Number(link.pages ?? 0), instagram: Number(link.instagram ?? 0) }
      : link.connect === 'error'
        ? { status: 'error', reason: link.reason || 'unknown' }
        : null

  const describe = (r: ConnectResult | null): { note: string | null; error: string | null } => {
    if (!r || r.status === 'cancelled') return { note: null, error: null }
    if (r.status === 'ok') {
      return {
        note: tx(
          `Connected ${r.pages} Facebook Page(s) and ${r.instagram} Instagram account(s).`,
          `${num(r.pages)} Facebook पेज र ${num(r.instagram)} Instagram खाता जोडियो।`,
        ),
        error: null,
      }
    }
    return {
      note: null,
      error:
        r.reason === 'no_pages'
          ? tx('No Facebook Page was shared. Pick at least one Page in the Facebook window.', 'कुनै Facebook पेज छानिएन। Facebook मा कम्तीमा एउटा पेज छान्नुहोस्।')
          : tx(`Could not connect (${r.reason}). Please try again.`, `जोड्न सकिएन (${r.reason})। फेरि प्रयास गर्नुहोस्।`),
    }
  }
  const fromLink = describe(linkResult)

  const connect = async () => {
    if (!business) return
    if (link.connect) router.setParams({ connect: undefined, pages: undefined, instagram: undefined, reason: undefined })
    setBusy(true)
    setError(null)
    setNote(null)
    const r = await connectMeta(business.id)
    setBusy(false)
    const d = describe(r)
    setNote(d.note)
    setError(d.error)
    load()
  }

  const remove = (a: SocialAccount) => {
    Alert.alert(tx('Remove this account?', 'यो खाता हटाउने?'), tx(`Content Hub will stop posting to ${a.name}.`, `Content Hub ले ${a.name} मा पोस्ट गर्न छोड्छ।`), [
      { text: tx('Cancel', 'रद्द'), style: 'cancel' },
      {
        text: tx('Remove', 'हटाउनुहोस्'),
        style: 'destructive',
        onPress: async () => {
          try {
            await disconnect(a.id)
            // The old "connected N pages" note no longer matches the list, so drop it.
            setNote(null)
            if (link.connect) router.setParams({ connect: undefined, pages: undefined, instagram: undefined, reason: undefined })
            load()
          } catch (e) {
            setError(e instanceof Error ? e.message : String(e))
          }
        },
      },
    ])
  }

  return (
    <View style={styles.card}>
      <Text style={[Type.h2, { color: Colors.ink }]}>{tx('Facebook & Instagram', 'Facebook र Instagram')}</Text>
      {!compact && (
        <Text style={[Type.sm, { color: Colors.ink2, marginTop: 4 }]}>
          {tx('Facebook opens its own login. We never see your password.', 'Facebook आफ्नै login खोल्छ। हामी तपाईंको पासवर्ड देख्दैनौँ।')}
        </Text>
      )}

      {accounts === null ? (
        <ActivityIndicator color={Colors.primary} style={{ marginVertical: Space.md }} />
      ) : (
        <View style={{ gap: Space.sm, marginTop: Space.md }}>
          {accounts.map((a) => (
            <View key={a.id} style={styles.row}>
              {a.picture_url ? (
                <Image source={{ uri: a.picture_url }} style={styles.avatar} accessibilityIgnoresInvertColors />
              ) : (
                <View style={[styles.avatar, { backgroundColor: BRAND[a.platform] }]} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={[Type.body, { fontWeight: '600', color: Colors.ink }]} numberOfLines={1}>
                  {a.platform === 'instagram' && a.username ? `@${a.username}` : a.name}
                </Text>
                <Text style={[Type.xs, { color: BRAND[a.platform], fontWeight: '700' }]}>{a.platform === 'facebook' ? 'Facebook Page' : 'Instagram'}</Text>
              </View>
              <Pressable onPress={() => remove(a)} accessibilityRole="button" accessibilityLabel={tx(`Remove ${a.name}`, `${a.name} हटाउनुहोस्`)} style={styles.remove}>
                <Text style={[Type.sm, { color: Colors.danger, fontWeight: '600' }]}>{tx('Remove', 'हटाउनुहोस्')}</Text>
              </Pressable>
            </View>
          ))}
          {accounts.length === 0 && (
            <Text style={[Type.sm, { color: Colors.ink2 }]}>{tx('Nothing connected yet.', 'अहिलेसम्म केही जोडिएको छैन।')}</Text>
          )}
        </View>
      )}

      {(note ?? fromLink.note) ? <Text style={[Type.sm, styles.note]}>{note ?? fromLink.note}</Text> : null}
      <ErrorText>{error ?? fromLink.error}</ErrorText>

      <Button
        variant={accounts?.length ? 'secondary' : 'primary'}
        label={accounts?.length ? tx('Connect another Page', 'अर्को पेज जोड्नुहोस्') : tx('Connect Facebook & Instagram', 'Facebook र Instagram जोड्नुहोस्')}
        loading={busy}
        onPress={connect}
        style={{ marginTop: Space.md }}
      />
      {!compact && (
        <Text style={[Type.xs, { color: Colors.ink2, marginTop: Space.sm }]}>
          {tx('Instagram must be a Business or Creator account linked to your Facebook Page.', 'Instagram चाहिँ Business वा Creator खाता हुनुपर्छ र Facebook पेजसँग जोडिएको हुनुपर्छ।')}
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Space.lg, borderWidth: 1, borderColor: Colors.line },
  row: { flexDirection: 'row', alignItems: 'center', gap: Space.md, minHeight: 52 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.neutralSoft },
  remove: { minHeight: 44, justifyContent: 'center', paddingHorizontal: Space.sm },
  note: { color: Colors.success, backgroundColor: Colors.successSoft, padding: Space.md, borderRadius: Radius.sm, marginTop: Space.md },
})
