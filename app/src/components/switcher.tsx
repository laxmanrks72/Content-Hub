// Business switcher sheet (agency plan): pick a business or All, manage (remove), add another.
import { router } from 'expo-router'
import { useState, type ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'

import { Avatar, Btn, Chip, Icon, IconTile, Sheet, useT } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'
import { PLANS, type Biz } from '@/lib/demo-data'
import { useDemo } from '@/lib/demo'

/** Switcher (agency plan): pick a business, manage (remove), add another. */
export function Switcher({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { tx, t, num } = useT()
  const { bizList, selected, setSelected, items, removeBiz, bizLimit, planId } = useDemo()
  const [manage, setManage] = useState(false)
  const [removing, setRemoving] = useState<Biz | null>(null)
  const plan = PLANS.find((p) => p.id === planId)
  const choose = (id: string) => {
    setSelected(id)
    setTimeout(onClose, 200)
  }
  const row = ({ id, avatar, title, sub, count }: { id: string; avatar: ReactNode; title: string; sub: string; count: number }) => {
    const on = selected === id
    return (
      <Pressable key={id} onPress={() => choose(id)} accessibilityRole="button" accessibilityState={{ selected: on }}
        style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 12 }, on && { backgroundColor: Colors.primarySoft }]}>
        {avatar}
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ fontWeight: '700', fontSize: 15, color: Colors.ink }} numberOfLines={1}>
            {title}
          </Text>
          <Text style={[Type.xs, { color: Colors.ink2 }]}>{sub}</Text>
        </View>
        {count > 0 ? (
          <Text style={{ minWidth: 24, height: 24, lineHeight: 24, paddingHorizontal: 7, borderRadius: 12, backgroundColor: Colors.warnSoft, color: Colors.warn, fontSize: 11.5, fontWeight: '800', textAlign: 'center', overflow: 'hidden' }}>{num(count)}</Text>
        ) : null}
        <View style={{ width: 24, alignItems: 'center' }}>{on ? <Icon name="check" color={Colors.primary} /> : null}</View>
      </Pressable>
    )
  }
  return (
    <>
      <Sheet open={open && !removing} onClose={() => { onClose(); setManage(false) }} title={manage ? tx('Manage businesses', 'व्यवसाय मिलाउनुहोस्') : tx('Switch business', 'व्यवसाय छान्नुहोस्')}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <Text style={[Type.xs, { color: Colors.ink2, flex: 1 }]}>
            {tx(`${plan?.name.en} plan · ${bizList.length} of ${bizLimit} businesses`, `${plan?.name.ne} प्लान · ${num(bizLimit)} मध्ये ${num(bizList.length)} व्यवसाय`)}
          </Text>
          <Pressable onPress={() => setManage((m) => !m)} style={{ height: 36, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icon name={manage ? 'check' : 'settings'} size={15} color={Colors.primary} />
            <Text style={{ fontWeight: '700', color: Colors.primary, fontSize: 13 }}>{manage ? tx('Done', 'भयो') : tx('Manage', 'मिलाउनुहोस्')}</Text>
          </Pressable>
        </View>
        <View style={{ gap: 4 }}>
          {!manage ? row({ id: 'all', avatar: <Avatar all size={44} />, title: tx('All businesses', 'सबै व्यवसाय'), sub: `${num(bizList.length)} ${tx('businesses', 'व्यवसाय')}`, count: items.length }) : null}
          {bizList.map((b) =>
            manage ? (
              <View key={b.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8 }}>
                <Avatar biz={b} size={44} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ fontWeight: '700', fontSize: 15, color: Colors.ink }} numberOfLines={1}>
                    {t(b.name)}
                  </Text>
                  <Text style={[Type.xs, { color: Colors.ink2 }]}>{t(b.type)}</Text>
                </View>
                {b.real ? (
                  <Chip tone="posted">{tx('Yours', 'तपाईंको')}</Chip>
                ) : (
                  <Pressable onPress={() => setRemoving(b)} style={{ height: 44, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Icon name="minus-circle" size={18} color={Colors.danger} />
                    <Text style={{ color: Colors.danger, fontWeight: '700', fontSize: 13 }}>{tx('Remove', 'हटाउनुहोस्')}</Text>
                  </Pressable>
                )}
              </View>
            ) : (
              row({ id: b.id, avatar: <Avatar biz={b} size={44} />, title: t(b.name), sub: t(b.type), count: items.filter((x) => x.biz === b.id).length })
            ),
          )}
          <View style={{ borderTopWidth: 1, borderTopColor: Colors.line, marginTop: 8, paddingTop: 8 }}>
            {bizList.length < bizLimit ? (
              <Pressable onPress={() => { onClose(); setManage(false); router.push('/add-business') }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8 }}>
                <View style={{ width: 44, height: 44, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: '#AFC0FF', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="plus" color={Colors.primary} />
                </View>
                <View>
                  <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 15 }}>{tx('Add another business', 'अर्को व्यवसाय थप्नुहोस्')}</Text>
                  <Text style={{ fontSize: 11, color: Colors.ink2 }}>{tx(`${bizLimit - bizList.length} left in your plan`, `प्लानमा ${num(bizLimit - bizList.length)} बाँकी`)}</Text>
                </View>
              </Pressable>
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8 }}>
                <IconTile name="alert-circle" bg={Colors.warnSoft} fg={Colors.warn} size={44} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, color: Colors.ink }}>{tx(`Plan full (${bizLimit} businesses)`, `प्लान भरियो (${num(bizLimit)} व्यवसाय)`)}</Text>
                  <Text style={{ fontSize: 11, color: Colors.ink2 }}>{tx('Upgrade to add more', 'थप्न प्लान बढाउनुहोस्')}</Text>
                </View>
                <Btn size="compact" label={tx('Upgrade', 'बढाउनुहोस्')} onPress={() => { onClose(); router.push('/plans') }} />
              </View>
            )}
          </View>
        </View>
      </Sheet>

      <Sheet open={!!removing} onClose={() => setRemoving(null)} title={removing ? `${tx('Remove', 'हटाउने:')} ${t(removing.name)}?` : ''}>
        {removing ? (
          <View style={{ gap: 12 }}>
            {[
              tx('Agents stop and scheduled posts are cancelled.', 'एजेन्ट रोकिन्छ र तालिकाका पोस्ट रद्द हुन्छन्।'),
              tx('Posts, rules and brand kit are kept for 30 days. Add it back to restore.', 'पोस्ट, नियम र ब्रान्ड किट ३० दिन राखिन्छ। फेरि थपे फर्किन्छ।'),
              tx('Social accounts are not deleted, only disconnected.', 'सामाजिक खाता मेटिँदैन, जोडाइ मात्र छुट्छ।'),
              tx(`Your plan frees 1 slot (${bizList.length - 1} of ${bizLimit}).`, `प्लानमा १ ठाउँ खाली हुन्छ (${num(bizLimit)} मध्ये ${num(bizList.length - 1)})।`),
            ].map((x) => (
              <Text key={x} style={{ fontSize: 13.5, color: Colors.ink }}>
                • {x}
              </Text>
            ))}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Btn variant="secondary" label={tx('Keep', 'राख्नुहोस्')} onPress={() => setRemoving(null)} style={{ flex: 1 }} />
              <Btn variant="danger" icon="minus-circle" label={tx('Remove', 'हटाउनुहोस्')} onPress={() => { removeBiz(removing); setRemoving(null) }} style={{ flex: 1 }} />
            </View>
          </View>
        ) : null}
      </Sheet>
    </>
  )
}

