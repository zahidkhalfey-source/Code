import { smartView } from '../smartViews';
import { makeItem } from '../fixtures';

const now = new Date(2027, 2, 10, 12, 0).getTime(); // 10 Mar 2027 noon
const at = (day: number, h = 9) => new Date(2027, 2, day, h).getTime();

const overdue = makeItem({ text: 'overdue', dueAt: at(8) });
const laterToday = makeItem({ text: 'tonight', dueAt: at(10, 21) });
const tomorrow = makeItem({ text: 'tomorrow', dueAt: at(11), flagged: true });
const noDate = makeItem({ text: 'nodate' });
const doneOld = makeItem({ text: 'done1', done: true, doneAt: at(9), dueAt: at(9) });
const doneNew = makeItem({ text: 'done2', done: true, doneAt: at(10) });
const deleted = makeItem({ text: 'deleted', dueAt: at(10), flagged: true, deletedAt: 5 });
const all = [overdue, laterToday, tomorrow, noDate, doneOld, doneNew, deleted];
const texts = (xs: { text: string }[]) => xs.map((x) => x.text);

test('today includes overdue and later today, excludes done/deleted/future', () => {
  expect(texts(smartView(all, 'today', now))).toEqual(['overdue', 'tonight']);
});

test('scheduled lists undone dated items by due date', () => {
  expect(texts(smartView(all, 'scheduled', now))).toEqual(['overdue', 'tonight', 'tomorrow']);
});

test('flagged lists undone flagged items, excluding deleted', () => {
  expect(texts(smartView(all, 'flagged', now))).toEqual(['tomorrow']);
});

test('completed lists done items newest first', () => {
  expect(texts(smartView(all, 'completed', now))).toEqual(['done2', 'done1']);
});

test('subtasks are excluded from smart views', () => {
  const sub = makeItem({ text: 'sub', parentId: overdue.id, dueAt: at(8) });
  expect(texts(smartView([overdue, sub], 'today', now))).toEqual(['overdue']);
});
