// One page for Create's other ways in: carousel, story, repurpose, voice, video.
// The studio parts live in components/studios.tsx. Drafts go to Home → Approve; "By voice"
// hands the words to the real composer on Create so it can really be posted.
import { router, useLocalSearchParams } from 'expo-router'

import { Page, useT } from '@/components/kit'
import { CarouselBuilder, Repurpose, StoryMaker, VideoStudio, VoiceInput } from '@/components/studios'
import type { ApproveItem } from '@/lib/demo-data'
import { useDemo } from '@/lib/demo'

const TITLES: Record<string, [string, string]> = {
  carousel: ['Carousel', 'क्यारोसेल'],
  story: ['Story', 'स्टोरी'],
  repurpose: ['Repurpose old post', 'पुरानो पोस्टबाट'],
  voice: ['By voice', 'बोलेर'],
  video: ['From video', 'भिडियोबाट'],
}

export default function Studio() {
  const { kind = 'carousel' } = useLocalSearchParams<{ kind: string }>()
  const { tx } = useT()
  const { selected, bizById, addDrafts, limitHit, offline } = useDemo()
  const biz = bizById(selected === 'all' ? 'me' : selected)
  const [en, ne] = TITLES[kind] ?? TITLES.carousel

  const done = (drafts: Partial<ApproveItem>[]) => {
    addDrafts(drafts)
    router.navigate('/home')
  }
  const props = { biz, blocked: limitHit, onDone: done }

  return (
    <Page title={tx(en, ne)} sub={tx('Create', 'बनाउनुहोस्')}>
      {kind === 'story' ? (
        <StoryMaker {...props} />
      ) : kind === 'repurpose' ? (
        <Repurpose {...props} />
      ) : kind === 'voice' ? (
        <VoiceInput biz={biz} blocked={limitHit} onUse={(text) => router.navigate({ pathname: '/create', params: { offerText: text } })} />
      ) : kind === 'video' ? (
        <VideoStudio {...props} offline={offline} />
      ) : (
        <CarouselBuilder {...props} />
      )}
    </Page>
  )
}
