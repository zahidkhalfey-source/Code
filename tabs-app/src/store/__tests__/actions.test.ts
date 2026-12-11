import * as A from '../actions';
import { applyOp, applyOps } from '../ops';
import { emptyDB, DB } from '../../model/types';
import { itemsOf, sectionsOf, subtasksOf } from '../selectors';

const NOW = new Date(2027, 2, 10, 12).getTime();
const run = (db: DB, ops: ReturnType<typeof A.addList>) => applyOps(db, ops);

function setup() {
  let db = emptyDB();
  const listOps = A.addList(db, 'Shopping', NOW, 'me');
  db = run(db, listOps);
  const listId = listOps[0].row.id;
  const s1 = A.addSection(db, listId, 'Produce', NOW);
  db = run(db, s1);
  const s2 = A.addSection(db, listId, 'Pantry', NOW);
  db = run(db, s2);
  return { db, listId, produce: s1[0].row.id, pantry: s2[0].row.id };
}

function add(db: DB, listId: string, sectionId: string | null, text: string) {
  const ops = A.addItem(db, { listId, sectionId, text }, NOW, 'me');
  return { db: run(db, ops), id: ops[0].row.id };
}

test('items append to the end of their section in order', () => {
  let { db, listId, produce } = setup();
  db = add(db, listId, produce, 'Apple').db;
  db = add(db, listId, produce, 'Basil').db;
  expect(itemsOf(db, listId, produce).map((i) => i.text)).toEqual(['Apple', 'Basil']);
});

test('addItem with afterId inserts right after that item', () => {
  let { db, listId, produce } = setup();
  const a = add(db, listId, produce, 'Apple');
  db = add(a.db, listId, produce, 'Cherry').db;
  db = run(db, A.addItem(db, { listId, sectionId: produce, text: 'Banana', afterId: a.id }, NOW, 'me'));
  expect(itemsOf(db, listId, produce).map((i) => i.text)).toEqual(['Apple', 'Banana', 'Cherry']);
});

test('toggleDone on a plain item marks done with time, and back again', () => {
  const s = setup();
  const { db, id } = add(s.db, s.listId, s.produce, 'Apple');
  const done = run(db, A.toggleDone(db, id, NOW + 1));
  expect(done.items[id].done).toBe(true);
  expect(done.items[id].doneAt).toBe(NOW + 1);
  const undone = run(done, A.toggleDone(done, id, NOW + 2));
  expect(undone.items[id].done).toBe(false);
  expect(undone.items[id].doneAt).toBeNull();
});

test('toggleDone on a repeating item advances the due date and stays undone', () => {
  const s = setup();
  let { db, id } = add(s.db, s.listId, null, 'Bins');
  const due = new Date(2027, 2, 10, 9).getTime();
  db = run(db, A.updateItem(db, id, { dueAt: due, repeat: { freq: 'weekly', interval: 1 } }, NOW));
  db = run(db, A.toggleDone(db, id, NOW + 1));
  expect(db.items[id].done).toBe(false);
  expect(db.items[id].dueAt).toBe(new Date(2027, 2, 17, 9).getTime());
});

test('setting a repeat records the anchor from the due date', () => {
  const s = setup();
  let { db, id } = add(s.db, s.listId, null, 'Rent');
  const due = new Date(2027, 0, 31, 9).getTime();
  db = run(db, A.updateItem(db, id, { dueAt: due, repeat: { freq: 'monthly', interval: 1 } }, NOW));
  expect(db.items[id].repeat?.anchor).toBe(due);
});

test('deleteSection moves its items to the unsectioned area', () => {
  let { db, listId, produce } = setup();
  db = add(db, listId, produce, 'Apple').db;
  db = run(db, A.deleteSection(db, produce, NOW + 1));
  expect(sectionsOf(db, listId).map((s) => s.title)).toEqual(['Pantry']);
  expect(itemsOf(db, listId, null).map((i) => i.text)).toEqual(['Apple']);
});

test('deleteItem soft-deletes the item and its subtasks', () => {
  const s = setup();
  let { db, id } = add(s.db, s.listId, null, 'Trip');
  const sub = A.addItem(db, { listId: s.listId, sectionId: null, text: 'Passport', parentId: id }, NOW, 'me');
  db = run(db, sub);
  db = run(db, A.deleteItem(db, id, NOW + 1));
  expect(db.items[id].deletedAt).toBe(NOW + 1);
  expect(db.items[sub[0].row.id].deletedAt).toBe(NOW + 1);
  expect(subtasksOf(db, id)).toEqual([]);
});

test('moveItem across sections changes section and position', () => {
  let { db, listId, produce, pantry } = setup();
  const a = add(db, listId, produce, 'Apple');
  db = add(a.db, listId, pantry, 'Oil').db;
  db = add(db, listId, pantry, 'Salt').db;
  db = run(db, A.moveItem(db, a.id, pantry, 1, NOW + 1));
  expect(itemsOf(db, listId, produce)).toEqual([]);
  expect(itemsOf(db, listId, pantry).map((i) => i.text)).toEqual(['Oil', 'Apple', 'Salt']);
});

test('moveSection reorders sections', () => {
  let { db, listId, pantry } = setup();
  db = run(db, A.moveSection(db, pantry, 0, NOW + 1));
  expect(sectionsOf(db, listId).map((s) => s.title)).toEqual(['Pantry', 'Produce']);
});

test('applyOp ignores a row older than the one it has', () => {
  const s = setup();
  const { db, id } = add(s.db, s.listId, null, 'New');
  const stale = { table: 'items' as const, row: { ...db.items[id], text: 'Old', updatedAt: NOW - 1 } };
  expect(applyOp(db, stale).items[id].text).toBe('New');
});

test('blank item text is rejected', () => {
  const s = setup();
  expect(A.addItem(s.db, { listId: s.listId, sectionId: null, text: '   ' }, NOW, 'me')).toEqual([]);
});
