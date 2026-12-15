// Add another business (agency plan), from the switcher: basics → content rules → social
// accounts. DEMO: the new business lives in memory with sample data; your real business is
// the one from onboarding.
import { router } from 'expo-router'
import { useState } from 'react'
import { Pressable, Switch, Text, TextInput, View } from 'react-native'

import { Avatar, Btn, Card, Divider, Icon, Page, PlatformBadge, useT } from '@/components/kit'
import { BUSINESS_TYPES } from '@/constants/business'
import { Colors, Radius, Type } from '@/constants/theme'
import type { Biz } from '@/lib/demo-data'
import { useDemo } from '@/lib/demo'

const COLORS = ['#2F4FD8', '#7B2D5B', '#0F766E', '#B45309', '#2F6B3A', '#0E1726']

export default function AddBusiness() {
  const { tx, t, num } = useT()
  const { addBiz, offline } = useDemo()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [type, setType] = useState<string | null>(null)
  const [color, setColor] = useState(COLORS[0])
  const [rules, setRules] = useState<[string, boolean][]>([])
  const [acc, setAcc] = useState<Record<string, 'none' | 'busy' | 'ok'>>({ FB: 'none', IG: 'none', TT: 'none', YT: 'none', Viber: 'none' })
  const STEPS = [tx('Basics', 'आधारभूत'), tx('Content rules', 'सामग्री नियम'), tx('Social accounts', 'खाता')]
  const initials = name.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?'
  const preview: Biz = { id: 'new', name: { en: name || tx('Your business', 'तपाईंको व्यवसाय'), ne: name || 'तपाईंको व्यवसाय' }, type: { en: '', ne: '' }, initials, color, accent: '#F2C14E' }

  const next = () => {
    if (step === 0) {
      setRules([
        [tx('Always add the price', 'सधैँ मूल्य राख्नुहोस्'), true],
        [tx('Never promise health results', 'स्वास्थ्य नतिजाको वाचा नगर्नुहोस्'), true],
        [tx('Nepali first, English second', 'पहिले नेपाली, अनि अंग्रेजी'), true],
        [tx('No competitor names', 'प्रतिस्पर्धीको नाम नराख्नुहोस्'), true],
        [tx('Ask before posting faces', 'अनुहार पोस्ट गर्नुअघि सोध्नुहोस्'), true],
      ])
      setStep(1)
      return
    }
    if (step < 2) return setStep(step + 1)
    const bt = BUSINESS_TYPES.find((b) => b.id === type)!
    addBiz({ id: `new-${Date.now()}`, name: { en: name.trim(), ne: name.trim() }, type: bt.label, initials, color, accent: '#F2C14E' })
    router.back()
  }
  const connect = (p: string) => {
    if (offline) return
    setAcc((a) => ({ ...a, [p]: 'busy' }))
    setTimeout(() => setAcc((a) => ({ ...a, [p]: 'ok' })), 900)
  }
  const canNext = step === 0 ? name.trim().length > 1 && !!type : true

  return (
    <Page
      title={tx('Add a new business', 'नयाँ व्यवसाय थप्नुहोस्')}
      onBack={() => (step ? setStep(step - 1) : router.back())}
      footer={
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Btn variant="ghost" label={step ? tx('Back', 'पछाडि') : tx('Cancel', 'रद्द')} onPress={() => (step ? setStep(step - 1) : router.back())} />
          <Btn
            style={{ flex: 1 }}
            disabled={!canNext}
            icon={step === 2 ? 'check' : undefined}
            label={step === 2 ? (Object.values(acc).includes('ok') ? tx('Finish', 'सक्नुहोस्') : tx('Skip and finish', 'छोडेर सक्नुहोस्')) : tx('Next', 'अर्को')}
            onPress={next}
          />
        </View>
      }>
      <View>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {STEPS.map((s, i) => (
            <View key={s} style={{ height: 6, flex: 1, borderRadius: 3, backgroundColor: i <= step ? Colors.primary : Colors.line }} />
          ))}
        </View>
        <Text style={[Type.xs, { color: Colors.ink2, marginTop: 6 }]}>
          {tx(`Step ${step + 1} of 3`, `चरण ${num(step + 1)} / ३`)} · <Text style={{ fontWeight: '700', color: Colors.ink }}>{STEPS[step]}</Text>
        </Text>
      </View>

      {step === 0 ? (
        <Card style={{ padding: 14, gap: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Avatar biz={preview} size={64} />
            <Text style={[Type.xs, { color: Colors.ink2, flex: 1 }]}>{tx('No logo? We make one from your name. Pick a colour:', 'लोगो छैन? नामबाट बनाइदिन्छौँ। रङ छान्नुहोस्:')}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {COLORS.map((c) => (
              <Pressable key={c} onPress={() => setColor(c)} accessibilityLabel={c} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: c, borderWidth: 3, borderColor: color === c ? Colors.primarySoft : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {color === c ? <Icon name="check" size={16} color="#fff" /> : null}
              </Pressable>
            ))}
          </View>
          <View>
            <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink, marginBottom: 6 }}>{tx('Business name', 'व्यवसायको नाम')}</Text>
            <TextInput value={name} onChangeText={setName} placeholder={tx('e.g. Sagarmatha Momo', 'जस्तै: सगरमाथा मःम')} placeholderTextColor={Colors.ink2}
              style={{ height: 48, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.line, paddingHorizontal: 12, fontSize: 15, color: Colors.ink }} />
          </View>
          <View>
            <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink, marginBottom: 6 }}>{tx('Type', 'प्रकार')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {BUSINESS_TYPES.map((b) => (
                <Pressable key={b.id} onPress={() => setType(b.id)} accessibilityRole="radio" accessibilityState={{ checked: type === b.id }}
                  style={{ width: '31.8%', height: 64, borderRadius: 12, borderWidth: type === b.id ? 2 : 1, borderColor: type === b.id ? Colors.primary : Colors.line, backgroundColor: type === b.id ? Colors.primarySoft : Colors.surface, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                  <Text style={{ fontSize: 18 }}>{b.emoji}</Text>
                  <Text style={{ fontSize: 11.5, fontWeight: '700', color: type === b.id ? Colors.primary : Colors.ink }} numberOfLines={1}>
                    {t(b.label)}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </Card>
      ) : null}

      {step === 1 ? (
        <Card style={{ padding: 14 }}>
          <Text style={[Type.sm, { color: Colors.ink2, marginBottom: 8 }]}>{tx('Suggested for your type. Change any time in Hub.', 'तपाईंको प्रकारका लागि सुझाव। हबमा जहिले पनि बदल्न सकिन्छ।')}</Text>
          {rules.map(([label, on], i) => (
            <View key={label}>
              {i > 0 ? <Divider /> : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
                <Text style={{ flex: 1, fontSize: 14, color: Colors.ink }}>{label}</Text>
                <Switch value={on} onValueChange={(v) => setRules((rs) => rs.map((r, j) => (j === i ? [r[0], v] : r)))} trackColor={{ true: Colors.primary }} thumbColor="#FFFFFF" />
              </View>
            </View>
          ))}
        </Card>
      ) : null}

      {step === 2 ? (
        <Card style={{ padding: 14 }}>
          <Text style={[Type.sm, { color: Colors.ink2, marginBottom: 8 }]}>{tx('Connect where you post. You can skip and share posts yourself.', 'जहाँ पोस्ट गर्नुहुन्छ त्यहाँ जोड्नुहोस्। छोडेर आफैँ सेयर गर्न पनि सकिन्छ।')}</Text>
          {Object.entries(acc).map(([p, st], i) => (
            <View key={p}>
              {i > 0 ? <Divider /> : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 }}>
                <PlatformBadge p={p} />
                <Text style={{ flex: 1, fontSize: 14, fontWeight: '700', color: Colors.ink }}>{({ FB: 'Facebook', IG: 'Instagram', TT: 'TikTok', YT: 'YouTube', Viber: 'Viber' } as Record<string, string>)[p]}</Text>
                {st === 'ok' ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Icon name="check" size={15} color={Colors.success} />
                    <Text style={{ fontSize: 12, fontWeight: '700', color: Colors.success }}>{tx('Connected', 'जोडियो')}</Text>
                  </View>
                ) : (
                  <Btn size="compact" variant="secondary" icon="link" label={tx('Connect', 'जोड्नुहोस्')} loading={st === 'busy'} disabled={offline} onPress={() => connect(p)} />
                )}
              </View>
            </View>
          ))}
          <Text style={[Type.xs, { color: Colors.ink2, marginTop: 6 }]}>{tx('Demo: these connections are pretend. Your real Facebook link is in Hub.', 'डेमो: यी जोडाइ नमुना हुन्। साँच्चिकै Facebook जोड्ने हबमा छ।')}</Text>
        </Card>
      ) : null}
    </Page>
  )
}
