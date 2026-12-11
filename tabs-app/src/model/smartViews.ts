import type { Item } from './types';

export type SmartViewId = 'today' | 'scheduled' | 'flagged' | 'completed';

export const SMART_VIEWS: { id: SmartViewId; title: string }[] = [
  { id: 'today', title: 'Today' },
  { id: 'scheduled', title: 'Scheduled' },
  { id: 'flagged', title: 'Flagged' },
  { id: 'completed', title: 'Completed' },
];

export function endOfDay(t: number): number {
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999).getTime();
}

const byDue = (a: Item, b: Item) => (a.dueAt ?? 0) - (b.dueAt ?? 0);

export function smartView(items: Item[], view: SmartViewId, now: number): Item[] {
  const live = items.filter((i) => !i.deletedAt && !i.parentId);
  switch (view) {
    case 'today': {
      const end = endOfDay(now);
      return live.filter((i) => !i.done && i.dueAt !== null && i.dueAt <= end).sort(byDue);
    }
    case 'scheduled':
      return live.filter((i) => !i.done && i.dueAt !== null).sort(byDue);
    case 'flagged':
      return live.filter((i) => !i.done && i.flagged).sort((a, b) => b.priority - a.priority || byDue(a, b));
    case 'completed':
      return live.filter((i) => i.done).sort((a, b) => (b.doneAt ?? 0) - (a.doneAt ?? 0));
  }
}
