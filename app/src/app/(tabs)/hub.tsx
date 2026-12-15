// Hub (spec §6.10, prototype pages/Hub.jsx): your business, social accounts (real), then
// posting mode, brand kit, content rules, agents, team, plan & usage, post language,
// notifications, other businesses, app language, account (real), and demo switches.
// Rules, agents, team and usage are SAMPLE (lib/hub-data.ts) until their tables exist.
import { router } from 'expo-router'
import { useState, type ReactNode } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Switch, Text, View } from 'react-native'

import { Avatar, Btn, Card, Chip, Icon, SampleChip, Segmented, useT } from '@/components/kit'
import { SocialAccounts } from '@/components/social-accounts'
import { Screen } from '@/components/ui'
import { BUSINESS_TYPES } from '@/constants/business'
import { Colors, Space, Type } from '@/constants/theme'
import { useAuth } from '@/lib/auth'
import { PLANS } from '@/lib/demo-data'
import { useDemo } from '@/lib/demo'
import { HUB_AGENTS, ROLES, RULES, SAMPLE_ACCOUNTS, TEAM, USAGE } from '@/lib/hub-data'
import { useLang } from '@/lib/lang'

export default function Hub() {
  const { setLang } = useLang()
  const { lang, tx, t, num } = useT()
  const { session, business, signOut } = useAuth()
  const demo = useDemo()
  const { bizList, planId, showToast } = demo
  const me = demo.bizById('me')
  const type = BUSINESS_TYPES.find((b) => b.id === business?.type)
  const colors = business?.brand?.colors
  const plan = PLANS.find((p) => p.id === planId)

  const [mode, setMode] = useState<'share' | 'auto'>('auto')
  const [rules, setRules] = useState(RULES.me)
  const [agents, setAgents] = useState<Record<string, boolean>>({ planner: true, writer: true, designer: true, editor: true })
  const [running, setRunning] = useState<string | null>(null)
  const [openLog, setOpenLog] = useState<string | null>(null)
  const [postLang, setPostLang] = useState<'ne' | 'en' | 'both'>('ne')
  const [notif, setNotif] = useState<Record<string, boolean>>({ approve: true, replies: true, weekly: true, agents: false })

  const runNow = (id: string, name: string) => {
    setRunning(id)
    setTimeout(() => {
      setRunning(null)
      setOpenLog(id)
      showToast({ text: tx(`${name} finished: 1 new draft in Approve`, `${name} सकियो: स्वीकृतिमा १ नयाँ ड्राफ्ट`) })
    }, 1400)
  }
  const others = bizList.filter((b) => b.id !== 'me')

  return (
    <Screen style={{ backgroundColor: Colors.bg }}>
      <ScrollView contentContainerStyle={{ gap: Space.md, paddingBottom: Space.xl }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingTop: Space.lg }}>
          <Text style={[Type.h1, { color: Colors.ink }]} accessibilityRole="header">{tx('Hub', 'हब')}</Text>
          <Text style={[Type.xs, { color: Colors.ink2 }]}>{tx('Businesses, accounts, agents and plan', 'व्यवसाय, खाता, एजेन्ट र प्लान')}</Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.sm }}>
          <Avatar biz={me} size={44} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontSize: 19, fontWeight: '800', color: Colors.ink }} numberOfLines={1}>{business?.name || '—'}</Text>
            <Text style={[Type.xs, { color: Colors.ink2 }]}>
              {type ? `${type.emoji} ${type.label[lang]}` : ''}
              {business?.district ? ` · ${business.district}` : ''}
            </Text>
          </View>
          <Chip tone="approved" icon="check">{tx('All good', 'सबै ठीक')}</Chip>
        </View>

        <SocialAccounts />

        <Section icon="send" title={tx('Posting mode', 'पोस्ट गर्ने तरिका')}>
          <View style={{ flexDirection: 'row', gap: Space.sm }} accessibilityRole="radiogroup">
            {([['share', 'mc:hand-back-right-outline', tx('Share yourself', 'आफैँ सेयर'), tx('We prepare it, you tap Share', 'हामी तयार गर्छौँ, तपाईं सेयर थिच्नुहुन्छ')],
              ['auto', 'send', tx('Auto-post', 'आफैँ पोस्ट'), tx('Goes out at the time you approved', 'स्वीकृत समयमा आफैँ जान्छ')]] as const).map(([id, ic, l, s]) => (
              <Pressable key={id} onPress={() => setMode(id)} accessibilityRole="radio" accessibilityState={{ checked: mode === id }}
                style={{ flex: 1, padding: 10, borderRadius: 12, borderWidth: mode === id ? 2 : 1, borderColor: mode === id ? Colors.primary : Colors.line, backgroundColor: mode === id ? Colors.primarySoft : Colors.surface, gap: 3 }}>
                <Icon name={ic} size={18} color={Colors.primary} />
                <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{l}</Text>
                <Text style={{ fontSize: 11, color: Colors.ink2 }}>{s}</Text>
              </Pressable>
            ))}
          </View>
          {mode === 'share' ? <Text style={[Type.xs, { color: Colors.warn, marginTop: 8 }]}>{tx('Sample only: your posts still auto-post for now.', 'नमुना मात्र: अहिले पोस्ट आफैँ नै जान्छ।')}</Text> : null}
        </Section>

        <Section icon="droplet" title={tx('Brand kit', 'ब्रान्ड किट')} action={<LinkBtn label={tx('Edit', 'सम्पादन')} onPress={() => showToast({ text: tx('Brand kit editor is the next step', 'ब्रान्ड किट सम्पादन अर्को चरणमा') })} />}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.md }}>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {[colors?.main ?? me.color, colors?.accent ?? me.accent, colors?.bg ?? '#FFFFFF'].map((c, i) => (
                <View key={i} style={{ width: 30, height: 30, borderRadius: 8, borderWidth: 1, borderColor: Colors.line, backgroundColor: c }} />
              ))}
            </View>
            <Text style={[Type.xs, { flex: 1, color: Colors.ink2 }]}>
              {business?.brand?.tone ? `${tx('Tone', 'शैली')}: ${business.brand.tone}` : tx('Logo, colours, font', 'लोगो, रङ, फन्ट')}
            </Text>
          </View>
        </Section>

        <Section icon="shield" title={tx('Content rules', 'सामग्री नियम')} sub={tx('The Editor agent checks every draft against these.', 'एडिटर एजेन्टले हरेक ड्राफ्ट यसैसँग जाँच्छ।')} sample>
          {rules.map(([label, on], i) => (
            <Toggle key={label.en} label={t(label)} value={on} onChange={(v) => setRules((rs) => rs.map((r, j) => (j === i ? [r[0], v] : r)))} />
          ))}
          <LinkBtn icon="plus" label={tx('Add a rule', 'नियम थप्नुहोस्')} onPress={() => showToast({ text: tx('Say or type a rule in the next step', 'अर्को चरणमा नियम बोल्नुहोस् वा लेख्नुहोस्') })} />
        </Section>

        <Section icon="cpu" title={tx('Agents', 'एजेन्ट')} sample>
          <View style={{ gap: 8 }}>
            {HUB_AGENTS.map((a) => {
              const on = agents[a.id]
              return (
                <View key={a.id} style={{ borderRadius: 12, borderWidth: 1, borderColor: Colors.line, padding: 10, gap: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.neutralSoft, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name={a.icon} size={18} color={Colors.ink2} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{t(a.name)}</Text>
                      <Text style={{ fontSize: 11, color: Colors.ink2 }}>{on ? `${tx('Last', 'अघिल्लो')} ${t(a.last)} · ${tx('next', 'अर्को')} ${t(a.next)}` : tx('Off: nothing runs', 'बन्द: केही चल्दैन')}</Text>
                    </View>
                    <Switch value={on} onValueChange={(v) => setAgents((s) => ({ ...s, [a.id]: v }))} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" accessibilityLabel={t(a.name)} />
                  </View>
                  {on ? (
                    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                      <Pressable onPress={() => runNow(a.id, t(a.name))} disabled={running === a.id} style={{ height: 36, paddingHorizontal: 10, borderRadius: 10, backgroundColor: Colors.primarySoft, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        {running === a.id ? <ActivityIndicator size="small" color={Colors.primary} /> : <Icon name="play" size={14} color={Colors.primary} />}
                        <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.primary }}>{running === a.id ? tx('Running…', 'चल्दैछ…') : tx('Run now', 'अहिले चलाउनुहोस्')}</Text>
                      </Pressable>
                      <Pressable onPress={() => setOpenLog(openLog === a.id ? null : a.id)} style={{ height: 36, paddingHorizontal: 8, justifyContent: 'center' }}>
                        <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.ink2 }}>{tx('Today’s log', 'आजको लग')}</Text>
                      </Pressable>
                    </View>
                  ) : null}
                  {on && openLog === a.id ? <Text style={[Type.xs, { backgroundColor: Colors.neutralSoft, borderRadius: 8, padding: 8, color: Colors.ink }]}>{t(a.log)}</Text> : null}
                </View>
              )
            })}
          </View>
        </Section>

        <Section icon="users" title={tx('Team & roles', 'टिम र भूमिका')} sample action={<LinkBtn icon="plus" label={tx('Invite', 'निम्तो')} onPress={() => showToast({ text: tx('Invite link copied', 'निम्तो लिङ्क कपी भयो') })} />}>
          {[['Rks', 'owner', { en: 'You', ne: 'तपाईं' }] as const, ...TEAM].map(([name, role, note], i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.neutralSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 12, fontWeight: '800', color: Colors.ink2 }}>{name.replace(/[[\]]/g, '').slice(0, 2).toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{name}</Text>
                <Text style={{ fontSize: 11, color: Colors.ink2 }}>{t(note)}</Text>
              </View>
              <Chip tone={role === 'owner' ? 'brand' : 'neutral'}>{t(ROLES[role])}</Chip>
            </View>
          ))}
        </Section>

        <Section icon="activity" title={tx('Plan & usage', 'प्लान र प्रयोग')} sample action={<Chip tone="brand">{plan ? t(plan.name) : '—'}</Chip>}>
          <View style={{ gap: 10 }}>
            {USAGE.map(([l, u, m], i) => {
              const used = i === 0 ? Math.max(u, demo.used) : u
              return (
                <View key={l.en}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={[Type.xs, { color: Colors.ink }]}>{t(l)}</Text>
                    <Text style={[Type.xs, { color: Colors.ink, fontWeight: '700' }]}>{num(used)} / {num(m)}</Text>
                  </View>
                  <View style={{ marginTop: 4, height: 8, borderRadius: 4, backgroundColor: Colors.neutralSoft, overflow: 'hidden' }}>
                    <View style={{ height: 8, width: `${Math.min(100, (used / m) * 100)}%`, backgroundColor: Colors.primary }} />
                  </View>
                </View>
              )
            })}
          </View>
          <Text style={{ fontSize: 11, color: Colors.ink2, marginTop: 8 }}>{tx('Resets on [Date] · Sample numbers', '[Date] मा रिसेट · नमुना अंक')}</Text>
          <Btn size="compact" icon="credit-card" label={tx('See plans', 'प्लान हेर्नुहोस्')} onPress={() => router.push('/plans')} style={{ marginTop: 10 }} />
        </Section>

        <Section icon="globe" title={tx('Post language', 'पोस्टको भाषा')}>
          <Segmented value={postLang} onChange={setPostLang} options={[{ id: 'ne', label: 'नेपाली' }, { id: 'en', label: 'English' }, { id: 'both', label: tx('Both', 'दुवै') }]} />
        </Section>

        <Section icon="bell" title={tx('Notifications', 'सूचना')}>
          {([['approve', tx('Posts waiting for approval', 'स्वीकृति पर्खिरहेका पोस्ट')], ['replies', tx('Replies that need you', 'तपाईं चाहिने जवाफ')], ['weekly', tx('Weekly report (Sunday)', 'साप्ताहिक रिपोर्ट (आइतबार)')], ['agents', tx('Every agent run', 'हरेक एजेन्ट रन')]] as const).map(([k, l]) => (
            <Toggle key={k} label={l} value={notif[k]} onChange={(v) => setNotif((n) => ({ ...n, [k]: v }))} />
          ))}
        </Section>

        {others.length ? (
          <Section icon="briefcase" title={tx('Other businesses', 'अरू व्यवसाय')} sample>
            {others.map((b) => (
              <Pressable key={b.id} onPress={() => { demo.setSelected(b.id); router.navigate('/home') }} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 }}>
                <Avatar biz={b} size={38} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.ink }} numberOfLines={1}>{t(b.name)}</Text>
                  <Text style={{ fontSize: 11, color: Colors.ink2 }} numberOfLines={1}>{t(b.type)} · {SAMPLE_ACCOUNTS[b.id] ?? tx('No accounts yet', 'खाता छैन')}</Text>
                </View>
                <Icon name="chevron-right" size={18} color={Colors.ink2} />
              </Pressable>
            ))}
            <LinkBtn icon="plus" label={tx('Add a business', 'व्यवसाय थप्नुहोस्')} onPress={() => (demo.bizList.length >= demo.bizLimit ? router.push('/plans') : router.push('/add-business'))} />
          </Section>
        ) : null}

        <Section icon="globe" title={tx('App language', 'एपको भाषा')}>
          <Segmented value={lang} onChange={setLang} options={[{ id: 'ne', label: 'नेपाली' }, { id: 'en', label: 'English' }]} />
        </Section>

        <Section icon="sliders" title={tx('Try other views', 'अरू रूप हेर्नुहोस्')} sub={tx('Demo switches to see how the app behaves.', 'एप कस्तो देखिन्छ हेर्ने डेमो स्विच।')}>
          <Toggle label={tx('Pretend I am offline', 'इन्टरनेट छैन जस्तो गर्नुहोस्')} value={demo.offline} onChange={demo.setOffline} />
          <Toggle label={tx('Monthly post limit reached', 'मासिक पोस्ट सीमा पुगेको')} value={demo.limitHit} onChange={demo.setLimitHit} />
          <ViewLink icon="mc:sprout-outline" title={tx('Simple mode', 'सजिलो मोड')} sub={tx('Big text, 3 tabs, voice: for farmers and first-time users', 'ठूलो अक्षर, ३ ट्याब, बोलेर: किसान र नयाँ प्रयोगकर्ताका लागि')} onPress={() => router.push('/simple')} />
          <ViewLink icon="mc:storefront-outline" title={tx('Local shop', 'स्थानीय पसल')} sub={tx('Salon, pharmacy and dairy versions', 'सैलुन, फार्मेसी र डेरीको रूप')} onPress={() => router.push('/local-shop')} />
          <ViewLink icon="briefcase" title={tx('Enterprise (bank)', 'इन्टरप्राइज (बैंक)')} sub={tx('Branches, approval chain, urgent notice, admin', 'शाखा, स्वीकृति चेन, तत्काल सूचना, एडमिन')} onPress={() => router.push('/enterprise')} />
        </Section>

        <Section icon="user" title={tx('Account', 'खाता')}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={[Type.sm, { color: Colors.ink2 }]}>{tx('Phone', 'फोन')}</Text>
            <Text style={[Type.body, { color: Colors.ink, fontWeight: '600' }]}>{session?.user.phone ? `+${session.user.phone}` : '—'}</Text>
          </View>
          <Btn variant="ghost" icon="log-out" label={tx('Sign out', 'साइन आउट')} onPress={signOut} />
        </Section>
      </ScrollView>
    </Screen>
  )
}

