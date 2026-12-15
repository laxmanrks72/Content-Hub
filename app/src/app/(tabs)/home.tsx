// Home (spec §6.2), as in the prototype: business switcher, search, bell; brand-colour summary;
// Approve · Replies · Done; replies summary and agent activity.
// Real: your business, its posts (failed ones need you; posted ones in Done), linked pages.
// Sample (lib/demo-data.ts): the AI draft queue, replies, other businesses, agent activity.
import { Image } from 'expo-image'
import { router, useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import {
  Avatar, BizTag, Btn, Card, Chip, Divider, EmptyState, H2, Icon, IconBtn, IconTile, OfflineBar, PlatformBadge, PostThumb,
  SampleChip, Segmented, Sheet, useT,
} from '@/components/kit'
import { RepliesList } from '@/components/replies-list'
import { Switcher } from '@/components/switcher'
import { SocialAccounts } from '@/components/social-accounts'
import { Colors, Radius, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { AGENT_ACTIVITY, AGENTS, type ApproveItem, type Biz } from '@/lib/demo-data'
import { notifsFor, SHOW_SWITCHER, useDemo } from '@/lib/demo'
import { listPosts, type Post } from '@/lib/publish'
import { listAccounts, type SocialAccount } from '@/lib/social'

type Tab = 'approve' | 'replies' | 'done'
const NAVY = '#0E1726'
const NAVY_ACCENT = '#F2C14E'
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()

export default function Home() {
  const { lang, tx, t, num } = useT()
  const insets = useSafeAreaInsets()
  const { business } = useAuth()
  const demo = useDemo()
  const { selected, items, replies, done, bizList, bizById, readIds, offline, limitHit } = demo
  const [posts, setPosts] = useState<Post[]>([])
  const [accounts, setAccounts] = useState<SocialAccount[] | null>(null)
  const [tab, setTab] = useState<Tab>('approve')
  const [refreshing, setRefreshing] = useState(false)
  const [switcher, setSwitcher] = useState(false)
  const [preview, setPreview] = useState<ApproveItem | null>(null)
  const [search, setSearch] = useState(false)

  const load = useCallback(async () => {
    if (!business) return
    const [p, a] = await Promise.allSettled([listPosts(business.id), listAccounts(business.id)])
    if (p.status === 'fulfilled') setPosts(p.value)
    if (a.status === 'fulfilled') setAccounts(a.value)
  }, [business])

  useFocusEffect(
    useCallback(() => {
      load()
    }, [load]),
  )

  const refresh = async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }

  const now = new Date()
  const biz = selected === 'all' ? null : bizById(selected)
  const showReal = selected === 'all' || selected === 'me'
  const inScope = (x: { biz: string }) => selected === 'all' || x.biz === selected
  const myItems = items.filter(inScope)
  const myReplies = replies.filter(inScope)
  const myDone = done.filter(inScope)
  const failed = showReal ? posts.filter((p) => p.status === 'failed') : []
  const realDone = showReal ? posts.filter((p) => p.status === 'published') : []
  const scheduled = posts.filter((p) => p.status === 'scheduled')
  const postedToday = posts.filter((p) => p.status === 'published' && p.published_at && sameDay(new Date(p.published_at), now)).length
  const needYou = myItems.length + myReplies.filter((r) => !r.safe).length + failed.length
  const bizIds = bizList.map((b) => b.id)
  const newCount = notifsFor(selected, bizIds).filter((n) => n.unread && !readIds.includes(n.id)).length
  const scopeName = biz ? t(biz.name) : tx('All businesses', 'सबै व्यवसाय')
  const multi = SHOW_SWITCHER && demo.bizLimit > 1

  const when = (d: Date) => {
    const day = sameDay(d, now) ? tx('today', 'आज') : d.toLocaleDateString(lang === 'ne' ? 'ne-NP' : 'en-GB', { day: 'numeric', month: 'short' })
    const time = d.toLocaleTimeString(lang === 'ne' ? 'ne-NP' : 'en-US', { hour: 'numeric', minute: '2-digit' })
    return `${day} ${time}`
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg, paddingTop: insets.top }}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => (multi ? setSwitcher(true) : null)}
          accessibilityRole="button"
          accessibilityLabel={`${tx('Switch business', 'व्यवसाय छान्नुहोस्')}: ${scopeName}`}
          style={({ pressed }) => [styles.switchBtn, pressed && multi && { backgroundColor: Colors.neutralSoft }]}>
          {biz ? <Avatar biz={biz} size={38} /> : <Avatar all size={38} />}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[Type.xs, { color: Colors.ink2 }]} numberOfLines={1}>
              {biz ? t(biz.type) : `${num(bizList.length)} ${tx('businesses', 'व्यवसाय')}`}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: Colors.ink, flexShrink: 1 }} numberOfLines={1}>
                {scopeName}
              </Text>
              {multi ? <Icon name="chevron-down" size={16} color={Colors.ink2} /> : null}
            </View>
          </View>
        </Pressable>
        <IconBtn icon="search" label={tx('Search', 'खोज्नुहोस्')} onPress={() => setSearch(true)} />
        <IconBtn icon="bell" label={tx('Notifications', 'सूचना')} dot={newCount > 0} onPress={() => router.push('/notifications')} />
      </View>
      {offline ? <OfflineBar /> : null}

      <ScrollView
        contentContainerStyle={{ padding: Space.lg, gap: Space.lg, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[Colors.primary]} />}>
        <Pressable onPress={() => router.push('/demos')} accessibilityRole="button" style={styles.demos}>
          <Icon name="mc:view-grid-outline" size={22} color={Colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14.5, fontWeight: '800', color: Colors.ink }}>{tx('See demos for 5 kinds of users', '५ प्रकारका प्रयोगकर्ताको डेमो')}</Text>
            <Text style={{ fontSize: 12, color: Colors.ink2 }}>{tx('Farmer, shop, creator, bank/hotel, politician', 'किसान, पसल, क्रिएटर, बैंक/होटल, नेता')}</Text>
          </View>
          <Icon name="chevron-right" size={18} color={Colors.ink2} />
        </Pressable>
        {limitHit ? (
          <View style={styles.limit} accessibilityRole="alert">
            <Icon name="alert-circle" size={22} color={Colors.warn} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: Colors.warn, fontSize: 15 }}>{tx('Monthly post limit reached', 'यो महिनाको पोस्ट सीमा पुग्यो')}</Text>
              <Text style={{ fontSize: 13, color: '#6B4300', marginTop: 2 }}>
                {tx('30 of 30 posts used. New drafts are paused until you upgrade or buy a pack.', '३० मध्ये ३० पोस्ट प्रयोग भयो। अपग्रेड वा प्याक नकिनेसम्म नयाँ ड्राफ्ट रोकिएको छ।')}
              </Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                <Btn size="compact" label={tx('Upgrade', 'अपग्रेड')} onPress={() => router.push('/plans?limit=1')} />
                <Btn size="compact" variant="secondary" label={tx('Buy pack', 'प्याक किन्नुहोस्')} onPress={() => router.push('/plans?start=pack-posts')} />
              </View>
            </View>
          </View>
        ) : null}

        {/* Summary */}
        <View style={[styles.summary, { backgroundColor: biz ? biz.color : NAVY }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)' }}>{tx('To review today', 'आज हेर्नुपर्ने')}</Text>
            <SampleChip light />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
            <Text style={{ fontSize: 40, fontWeight: '800', lineHeight: 46, color: biz ? biz.accent : NAVY_ACCENT }}>{num(needYou)}</Text>
            <Text style={{ fontSize: 19, fontWeight: '700', color: '#fff' }}>{tx('need you', 'तपाईंलाई चाहिन्छ')}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            {[
              [tx('Scheduled', 'तालिकामा'), num(showReal ? scheduled.length + 6 : 6)],
              [tx('Posted today', 'आज पोस्ट'), num(showReal ? postedToday + 2 : 2)],
              [tx('Agents on', 'एजेन्ट चालु'), num('4/4')],
            ].map(([k, v]) => (
              <View key={k} style={styles.stat}>
                <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)' }} numberOfLines={1}>
                  {k}
                </Text>
                <Text style={{ fontSize: 19, fontWeight: '800', color: '#fff' }}>{v}</Text>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 }}>
            <Icon name="cpu" size={14} color="rgba(255,255,255,0.8)" />
            <Text style={{ fontSize: 11.5, color: 'rgba(255,255,255,0.8)' }}>
              {tx('Last run 8:22 AM · next 2:00 PM', 'पछिल्लो रन बिहान ८:२२ · अर्को दिउँसो २:००')}
            </Text>
          </View>
        </View>

        {showReal && accounts !== null && accounts.length === 0 ? <SocialAccounts compact /> : null}

        <Segmented<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { id: 'approve', label: tx('Approve', 'स्वीकृत'), count: myItems.length + failed.length },
            { id: 'replies', label: tx('Replies', 'जवाफ'), count: myReplies.length },
            { id: 'done', label: tx('Done', 'सकियो'), count: myDone.length + realDone.length },
          ]}
        />

        {tab === 'approve' ? (
          <>
            {failed.map((p) => (
              <RealPostRow key={p.id} post={p} sub={p.error ?? ''} chip={tx('Failed', 'असफल')} danger onPress={() => router.navigate('/create')} />
            ))}
            {myItems.length === 0 && failed.length === 0 ? (
              <Card>
                <EmptyState
                  icon="check-circle"
                  title="सबै काम सकियो ✓"
                  body={tx('Nothing to approve right now. Next post goes out today at 6:00 PM.', 'अहिले स्वीकृत गर्नुपर्ने केही छैन। अर्को पोस्ट आज बेलुका ६:०० मा जान्छ।')}
                  action={<Btn variant="secondary" icon="plus" label={tx('Create a post', 'पोस्ट बनाउनुहोस्')} onPress={() => router.navigate('/create')} />}
                />
              </Card>
            ) : null}
            {myItems.map((it) => (
              <ApproveCard key={it.id} item={it} biz={bizById(it.biz)} showBiz={!biz} onOpen={() => setPreview(it)} onApprove={() => demo.approve(it)} />
            ))}
            <RepliesSummary count={myReplies.length} safe={myReplies.filter((r) => r.safe).length} onOpen={() => setTab('replies')} />
            <AgentActivity />
          </>
        ) : null}

        {tab === 'replies' ? <RepliesList replies={myReplies} scope={selected} /> : null}

        {tab === 'done' ? (
          myDone.length + realDone.length === 0 ? (
            <Text style={[Type.sm, { color: Colors.ink2, textAlign: 'center' }]}>{tx('Nothing posted yet.', 'अहिलेसम्म केही पोस्ट भएको छैन।')}</Text>
          ) : (
            <Card>
              {realDone.map((p, i) => (
                <View key={p.id}>
                  {i > 0 ? <Divider /> : null}
                  <RealPostRow post={p} sub={when(new Date(p.published_at ?? p.created_at))} chip={tx('Posted', 'पोस्ट भयो')} flat />
                </View>
              ))}
              {myDone.map((dn, i) => {
                const b = bizById(dn.biz)
                return (
                  <View key={dn.id}>
                    {i > 0 || realDone.length > 0 ? <Divider /> : null}
                    <View style={{ flexDirection: 'row', gap: 12, padding: 12 }}>
                      <PostThumb biz={b} headline={dn.from ? t(dn.from.headline) : '✓'} format={dn.from?.format.en} size={52} />
                      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                        {!biz ? <BizTag biz={b} /> : null}
                        <Text style={{ fontSize: 13.5, fontWeight: '700', color: Colors.ink }} numberOfLines={2}>
                          {t(dn.title)}
                        </Text>
                        <Text style={[Type.xs, { color: Colors.ink2 }]}>{t(dn.when)}</Text>
                        <Text style={[Type.xs, { color: Colors.ink2 }]}>
                          {tx('Approved by', 'स्वीकृत गर्ने')} {dn.by}
                        </Text>
                      </View>
                      <Chip tone={dn.state === 'posted' ? 'posted' : 'approved'} icon={dn.state === 'posted' ? 'send' : 'check'}>
                        {dn.state === 'posted' ? tx('Posted', 'पोस्ट भयो') : tx('Approved', 'स्वीकृत')}
                      </Chip>
                    </View>
                  </View>
                )
              })}
            </Card>
          )
        ) : null}
      </ScrollView>

      {/* Business switcher */}
      <Switcher open={switcher} onClose={() => setSwitcher(false)} />

      {/* Quick review */}
      <Sheet open={!!preview} onClose={() => setPreview(null)} title={preview ? t(bizById(preview.biz).name) : ''}>
        {preview ? (
          <QuickReview
            item={preview}
            biz={bizById(preview.biz)}
            onApprove={() => { demo.approve(preview); setPreview(null) }}
            onEdit={() => { const id = preview.id; setPreview(null); router.push(`/review/${id}`) }}
            onChanges={() => { const id = preview.id; setPreview(null); router.push(`/review/${id}?note=1`) }}
          />
        ) : null}
      </Sheet>

      {/* Search */}
      <SearchSheet open={search} onClose={() => setSearch(false)} onPick={(it) => { setSearch(false); setPreview(it) }} />
    </View>
  )
}

