// Market (spec §6.7, prototype pages/Market.jsx): IPO, FPO and reserved shares for an
// IPO-news business. Tabs Upcoming · Open · Results, a company card with a 2×2 facts grid,
// the post state and one action. SAMPLE data from lib/market-data.ts.
import { router } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'

import { Btn, Card, Chip, HeadLink, Icon, Note, Page, SampleChip, Segmented, useT } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'
import { useDemo } from '@/lib/demo'
import { draftForIssue, ISSUE_TYPE, ISSUES, POST_STATE, type Issue, type PostState } from '@/lib/market-data'

export default function Market() {
  const { tx, t, num } = useT()
  const { items, done, addDrafts, offline, limitHit, showToast } = useDemo()
  const [tab, setTab] = useState<Issue['tab']>('open')
  const [posts, setPosts] = useState<Record<string, PostState>>(() => Object.fromEntries(ISSUES.map((i) => [i.id, i.post])))
  const [checking, setChecking] = useState(false)
  const [justChecked, setJustChecked] = useState(false)

  const draftId = (i: Issue) => `mk-${i.id}`
  const stateOf = (i: Issue): PostState =>
    posts[i.id] === 'waiting' && done.some((x) => x.from?.id === draftId(i)) ? 'approved' : posts[i.id]
  const count = (k: Issue['tab']) => ISSUES.filter((i) => i.tab === k).length

  const make = (i: Issue) => {
    if (offline) return showToast({ text: tx('Making a post needs internet', 'पोस्ट बनाउन इन्टरनेट चाहिन्छ') })
    if (limitHit) return showToast({ text: tx('Monthly post limit reached', 'यो महिनाको पोस्ट सीमा पुग्यो'), action: tx('See plans', 'प्लान हेर्नुहोस्'), onAction: () => router.push('/plans') })
    setPosts((p) => ({ ...p, [i.id]: 'waiting' }))
    addDrafts([{ id: draftId(i), ...draftForIssue(i) }])
  }
  const review = (i: Issue) => {
    if (!items.some((x) => x.id === draftId(i))) addDrafts([{ id: draftId(i), ...draftForIssue(i) }])
    router.push({ pathname: '/review/[id]', params: { id: draftId(i) } })
  }
  const recheck = () => {
    if (offline) return showToast({ text: tx('Can’t check while offline', 'अफलाइनमा जाँच्न मिल्दैन') })
    setChecking(true)
    setTimeout(() => {
      setChecking(false)
      setJustChecked(true)
      showToast({ text: tx('All dates match the sources', 'सबै मिति स्रोतसँग मिल्छ'), success: true })
    }, 1100)
  }

  return (
    <Page
      title={tx('Market', 'बजार')}
      sub={tx('IPO, FPO and reserved shares', 'IPO, FPO र आरक्षित सेयर')}
      right={<HeadLink icon="calendar" label={tx('Calendar', 'पात्रो')} onPress={() => router.push('/calendar')} />}>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { id: 'upcoming', label: tx('Upcoming', 'आउँदै'), count: count('upcoming') },
          { id: 'open', label: tx('Open', 'खुला'), count: count('open') },
          { id: 'results', label: tx('Results', 'नतिजा'), count: count('results') },
        ]}
      />
      {offline ? <Note icon="wifi-off" text={tx('Showing dates saved 2 h ago. Posts can’t be made offline.', '२ घण्टा अघि सेभ गरिएका मिति। अफलाइनमा पोस्ट बन्दैन।')} /> : null}

      {ISSUES.filter((i) => i.tab === tab).map((i) => {
        const st = stateOf(i)
        const ty = ISSUE_TYPE[i.type]
        return (
          <Card key={i.id} style={{ padding: 14, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
              <View style={{ height: 28, paddingHorizontal: 8, borderRadius: 8, backgroundColor: ty.bg, justifyContent: 'center' }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: ty.fg, letterSpacing: 0.5 }}>{i.type}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{t(i.name)}</Text>
                <Text style={[Type.xs, { color: Colors.ink2 }]}>{t(i.sector)} · {t(ty.why)}</Text>
              </View>
              {i.urgent ? <Chip tone="needsYou">{tab === 'results' ? tx('Today', 'आज') : tx('Closing', 'बन्द हुँदै')}</Chip> : null}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.line, gap: 1 }}>
              {i.grid.map(([k, v]) => (
                <View key={k.en} style={{ width: '49.8%', flexGrow: 1, backgroundColor: Colors.surface, paddingHorizontal: 10, paddingVertical: 8 }}>
                  <Text style={{ fontSize: 11, color: Colors.ink2 }}>{t(k)}</Text>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: Colors.ink }} numberOfLines={1}>{t(v)}</Text>
                </View>
              ))}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Chip tone={POST_STATE[st].tone}>{t(POST_STATE[st].label)}</Chip>
              <View style={{ flex: 1 }} />
              {st === 'waiting' ? (
                <Btn size="compact" icon="eye" label={tx('Review post', 'पोस्ट हेर्नुहोस्')} onPress={() => review(i)} />
              ) : st === 'none' ? (
                <Btn size="compact" icon="zap" label={tx('Make post now', 'अहिले पोस्ट बनाउनुहोस्')} disabled={offline} onPress={() => make(i)} />
              ) : st === 'drafting' ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Icon name="star" size={14} color={Colors.primary} />
                  <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Ready in ~2 min', '~२ मिनेटमा तयार')}</Text>
                </View>
              ) : (
                <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Nothing to do', 'केही गर्नु छैन')}</Text>
              )}
            </View>
          </Card>
        )
      })}

      <View style={{ borderRadius: 12, backgroundColor: Colors.successSoft, borderWidth: 1, borderColor: '#BFE3D3', padding: 12, flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
        <Icon name="shield" size={18} color={Colors.success} />
        <Text style={[Type.xs, { flex: 1, color: Colors.ink }]}>
          <Text style={{ fontWeight: '800', fontSize: 13 }}>{tx('Dates checked with 2 sources', 'मिति २ स्रोतसँग जाँचियो')}{'\n'}</Text>
          {tx('SEBON notice and the issue manager · checked', 'SEBON सूचना र निष्कासन प्रबन्धक · जाँचेको')} {justChecked ? tx('just now', 'भर्खरै') : tx('2 h ago', '२ घण्टा अघि')}.{' '}
          {tx('Posts never say “buy” or promise profit.', 'पोस्टले कहिल्यै “किन्नुहोस्” वा नाफाको वाचा गर्दैन।')}
        </Text>
        <Pressable onPress={recheck} disabled={checking} accessibilityLabel={tx('Check again', 'फेरि जाँच्नुहोस्')} style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}>
          {checking ? <ActivityIndicator color={Colors.success} /> : <Icon name="refresh-cw" size={16} color={Colors.success} />}
        </Pressable>
      </View>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <SampleChip />
        <Text style={{ fontSize: 11, color: Colors.ink2 }}>{num(ISSUES.length)} {tx('sample issues · names and dates are placeholders', 'नमुना निष्कासन · नाम र मिति नमुना हुन्')}</Text>
      </View>
    </Page>
  )
}
