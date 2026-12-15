// Notifications (spec §6.11), opened from the bell. Tabs All · Needs action · System,
// grouped Today / Yesterday, unread dot, mark all read, each row opens where it points.
// SAMPLE rows (lib/demo-data.ts NOTIFICATIONS). Real push messages still arrive on the phone.
import { router } from 'expo-router'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'

import { BizTag, Card, Divider, EmptyState, Icon, IconBtn, Page, Segmented, useT } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'
import { AGENTS, type Notif } from '@/lib/demo-data'
import { notifsFor, useDemo } from '@/lib/demo'

const TONES: Record<Notif['tone'], [string, string]> = {
  warn: [Colors.warnSoft, Colors.warn], danger: [Colors.dangerSoft, Colors.danger], success: [Colors.successSoft, Colors.success],
  primary: [Colors.primarySoft, Colors.primary], neutral: [Colors.neutralSoft, Colors.ink2],
}

export default function Notifications() {
  const { tx, t, num } = useT()
  const { selected, bizList, readIds, markRead, bizById, items, showToast } = useDemo()
  const [tab, setTab] = useState<'all' | 'action' | 'system'>('all')
  const isUnread = (n: Notif) => n.unread && !readIds.includes(n.id)
  const mine = notifsFor(selected, bizList.map((b) => b.id))
  const shown = mine.filter((n) => (tab === 'all' ? true : n.kind === tab))
  const unread = mine.filter(isUnread)
  const count = (k: string) => mine.filter((n) => n.kind === k && isUnread(n)).length
  const groups = ([['today', tx('Today', 'आज')], ['yesterday', tx('Yesterday', 'हिजो')]] as const)
    .map(([id, label]) => ({ id, label, rows: shown.filter((n) => n.day === id) }))
    .filter((g) => g.rows.length)

  const open = (n: Notif) => {
    markRead([n.id])
    const { to, id } = n.link
    if (to === 'plans') return router.push('/plans')
    if (to === 'approve') {
      if (id && items.some((x) => x.id === id)) return router.push(`/review/${id}`)
      showToast({ text: tx('Already approved. It is in Done.', 'पहिले नै स्वीकृत भयो। सकिएकोमा छ।') })
      return router.navigate('/home')
    }
    if (to === 'replies' || to === 'done') return router.navigate('/home')
    router.navigate(`/${to}`)
  }

  return (
    <Page
      title={tx('Notifications', 'सूचना')}
      right={
        <>
          <Pressable disabled={!unread.length} onPress={() => markRead(unread.map((n) => n.id))} style={{ height: 44, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 4, opacity: unread.length ? 1 : 0.45 }}>
            <Icon name="check-square" size={17} color={unread.length ? Colors.primary : Colors.ink2} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: unread.length ? Colors.primary : Colors.ink2 }}>{tx('Mark all read', 'सबै पढियो')}</Text>
          </Pressable>
          <IconBtn icon="settings" label={tx('Notification settings', 'सूचना सेटिङ')} onPress={() => { router.navigate('/hub'); showToast({ text: tx('Notification settings are in Hub → Notifications', 'सूचना सेटिङ हब → सूचनामा छ') }) }} />
        </>
      }>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { id: 'all', label: tx('All', 'सबै'), count: unread.length || null },
          { id: 'action', label: tx('Needs action', 'काम चाहिने'), count: count('action') || null },
          { id: 'system', label: tx('System', 'सिस्टम'), count: count('system') || null },
        ]}
      />
      {groups.length === 0 ? (
        <Card>
          <EmptyState
            icon="bell-off"
            tone="neutral"
            title={tab === 'action' ? 'सबै काम सकियो' : tx('No notifications yet', 'अहिलेसम्म सूचना छैन')}
            body={tab === 'action' ? tx('Nothing needs you right now.', 'अहिले केही गर्नु पर्दैन।') : tx('Posts, replies and agent updates will show up here.', 'पोस्ट, जवाफ र एजेन्टका खबर यहाँ आउँछन्।')}
          />
        </Card>
      ) : (
        groups.map((g) => (
          <View key={g.id}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.ink2, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, marginLeft: 4 }}>{g.label}</Text>
            <Card style={{ overflow: 'hidden' }}>
              {g.rows.map((n, i) => {
                const u = isUnread(n)
                const [bg, fg] = TONES[n.tone]
                const biz = n.biz ? bizById(n.biz) : null
                const meta = [t(n.time), n.agent ? t(AGENTS[n.agent]) : null].filter(Boolean).join(' · ')
                return (
                  <View key={n.id}>
                    {i > 0 ? <Divider /> : null}
                    <Pressable onPress={() => open(n)} accessibilityRole="button" style={({ pressed }) => [{ flexDirection: 'row', gap: 12, padding: 14, minHeight: 72 }, u && { backgroundColor: 'rgba(234,238,255,0.5)' }, pressed && { backgroundColor: '#F8F9FB' }]}>
                      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name={n.icon} size={19} color={fg} />
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={{ fontSize: 15, lineHeight: 20, fontWeight: u ? '700' : '500', color: Colors.ink }}>{t(n.title)}</Text>
                        <Text style={{ fontSize: 13, color: Colors.ink2, marginTop: 2 }}>{t(n.detail)}</Text>
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginTop: 6 }}>
                          {selected === 'all' && biz ? <BizTag biz={biz} /> : null}
                          <Text style={[Type.xs, { color: Colors.ink2 }]}>{meta}</Text>
                        </View>
                      </View>
                      <View style={{ alignItems: 'flex-end', justifyContent: 'space-between', paddingVertical: 2 }}>
                        {u ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary }} /> : <View style={{ height: 10 }} />}
                        <Icon name="chevron-right" size={18} color={Colors.ink2} />
                      </View>
                    </Pressable>
                  </View>
                )
              })}
            </Card>
          </View>
        ))
      )}
      <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'center' }]}>
        {tx(`${num(mine.length)} notifications · sample data`, `${num(mine.length)} सूचना · नमुना डाटा`)}
      </Text>
    </Page>
  )
}
