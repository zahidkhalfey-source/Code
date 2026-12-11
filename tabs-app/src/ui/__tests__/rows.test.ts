import { buildRows, resolveDrop, Row } from '../rows';
import { emptyDB } from '../../model/types';
import { applyOps } from '../../store/ops';
import * as A from '../../store/actions';

function setup() {
  let db = emptyDB();
  const l = A.addList(db, 'Shopping', 1, 'me');
  db = applyOps(db, l);
  const listId = l[0].row.id;
  const ids: Record<string, string> = {};
  for (const name of ['Produce', 'Pantry']) {
    const s = A.addSection(db, listId, name, 1);
    db = applyOps(db, s);
    ids[name] = s[0].row.id;
  }
  const add = (sec: string | null, text: string) => {
    const ops = A.addItem(db, { listId, sectionId: sec, text }, 1, 'me');
    db = applyOps(db, ops);
    ids[text] = ops[0].row.id;
  };
  add(null, 'Loose');
  add(ids.Produce, 'Apple');
  add(ids.Produce, 'Basil');
  add(ids.Pantry, 'Oil');
  return { db: () => db, listId, ids, setDb: (d: typeof db) => (db = d) };
}

const label = (r: Row) => (r.type === 'section' ? `#${r.section.title}` : r.type === 'item' ? r.item.text : '+');

test('rows: unsectioned first, then each section with its items and an add row', () => {
  const s = setup();
  expect(buildRows(s.db(), s.listId, { showCompleted: false, collapsed: false }).map(label)).toEqual([
    'Loose', '+', '#Produce', 'Apple', 'Basil', '+', '#Pantry', 'Oil', '+',
  ]);
});

test('rows: collapsed mode shows headers only', () => {
  const s = setup();
  expect(buildRows(s.db(), s.listId, { showCompleted: false, collapsed: true }).map(label)).toEqual(['#Produce', '#Pantry']);
});

test('rows: completed items hidden unless asked for', () => {
  const s = setup();
  s.setDb(applyOps(s.db(), A.toggleDone(s.db(), s.ids.Apple, 2)));
  expect(buildRows(s.db(), s.listId, { showCompleted: false, collapsed: false }).map(label)).not.toContain('Apple');
  expect(buildRows(s.db(), s.listId, { showCompleted: true, collapsed: false }).map(label)).toContain('Apple');
});

test('drop: item moved within its section', () => {
  const s = setup();
  const rows = buildRows(s.db(), s.listId, { showCompleted: false, collapsed: false });
  // Basil (4) up above Apple (3)
  expect(resolveDrop(rows, 4, 3)).toEqual({ kind: 'item', id: s.ids.Basil, sectionId: s.ids.Produce, index: 0 });
});

test('drop: item moved into another section', () => {
  const s = setup();
  const rows = buildRows(s.db(), s.listId, { showCompleted: false, collapsed: false });
  // Apple (3) dropped just after Oil (7)
  expect(resolveDrop(rows, 3, 7)).toEqual({ kind: 'item', id: s.ids.Apple, sectionId: s.ids.Pantry, index: 1 });
});

test('drop: item moved above every header becomes unsectioned', () => {
  const s = setup();
  const rows = buildRows(s.db(), s.listId, { showCompleted: false, collapsed: false });
  expect(resolveDrop(rows, 7, 0)).toEqual({ kind: 'item', id: s.ids.Oil, sectionId: null, index: 0 });
});

test('drop: sections reorder in collapsed mode', () => {
  const s = setup();
  const rows = buildRows(s.db(), s.listId, { showCompleted: false, collapsed: true });
  expect(resolveDrop(rows, 1, 0)).toEqual({ kind: 'section', id: s.ids.Pantry, index: 0 });
});

test('drop: no-op and add rows are ignored', () => {
  const s = setup();
  const rows = buildRows(s.db(), s.listId, { showCompleted: false, collapsed: false });
  expect(resolveDrop(rows, 2, 2)).toBeNull();
  expect(resolveDrop(rows, 1, 3)).toBeNull();
});
