import { nextOccurrence } from '../repeat';

const d = (y: number, m: number, day: number, h = 9, min = 0) =>
  new Date(y, m - 1, day, h, min).getTime();

test('daily every 2 from Monday 9:00 lands Wednesday 9:00', () => {
  const mon = d(2027, 3, 1); // Mon 1 Mar 2027
  expect(nextOccurrence(mon, { freq: 'daily', interval: 2 }, mon)).toBe(d(2027, 3, 3));
});

test('monthly from Jan 31 clamps to Feb 28 in a non-leap year', () => {
  const jan31 = d(2027, 1, 31);
  expect(nextOccurrence(jan31, { freq: 'monthly', interval: 1 }, jan31)).toBe(d(2027, 2, 28));
});

test('monthly from Jan 31 clamps to Feb 29 in a leap year', () => {
  const jan31 = d(2028, 1, 31);
  expect(nextOccurrence(jan31, { freq: 'monthly', interval: 1 }, jan31)).toBe(d(2028, 2, 29));
});

test('monthly keeps the original day after a short month', () => {
  // Jan 31 -> Feb 28 -> (overdue, now is Mar 1) -> Mar 31, not Mar 28
  const jan31 = d(2027, 1, 31);
  expect(nextOccurrence(jan31, { freq: 'monthly', interval: 1 }, d(2027, 3, 1))).toBe(d(2027, 3, 31));
});

test('yearly from Feb 29 lands Feb 28', () => {
  const leap = d(2028, 2, 29);
  expect(nextOccurrence(leap, { freq: 'yearly', interval: 1 }, leap)).toBe(d(2029, 2, 28));
});

test('overdue weekly item skips to first future occurrence', () => {
  const start = d(2027, 3, 1);
  const now = d(2027, 3, 22, 12); // 3 weeks + 3h later
  expect(nextOccurrence(start, { freq: 'weekly', interval: 1 }, now)).toBe(d(2027, 3, 29));
});

test('daily keeps wall-clock hour across the spring DST change', () => {
  const sat = d(2027, 3, 27, 9); // UK clocks go forward Sun 28 Mar 2027
  const next = nextOccurrence(sat, { freq: 'daily', interval: 1 }, sat);
  expect(new Date(next).getHours()).toBe(9);
  expect(new Date(next).getDate()).toBe(28);
});

test('interval below 1 is treated as 1', () => {
  const mon = d(2027, 3, 1);
  expect(nextOccurrence(mon, { freq: 'daily', interval: 0 }, mon)).toBe(d(2027, 3, 2));
});

test('monthly with anchor Jan 31 goes Feb 28 -> Mar 31 when completed on time', () => {
  const feb28 = d(2027, 2, 28);
  const rule = { freq: 'monthly' as const, interval: 1, anchor: d(2027, 1, 31) };
  expect(nextOccurrence(feb28, rule, feb28)).toBe(d(2027, 3, 31));
});
