// "See demos": the 5 main kinds of users, each opening its own sample screen.
import { Text } from 'react-native'

import { DemoCategoryList } from '@/components/demo-categories'
import { Card, Page, SampleChip, useT } from '@/components/kit'
import { Colors } from '@/constants/theme'

export default function Demos() {
  const { tx } = useT()
  return (
    <Page title={tx('See demos', 'डेमो हेर्नुहोस्')} sub={tx('How the app looks for each kind of user', 'हरेक प्रकारका प्रयोगकर्ताका लागि एप कस्तो देखिन्छ')} right={<SampleChip />}>
      <Card style={{ paddingHorizontal: 14 }}>
        <DemoCategoryList bordered={false} />
      </Card>
      <Text style={{ fontSize: 12, color: Colors.ink2, textAlign: 'center' }}>{tx('All demos use sample data. Nothing is posted.', 'सबै डेमोमा नमुना डाटा छ। केही पोस्ट हुँदैन।')}</Text>
    </Page>
  )
}
