import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { doc, setDoc } from 'firebase/firestore';
import { Platform } from 'react-native';
import { firestoreDb, isFirebaseConfigured } from '@/firebase/config';
import { DailyQuote, InAppNotification, PGListing } from '@/types';
import { getDailyQuote } from '@/utils/quotes';
import { formatCurrency } from '@/utils/smartMatch';

const NOTIF_HISTORY_KEY = '@pgfinder_notifications_v1';
const QUOTE_SCHEDULE_ID_KEY = '@pgfinder_quote_notif_id_v1';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function configureNotificationChannels(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('pgfinder-alerts', {
      name: 'New PG Alerts',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 200, 150, 200],
      lightColor: '#134632',
    });
    await Notifications.setNotificationChannelAsync('pgfinder-quotes', {
      name: 'Daily Motivational Quotes',
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: '#134632',
    });
  }
}

export async function registerForPushNotificationsAsync(
  uid?: string
): Promise<string | null> {
  await configureNotificationChannels();

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return null;
  }

  if (!Device.isDevice) {
    return null;
  }

  try {
    const tokenData = await Notifications.getDevicePushTokenAsync();
    const token = typeof tokenData.data === 'string' ? tokenData.data : String(tokenData.data);
    if (uid && isFirebaseConfigured && firestoreDb && token) {
      await setDoc(
        doc(firestoreDb, 'pushTokens', uid),
        {
          token,
          platform: Platform.OS,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    }
    return token;
  } catch {
    return null;
  }
}

export async function scheduleDailyQuoteNotification(
  hour: number,
  minute: number,
  enabled: boolean
): Promise<void> {
  try {
    const prevId = await AsyncStorage.getItem(QUOTE_SCHEDULE_ID_KEY);
    if (prevId) {
      await Notifications.cancelScheduledNotificationAsync(prevId).catch(() => {});
      await AsyncStorage.removeItem(QUOTE_SCHEDULE_ID_KEY);
    }

    if (!enabled) return;
    await configureNotificationChannels();

    const quote = getDailyQuote();
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'PG Finder • Morning Inspiration',
        body: `"${quote.text}" — ${quote.author}`,
        data: { type: 'daily_quote' },
        ...(Platform.OS === 'android' ? { channelId: 'pgfinder-quotes' } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
    await AsyncStorage.setItem(QUOTE_SCHEDULE_ID_KEY, id);
  } catch {
    // Simulator or permission-declined fallback: keep preference saved cleanly
  }
}

export async function triggerImmediateQuoteNotification(
  quote: DailyQuote
): Promise<void> {
  await configureNotificationChannels();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Daily Quote • PG Finder',
      body: `"${quote.text}" — ${quote.author}`,
      data: { type: 'daily_quote' },
      ...(Platform.OS === 'android' ? { channelId: 'pgfinder-quotes' } : {}),
    },
    trigger: null,
  });
}

export async function notifyNewPGAdded(pg: PGListing): Promise<InAppNotification> {
  const entry: InAppNotification = {
    id: `notif-${Date.now()}`,
    title: `New PG in ${pg.area}: ${pg.title}`,
    body: `${pg.gender} • ${pg.acType} • Starting ${formatCurrency(pg.rentMin)}/mo`,
    type: 'new_pg',
    pgId: pg.id,
    createdAt: new Date().toISOString(),
    read: false,
  };

  await appendInAppNotification(entry);

  try {
    await configureNotificationChannels();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: entry.title,
        body: entry.body,
        data: { type: 'new_pg', pgId: pg.id },
        ...(Platform.OS === 'android' ? { channelId: 'pgfinder-alerts' } : {}),
      },
      trigger: null,
    });
  } catch {
    // Ignore when local OS notifications are unavailable
  }

  return entry;
}

export async function loadInAppNotifications(): Promise<InAppNotification[]> {
  const raw = await AsyncStorage.getItem(NOTIF_HISTORY_KEY);
  if (!raw) {
    const todayQuote = getDailyQuote();
    const initial: InAppNotification[] = [
      {
        id: 'welcome-quote',
        title: 'Daily Motivational Quote',
        body: `"${todayQuote.text}" — ${todayQuote.author}`,
        type: 'daily_quote',
        createdAt: new Date().toISOString(),
        read: false,
      },
      {
        id: 'welcome-pg',
        title: 'New PG in Koramangala: Emerald Haven Residency',
        body: 'Unisex • AC & Non-AC • Starting ₹9,500/mo',
        type: 'new_pg',
        pgId: 'pg-verve-koramangala',
        createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
        read: false,
      },
    ];
    await AsyncStorage.setItem(NOTIF_HISTORY_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(raw) as InAppNotification[];
  } catch {
    return [];
  }
}

export async function appendInAppNotification(
  item: InAppNotification
): Promise<InAppNotification[]> {
  const existing = await loadInAppNotifications();
  const next = [item, ...existing].slice(0, 30);
  await AsyncStorage.setItem(NOTIF_HISTORY_KEY, JSON.stringify(next));
  return next;
}

export async function markAllNotificationsRead(): Promise<InAppNotification[]> {
  const existing = await loadInAppNotifications();
  const next = existing.map((n) => ({ ...n, read: true }));
  await AsyncStorage.setItem(NOTIF_HISTORY_KEY, JSON.stringify(next));
  return next;
}
