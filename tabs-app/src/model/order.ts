import { generateKeyBetween } from 'fractional-indexing';

export function keyBetween(a: string | null, b: string | null): string {
  return generateKeyBetween(a, b);
}

export function keyAfter(prev: string | null): string {
  return generateKeyBetween(prev, null);
}

export function bySort<T extends { sort: string; id?: string }>(a: T, b: T): number {
  if (a.sort < b.sort) return -1;
  if (a.sort > b.sort) return 1;
  const ai = a.id ?? '';
  const bi = b.id ?? '';
  return ai < bi ? -1 : ai > bi ? 1 : 0;
}

/**
 * New sort key for the element at `from` once moved to index `to`
 * (index in the list as it will be after the move).
 */
export function moveKey(sortedKeys: string[], from: number, to: number): string {
  const rest = sortedKeys.filter((_, i) => i !== from);
  const clamped = Math.max(0, Math.min(to, rest.length));
  const before = clamped > 0 ? rest[clamped - 1] : null;
  const after = clamped < rest.length ? rest[clamped] : null;
  return generateKeyBetween(before, after);
}

let counter = 0;
let generator: (() => string) | null = null;
/** The app installs expo-crypto's randomUUID at startup. */
export function setIdGenerator(fn: () => string) {
  generator = fn;
}
export function newId(): string {
  if (generator) return generator();
  // RFC4122-ish v4 id; uses crypto when available.
  const c: { randomUUID?: () => string } | undefined = (globalThis as any).crypto;
  if (c?.randomUUID) return c.randomUUID();
  counter = (counter + 1) % 0xffff;
  const hex = (n: number) =>
    Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  return `${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(8)}${counter.toString(16).padStart(4, '0')}`;
}
