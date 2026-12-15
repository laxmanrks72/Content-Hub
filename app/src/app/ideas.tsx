// Ideas (spec §6.7, prototype pages/Market.jsx → Ideas): post ideas picked from the season,
// products and followers. Tabs Seasonal · Products (App features for apps) · Tips, "Make this
// post" sends an AI draft to Approve, "Not now" hides it, and "+ Add your own idea" (with a
// pretend mic). SAMPLE data from lib/market-data.ts.
import { router } from 'expo-router'
import { useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'

import { BizTag, Btn, Card, Chip, EmptyState, HeadLink, Icon, Note, Page, SampleChip, Segmented, useT } from '@/components/kit'
import { Colors, Type } from '@/constants/theme'
import { useDemo } from '@/lib/demo'
import { ALL_IDEAS, SPOKEN_IDEA, type Idea, type IdeaTab } from '@/lib/market-data'

export default function Ideas() {
  const { tx, t } = useT()
  const { selected, bizList, bizById, addDrafts, offline, limitHit, showToast, hideToast } = useDemo()
  const scope = selected
  const ids = bizList.map((b) => b.id)
  const [tab, setTab] = useState<IdeaTab>('seasonal')
  const [ideas, setIdeas] = useState<Idea[]>(ALL_IDEAS)
  const [adding, setAdding] = useState(false)
  const [text, setText] = useState('')
  const [listening, setListening] = useState(false)

  const mine = ideas.filter((i) => ids.includes(i.biz) && (scope === 'all' ? i.biz !== 'ipo' : i.biz === scope))
  const list = mine.filter((i) => i.tab === tab)
  const count = (k: IdeaTab) => mine.filter((i) => i.tab === k).length
  const isApp = scope === 'expense'

  const remove = (idea: Idea) => setIdeas((xs) => xs.filter((x) => x.id !== idea.id))
  const restore = (idea: Idea) => setIdeas((xs) => (xs.some((x) => x.id === idea.id) ? xs : [idea, ...xs]))
  const make = (idea: Idea) => {
    if (offline) return showToast({ text: tx('Making a post needs internet', 'पोस्ट बनाउन इन्टरनेट चाहिन्छ') })
    if (limitHit) return showToast({ text: tx('Monthly post limit reached', 'यो महिनाको पोस्ट सीमा पुग्यो'), action: tx('See plans', 'प्लान हेर्नुहोस्'), onAction: () => router.push('/plans') })
    remove(idea)
    addDrafts([{
      biz: idea.biz, title: idea.title, headline: idea.title,
      format: { en: `${idea.format.en} · AI draft`, ne: `${idea.format.ne} · AI ड्राफ्ट` },
      caption: { en: `${idea.title.en}. (AI draft from an idea)`, ne: `${idea.title.ne}। (आइडियाबाट AI ड्राफ्ट)` },
    }])
  }
  const notNow = (idea: Idea) => {
    remove(idea)
    showToast({ text: tx('Hidden for 2 weeks', '२ हप्ताका लागि लुकाइयो'), undo: () => { restore(idea); hideToast() } })
  }
  const listen = () => {
    setListening(true)
    setTimeout(() => {
      setListening(false)
      setText(t(SPOKEN_IDEA[scope] ?? { en: 'Weekend special offer', ne: 'सप्ताहान्त विशेष अफर' }))
    }, 1300)
  }
  const addOwn = () => {
    const v = text.trim()
    if (!v) return
    const biz = scope === 'all' ? (ids[0] ?? 'me') : scope
    setIdeas((xs) => [{ id: `own-${Date.now()}`, biz, tab, title: { en: v, ne: v }, why: { en: 'Your idea', ne: 'तपाईंको आइडिया' }, format: { en: 'AI picks', ne: 'AI ले छान्छ' }, own: true }, ...xs])
    setText('')
    setAdding(false)
    showToast({ text: tx('Idea saved', 'आइडिया सेभ भयो') })
  }

  return (
    <Page
      title={tx('Ideas', 'आइडिया')}
      sub={tx('Picked from your season, products and followers', 'तपाईंको मौसम, सामान र फलोअर अनुसार')}
      right={<HeadLink icon="calendar" label={tx('Calendar', 'पात्रो')} onPress={() => router.push('/calendar')} />}>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { id: 'seasonal', label: tx('Seasonal', 'मौसमी'), count: count('seasonal') },
          { id: 'product', label: isApp ? tx('App features', 'एप सुविधा') : tx('Products', 'सामान/सेवा'), count: count('product') },
          { id: 'tips', label: tx('Tips', 'टिप्स'), count: count('tips') },
        ]}
      />
      {offline ? <Note icon="wifi-off" text={tx('Ideas saved earlier. Making a post needs internet.', 'पहिले सेभ गरिएका आइडिया। पोस्ट बनाउन इन्टरनेट चाहिन्छ।')} /> : null}

      {list.length ? (
        list.map((idea) => (
          <Card key={idea.id} style={{ padding: 14, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
              <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: '#FFF6DD', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="mc:lightbulb-outline" size={19} color="#9A6A00" />
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                {scope === 'all' ? <BizTag biz={bizById(idea.biz)} /> : null}
                <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.ink }}>{t(idea.title)}</Text>
                <View style={{ flexDirection: 'row', gap: 4, alignItems: 'flex-start' }}>
                  <Icon name={idea.own ? 'mic' : 'star'} size={13} color={Colors.primary} style={{ marginTop: 2 }} />
                  <Text style={[Type.xs, { flex: 1, color: Colors.ink2 }]}>{t(idea.why)}</Text>
                </View>
              </View>
              <Chip tone="neutral">{t(idea.format)}</Chip>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Btn size="compact" icon="zap" label={tx('Make this post', 'यो पोस्ट बनाउनुहोस्')} disabled={offline} onPress={() => make(idea)} style={{ flex: 1 }} />
              <Btn size="compact" variant="ghost" label={tx('Not now', 'अहिले होइन')} onPress={() => notNow(idea)} />
            </View>
          </Card>
        ))
      ) : (
        <Card>
          <EmptyState icon="mc:lightbulb-outline" tone="neutral" title={tx('No ideas here right now', 'अहिले यहाँ आइडिया छैन')} body={tx('New ideas come every Sunday. Add your own below.', 'हरेक आइतबार नयाँ आइडिया आउँछ। तल आफ्नै थप्नुहोस्।')} />
        </Card>
      )}

      {adding ? (
        <Card style={{ padding: 14, gap: 10 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: Colors.ink }}>{tx('Your idea', 'तपाईंको आइडिया')}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={text}
              onChangeText={setText}
              autoFocus
              placeholder={listening ? tx('Listening…', 'सुन्दैछ…') : tx('Type or tap the mic', 'लेख्नुहोस् वा माइक थिच्नुहोस्')}
              placeholderTextColor={Colors.ink2}
              style={{ flex: 1, height: 48, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.surface, fontSize: 15, color: Colors.ink }}
            />
            <Pressable onPress={listen} accessibilityLabel={tx('Say your idea', 'आइडिया बोल्नुहोस्')} style={{ width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: listening ? Colors.danger : Colors.primarySoft }}>
              <Icon name="mic" size={20} color={listening ? '#fff' : Colors.primary} />
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn size="compact" variant="secondary" icon="x" label={tx('Cancel', 'रद्द')} onPress={() => { setAdding(false); setText('') }} style={{ flex: 1 }} />
            <Btn size="compact" icon="send" label={tx('Save idea', 'सेभ गर्नुहोस्')} disabled={!text.trim()} onPress={addOwn} style={{ flex: 1 }} />
          </View>
        </Card>
      ) : (
        <Pressable onPress={() => setAdding(true)} accessibilityRole="button" style={{ height: 56, borderRadius: 16, borderWidth: 2, borderStyle: 'dashed', borderColor: Colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Icon name="plus" size={18} color={Colors.primary} />
          <Text style={{ color: Colors.primary, fontWeight: '700', fontSize: 13 }}>{tx('Add your own idea', 'आफ्नै आइडिया थप्नुहोस्')}</Text>
          <Text style={{ color: Colors.ink2, fontSize: 13 }}>· {tx('voice too', 'बोलेर पनि')}</Text>
        </Pressable>
      )}
      <View style={{ alignItems: 'center' }}>
        <SampleChip />
      </View>
    </Page>
  )
}