/* ================= pieces ================= */

function ApproveCard({ item, biz, showBiz, onApprove, onOpen }: { item: ApproveItem; biz: Biz; showBiz: boolean; onApprove: () => void; onOpen: () => void }) {
  const { tx, t } = useT()
  return (
    <Card style={{ padding: 12 }}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <PostThumb biz={biz} headline={t(item.headline)} format={item.format.en} size={76} />
        <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
          {showBiz ? <BizTag biz={biz} /> : null}
          <Text style={{ fontSize: 15, fontWeight: '700', color: Colors.ink, lineHeight: 20 }} numberOfLines={2}>
            {t(item.title)}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
            <Chip tone={item.urgent ? 'waiting' : 'neutral'} icon="clock">
              {t(item.due)}
            </Chip>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>{t(item.format)}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {item.platforms.map((p) => (
              <PlatformBadge key={p} p={p} />
            ))}
          </View>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
        <Btn size="compact" variant="secondary" label={tx('Open', 'खोल्नुहोस्')} onPress={onOpen} style={{ flex: 1 }} />
        <Btn size="compact" icon="check" label={tx('Approve', 'ठिक छ')} onPress={onApprove} style={{ flex: 1.4 }} />
      </View>
    </Card>
  )
}

function RealPostRow({ post, sub, chip, danger, flat, onPress }: { post: Post; sub: string; chip: string; danger?: boolean; flat?: boolean; onPress?: () => void }) {
  const { tx } = useT()
  const body = (
    <View style={{ flexDirection: 'row', gap: Space.md, padding: Space.md, alignItems: 'center' }}>
      {post.image_url ? (
        <Image source={{ uri: post.image_url }} style={styles.thumb} contentFit="cover" />
      ) : (
        <View style={[styles.thumb, { backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center' }]}>
          <Icon name="edit-3" color={Colors.primary} />
        </View>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[Type.sm, { fontWeight: '600', color: Colors.ink }]} numberOfLines={2}>
          {post.message || tx('(photo only)', '(फोटो मात्र)')}
        </Text>
        <Text style={[Type.xs, { color: danger ? Colors.danger : Colors.ink2, marginTop: 2 }]} numberOfLines={2}>
          {post.platform === 'facebook' ? 'Facebook' : 'Instagram'} · {sub}
        </Text>
      </View>
      <Chip tone={danger ? 'danger' : 'posted'}>{chip}</Chip>
    </View>
  )
  if (flat) return body
  return <Card onPress={onPress}>{body}</Card>
}

function RepliesSummary({ count, safe, onOpen }: { count: number; safe: number; onOpen: () => void }) {
  const { tx, num } = useT()
  const needs = count - safe
  return (
    <Card onPress={onOpen} style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <IconTile name="message-circle" size={44} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={{ fontWeight: '700', fontSize: 15, color: Colors.ink }}>
          {num(count)} {tx(count === 1 ? 'reply waiting' : 'replies waiting', 'जवाफ बाँकी')}
        </Text>
        <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
          <Chip tone="approved">
            {num(safe)} {tx(safe === 1 ? 'safe draft' : 'safe drafts', 'सुरक्षित ड्राफ्ट')}
          </Chip>
          {needs > 0 ? (
            <Chip tone="needsYou">
              {num(needs)} {tx('needs you', 'तपाईं चाहिन्छ')}
            </Chip>
          ) : null}
        </View>
      </View>
      <Icon name="chevron-right" color={Colors.ink2} />
    </Card>
  )
}

function AgentActivity() {
  const { tx, t } = useT()
  const icons: Record<string, string> = { planner: 'calendar', writer: 'edit-3', designer: 'star', editor: 'shield' }
  return (
    <View>
      <H2 right={<Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Today', 'आज')}</Text>}>{tx('Agent activity', 'एजेन्टको काम')}</H2>
      <Card>
        {AGENT_ACTIVITY.map((a, i) => (
          <View key={a.agent}>
            {i > 0 ? <Divider /> : null}
            <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 14, paddingVertical: 12 }}>
              <IconTile name={icons[a.agent]} bg={Colors.neutralSoft} fg={Colors.ink2} size={36} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13.5, fontWeight: '700', color: Colors.ink }}>{t(AGENTS[a.agent])}</Text>
                <Text style={{ fontSize: 13, color: Colors.ink2 }}>{t(a.text)}</Text>
              </View>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{t(a.time)}</Text>
            </View>
          </View>
        ))}
      </Card>
    </View>
  )
}

function QuickReview({ item, biz, onApprove, onChanges, onEdit }: { item: ApproveItem; biz: Biz; onApprove: () => void; onChanges: () => void; onEdit: () => void }) {
  const { tx, t } = useT()
  return (
    <View style={{ gap: 14, paddingBottom: 8 }}>
      <View style={{ alignItems: 'center', paddingVertical: 10, backgroundColor: Colors.neutralSoft, borderRadius: 16 }}>
        <PostThumb biz={biz} headline={t(item.headline)} format={item.format.en} size={200} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
        <Chip tone="waiting">{tx('Waiting', 'पर्खँदै')}</Chip>
        <Chip tone="neutral">v1</Chip>
        <Chip tone="neutral" icon="clock">
          {t(item.due)}
        </Chip>
        {item.platforms.map((p) => (
          <PlatformBadge key={p} p={p} />
        ))}
      </View>
      <Text style={[Type.h2, { color: Colors.ink }]}>{t(item.title)}</Text>
      <Text style={[Type.body, { color: Colors.ink }]}>{t(item.caption)}</Text>
      <View style={{ borderRadius: 12, backgroundColor: Colors.successSoft, padding: 12, flexDirection: 'row', gap: 8 }}>
        <Icon name="shield" size={18} color={Colors.success} />
        <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.success, flex: 1 }}>{tx('Checks passed: facts, safe claims, design', 'जाँच पास: तथ्य, सुरक्षित दाबी, डिजाइन')}</Text>
      </View>
      <Btn variant="secondary" icon="edit-2" label={tx('Edit in full editor', 'पूरा एडिटरमा बदल्नुहोस्')} onPress={onEdit} />
      <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'center' }]}>{tx('Nothing goes out without your approval.', 'तपाईंको स्वीकृति बिना केही पनि पोस्ट हुँदैन।')}</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Btn variant="secondary" icon="rotate-ccw" label={tx('Request changes', 'परिवर्तन माग्नुहोस्')} onPress={onChanges} style={{ flex: 1 }} size="compact" />
        <Btn icon="check" label={tx('Approve', 'स्वीकृत')} onPress={onApprove} style={{ flex: 1 }} />
      </View>
    </View>
  )
}

