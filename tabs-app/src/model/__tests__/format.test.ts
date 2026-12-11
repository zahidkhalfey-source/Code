import { formatDue, initials, isOverdue } from '../format';

const now = new Date(2027, 2, 10, 12, 0).getTime(); // Wed 10 Mar 2027
const at = (m: number, d: number, h = 18, y = 2027) => new Date(y, m - 1, d, h, 0).getTime();

test('formats relative days with time', () => {
  expect(formatDue(at(3, 10), false, now)).toBe('Today 18:00');
  expect(formatDue(at(3, 11, 9), false, now)).toBe('Tomorrow 09:00');
  expect(formatDue(at(3, 9), false, now)).toBe('Yesterday 18:00');
  expect(formatDue(at(3, 12), false, now)).toBe('Fri 18:00');
});

test('formats further dates, all-day without time', () => {
  expect(formatDue(at(4, 3), true, now)).toBe('3 Apr');
  expect(formatDue(at(4, 3, 9, 2028), true, now)).toBe('3 Apr 2028');
});

test('all-day items are only overdue from the next day', () => {
  expect(isOverdue(at(3, 10, 0), true, now)).toBe(false);
  expect(isOverdue(at(3, 9, 0), true, now)).toBe(true);
  expect(isOverdue(at(3, 10, 9), false, now)).toBe(true);
  expect(isOverdue(null, false, now)).toBe(false);
});

test('initials', () => {
  expect(initials('Zahid Khalfey')).toBe('ZK');
  expect(initials('sam')).toBe('S');
  expect(initials('')).toBe('');
});
