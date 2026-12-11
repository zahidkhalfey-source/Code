import { recordUse, suggest, History } from '../suggestions';

function build(): History {
  let h: History = {};
  h = recordUse(h, 'Apple', 1);
  h = recordUse(h, 'Avocados', 2);
  h = recordUse(h, 'Avocados', 3);
  h = recordUse(h, 'Bread', 4);
  h = recordUse(h, 'apricots', 5);
  return h;
}

test('prefix match is case-insensitive, ranked by count then recency', () => {
  expect(suggest(build(), 'a', [])).toEqual(['Avocados', 'apricots', 'Apple']);
});

test('empty or whitespace prefix gives nothing', () => {
  expect(suggest(build(), '', [])).toEqual([]);
  expect(suggest(build(), '   ', [])).toEqual([]);
});

test('an exact match of what was typed is not suggested', () => {
  expect(suggest(build(), 'bread', [])).toEqual([]);
});

test('items already in the section are excluded, case-insensitively', () => {
  expect(suggest(build(), 'a', ['avocados'])).toEqual(['apricots', 'Apple']);
});

test('recordUse trims and keeps the latest casing; blank text ignored', () => {
  let h = recordUse({}, '  Milk ', 1);
  h = recordUse(h, 'milk', 2);
  h = recordUse(h, '   ', 3);
  expect(Object.keys(h)).toEqual(['milk']);
  expect(h.milk).toEqual({ text: 'milk', count: 2, lastUsed: 2 });
});

test('limit caps results', () => {
  let h: History = {};
  for (let i = 0; i < 10; i++) h = recordUse(h, `Tea ${i}`, i);
  expect(suggest(h, 'tea', [], 3)).toHaveLength(3);
});
