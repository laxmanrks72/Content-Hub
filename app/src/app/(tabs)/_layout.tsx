// Main app tabs, as in the prototype: Home, Create, पात्रो (Calendar), Insights, Hub.
import { NativeTabs } from 'expo-router/native-tabs'

import { Colors } from '@/constants/theme'
import { useLang } from '@/lib/lang'

export default function TabsLayout() {
  const { tx } = useLang()
  return (
    <NativeTabs backgroundColor={Colors.surface} indicatorColor={Colors.primarySoft} labelStyle={{ selected: { color: Colors.primary } }} labelVisibilityMode="labeled">
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Label>{tx('Home', 'होम')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="create">
        <NativeTabs.Trigger.Label>{tx('Create', 'बनाउनुहोस्')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="plus.circle.fill" md="add_circle" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="calendar">
        <NativeTabs.Trigger.Label>{tx('Calendar', 'पात्रो')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="insights">
        <NativeTabs.Trigger.Label>{tx('Insights', 'नतिजा')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="chart.bar.fill" md="bar_chart" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="hub">
        <NativeTabs.Trigger.Label>{tx('Hub', 'हब')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="person.crop.circle" md="account_circle" />
      </NativeTabs.Trigger>
    </NativeTabs>
  )
}
