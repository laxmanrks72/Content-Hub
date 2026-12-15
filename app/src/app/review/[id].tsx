// Review / Editor (spec §6.4): platform previews (FB 1:1, IG 4:5, TikTok and Story 9:16),
// 3 style variants, quick fixes, caption + hashtags + character counts, design sheets
// (template, colours, text, photo), checks with a "remove the claim" fix, consent when a
// person is in the photo, schedule with best time, version history, request changes.
// Works on SAMPLE drafts (lib/demo-data.ts). "Agents" are simulated with short waits.
import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'

import { Avatar, Btn, Card, Chip, Divider, Icon, IconTile, Page, PlatformBadge, Segmented, Sheet, useT } from '@/components/kit'
import { PostCanvas } from '@/components/post-canvas'
import { Colors, Radius, Type } from '@/constants/theme'
import { BIZ_COPY, type L } from '@/lib/demo-data'
import { useDemo } from '@/lib/demo'
import type { Layout } from '@/lib/templates'

const PLATFORMS = [
  { id: 'fb', name: 'Facebook', ratio: '1:1', w: 272, h: 272 },
  { id: 'ig', name: 'Instagram', ratio: '4:5', w: 252, h: 315 },
  { id: 'tt', name: 'TikTok', ratio: '9:16', w: 196, h: 348 },
  { id: 'story', name: 'Story', ratio: '9:16', w: 196, h: 348 },
] as const
const LIMITS: Record<string, number> = { FB: 63206, IG: 2200, TT: 2200, YT: 5000, Viber: 7000 }
const DAYS: L[] = [{ en: 'Today', ne: 'आज' }, { en: 'Tomorrow', ne: 'भोलि' }, { en: 'Sat', ne: 'शनिबार' }]
const TIMES: L[] = [{ en: '10:00 AM', ne: 'बिहान १०:००' }, { en: '1:00 PM', ne: 'दिउँसो १:००' }, { en: '5:30 PM', ne: 'बेलुका ५:३०' }, { en: '6:15 PM', ne: 'बेलुका ६:१५' }]
const BEST = 3
const LAYOUTS: Layout[] = ['frame', 'split', 'full']
const FIXES = [
  { id: 'shorter', en: 'Shorter', ne: 'छोटो बनाऊ', note: { en: 'Caption made shorter, as you asked', ne: 'क्याप्सन छोटो बनाइयो, तपाईंले भनेजस्तै' } },
  { id: 'fun', en: 'More fun', ne: 'अझ रमाइलो', note: { en: 'Made more fun', ne: 'अझ रमाइलो बनाइयो' } },
  { id: 'formal', en: 'Formal', ne: 'Formal', note: { en: 'Made formal', ne: 'औपचारिक बनाइयो' } },
  { id: 'price', en: 'Add price', ne: 'मूल्य थप', note: { en: 'Price added', ne: 'मूल्य थपियो' } },
  { id: 'english', en: 'Add Nepali too', ne: 'अंग्रेजीमा पनि', note: { en: 'Both languages in caption', ne: 'नेपाली र अंग्रेजी दुवै थपियो' } },
]
const firstSentence = (x: string) => x.match(/^[^.।!?]+[.।!?]/)?.[0] ?? x

export default function Review() {
  const { tx, t, lang } = useT()
  const { id, note: noteParam, fail } = useLocalSearchParams<{ id: string; note?: string; fail?: string }>()
  const { items, bizById, approve: approveItem, offline } = useDemo()
  const item = items.find((x) => x.id === id)
  if (!item)
    return (
      <Page title={tx('Review', 'हेर्नुहोस्')}>
        <Card style={{ padding: 20, alignItems: 'center', gap: 10 }}>
          <Icon name="check-circle" size={32} color={Colors.success} />
          <Text style={[Type.body, { color: Colors.ink, textAlign: 'center' }]}>{tx('This post was already approved. It is in Done.', 'यो पोस्ट पहिले नै स्वीकृत भयो। सकिएकोमा छ।')}</Text>
          <Btn label={tx('Back to Home', 'गृहमा फर्कनुहोस्')} onPress={() => router.navigate('/home')} />
        </Card>
      </Page>
    )
  return <Editor key={item.id} itemId={item.id} openNote={noteParam === '1'} checkFail={fail === '1'} lang={lang} t={t} tx={tx} biz={bizById(item.biz)} item={item} offline={offline} onApprove={approveItem} />
}

