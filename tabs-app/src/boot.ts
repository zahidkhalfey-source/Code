import * as Crypto from 'expo-crypto';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { setIdGenerator } from './model/order';
import { syncGeofences } from './reminders/geofence';
import { syncNotifications } from './reminders/notifications';
import { liveItems } from './store/selectors';
import { useStore } from './store/store';
import { startSync } from './sync/sync';

setIdGenerator(() => Crypto.randomUUID());

let reminderTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleReminderSync() {
  if (reminderTimer) clearTimeout(reminderTimer);
  reminderTimer = setTimeout(() => {
    const { db } = useStore.getState();
    const items = liveItems(db);
    const title = (id: string) => db.lists[id]?.title ?? '';
    void syncNotifications(items, title).catch((e) => console.warn('notifications', e));
    void syncGeofences(items).catch((e) => console.warn('geofences', e));
  }, 1000);
}

/** One-time app start-up. Returns true once saved data has loaded. */
export function useBoot(): boolean {
  const [ready, setReady] = useState(useStore.persist.hasHydrated());

  useEffect(() => {
    const finish = () => {
      const s = useStore.getState();
      s.ensureSeeded();
      if (!s.activeTab) s.setActiveTab('today');
      setReady(true);
      startSync();
      scheduleReminderSync();
    };
    if (useStore.persist.hasHydrated()) finish();
    const offHydrate = useStore.persist.onFinishHydration(finish);

    const offStore = useStore.subscribe((s, prev) => {
      if (s.db !== prev.db) scheduleReminderSync();
    });

    // Tapping a reminder opens that item.
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      const itemId = r.notification.request.content.data?.itemId;
      if (typeof itemId === 'string') router.push({ pathname: '/item/[id]', params: { id: itemId } });
    });

    return () => {
      offHydrate();
      offStore();
      sub.remove();
    };
  }, []);

  return ready;
}
