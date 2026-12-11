import * as Notifications from 'expo-notifications';
import type { Item } from '../model/types';
import { planNotifications } from './plan';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function hasNotificationPermission(): Promise<boolean> {
  const { granted } = await Notifications.getPermissionsAsync();
  return granted;
}

export async function requestNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const { granted } = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return granted;
}

let lastSignature = '';

/** Replace all scheduled due-date notifications with the current plan. Skips work if nothing changed. */
export async function syncNotifications(items: Item[], listTitle: (id: string) => string): Promise<void> {
  if (!(await hasNotificationPermission())) return;
  const plan = planNotifications(items, Date.now(), listTitle);
  const signature = plan.map((p) => `${p.id}|${p.title}|${p.body}`).join('\n');
  if (signature === lastSignature) return;
  lastSignature = signature;
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const p of plan) {
    await Notifications.scheduleNotificationAsync({
      identifier: p.id,
      content: { title: p.title, body: p.body, data: { itemId: p.itemId }, sound: 'default' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(p.at) },
    });
  }
}

export async function notifyNow(title: string, body: string, itemId: string): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: { title, body, data: { itemId }, sound: 'default' },
    trigger: null,
  });
}
