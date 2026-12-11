import { bySort } from '../model/order';
import type { DB, Item, List, Section } from '../model/types';

export function listsSorted(db: DB): List[] {
  return Object.values(db.lists).filter((l) => !l.deletedAt).sort(bySort);
}

export function sectionsOf(db: DB, listId: string): Section[] {
  return Object.values(db.sections).filter((s) => s.listId === listId && !s.deletedAt).sort(bySort);
}

/** Top-level items of a list in a section (null = unsectioned). */
export function itemsOf(db: DB, listId: string, sectionId: string | null, includeDone = true): Item[] {
  return Object.values(db.items)
    .filter(
      (i) =>
        i.listId === listId &&
        i.sectionId === sectionId &&
        !i.parentId &&
        !i.deletedAt &&
        (includeDone || !i.done),
    )
    .sort(bySort);
}

export function subtasksOf(db: DB, parentId: string): Item[] {
  return Object.values(db.items).filter((i) => i.parentId === parentId && !i.deletedAt).sort(bySort);
}

/** Items whose list is still live. */
export function liveItems(db: DB): Item[] {
  return Object.values(db.items).filter((i) => !i.deletedAt && db.lists[i.listId] && !db.lists[i.listId].deletedAt);
}
