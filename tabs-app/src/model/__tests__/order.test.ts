import { keyAfter, keyBetween, moveKey, bySort } from '../order';

test('keyBetween(null, null) returns a key', () => {
  expect(typeof keyBetween(null, null)).toBe('string');
});

test('successive keyAfter keys strictly increase', () => {
  let prev: string | null = null;
  for (let i = 0; i < 100; i++) {
    const k = keyAfter(prev);
    if (prev !== null) expect(k > prev).toBe(true);
    prev = k;
  }
});

test('moveKey to end sorts after last', () => {
  const keys = ['a0', 'a1', 'a2'];
  expect(moveKey(keys, 0, 2) > 'a2').toBe(true);
});

test('moveKey to start sorts before first', () => {
  expect(moveKey(['a0', 'a1', 'a2'], 2, 0) < 'a0').toBe(true);
});

test('moveKey to middle lands between neighbours', () => {
  const k = moveKey(['a0', 'a1', 'a2', 'a3'], 0, 2); // ends between a2 and a3
  expect(k > 'a2' && k < 'a3').toBe(true);
});

test('bySort orders by sort key, ties by id', () => {
  const xs = [
    { id: 'b', sort: 'a1' },
    { id: 'a', sort: 'a1' },
    { id: 'c', sort: 'a0' },
  ];
  expect(xs.sort(bySort).map((x) => x.id)).toEqual(['c', 'a', 'b']);
});
