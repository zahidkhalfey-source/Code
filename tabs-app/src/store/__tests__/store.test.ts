import { useStore } from '../store';
import * as A from '../actions';
import { listsSorted, itemsOf } from '../selectors';

test('first launch seeds Shopping as the active list', () => {
  useStore.getState().ensureSeeded();
  const s = useStore.getState();
  expect(listsSorted(s.db).map((l) => l.title)).toEqual(['Private', 'Shopping', 'Travel']);
  expect(s.db.lists[s.activeTab].title).toBe('Shopping');
});

test('dispatch queues ops and records new item text for suggestions', () => {
  const s = useStore.getState();
  const before = s.pending.length;
  s.dispatch(A.addItem(s.db, { listId: s.activeTab, sectionId: null, text: 'Halloumi' }, Date.now(), s.userId));
  const after = useStore.getState();
  expect(after.pending.length).toBe(before + 1);
  expect(after.history.halloumi.count).toBe(1);
  expect(itemsOf(after.db, s.activeTab, null).map((i) => i.text)).toContain('Halloumi');
});

test('receive applies server rows without queueing them', () => {
  const s = useStore.getState();
  const item = itemsOf(s.db, s.activeTab, null)[0];
  s.receive([{ table: 'items', row: { ...item, text: 'Halloumi x2', updatedAt: item.updatedAt + 1 } }], 99);
  const after = useStore.getState();
  expect(after.db.items[item.id].text).toBe('Halloumi x2');
  expect(after.pending.length).toBe(s.pending.length);
  expect(after.lastPulledAt).toBe(99);
});

test('forgetList removes the list, its contents and queued changes', () => {
  const s = useStore.getState();
  const id = s.activeTab;
  s.forgetList(id);
  const after = useStore.getState();
  expect(after.db.lists[id]).toBeUndefined();
  expect(Object.values(after.db.items).some((i) => i.listId === id)).toBe(false);
  expect(after.pending.some((op) => (op.table === 'lists' ? op.row.id : op.row.listId) === id)).toBe(false);
  expect(after.activeTab).toBe('');
});
