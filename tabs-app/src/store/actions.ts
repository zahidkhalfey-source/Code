import { bySort, keyAfter, keyBetween, moveKey, newId } from '../model/order';
import type { DB, Item, List, Section } from '../model/types';
import { nextOccurrence } from '../reminders/repeat';
import type { Op } from './ops';
import { itemsOf, listsSorted, sectionsOf, subtasksOf } from './selectors';

const LIST_COLORS = ['#E5484D', '#3E63DD', '#30A46C', '#F76B15', '#8E4EC6', '#12A594'];

const lastKey = <T extends { sort: string }>(xs: T[]) => (xs.length ? xs[xs.length - 1].sort : null);

export function addList(db: DB, title: string, now: number, userId: string): Op[] {
  const t = title.trim();
  if (!t) return [];
  const lists = listsSorted(db);
  const row: List = {
    id: newId(),
    title: t,
    color: LIST_COLORS[lists.length % LIST_COLORS.length],
    sort: keyAfter(lastKey(lists)),
    ownerId: userId,
    shared: false,
    updatedAt: now,
    deletedAt: null,
  };
  return [{ table: 'lists', row }];
}

export function updateList(db: DB, id: string, patch: Partial<Pick<List, 'title' | 'color' | 'shared'>>, now: number): Op[] {
  const l = db.lists[id];
  if (!l) return [];
  if (patch.title !== undefined && !patch.title.trim()) return [];
  return [{ table: 'lists', row: { ...l, ...patch, updatedAt: now } }];
}

export function deleteList(db: DB, id: string, now: number): Op[] {
  const l = db.lists[id];
  return l ? [{ table: 'lists', row: { ...l, deletedAt: now, updatedAt: now } }] : [];
}

export function moveList(db: DB, id: string, toIndex: number, now: number): Op[] {
  const lists = listsSorted(db);
  const from = lists.findIndex((l) => l.id === id);
  if (from < 0) return [];
  const sort = moveKey(lists.map((l) => l.sort), from, toIndex);
  return [{ table: 'lists', row: { ...lists[from], sort, updatedAt: now } }];
}

export function addSection(db: DB, listId: string, title: string, now: number): Op[] {
  const t = title.trim();
  if (!t) return [];
  const row: Section = {
    id: newId(),
    listId,
    title: t,
    sort: keyAfter(lastKey(sectionsOf(db, listId))),
    updatedAt: now,
    deletedAt: null,
  };
  return [{ table: 'sections', row }];
}

export function renameSection(db: DB, id: string, title: string, now: number): Op[] {
  const s = db.sections[id];
  if (!s || !title.trim()) return [];
  return [{ table: 'sections', row: { ...s, title: title.trim(), updatedAt: now } }];
}

/** Deleting a section keeps its items: they move to the list's unsectioned area. */
export function deleteSection(db: DB, id: string, now: number): Op[] {
  const s = db.sections[id];
  if (!s) return [];
  const ops: Op[] = [{ table: 'sections', row: { ...s, deletedAt: now, updatedAt: now } }];
  let last = lastKey(itemsOf(db, s.listId, null));
  for (const it of itemsOf(db, s.listId, id)) {
    last = keyAfter(last);
    ops.push({ table: 'items', row: { ...it, sectionId: null, sort: last, updatedAt: now } });
  }
  return ops;
}

export function moveSection(db: DB, id: string, toIndex: number, now: number): Op[] {
  const s = db.sections[id];
  if (!s) return [];
  const secs = sectionsOf(db, s.listId);
  const from = secs.findIndex((x) => x.id === id);
  const sort = moveKey(secs.map((x) => x.sort), from, toIndex);
  return [{ table: 'sections', row: { ...s, sort, updatedAt: now } }];
}

export interface NewItem {
  listId: string;
  sectionId: string | null;
  text: string;
  parentId?: string | null;
  afterId?: string | null;
}

export function addItem(db: DB, n: NewItem, now: number, userId: string): Op[] {
  const text = n.text.trim();
  if (!text) return [];
  const siblings = n.parentId ? subtasksOf(db, n.parentId) : itemsOf(db, n.listId, n.sectionId);
  let sort: string;
  const idx = n.afterId ? siblings.findIndex((s) => s.id === n.afterId) : -1;
  if (idx >= 0) {
    sort = keyBetween(siblings[idx].sort, siblings[idx + 1]?.sort ?? null);
  } else {
    sort = keyAfter(lastKey(siblings));
  }
  const row: Item = {
    id: newId(),
    listId: n.listId,
    sectionId: n.parentId ? null : n.sectionId,
    parentId: n.parentId ?? null,
    text,
    notes: '',
    done: false,
    doneAt: null,
    priority: 0,
    flagged: false,
    dueAt: null,
    allDay: false,
    repeat: null,
    location: null,
    assigneeId: null,
    createdBy: userId,
    sort,
    updatedAt: now,
    deletedAt: null,
  };
  return [{ table: 'items', row }];
}

export type ItemPatch = Partial<
  Pick<Item, 'text' | 'notes' | 'priority' | 'flagged' | 'dueAt' | 'allDay' | 'repeat' | 'location' | 'assigneeId'>
>;

export function updateItem(db: DB, id: string, patch: ItemPatch, now: number): Op[] {
  const it = db.items[id];
  if (!it) return [];
  if (patch.text !== undefined && !patch.text.trim()) return [];
  const next: Item = { ...it, ...patch, updatedAt: now };
  if (patch.text !== undefined) next.text = patch.text.trim();
  // Anchor repeats to the due date the user chose so month-ends don't drift.
  if (next.repeat && next.dueAt !== null && (patch.repeat !== undefined || patch.dueAt !== undefined)) {
    next.repeat = { ...next.repeat, anchor: next.dueAt };
  }
  if (next.dueAt === null) next.repeat = null;
  return [{ table: 'items', row: next }];
}

export function toggleDone(db: DB, id: string, now: number): Op[] {
  const it = db.items[id];
  if (!it) return [];
  if (!it.done && it.repeat && it.dueAt !== null) {
    return [{ table: 'items', row: { ...it, dueAt: nextOccurrence(it.dueAt, it.repeat, now), updatedAt: now } }];
  }
  return [{ table: 'items', row: { ...it, done: !it.done, doneAt: it.done ? null : now, updatedAt: now } }];
}

export function deleteItem(db: DB, id: string, now: number): Op[] {
  const it = db.items[id];
  if (!it) return [];
  return [it, ...subtasksOf(db, id)].map((x) => ({
    table: 'items' as const,
    row: { ...x, deletedAt: now, updatedAt: now },
  }));
}

/** Move a top-level item to `toIndex` within `toSectionId` (null = unsectioned). */
export function moveItem(db: DB, id: string, toSectionId: string | null, toIndex: number, now: number): Op[] {
  const it = db.items[id];
  if (!it) return [];
  const target = itemsOf(db, it.listId, toSectionId).filter((x) => x.id !== id).sort(bySort);
  const i = Math.max(0, Math.min(toIndex, target.length));
  const sort = keyBetween(target[i - 1]?.sort ?? null, target[i]?.sort ?? null);
  return [{ table: 'items', row: { ...it, sectionId: toSectionId, sort, updatedAt: now } }];
}
