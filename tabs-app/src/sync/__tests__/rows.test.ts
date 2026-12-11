import { compactQueue, fromRow, toRow } from '../rows';
import { applyOps } from '../../store/ops';
import { emptyDB } from '../../model/types';
import { makeItem, makeList, makeSection } from '../../model/fixtures';

test('item round-trips through the server row format', () => {
  const item = makeItem({
    dueAt: 123, repeat: { freq: 'monthly', interval: 1, anchor: 100 }, flagged: true, priority: 2,
    location: { latitude: 1, longitude: 2, radius: 150, trigger: 'leave', label: 'Work' },
  });
  expect(fromRow('items', { ...(toRow({ table: 'items', row: item }) as any), server_at: 9 })).toEqual({ table: 'items', row: item });
});

test('list and section round-trip', () => {
  const list = makeList({ shared: true });
  const sec = makeSection({ deletedAt: 5 });
  expect(fromRow('lists', toRow({ table: 'lists', row: list }) as any)).toEqual({ table: 'lists', row: list });
  expect(fromRow('sections', toRow({ table: 'sections', row: sec }) as any)).toEqual({ table: 'sections', row: sec });
});

test('unknown table is ignored', () => {
  expect(fromRow('nope' as any, { id: 'x' })).toBeNull();
});

test('a remote row older than the local one does not overwrite it', () => {
  const local = makeItem({ text: 'local edit', updatedAt: 200 });
  const db = applyOps(emptyDB(), [{ table: 'items', row: local }]);
  const remote = fromRow('items', toRow({ table: 'items', row: { ...local, text: 'remote', updatedAt: 100 } }) as any)!;
  expect(applyOps(db, [remote]).items[local.id].text).toBe('local edit');
});

test('a remote delete older than a local edit is ignored; a newer one applies', () => {
  const local = makeItem({ updatedAt: 200 });
  const db = applyOps(emptyDB(), [{ table: 'items', row: local }]);
  const oldDelete = { table: 'items' as const, row: { ...local, deletedAt: 150, updatedAt: 150 } };
  expect(applyOps(db, [oldDelete]).items[local.id].deletedAt).toBeNull();
  const newDelete = { table: 'items' as const, row: { ...local, deletedAt: 250, updatedAt: 250 } };
  expect(applyOps(db, [newDelete]).items[local.id].deletedAt).toBe(250);
});

test('compactQueue keeps the latest op per row and groups by table', () => {
  const i = makeItem({ updatedAt: 1 });
  const l = makeList();
  const q = compactQueue([
    { table: 'items', row: i },
    { table: 'lists', row: l },
    { table: 'items', row: { ...i, text: 'v2', updatedAt: 2 } },
  ]);
  expect(q.lists).toHaveLength(1);
  expect(q.items.map((o) => (o.row as any).text)).toEqual(['v2']);
});