function Section({ icon, title, sub, action, sample, children }: { icon: string; title: string; sub?: string; action?: ReactNode; sample?: boolean; children: ReactNode }) {
  return (
    <Card style={{ padding: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Space.sm, marginBottom: sub ? 2 : Space.sm }}>
        <Icon name={icon} size={17} color={Colors.primary} />
        <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink, flex: 1 }} accessibilityRole="header">{title}</Text>
        {sample ? <SampleChip /> : null}
        {action}
      </View>
      {sub ? <Text style={[Type.xs, { color: Colors.ink2, marginBottom: Space.sm }]}>{sub}</Text> : null}
      {children}
    </Card>
  )
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 8 }}>
      <Text style={{ flex: 1, fontSize: 13.5, color: Colors.ink }}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" accessibilityLabel={label} />
    </View>
  )
}

function ViewLink({ icon, title, sub, onPress }: { icon: string; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderColor: Colors.line }}>
      <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: Colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={19} color={Colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 14, fontWeight: '700', color: Colors.ink }}>{title}</Text>
        <Text style={{ fontSize: 11.5, color: Colors.ink2 }}>{sub}</Text>
      </View>
      <Icon name="chevron-right" size={18} color={Colors.ink2} />
    </Pressable>
  )
}

function LinkBtn({ label, icon, onPress }: { label: string; icon?: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingVertical: 4 }}>
      {icon ? <Icon name={icon} size={15} color={Colors.primary} /> : null}
      <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.primary }}>{label}</Text>
    </Pressable>
  )
}
