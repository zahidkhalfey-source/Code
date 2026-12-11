import type { DB, Item, Section } from '../model/types';
import { itemsOf, sectionsOf } from '../store/selectors';

export type Row =
  | { key: string; type: 'section'; section: Section }
  | { key: string; type: 'item'; item: Item; sectionId: string | null }
  | { key: string; type: 'add'; sectionId: string | null };

export interface RowOptions {
  showCompleted: boolean;
  /** Section reorder mode: headers only. */
  collapsed: boolean;
}

export function buildRows(db: DB, listId: string, o: RowOptions): Row[] {
  const rows: Row[] = [];
  const secs = sectionsOf(db, listId);
  if (!o.collapsed) {
    const loose = itemsOf(db, listId, null, o.showCompleted);
    for (const item of loose) {
      rows.push({ key: item.id, type: 'item', item, sectionId: null });
    }
    // Lists with sections only show the top add row when items already live above the sections.
    if (loose.length || !secs.length) rows.push({ key: 'add:', type: 'add', sectionId: null });
  }
  for (const section of secs) {
    rows.push({ key: section.id, type: 'section', section });
    if (o.collapsed) continue;
    for (const item of itemsOf(db, listId, section.id, o.showCompleted)) {
      rows.push({ key: item.id, type: 'item', item, sectionId: section.id });
    }
    rows.push({ key: `add:${section.id}`, type: 'add', sectionId: section.id });
  }
  return rows;
}

export type Drop =
  | { kind: 'item'; id: string; sectionId: string | null; index: number }
  | { kind: 'section'; id: string; index: number }
  | null;

/** Work out what a drag from `from` to `to` means in terms of sections and positions. */
export function resolveDrop(rows: Row[], from: number, to: number): Drop {
  if (from === to || !rows[from]) return null;
  const moved = rows[from];
  if (moved.type === 'add') return null;
  const next = rows.slice();
  next.splice(from, 1);
  next.splice(to, 0, moved);
  const pos = next.indexOf(moved);

  if (moved.type === 'section') {
    const index = next.slice(0, pos).filter((r) => r.type === 'section').length;
    return { kind: 'section', id: moved.section.id, index };
  }

  let sectionId: string | null = null;
  let index = 0;
  for (let i = pos - 1; i >= 0; i--) {
    const r = next[i];
    if (r.type === 'section') {
      sectionId = r.section.id;
      break;
    }
    if (r.type === 'item') index++;
  }
  return { kind: 'item', id: moved.item.id, sectionId, index };
}
