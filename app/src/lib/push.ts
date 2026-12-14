// Phone notifications: ask once, get this phone's Expo push token and save it for the
// signed-in owner, so the server can say when a scheduled post went out or failed.
import Constants from 'expo-constants'
import * as Notifications from 'expo-notifications'
import { AndroidImportance } from 'expo-notifications'
import { Platform } from 'react-native'

import { supabase } from './supabase'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
})

export async function registerPush(userId: string): Promise<void> {
  try {
    if (Platform.OS === 'android') {
      // Must exist before asking for the token on Android 13+.
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Posts',
        importance: AndroidImportance.HIGH,
      })
    }
    let { status } = await Notifications.getPermissionsAsync()
    if (status !== 'granted') ({ status } = await Notifications.requestPermissionsAsync())
    if (status !== 'granted') return

    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId
    if (!projectId) return
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId })
    await supabase.from('push_tokens').upsert({ token, owner_id: userId, updated_at: new Date().toISOString() })
  } catch (e) {
    // No notifications is not a reason to break the app (offline, no Firebase yet, etc.).
    console.warn('push registration skipped', e instanceof Error ? e.message : String(e))
  }
}
