/** Units a recipe can use. `step` is how finely a scaled amount is rounded. */
export const UNITS = {
  g: { en: 'g', km: 'ក្រាម', kind: 'metric' },
  kg: { en: 'kg', km: 'គីឡូក្រាម', kind: 'metric' },
  ml: { en: 'ml', km: 'មីលីលីត្រ', kind: 'metric' },
  l: { en: 'l', km: 'លីត្រ', kind: 'metric' },
  tsp: { en: 'tsp', km: 'ស្លាបព្រាកាហ្វេ', kind: 'fraction' },
  tbsp: { en: 'tbsp', km: 'ស្លាបព្រាបាយ', kind: 'fraction' },
  cup: { en: 'cup', many: 'cups', km: 'ពែង', kind: 'fraction' },
  piece: { en: '', km: '', kind: 'fraction' },
  clove: { en: 'clove', many: 'cloves', km: 'កំពឹស', kind: 'fraction' },
  stalk: { en: 'stalk', many: 'stalks', km: 'ដើម', kind: 'fraction' },
  leaf: { en: 'leaf', many: 'leaves', km: 'សន្លឹក', kind: 'fraction' },
  slice: { en: 'slice', many: 'slices', km: 'ចំណិត', kind: 'fraction' },
  bunch: { en: 'bunch', many: 'bunches', km: 'បាច់', kind: 'fraction' },
  pinch: { en: 'pinch', many: 'pinches', km: 'ចឹប', kind: 'fraction' },
  can: { en: 'can', many: 'cans', km: 'កំប៉ុង', kind: 'fraction' },
} as const;

export type Unit = keyof typeof UNITS;
export const UNIT_KEYS = Object.keys(UNITS) as Unit[];

const ALIASES: Record<string, Unit> = {
  gram: 'g', grams: 'g', gr: 'g', kilogram: 'kg', kilograms: 'kg', kilo: 'kg',
  milliliter: 'ml', millilitre: 'ml', liter: 'l', litre: 'l', liters: 'l', litres: 'l',
  teaspoon: 'tsp', teaspoons: 'tsp', tablespoon: 'tbsp', tablespoons: 'tbsp', tbs: 'tbsp',
  cups: 'cup', pieces: 'piece', pc: 'piece', pcs: 'piece', whole: 'piece',
  cloves: 'clove', stalks: 'stalk', stem: 'stalk', leaves: 'leaf', slices: 'slice',
  bunches: 'bunch', pinches: 'pinch', cans: 'can',
};

export function parseUnit(raw: string): Unit | null {
  const key = raw.trim().toLowerCase().replace(/\.$/, '');
  if (key in UNITS) return key as Unit;
  if (key in ALIASES) return ALIASES[key];
  const khmer = UNIT_KEYS.find((u) => UNITS[u].km && UNITS[u].km === raw.trim());
  return khmer ?? null;
}

export function scaleQuantity(quantity: number, baseServings: number, servings: number): number {
  return (quantity * servings) / baseServings;
}

const FRACTIONS: Array<[number, string]> = [
  [0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, ''],
];

/** Turns 1.5 into "1½" for spoons and pieces, and 333.3 into "335" for grams. */
export function formatQuantity(quantity: number, unit: Unit | null): string {
  if (quantity <= 0) return '';
  const metric = unit !== null && UNITS[unit].kind === 'metric';
  if (metric) {
    if (unit === 'kg' || unit === 'l') return String(Number(quantity.toFixed(2)));
    if (quantity >= 50) return String(Math.round(quantity / 5) * 5);
    if (quantity >= 5) return String(Math.round(quantity));
    return String(Number(quantity.toFixed(1)));
  }
  const whole = Math.floor(quantity);
  const rest = quantity - whole;
  let best = FRACTIONS[0];
  for (const f of FRACTIONS) if (Math.abs(f[0] - rest) < Math.abs(best[0] - rest)) best = f;
  const total = whole + (best[0] === 1 ? 1 : 0);
  if (total === 0 && best[1] === '') return '¼';
  return `${total || ''}${best[1]}`;
}

/** "750 g", "2 cloves" or "4½". */
export function amountText(quantity: number, unit: Unit | null, lang: 'km' | 'en'): string {
  const number = formatQuantity(quantity, unit);
  if (!unit) return number;
  const names: { en: string; km: string; many?: string } = UNITS[unit];
  const one = /^[¼⅓½⅔¾1]$/.test(number);
  return `${number} ${lang === 'en' && !one ? names.many ?? names.en : names[lang]}`.trim();
}