function SearchSheet({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (it: ApproveItem) => void }) {
  const { tx, t } = useT()
  const { items, bizById } = useDemo()
  const [q, setQ] = useState('')
  const hits = q.trim() ? items.filter((x) => `${x.title.en} ${x.title.ne} ${x.caption.en} ${x.caption.ne}`.toLowerCase().includes(q.trim().toLowerCase())) : items
  return (
    <Sheet open={open} onClose={onClose} title={tx('Search posts', 'पोस्ट खोज्नुहोस्')}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.line, paddingHorizontal: 12 }}>
        <Icon name="search" size={18} color={Colors.ink2} />
        <TextInput value={q} onChangeText={setQ} autoFocus placeholder={tx('Dashain, IPO, offer…', 'दशैँ, IPO, अफर…')} placeholderTextColor={Colors.ink2} style={{ flex: 1, fontSize: 15, color: Colors.ink }} />
      </View>
      <View style={{ gap: 4, marginTop: 10 }}>
        {hits.map((it) => (
          <Pressable key={it.id} onPress={() => onPick(it)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 8 }}>
            <PostThumb biz={bizById(it.biz)} headline={t(it.headline)} format={it.format.en} size={44} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: Colors.ink, fontSize: 13.5 }} numberOfLines={1}>
                {t(it.title)}
              </Text>
              <Text style={[Type.xs, { color: Colors.ink2 }]}>{t(it.due)}</Text>
            </View>
          </Pressable>
        ))}
        {hits.length === 0 ? <Text style={[Type.sm, { color: Colors.ink2, textAlign: 'center', padding: 16 }]}>{tx('No posts match.', 'मिल्ने पोस्ट छैन।')}</Text> : null}
      </View>
    </Sheet>
  )
}

const styles = StyleSheet.create({
  demos: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: Colors.primary, backgroundColor: Colors.primarySoft },
  header: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.line },
  switchBtn: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10, height: 50, paddingLeft: 4, paddingRight: 8, borderRadius: 12 },
  summary: { borderRadius: Radius.xl, padding: Space.lg },
  stat: { flex: 1, borderRadius: Radius.md, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 10, paddingVertical: 8 },
  limit: { borderRadius: 16, borderWidth: 1, borderColor: '#F3D9A8', backgroundColor: Colors.warnSoft, padding: 14, flexDirection: 'row', gap: 12 },
  thumb: { width: 52, height: 52, borderRadius: 10 },
})
