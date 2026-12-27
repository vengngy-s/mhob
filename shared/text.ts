/** Characters Khmer text often contains as invisible word breaks. They break matching. */
const INVISIBLE = /[\u200B-\u200D\u2060\uFEFF]/g;

export function cleanText(value: string): string {
  return value.normalize('NFC').replace(/\uFEFF/g, '').replace(/\s+/g, ' ').trim();
}

/** Form used for searching and comparing. Never shown to people. */
export function normalizeText(value: string): string {
  return cleanText(value).replace(INVISIBLE, '').toLowerCase();
}

/** Same as normalizeText but without spaces or punctuation, so "Lok Lak" equals "lok-lak". */
export function compareKey(value: string): string {
  return normalizeText(value).replace(/[\s\p{P}]+/gu, '');
}

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function buildSearchText(parts: Array<string | null | undefined>): string {
  const all = parts.filter((p): p is string => !!p).map(normalizeText);
  const joined = all.map((p) => p.replace(/[\s\p{P}]+/gu, ''));
  return [...new Set([...all, ...joined])].filter(Boolean).join(' | ');
}

/** 0 to 1. Compares pairs of neighbouring characters, so it works for Khmer too. */
export function similarity(a: string, b: string): number {
  const x = compareKey(a);
  const y = compareKey(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  if (x.length < 2 || y.length < 2) return 0;
  const pairs = new Map<string, number>();
  for (let i = 0; i < x.length - 1; i++) {
    const p = x.slice(i, i + 2);
    pairs.set(p, (pairs.get(p) ?? 0) + 1);
  }
  let hits = 0;
  for (let i = 0; i < y.length - 1; i++) {
    const p = y.slice(i, i + 2);
    const n = pairs.get(p) ?? 0;
    if (n > 0) {
      hits++;
      pairs.set(p, n - 1);
    }
  }
  return (2 * hits) / (x.length + y.length - 2);
}