function Editor({ item, biz, openNote, checkFail, tx, t, lang, offline, onApprove }: any) {
  const copy = BIZ_COPY[item.biz] ?? BIZ_COPY.me
  const people = !!item.people
  const [platform, setPlatform] = useState<(typeof PLATFORMS)[number]['id']>(item.platforms.includes('IG') ? 'ig' : 'fb')
  const [variant, setVariant] = useState(0)
  const [regen, setRegen] = useState(false)
  const [fixing, setFixing] = useState<string | null>(null)
  const [cap, setCap] = useState<L>(() => (checkFail ? { en: item.caption.en + copy.risky.en, ne: item.caption.ne + copy.risky.ne } : { ...item.caption }))
  const [claimFixed, setClaimFixed] = useState(!checkFail)
  const [applied, setApplied] = useState<string[]>([])
  const [price, setPrice] = useState(false)
  const [tags, setTags] = useState<string[]>(copy.hashtags)
  const [newTag, setNewTag] = useState('')
  const [editing, setEditing] = useState(false)
  const [consent, setConsent] = useState(!people)
  const [status, setStatus] = useState<'waiting' | 'drafting' | 'approved'>('waiting')
  const [versions, setVersions] = useState<{ v: number; note: L }[]>([
    { v: 1, note: { en: 'First draft by Writer + Designer', ne: 'लेखक + डिजाइनरको पहिलो ड्राफ्ट' } },
    { v: 2, note: { en: 'Title made bigger, as you asked', ne: 'शीर्षक ठूलो बनाइयो, तपाईंले भनेजस्तै' } },
  ])
  const [design, setDesign] = useState<{ layout: Layout | null; colorKey: 'main' | 'accent' | 'light'; textSize: 'S' | 'M' | 'L'; brightness: number; zoom: number; bgRemoved: boolean }>({
    layout: null, colorKey: 'main', textSize: 'L', brightness: 100, zoom: 1, bgRemoved: false,
  })
  const [sched, setSched] = useState({ day: 0, time: 2 })
  const [sheet, setSheet] = useState<string | null>(openNote ? 'note' : null)
  const [note, setNote] = useState('')
  const [local, setLocal] = useState<{ text: string; success?: boolean } | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms))
  const toast = (text: string, success?: boolean) => {
    setLocal({ text, success })
    later(() => setLocal((c) => (c?.text === text ? null : c)), 3500)
  }
  const needNet = () => toast(tx('Needs internet. Try again when you are online.', 'इन्टरनेट चाहिन्छ। अनलाइन भएपछि प्रयास गर्नुहोस्।'))

  const version = versions[versions.length - 1].v
  const addVersion = (n: L) => setVersions((vs) => [...vs, { v: vs[vs.length - 1].v + 1, note: n }])
  const regenerate = (after: () => void, ms = 1100) => {
    setRegen(true)
    later(() => { setRegen(false); setFixing(null); after() }, ms)
  }

  const headline = variant === 2 ? t(copy.variants[2]) : t(item.headline)
  const sub = variant === 2 ? t(item.headline) : variant === 1 ? undefined : t(biz.name)
  const pct = /\[X\]%|%/.test(item.headline.en)
  const badge = price ? 'Rs. [X]' : pct && variant !== 2 ? tx('[X]% OFF', '[X]% छुट') : undefined
  const layout = design.layout ?? LAYOUTS[variant]
  const brand =
    design.colorKey === 'accent'
      ? { main: biz.accent, accent: biz.color, bg: '#FBF7F2' }
      : design.colorKey === 'light'
        ? { main: '#8A7A66', accent: biz.accent, bg: '#FBF7F2' }
        : { main: biz.color, accent: biz.accent, bg: '#FBF7F2' }
  const textScale = design.textSize === 'S' ? 0.8 : design.textSize === 'M' ? 1 : 1.18

  const pickVariant = (i: number) => {
    if (i === variant) return
    setVariant(i)
    setFixing('variant')
    regenerate(() => {}, 650)
  }
  const applyFix = (f: (typeof FIXES)[number]) => {
    if (offline) return needNet()
    if (regen) return
    setFixing(f.id)
    regenerate(() => {
      setCap((c) => {
        switch (f.id) {
          case 'shorter': return { en: `${firstSentence(c.en)} ${copy.cta.en}.`, ne: `${firstSentence(c.ne)} ${copy.cta.ne}।` }
          case 'fun': return { en: `Big news! ${c.en}`, ne: `खुसीको खबर! ${c.ne}` }
          case 'formal': return { en: `Dear customers, ${c.en}`, ne: `आदरणीय ग्राहकवृन्द, ${c.ne}` }
          case 'price': return { en: `${c.en} Price: Rs. [X].`, ne: `${c.ne} मूल्य: रु. [X]।` }
          case 'english': return { en: `${c.en}\n\n${c.ne}`, ne: `${c.ne}\n\n${c.en}` }
          default: return c
        }
      })
      if (f.id === 'price') setPrice(true)
      setApplied((a) => [...a, f.id])
      addVersion(f.note)
      toast(`${t(f.note)} · v${version + 1}`)
    })
  }
  const fixClaim = () => {
    if (regen) return
    setFixing('claim')
    regenerate(() => {
      setCap((c) => ({ en: c.en.replace(copy.risky.en, ''), ne: c.ne.replace(copy.risky.ne, '') }))
      setClaimFixed(true)
      addVersion({ en: 'Removed the risky claim', ne: 'जोखिमपूर्ण दाबी हटाइयो' })
      toast(tx('Claim removed · all checks passed', 'दाबी हटाइयो · सबै जाँच पास'))
    }, 900)
  }
  const sendNote = () => {
    if (offline) return needNet()
    const text = note.trim() || tx('Make the title bigger', 'शीर्षक ठूलो बनाऊ')
    setSheet(null)
    setStatus('drafting')
    setFixing('note')
    regenerate(() => {
      setStatus('waiting')
      if (/big|ठूलो/i.test(text)) setDesign((dd) => ({ ...dd, textSize: 'L' }))
      addVersion({ en: `“${text}”, done as you asked`, ne: `“${text}” — तपाईंले भनेजस्तै गरियो` })
      setNote('')
      toast(tx(`v${version + 1} is ready`, `v${version + 1} तयार भयो`))
    }, 1800)
  }

  const blocked = !claimFixed
    ? tx('Fix 1 check to approve', 'स्वीकृत गर्न १ जाँच मिलाउनुहोस्')
    : !consent
      ? tx('Tick consent to approve', 'स्वीकृत गर्न अनुमतिमा टिक लगाउनुहोस्')
      : status === 'drafting'
        ? tx('Agents are making the new version', 'एजेन्टले नयाँ संस्करण बनाउँदैछन्')
        : null
  const when: L = { en: `${DAYS[sched.day].en} ${TIMES[sched.time].en}`, ne: `${DAYS[sched.day].ne} ${TIMES[sched.time].ne}` }
  const approve = () => {
    if (blocked) return
    setStatus('approved')
    later(() => {
      onApprove({ ...item, caption: cap }, when)
      router.back()
    }, 700)
  }

  const P = PLATFORMS.find((p) => p.id === platform)!
  const fullCap = `${cap[lang as 'en' | 'ne']} ${tags.join(' ')}`
  const canvas = (
    <View style={{ width: P.w, height: P.h, overflow: 'hidden', opacity: regen && (fixing === 'variant' || fixing === 'note') ? 0.5 : 1 }}>
      <View style={{ transform: [{ scale: design.zoom }] }}>
        <PostCanvas w={P.w} h={P.h} layout={layout} brand={brand} initials={biz.initials} name={t(biz.name)} headline={headline} sub={sub} badge={badge}
          cta={variant === 1 || layout === 'split' ? t(copy.cta) : undefined} textScale={textScale} />
      </View>
      {design.brightness !== 100 ? (
        <View pointerEvents="none" style={{ position: 'absolute', inset: 0, backgroundColor: design.brightness > 100 ? '#fff' : '#000', opacity: Math.abs(design.brightness - 100) / 100 }} />
      ) : null}
    </View>
  )

  const statusChip =
    status === 'approved' ? <Chip tone="approved" icon="check">{tx('Approved', 'स्वीकृत')}</Chip>
      : status === 'drafting' ? <Chip tone="drafting" icon="star">{tx('Drafting', 'बन्दैछ')}</Chip>
        : <Chip tone="waiting">{tx('Waiting', 'पर्खँदै')}</Chip>

  return (
    <Page
      title={t(item.format)}
      sub={t(biz.name)}
      left={<Avatar biz={biz} size={34} />}
      right={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingRight: 4 }}>
          {statusChip}
          <Pressable onPress={() => setSheet('history')} accessibilityLabel={tx(`Version ${version}, see history`, `संस्करण ${version}, इतिहास हेर्नुहोस्`)}>
            <Chip icon="clock">{`v${version}`}</Chip>
          </Pressable>
        </View>
      }
      footer={
        status === 'approved' ? (
          <View style={{ height: 46, borderRadius: 12, backgroundColor: Colors.successSoft, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Icon name="check-circle" size={18} color={Colors.success} />
            <Text style={{ color: Colors.success, fontWeight: '700', fontSize: 13 }}>
              {tx('Approved by Rks · goes out', 'Rks ले स्वीकृत गर्नुभयो · जान्छ')} {t(when)}
            </Text>
          </View>
        ) : (
          <>
            {local ? (
              <View style={{ marginBottom: 8, borderRadius: 12, backgroundColor: local.success ? Colors.success : Colors.ink, padding: 10, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <Icon name="check" size={16} color="#fff" />
                <Text style={{ color: '#fff', fontSize: 13, flex: 1 }}>{local.text}</Text>
              </View>
            ) : null}
            {blocked ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, marginBottom: 8 }}>
                <Icon name="alert-circle" size={14} color={Colors.warn} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.warn }}>{blocked}</Text>
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Btn variant="secondary" size="compact" icon="rotate-ccw" label={tx('Request changes', 'परिवर्तन माग्नुहोस्')} disabled={status === 'drafting'} onPress={() => (offline ? needNet() : setSheet('note'))} style={{ flex: 1 }} />
              <Btn icon="check" label={tx('Approve', 'ठिक छ, पठाउनुहोस्')} disabled={!!blocked} onPress={approve} style={{ flex: 1 }} />
            </View>
          </>
        )
      }>
      {/* Preview */}
      <Card style={{ padding: 12 }}>
        <View style={{ flexDirection: 'row', padding: 4, gap: 4, backgroundColor: Colors.neutralSoft, borderRadius: 12 }}>
          {PLATFORMS.map((p) => (
            <Pressable key={p.id} onPress={() => setPlatform(p.id)} accessibilityRole="tab" accessibilityState={{ selected: platform === p.id }}
              style={[{ flex: 1, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, platform === p.id && { backgroundColor: Colors.surface, elevation: 1 }]}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: platform === p.id ? Colors.ink : Colors.ink2 }}>{p.name}</Text>
              <Text style={{ fontSize: 10.5, color: Colors.ink2 }}>{p.ratio}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ marginTop: 12, borderRadius: 16, backgroundColor: Colors.neutralSoft, paddingVertical: 16, alignItems: 'center', minHeight: 300, justifyContent: 'center' }}>
          {platform === 'fb' || platform === 'ig' ? (
            <View style={{ width: P.w, backgroundColor: Colors.surface, borderRadius: 12, overflow: 'hidden' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8 }}>
                <Avatar biz={biz} size={22} />
                <Text style={{ fontSize: 11.5, fontWeight: '700', flex: 1, color: Colors.ink }} numberOfLines={1}>
                  {t(biz.name)}
                </Text>
                <Text style={{ fontSize: 10, color: Colors.ink2 }}>{tx('Just now', 'भर्खरै')}</Text>
              </View>
              {canvas}
              <View style={{ flexDirection: 'row', gap: 14, padding: 8 }}>
                {(platform === 'ig' ? ['heart', 'message-circle', 'send'] : ['thumbs-up', 'message-circle', 'share-2']).map((ic) => (
                  <Icon key={ic} name={ic} size={17} />
                ))}
                {platform === 'ig' ? <Icon name="bookmark" size={17} style={{ marginLeft: 'auto' }} /> : null}
              </View>
              <Text style={{ fontSize: 11, paddingHorizontal: 8, paddingBottom: 8, color: Colors.ink }} numberOfLines={2}>
                <Text style={{ fontWeight: '800' }}>{biz.initials}</Text> {cap[lang as 'en' | 'ne']}
              </Text>
            </View>
          ) : (
            <View style={{ width: P.w, height: P.h, borderRadius: 12, overflow: 'hidden', backgroundColor: Colors.ink }}>
              {canvas}
              {platform === 'story' ? (
                <>
                  <View style={{ position: 'absolute', top: 6, left: 8, right: 8, flexDirection: 'row', gap: 4 }}>
                    {[1, 0.5, 0].map((f, i) => (
                      <View key={i} style={{ height: 2, flex: 1, borderRadius: 1, backgroundColor: 'rgba(255,255,255,0.4)' }}>
                        <View style={{ height: 2, width: `${f * 100}%`, backgroundColor: '#fff' }} />
                      </View>
                    ))}
                  </View>
                  <View style={{ position: 'absolute', bottom: 8, left: 8, right: 8, height: 32, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)', justifyContent: 'center', paddingHorizontal: 12, backgroundColor: 'rgba(0,0,0,0.2)' }}>
                    <Text style={{ color: '#fff', fontSize: 10.5 }}>{tx('Send message', 'म्यासेज पठाउनुहोस्')}</Text>
                  </View>
                </>
              ) : (
                <>
                  <View style={{ position: 'absolute', right: 6, bottom: 70, alignItems: 'center', gap: 12 }}>
                    <Avatar biz={biz} size={26} />
                    {['heart', 'message-circle', 'share-2'].map((ic) => (
                      <Icon key={ic} name={ic} size={20} color="#fff" />
                    ))}
                  </View>
                  <View style={{ position: 'absolute', left: 6, right: 40, bottom: 6, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.55)', padding: 6 }}>
                    <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>@{biz.id}</Text>
                    <Text style={{ color: '#fff', fontSize: 10 }} numberOfLines={2}>
                      {cap[lang as 'en' | 'ne']}
                    </Text>
                    <Text style={{ color: '#fff', fontSize: 10, marginTop: 2 }}>♪ {tx('Licensed music', 'लाइसेन्स भएको संगीत')}</Text>
                  </View>
                </>
              )}
            </View>
          )}
        </View>
        <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'center', marginTop: 8 }]}>
          {P.name} {P.ratio} · {tx('Sample preview', 'नमुना पूर्वावलोकन')}
        </Text>
        <Text style={{ fontSize: 11.5, fontWeight: '700', color: Colors.ink2, marginTop: 12, marginBottom: 6 }}>{tx('3 styles', '३ शैली')}</Text>
        <Segmented value={variant} onChange={pickVariant} options={copy.variants.map((v: L, i: number) => ({ id: i, label: t(v) }))} />
      </Card>

      {/* Quick fixes */}
      <View>
        <Text style={{ fontSize: 11.5, fontWeight: '700', color: Colors.ink2, marginBottom: 6 }}>⚡ {tx('Quick fixes', 'छिटो सुधार')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {FIXES.map((f) => {
            const on = applied.includes(f.id)
            const busy = regen && fixing === f.id
            const off = on && (f.id === 'english' || f.id === 'price')
            return (
              <Pressable key={f.id} disabled={off} onPress={() => applyFix(f)} accessibilityRole="button" accessibilityState={{ selected: on }}
                style={{ height: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: on ? Colors.primary : Colors.line, backgroundColor: on ? Colors.primarySoft : Colors.surface, flexDirection: 'row', alignItems: 'center', gap: 6, opacity: offline ? 0.5 : 1 }}>
                <Icon name={busy ? 'loader' : on ? 'check' : 'star'} size={15} color={Colors.primary} />
                <Text style={{ fontSize: 13, fontWeight: '700', color: on ? Colors.primary : Colors.ink }}>{lang === 'en' ? f.en : f.ne}</Text>
              </Pressable>
            )
          })}
        </ScrollView>
      </View>

      {/* Caption */}
      <Card style={{ padding: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Caption', 'क्याप्सन')}</Text>
          <Btn size="compact" variant={editing ? 'primary' : 'ghost'} icon={editing ? 'check' : 'edit-2'} label={editing ? tx('Done', 'सकियो') : tx('Edit', 'बदल्नुहोस्')} onPress={() => setEditing(!editing)} />
        </View>
        {regen && fixing !== 'variant' ? (
          <View style={{ gap: 8, marginTop: 8 }}>
            {[1, 0.9, 0.6].map((w) => (
              <View key={w} style={{ height: 14, width: `${w * 100}%`, borderRadius: 6, backgroundColor: Colors.neutralSoft }} />
            ))}
          </View>
        ) : editing ? (
          <>
            <TextInput value={cap[lang as 'en' | 'ne']} onChangeText={(v) => setCap((c) => ({ ...c, [lang]: v }))} multiline
              style={{ marginTop: 8, minHeight: 120, borderRadius: Radius.md, borderWidth: 2, borderColor: Colors.primary, padding: 10, fontSize: 15, color: Colors.ink, textAlignVertical: 'top' }} />
            <View style={{ marginTop: 6, borderRadius: 10, backgroundColor: Colors.neutralSoft, paddingHorizontal: 10, paddingVertical: 4, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="type" size={13} color={Colors.ink2} />
              <Text style={{ fontSize: 11.5, color: Colors.ink2, flex: 1 }}>{tx('Typing in Preeti? It changes to Unicode by itself.', 'Preeti मा टाइप गर्दै? आफैँ Unicode मा बदलिन्छ।')}</Text>
              <Pressable onPress={() => { setCap((c) => ({ ...c, ne: c.ne + ' बुकिङका लागि फोन गर्नुहोस्।' })); toast(tx('Preeti text changed to Unicode', 'Preeti अक्षर Unicode मा बदलियो')) }} style={{ height: 32, justifyContent: 'center' }}>
                <Text style={{ fontWeight: '700', color: Colors.primary, fontSize: 12 }}>{tx('Try', 'हेर्नुहोस्')}</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <Text style={[Type.body, { color: Colors.ink, marginTop: 6 }]}>{cap[lang as 'en' | 'ne']}</Text>
        )}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12, alignItems: 'center' }}>
          {tags.map((h) => (
            <View key={h} style={{ flexDirection: 'row', alignItems: 'center', height: 32, paddingLeft: 10, borderRadius: 16, backgroundColor: Colors.primarySoft }}>
              <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 13 }}>{h}</Text>
              <Pressable onPress={() => setTags((ts) => ts.filter((x) => x !== h))} accessibilityLabel={`${tx('Remove', 'हटाउनुहोस्')} ${h}`} style={{ width: 30, height: 30, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="x" size={13} color={Colors.primary} />
              </Pressable>
            </View>
          ))}
          {editing ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', height: 32, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: Colors.line, paddingLeft: 10 }}>
              <TextInput value={newTag} onChangeText={setNewTag} placeholder="#tag" placeholderTextColor={Colors.ink2} style={{ width: 70, fontSize: 13, paddingVertical: 0, color: Colors.ink }}
                onSubmitEditing={() => { const v = newTag.trim().replace(/^#?/, '#'); if (v.length > 1 && !tags.includes(v)) setTags((ts) => [...ts, v]); setNewTag('') }} />
              <Pressable onPress={() => { const v = newTag.trim().replace(/^#?/, '#'); if (v.length > 1 && !tags.includes(v)) setTags((ts) => [...ts, v]); setNewTag('') }} style={{ width: 30, height: 30, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="plus" size={14} />
              </Pressable>
            </View>
          ) : null}
        </View>
        <View style={{ marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: Colors.line, flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {item.platforms.map((p: string) => {
            const lim = LIMITS[p] ?? 2200
            const over = fullCap.length > lim
            return (
              <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <PlatformBadge p={p} />
                <Text style={{ fontSize: 11.5, color: over ? Colors.danger : Colors.ink2, fontWeight: over ? '700' : '400' }}>
                  {fullCap.length.toLocaleString()}/{lim.toLocaleString()}
                </Text>
              </View>
            )
          })}
        </View>
      </Card>

      {/* Design actions */}
      <View>
        <Text style={{ fontSize: 11.5, fontWeight: '700', color: Colors.ink2, marginBottom: 6 }}>{tx('Design', 'डिजाइन')}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[
            ['template', 'layout', tx('Template', 'टेम्प्लेट')],
            ['colours', 'droplet', tx('Colours', 'रङ')],
            ['text', 'type', tx('Text', 'अक्षर')],
            ['photo', 'crop', tx('Photo', 'फोटो')],
          ].map(([sid, ic, l]) => (
            <Pressable key={sid} onPress={() => setSheet(sid)} style={({ pressed }) => [{ flex: 1, height: 64, borderRadius: 16, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.line, alignItems: 'center', justifyContent: 'center', gap: 4 }, pressed && { borderColor: Colors.primary }]}>
              <Icon name={ic} size={20} color={Colors.ink2} />
              <Text style={{ fontSize: 12.5, fontWeight: '700', color: Colors.ink }}>{l}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Checks */}
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="shield" size={18} color={Colors.success} />
            <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{tx('Checks', 'जाँच')}</Text>
          </View>
          {claimFixed ? <Chip tone="approved" icon="check">{tx('All passed', 'सबै पास')}</Chip> : <Chip tone="danger" icon="x-circle">{tx('1 failed', '१ फेल')}</Chip>}
        </View>
        <CheckRow ok title={tx('Facts · 2 sources', 'तथ्य · २ स्रोत')} detail={t(copy.facts)} />
        <Divider />
        {claimFixed ? (
          <CheckRow ok title={tx('Safe claims', 'सुरक्षित दाबी')} detail={item.biz === 'ipo' ? tx('No investment advice · “not investment advice” line added', 'लगानी सल्लाह छैन · “यो लगानी सल्लाह होइन” थपिएको') : tx('No medical or money promises', 'स्वास्थ्य वा पैसाको दाबी छैन')} />
        ) : (
          <View style={{ padding: 14, backgroundColor: 'rgba(253,236,236,0.7)', flexDirection: 'row', gap: 10 }}>
            <Icon name="x-circle" size={20} color={Colors.danger} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13.5, fontWeight: '700', color: Colors.danger }}>{tx('Safe claims · failed', 'सुरक्षित दाबी · फेल')}</Text>
              <Text style={{ fontSize: 13.5, color: Colors.ink, marginTop: 2 }}>
                {t(copy.riskyWhy)}. {tx('We can’t post this.', 'यो पोस्ट गर्न मिल्दैन।')}
              </Text>
              <Btn size="compact" variant="danger" icon="delete" label={tx('Remove the claim', 'दाबी हटाउनुहोस्')} loading={regen && fixing === 'claim'} onPress={fixClaim} style={{ marginTop: 8, alignSelf: 'flex-start' }} />
            </View>
          </View>
        )}
        <Divider />
        <CheckRow ok title={tx('Design', 'डिजाइन')} detail={tx('Text fits · contrast 7.1:1 · logo shown', 'अक्षर मिल्छ · कन्ट्रास्ट ७.१:१ · लोगो छ')} />
        <Divider />
        <CheckRow info title={tx('AI label', 'AI लेबल')} detail={tx('Your own photo · no label needed', 'तपाईंकै फोटो · लेबल चाहिँदैन')} />
      </Card>

      {/* Consent */}
      {people ? (
        <View style={{ borderRadius: 16, borderWidth: 1, padding: 14, borderColor: consent ? Colors.line : '#F3D9A8', backgroundColor: consent ? Colors.surface : Colors.warnSoft }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="users" size={17} color={consent ? Colors.ink2 : Colors.warn} />
            <Text style={{ fontSize: 13.5, fontWeight: '700', color: Colors.ink }}>{tx('1 person is in this photo', 'यो फोटोमा १ जना हुनुहुन्छ')}</Text>
          </View>
          <Pressable onPress={() => status !== 'approved' && setConsent(!consent)} accessibilityRole="checkbox" accessibilityState={{ checked: consent }} style={{ flexDirection: 'row', gap: 12, marginTop: 10, alignItems: 'flex-start' }}>
            <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: consent ? Colors.success : Colors.ink2, backgroundColor: consent ? Colors.success : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              {consent ? <Icon name="check" size={16} color="#fff" /> : null}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, color: Colors.ink }}>{tx('I have their permission to post this photo.', 'यो फोटो पोस्ट गर्न उहाँको अनुमति छ।')}</Text>
              <Text style={[Type.xs, { color: Colors.ink2, marginTop: 2 }]}>{tx('Required before approve. AI never edits people.', 'स्वीकृत गर्नुअघि चाहिन्छ। AI ले मान्छेलाई कहिल्यै बदल्दैन।')}</Text>
            </View>
          </Pressable>
        </View>
      ) : null}

      {/* Schedule */}
      <Card>
        <Pressable onPress={() => setSheet('schedule')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
          <IconTile name="calendar" />
          <View style={{ flex: 1 }}>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>
              {tx('Goes out', 'पोस्ट हुने समय')} · {tx('Nepal time', 'नेपाल समय')}
            </Text>
            <Text style={{ fontWeight: '700', fontSize: 15, color: Colors.ink }}>{t(when)}</Text>
          </View>
          <Text style={{ fontWeight: '700', color: Colors.primary, fontSize: 13 }}>{tx('Change', 'बदल्नुहोस्')}</Text>
        </Pressable>
        {sched.time !== BEST ? (
          <View style={{ marginHorizontal: 14, marginBottom: 12, borderRadius: 12, backgroundColor: '#F5F7FF', paddingHorizontal: 10, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="star" size={15} color={Colors.primary} />
            <Text style={{ fontSize: 13, color: Colors.ink, flex: 1 }}>{tx('Best time: 6:15 PM (most of your followers online)', 'राम्रो समय: बेलुका ६:१५ (धेरै फलोअर अनलाइन)')}</Text>
            <Pressable onPress={() => { setSched((x) => ({ ...x, time: BEST })); toast(tx('Time set to 6:15 PM', 'समय बेलुका ६:१५ राखियो')) }} style={{ height: 36, paddingHorizontal: 8, justifyContent: 'center' }}>
              <Text style={{ fontWeight: '700', color: Colors.primary }}>{tx('Use', 'राख्नुहोस्')}</Text>
            </Pressable>
          </View>
        ) : null}
      </Card>

      {/* Version */}
      <Card onPress={() => setSheet('history')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
        <IconTile name="clock" bg={Colors.neutralSoft} fg={Colors.ink2} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[Type.xs, { color: Colors.ink2 }]}>
            {tx('Version', 'संस्करण')} v{version} {versions.length > 1 ? `· ${tx('changed from', 'अघिल्लो')} v${version - 1}` : ''}
          </Text>
          <Text style={{ fontWeight: '700', fontSize: 13.5, color: Colors.ink }} numberOfLines={1}>
            {t(versions[versions.length - 1].note)}
          </Text>
        </View>
        <Text style={{ fontWeight: '700', color: Colors.primary, fontSize: 13 }}>{tx('History', 'इतिहास')}</Text>
      </Card>
      <Text style={[Type.xs, { color: Colors.ink2, textAlign: 'center' }]}>{tx('Nothing goes out without your approval.', 'तपाईंको स्वीकृति बिना केही पनि पोस्ट हुँदैन।')}</Text>

      {/* Sheets */}
      <Sheet open={sheet === 'note'} onClose={() => setSheet(null)} title={tx('Request changes', 'परिवर्तन माग्नुहोस्')}>
        <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{tx('What should change?', 'के बदल्ने?')}</Text>
        <TextInput value={note} onChangeText={setNote} multiline placeholder={tx('e.g. Make the title bigger', 'जस्तै: शीर्षक ठूलो बनाऊ')} placeholderTextColor={Colors.ink2}
          style={{ marginTop: 6, minHeight: 80, borderRadius: 12, borderWidth: 1, borderColor: Colors.line, padding: 10, fontSize: 15, color: Colors.ink, textAlignVertical: 'top' }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
          {[['Make the title bigger', 'शीर्षक ठूलो बनाऊ'], ['Use a different photo', 'अर्को फोटो राख'], ['Change the date', 'मिति बदल']].map(([en, ne]) => (
            <Pressable key={en} onPress={() => setNote(tx(en, ne))} style={{ height: 36, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, borderColor: Colors.line, justifyContent: 'center' }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{tx(en, ne)}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={[Type.xs, { color: Colors.ink2, marginTop: 12 }]}>{tx('Agents make a new version in about 2 minutes. You will see what changed.', 'एजेन्टले करिब २ मिनेटमा नयाँ संस्करण बनाउँछन्। के बदलियो देखिन्छ।')}</Text>
        <Btn icon="send" label={tx('Send to agents', 'एजेन्टलाई पठाउनुहोस्')} onPress={sendNote} style={{ marginTop: 12, marginBottom: 8 }} />
      </Sheet>

      <Sheet open={sheet === 'history'} onClose={() => setSheet(null)} title={tx('Version history', 'संस्करण इतिहास')}>
        <View style={{ gap: 8, paddingBottom: 8 }}>
          {[...versions].reverse().map((v, i) => (
            <View key={v.v} style={{ borderRadius: 12, borderWidth: 1, padding: 12, flexDirection: 'row', gap: 12, alignItems: 'flex-start', borderColor: i === 0 ? '#AFC0FF' : Colors.line, backgroundColor: i === 0 ? 'rgba(234,238,255,0.5)' : Colors.surface }}>
              <Text style={{ minWidth: 32, height: 32, lineHeight: 32, textAlign: 'center', borderRadius: 8, overflow: 'hidden', fontSize: 12, fontWeight: '800', backgroundColor: i === 0 ? Colors.primary : Colors.neutralSoft, color: i === 0 ? '#fff' : Colors.ink2 }}>v{v.v}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', fontSize: 13.5, color: Colors.ink }}>{t(v.note)}</Text>
                <Text style={[Type.xs, { color: Colors.ink2 }]}>{i === 0 ? tx('Current', 'अहिलेको') : tx('Earlier today', 'आज अघि')}</Text>
              </View>
              {i > 0 ? (
                <Pressable onPress={() => { addVersion({ en: `Restored v${v.v}`, ne: `v${v.v} फर्काइयो` }); setSheet(null); toast(tx(`Restored v${v.v} as v${version + 1}`, `v${v.v} लाई v${version + 1} बनाइयो`)) }} style={{ height: 36, justifyContent: 'center', paddingHorizontal: 6 }}>
                  <Text style={{ fontWeight: '700', color: Colors.primary, fontSize: 13 }}>{tx('Restore', 'फर्काउनुहोस्')}</Text>
                </Pressable>
              ) : null}
            </View>
          ))}
        </View>
      </Sheet>

      <Sheet open={sheet === 'schedule'} onClose={() => setSheet(null)} title={tx('When should it go out?', 'कहिले पोस्ट गर्ने?')}>
        <Text style={{ fontSize: 11.5, fontWeight: '700', color: Colors.ink2, marginBottom: 6 }}>{tx('Day', 'दिन')}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {DAYS.map((dd, i) => (
            <ChoiceChip key={i} on={sched.day === i} onPress={() => setSched((x) => ({ ...x, day: i }))} label={t(dd)} />
          ))}
        </View>
        <Text style={{ fontSize: 11.5, fontWeight: '700', color: Colors.ink2, marginBottom: 6, marginTop: 16 }}>{tx('Time (Nepal time, NPT)', 'समय (नेपाल समय)')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TIMES.map((tm, i) => (
            <ChoiceChip key={i} half on={sched.time === i} onPress={() => setSched((x) => ({ ...x, time: i }))} label={t(tm) + (i === BEST ? ` · ${tx('Best', 'राम्रो')}` : '')} />
          ))}
        </View>
        <Btn label={tx('Done', 'ठिक छ')} onPress={() => setSheet(null)} style={{ marginTop: 20, marginBottom: 8 }} />
      </Sheet>

      <Sheet open={sheet === 'template'} onClose={() => setSheet(null)} title={tx('Swap template', 'टेम्प्लेट बदल्नुहोस्')}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {([['frame', tx('Frame', 'फ्रेम')], ['split', tx('Split', 'आधा-आधा')], ['full', tx('Full photo', 'पूरा फोटो')]] as const).map(([lid, l]) => (
            <Pressable key={lid} onPress={() => { setDesign((dd) => ({ ...dd, layout: lid })); setSheet(null) }} style={{ flex: 1, alignItems: 'center', gap: 6, padding: 6, borderRadius: 12, borderWidth: 2, borderColor: layout === lid ? Colors.primary : 'transparent' }}>
              <View style={{ borderRadius: 8, overflow: 'hidden' }}>
                <PostCanvas w={92} h={92} layout={lid} brand={brand} initials={biz.initials} name={t(biz.name)} headline={headline} />
              </View>
              <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{l}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={[Type.xs, { color: Colors.ink2, marginTop: 12, marginBottom: 8 }]}>{tx('Your text and photo stay the same.', 'तपाईंको अक्षर र फोटो उस्तै रहन्छ।')}</Text>
      </Sheet>

      <Sheet open={sheet === 'colours'} onClose={() => setSheet(null)} title={tx('Colours from your brand kit', 'ब्रान्ड किटका रङ')}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {([['main', biz.color, tx('Main', 'मुख्य')], ['accent', biz.accent, tx('Accent', 'सहायक')], ['light', '#FBF7F2', tx('Light', 'हल्का')]] as const).map(([cid, c, l]) => (
            <Pressable key={cid} onPress={() => setDesign((dd) => ({ ...dd, colorKey: cid }))} style={{ flex: 1, alignItems: 'center', gap: 8, padding: 8, borderRadius: 12, borderWidth: 2, borderColor: design.colorKey === cid ? Colors.primary : Colors.line }}>
              <View style={{ height: 56, alignSelf: 'stretch', borderRadius: 8, borderWidth: 1, borderColor: Colors.line, backgroundColor: c, alignItems: 'center', justifyContent: 'center' }}>
                {design.colorKey === cid ? <Icon name="check" color={cid === 'main' ? '#fff' : Colors.ink} /> : null}
              </View>
              <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{l}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={[Type.xs, { color: Colors.ink2, marginTop: 12, marginBottom: 8 }]}>{tx('Only brand-kit colours, so every post stays on brand. Change them in Hub → Brand kit.', 'ब्रान्ड किटका रङ मात्र, ताकि हरेक पोस्ट ब्रान्डमै रहोस्। हब → ब्रान्ड किटमा बदल्नुहोस्।')}</Text>
      </Sheet>

      <Sheet open={sheet === 'text'} onClose={() => setSheet(null)} title={tx('Move or resize text', 'अक्षर सार्नुहोस् वा ठूलो-सानो')}>
        <Text style={{ fontSize: 11.5, fontWeight: '700', color: Colors.ink2, marginBottom: 6 }}>{tx('Size', 'आकार')}</Text>
        <Segmented value={design.textSize} onChange={(v) => setDesign((dd) => ({ ...dd, textSize: v }))} options={[{ id: 'S', label: tx('Small', 'सानो') }, { id: 'M', label: tx('Medium', 'मध्यम') }, { id: 'L', label: tx('Large', 'ठूलो') }]} />
        <Text style={[Type.xs, { color: Colors.ink2, marginTop: 12, marginBottom: 8 }]}>{tx('The Design check makes sure text still fits and is easy to read.', 'डिजाइन जाँचले अक्षर मिल्छ र पढ्न सजिलो छ भनी हेर्छ।')}</Text>
      </Sheet>

      <Sheet open={sheet === 'photo'} onClose={() => setSheet(null)} title={tx('Photo', 'फोटो')}>
        <Stepper label={tx('Brightness', 'उज्यालो')} value={design.brightness} min={70} max={130} step={10} onChange={(v) => setDesign((dd) => ({ ...dd, brightness: v }))} />
        <Stepper label={tx('Crop (zoom)', 'क्रप (जुम)')} value={Math.round(design.zoom * 100)} min={100} max={160} step={10} onChange={(v) => setDesign((dd) => ({ ...dd, zoom: v / 100 }))} />
        <View style={{ marginTop: 14, borderRadius: 12, borderWidth: 1, borderColor: Colors.line, padding: 12, marginBottom: 8 }}>
          <Btn variant="secondary" icon="scissors" label={tx('Remove background', 'पृष्ठभूमि हटाउनुहोस्')} disabled={people || design.bgRemoved}
            onPress={() => { setDesign((dd) => ({ ...dd, bgRemoved: true })); toast(tx('Background removed (product photo)', 'पृष्ठभूमि हटाइयो (उत्पादनको फोटो)')) }} />
          <Text style={[Type.xs, { color: Colors.ink2, marginTop: 8 }]}>
            ⓘ {people ? tx('Only for product photos. AI never changes people in a photo.', 'उत्पादनको फोटोमा मात्र। AI ले फोटोमा भएका मान्छे कहिल्यै बदल्दैन।') : tx('Works on product photos only.', 'उत्पादनको फोटोमा मात्र चल्छ।')}
          </Text>
        </View>
      </Sheet>
    </Page>
  )
}

function CheckRow({ ok, info, title, detail }: { ok?: boolean; info?: boolean; title: string; detail: string }) {
  return (
    <View style={{ paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', gap: 10 }}>
      <Icon name={info ? 'info' : 'check-circle'} size={20} color={info ? Colors.ink2 : ok ? Colors.success : Colors.danger} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 13.5, fontWeight: '700', color: Colors.ink }}>{title}</Text>
        <Text style={{ fontSize: 13, color: Colors.ink2 }}>{detail}</Text>
      </View>
    </View>
  )
}

function ChoiceChip({ on, onPress, label, half }: { on: boolean; onPress: () => void; label: string; half?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }}
      style={{ height: 44, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: on ? Colors.primary : Colors.line, backgroundColor: on ? Colors.primarySoft : Colors.surface, alignItems: 'center', justifyContent: 'center', width: half ? '48%' : undefined, flex: half ? undefined : 1 }}>
      <Text style={{ fontSize: 13, fontWeight: '700', color: on ? Colors.primary : Colors.ink }}>{label}</Text>
    </Pressable>
  )
}

/** −/+ control instead of a slider (no extra native module). */
function Stepper({ label, value, min, max, step, onChange, suffix = '%' }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
      <Text style={{ flex: 1, fontSize: 13.5, fontWeight: '700', color: Colors.ink }}>{label}</Text>
      <Pressable disabled={value <= min} onPress={() => onChange(Math.max(min, value - step))} style={[stepBtn, value <= min && { opacity: 0.4 }]}>
        <Icon name="minus" size={16} />
      </Pressable>
      <Text style={{ width: 52, textAlign: 'center', fontWeight: '800', color: Colors.ink }}>
        {value}
        {suffix}
      </Text>
      <Pressable disabled={value >= max} onPress={() => onChange(Math.min(max, value + step))} style={[stepBtn, value >= max && { opacity: 0.4 }]}>
        <Icon name="plus" size={16} />
      </Pressable>
    </View>
  )
}
const stepBtn = { width: 40, height: 40, borderRadius: 10, borderWidth: 1, borderColor: Colors.line, alignItems: 'center' as const, justifyContent: 'center' as const }
