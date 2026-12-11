import type { DB, Item, List, Section, TableName } from '../model/types';

/** Every change is an upsert of a whole row. Deletes are upserts with deletedAt set. */
export type Op =
  | { table: 'lists'; row: List }
  | { table: 'sections'; row: Section }
  | { table: 'items'; row: Item };

/** Pure last-write-wins apply. Older rows (by updatedAt) are ignored. */
export function applyOp(db: DB, op: Op): DB {
  const table = db[op.table] as Record<string, { updatedAt: number }>;
  if (!table) return db;
  const existing = table[op.row.id];
  if (existing && existing.updatedAt > op.row.updatedAt) return db;
  return { ...db, [op.table]: { ...table, [op.row.id]: op.row } };
}

export function applyOps(db: DB, ops: Op[]): DB {
  return ops.reduce(applyOp, db);
}

export const TABLES: TableName[] = ['lists', 'sections', 'items'];
