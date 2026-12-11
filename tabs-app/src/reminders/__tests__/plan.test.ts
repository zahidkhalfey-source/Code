import { planGeofences, planNotifications } from '../plan';
import { makeItem } from '../../model/fixtures';

const NOW = 1_000_000;
const loc = (trigger: 'arrive' | 'leave') => ({ latitude: 51.5, longitude: -0.1, radius: 50, trigger, label: 'Home' });
const title = () => 'Shopping';

test('notifications skip done, deleted, past and undated items, soonest first', () => {
  const items = [
    makeItem({ text: 'later', dueAt: NOW + 2000 }),
    makeItem({ text: 'soon', dueAt: NOW + 1000 }),
    makeItem({ text: 'past', dueAt: NOW - 1 }),
    makeItem({ text: 'done', dueAt: NOW + 10, done: true }),
    makeItem({ text: 'gone', dueAt: NOW + 10, deletedAt: 1 }),
    makeItem({ text: 'nodate' }),
  ];
  expect(planNotifications(items, NOW, title).map((n) => n.title)).toEqual(['soon', 'later']);
});

test('notifications are capped', () => {
  const items = Array.from({ length: 80 }, (_, i) => makeItem({ dueAt: NOW + i + 1 }));
  expect(planNotifications(items, NOW, title)).toHaveLength(60);
});

test('notification body falls back to the list name', () => {
  const [n] = planNotifications([makeItem({ dueAt: NOW + 1 })], NOW, title);
  expect(n.body).toBe('Shopping');
});

test('geofences cap at 20 and keep flagged items', () => {
  const items = Array.from({ length: 25 }, (_, i) => makeItem({ location: loc('arrive'), flagged: i === 24 }));
  const regions = planGeofences(items);
  expect(regions).toHaveLength(20);
  expect(regions[0].identifier).toBe(items[24].id);
});

test('arrive and leave map to enter and exit; radius has a 100 m floor', () => {
  const [a, l] = planGeofences([makeItem({ location: loc('arrive'), flagged: true }), makeItem({ location: loc('leave') })]);
  expect([a.notifyOnEnter, a.notifyOnExit]).toEqual([true, false]);
  expect([l.notifyOnEnter, l.notifyOnExit]).toEqual([false, true]);
  expect(a.radius).toBe(100);
});

test('done items get no geofence', () => {
  expect(planGeofences([makeItem({ location: loc('arrive'), done: true })])).toEqual([]);
});
