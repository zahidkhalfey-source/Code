export type History = Record<string, { text: string; count: number; lastUsed: number }>;

export function recordUse(h: History, text: string, now: number): History {
  const t = text.trim();
  if (!t) return h;
  const key = t.toLowerCase();
  const prev = h[key];
  return { ...h, [key]: { text: t, count: (prev?.count ?? 0) + 1, lastUsed: now } };
}

export function suggest(h: History, prefix: string, exclude: string[], limit = 5): string[] {
  const p = prefix.trim().toLowerCase();
  if (!p) return [];
  const ex = new Set(exclude.map((e) => e.trim().toLowerCase()));
  return Object.entries(h)
    .filter(([k]) => k.startsWith(p) && k !== p && !ex.has(k))
    .map(([, v]) => v)
    .sort((a, b) => b.count - a.count || b.lastUsed - a.lastUsed)
    .slice(0, limit)
    .map((v) => v.text);
}
