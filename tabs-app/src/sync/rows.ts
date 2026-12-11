import type { Item, List, Section, TableName } from '../model/types';
import type { Op } from '../store/ops';

/** Server rows are snake_case and carry server_at. */
export type ServerRow = Record<string, unknown> & { id: string; server_at?: number };

const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));

export function toRow(op: Op): Record<string, unknown> {
  switch (op.table) {
    case 'lists': {
      const r = op.row;
      return {
        id: r.id, title: r.title, color: r.color, sort: r.sort, owner_id: r.ownerId, shared: r.shared,
        updated_at: r.updatedAt, deleted_at: r.deletedAt,
      };
    }
    case 'sections': {
      const r = op.row;
      return { id: r.id, list_id: r.listId, title: r.title, sort: r.sort, updated_at: r.updatedAt, deleted_at: r.deletedAt };
    }
    case 'items': {
      const r = op.row;
      return {
        id: r.id, list_id: r.listId, section_id: r.sectionId, parent_id: r.parentId, text: r.text, notes: r.notes,
        done: r.done, done_at: r.doneAt, priority: r.priority, flagged: r.flagged, due_at: r.dueAt, all_day: r.allDay,
        repeat: r.repeat, location: r.location, assignee_id: r.assigneeId, created_by: r.createdBy, sort: r.sort,
        updated_at: r.updatedAt, deleted_at: r.deletedAt,
      };
    }
  }
}

export function fromRow(table: TableName, r: ServerRow): Op | null {
  switch (table) {
    case 'lists': {
      const row: List = {
        id: r.id, title: String(r.title), color: String(r.color), sort: String(r.sort), ownerId: String(r.owner_id),
        shared: Boolean(r.shared), updatedAt: Number(r.updated_at), deletedAt: num(r.deleted_at),
      };
      return { table, row };
    }
    case 'sections': {
      const row: Section = {
        id: r.id, listId: String(r.list_id), title: String(r.title), sort: String(r.sort),
        updatedAt: Number(r.updated_at), deletedAt: num(r.deleted_at),
      };
      return { table, row };
    }
    case 'items': {
      const row: Item = {
        id: r.id, listId: String(r.list_id), sectionId: (r.section_id as string) ?? null,
        parentId: (r.parent_id as string) ?? null, text: String(r.text), notes: String(r.notes ?? ''),
        done: Boolean(r.done), doneAt: num(r.done_at), priority: (Number(r.priority) || 0) as Item['priority'],
        flagged: Boolean(r.flagged), dueAt: num(r.due_at), allDay: Boolean(r.all_day),
        repeat: (r.repeat as Item['repeat']) ?? null, location: (r.location as Item['location']) ?? null,
        assigneeId: (r.assignee_id as string) ?? null, createdBy: String(r.created_by), sort: String(r.sort),
        updatedAt: Number(r.updated_at), deletedAt: num(r.deleted_at),
      };
      return { table, row };
    }
    default:
      return null;
  }
}

/** Collapse a queue to the latest op per row, keeping table order lists -> sections -> items for foreign keys. */
export function compactQueue(ops: Op[]): Record<TableName, Op[]> {
  const latest = new Map<string, Op>();
  for (const op of ops) {
    const key = `${op.table}:${op.row.id}`;
    const prev = latest.get(key);
    if (!prev || prev.row.updatedAt <= op.row.updatedAt) latest.set(key, op);
  }
  const out: Record<TableName, Op[]> = { lists: [], sections: [], items: [] };
  for (const op of latest.values()) out[op.table].push(op);
  return out;
}
