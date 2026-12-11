import type { Item } from '../model/types';

export interface PlannedNotification {
  id: string;
  itemId: string;
  at: number;
  title: string;
  body: string;
}

export interface PlannedRegion {
  identifier: string; // item id
  latitude: number;
  longitude: number;
  radius: number;
  notifyOnEnter: boolean;
  notifyOnExit: boolean;
}

/** iOS keeps at most 64 pending local notifications per app; leave headroom. */
export function planNotifications(
  items: Item[],
  now: number,
  listTitle: (listId: string) => string,
  max = 60,
): PlannedNotification[] {
  return items
    .filter((i) => !i.done && !i.deletedAt && i.dueAt !== null && i.dueAt > now)
    .sort((a, b) => a.dueAt! - b.dueAt!)
    .slice(0, max)
    .map((i) => ({
      id: `due-${i.id}-${i.dueAt}`,
      itemId: i.id,
      at: i.dueAt!,
      title: i.text,
      body: i.notes ? i.notes : listTitle(i.listId),
    }));
}

/** iOS monitors at most 20 regions per app. Flagged first, then soonest due, then newest. */
export function planGeofences(items: Item[], max = 20): PlannedRegion[] {
  return items
    .filter((i) => !i.done && !i.deletedAt && i.location)
    .sort(
      (a, b) =>
        Number(b.flagged) - Number(a.flagged) ||
        (a.dueAt ?? Infinity) - (b.dueAt ?? Infinity) ||
        b.updatedAt - a.updatedAt,
    )
    .slice(0, max)
    .map((i) => ({
      identifier: i.id,
      latitude: i.location!.latitude,
      longitude: i.location!.longitude,
      radius: Math.max(100, i.location!.radius),
      notifyOnEnter: i.location!.trigger === 'arrive',
      notifyOnExit: i.location!.trigger === 'leave',
    }));
}
