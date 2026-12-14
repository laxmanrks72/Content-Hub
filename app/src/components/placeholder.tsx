import { StyleSheet, Text, View } from 'react-native'

import { Colors, Radius, Space, Type } from '@/constants/theme'

/** A "coming soon" card for screens planned in later weeks (see docs/mvp-plan.md). */
export function ComingSoon({ title, week }: { title: string; week: string }) {
  return (
    <View style={styles.card}>
      <Text style={[Type.h2, { color: Colors.ink }]}>{title}</Text>
      <Text style={[Type.sm, { color: Colors.ink2, marginTop: 4 }]}>{week}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Space.lg, borderWidth: 1, borderColor: Colors.line },
})
