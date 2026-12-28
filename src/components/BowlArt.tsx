/**
 * Placeholder drawings, seen from above, used until a dish has a real photo.
 * Known sample dishes get their own drawing. Others get one from their category.
 */
import { BOOK_ART } from './book-art';

type Shape = 'dot' | 'slice' | 'leaf' | 'strip' | 'noodle' | 'cube' | 'ring' | 'ball' | 'stick' | 'fish' | 'mound';
interface Art { vessel: 'bowl' | 'plate' | 'leaf' | 'glass'; base: string; bits: Array<[Shape, string, number]> }

const G = '#4C8A46', D = '#2F6239', R = '#C23B2A', W = '#FFF9EA', B = '#7A4326', Y = '#EFB02E', O = '#D9772B', P = '#C58A4A';

const ART: Record<string, Art> = {
  'fish-amok': { vessel: 'leaf', base: '#E9B24A', bits: [['slice', '#F6D88C', 6], ['strip', R, 5], ['leaf', D, 3]] },
  'beef-lok-lak': { vessel: 'plate', base: '#A9C97A', bits: [['leaf', G, 7], ['ring', R, 4], ['cube', B, 9]] },
  'samlor-korko': { vessel: 'bowl', base: '#8C8A3A', bits: [['cube', O, 5], ['strip', G, 6], ['slice', '#CFE0A0', 5], ['leaf', D, 3]] },
  'sour-beef-soup-with-kroeung': { vessel: 'bowl', base: '#B58A2C', bits: [['cube', B, 7], ['strip', D, 9], ['dot', R, 4]] },
  'grilled-pork-with-rice': { vessel: 'plate', base: W, bits: [['mound', '#FFFFFF', 1], ['slice', '#A6532B', 7], ['ring', '#A9CF86', 4], ['strip', O, 5]] },
  'nom-banh-chok': { vessel: 'bowl', base: '#C9C765', bits: [['noodle', W, 8], ['ring', '#A9CF86', 4], ['strip', '#B2657A', 5], ['leaf', G, 4]] },
  'pork-kuy-teav': { vessel: 'bowl', base: '#E8CF96', bits: [['noodle', W, 8], ['slice', '#D9A38A', 5], ['dot', G, 12]] },
  'crab-with-green-pepper': { vessel: 'plate', base: '#E9D3A2', bits: [['slice', '#D9502B', 8], ['dot', D, 16], ['strip', G, 5]] },
  'prahok-ktis': { vessel: 'bowl', base: '#C9803D', bits: [['dot', '#8A4B26', 18], ['dot', R, 5], ['leaf', G, 3]] },
  'khmer-red-chicken-curry': { vessel: 'bowl', base: '#CF5A2A', bits: [['cube', O, 6], ['slice', '#F0C08A', 5], ['strip', G, 5], ['dot', '#F3D7A6', 6]] },
  'lemongrass-beef-skewers': { vessel: 'plate', base: W, bits: [['stick', '#8A4324', 5], ['leaf', G, 2]] },
  'grilled-fish-with-tamarind-sauce': { vessel: 'plate', base: '#DDE6BE', bits: [['leaf', G, 5], ['fish', '#A8703A', 1], ['strip', '#E7E39A', 5]] },
  'chicken-rice-porridge': { vessel: 'bowl', base: '#FBF1D6', bits: [['strip', '#E9C79A', 7], ['dot', G, 10], ['dot', '#B9772E', 7]] },
  'ginger-chicken-stir-fry': { vessel: 'plate', base: '#EBCB88', bits: [['slice', '#D79A58', 8], ['strip', '#F6E2A0', 9], ['strip', G, 5]] },
  'green-papaya-salad': { vessel: 'plate', base: '#E3EBC0', bits: [['noodle', '#D3E3A0', 8], ['strip', O, 7], ['ring', R, 3], ['dot', P, 9]] },
  'nom-krok-coconut-rice-cakes': { vessel: 'plate', base: '#4A4640', bits: [['ball', W, 7], ['dot', G, 9]] },
  'fried-bananas': { vessel: 'plate', base: W, bits: [['slice', '#D9932F', 7], ['dot', '#FBEBC0', 14]] },
  'pumpkin-custard': { vessel: 'plate', base: '#E48A2C', bits: [['mound', '#F6D67E', 1], ['strip', D, 3]] },
  'nom-plae-ai-palm-sugar-rice-balls': { vessel: 'leaf', base: '#5E9150', bits: [['ball', W, 7]] },
  'tuk-kralok-fruit-shake': { vessel: 'glass', base: '#F2A63B', bits: [['ball', '#FFF3CF', 4], ['leaf', G, 1]] },
  'shrimp-lime-soup': { vessel: 'bowl', base: '#EFE3B8', bits: [['slice', '#A98C6B', 4], ['strip', '#E8825A', 7], ['leaf', G, 4], ['dot', '#CFE08A', 6]] },
  'bean-sprouts-with-tofu-and-eggs': { vessel: 'plate', base: '#F0E2B6', bits: [['noodle', W, 7], ['cube', '#D9A24E', 5], ['strip', G, 8], ['slice', Y, 3]] },
  'samlor-brohoeu': { vessel: 'bowl', base: '#C2B03C', bits: [['cube', O, 4], ['cube', '#DDE8B4', 4], ['cube', '#CBB9C9', 3], ['leaf', D, 5]] },
  'braised-pork-with-quail-eggs': { vessel: 'bowl', base: '#8A4A20', bits: [['cube', '#A9622F', 7], ['ball', '#F3E3BE', 5], ['dot', '#2B1A10', 8]] },
  'stir-fried-baby-bok-choy': { vessel: 'plate', base: '#DCE3B0', bits: [['leaf', G, 9], ['slice', B, 4], ['dot', W, 6]] },
  'stir-fried-pickled-mustard-greens': { vessel: 'plate', base: '#E2D9A0', bits: [['leaf', '#8E9440', 9], ['slice', '#E3BFA6', 5]] },
  'stir-fried-bell-pepper': { vessel: 'plate', base: '#E5C48E', bits: [['strip', G, 6], ['strip', R, 5], ['strip', O, 4], ['slice', B, 5]] },
  'stir-fried-winter-melon': { vessel: 'plate', base: '#EDE6BE', bits: [['strip', '#CBDD9A', 11], ['dot', P, 12], ['dot', G, 6]] },
  'stir-fried-cabbage': { vessel: 'plate', base: '#EFE2B0', bits: [['noodle', '#D8E2A6', 8], ['slice', '#D9A38A', 5], ['dot', G, 6]] },
  'stir-fried-cauliflower': { vessel: 'plate', base: '#E6D6A0', bits: [['ball', '#F6F0D2', 6], ['slice', '#D79A58', 5], ['strip', G, 4]] },
  'stir-fried-cucumber': { vessel: 'plate', base: '#E8E2B4', bits: [['ring', '#8FBF73', 6], ['slice', '#D9A38A', 5], ['strip', G, 3]] },
  'stir-fried-pumpkin': { vessel: 'plate', base: '#F1DDA4', bits: [['cube', Y, 8], ['dot', B, 12], ['strip', G, 5]] },
  'stir-fried-morning-glory': { vessel: 'plate', base: '#D9DCA6', bits: [['strip', D, 12], ['leaf', G, 5], ['dot', P, 12]] },
  'stir-fried-eggplant': { vessel: 'plate', base: '#D9C28C', bits: [['slice', '#6F4A7D', 7], ['dot', B, 12], ['dot', G, 8]] },
  'winter-melon-soup': { vessel: 'bowl', base: '#EDE7BF', bits: [['cube', '#CBDD9A', 6], ['ring', O, 4], ['ball', '#C99A78', 4], ['dot', G, 8]] },
  'leafy-greens-soup': { vessel: 'bowl', base: '#DDE5AE', bits: [['leaf', G, 9], ['ball', '#C99A78', 5]] },
  'bitter-melon-soup': { vessel: 'bowl', base: '#E4E3B2', bits: [['noodle', W, 5], ['ring', '#7FA650', 6], ['ball', '#C99A78', 4]] },
  'canned-pickled-greens-soup': { vessel: 'bowl', base: '#DCCF8E', bits: [['leaf', '#8E9440', 7], ['ball', '#C99A78', 5], ['dot', G, 7]] },
  'chicken-lime-soup': { vessel: 'bowl', base: '#F1EBCB', bits: [['slice', '#E3BE8C', 6], ['ring', '#B9D46A', 2], ['strip', R, 2], ['leaf', G, 4]] },
  'chicken-lime-soup-with-banana-blossom': { vessel: 'bowl', base: '#EEE4C4', bits: [['slice', '#E3BE8C', 5], ['strip', '#B2657A', 7], ['leaf', G, 5]] },
  'fish-lime-soup': { vessel: 'bowl', base: '#EFEFD6', bits: [['slice', '#FFFFFF', 6], ['strip', R, 3], ['leaf', G, 6]] },
  'pickled-lime-chicken-soup': { vessel: 'bowl', base: '#D9BF85', bits: [['slice', '#C98F55', 6], ['ball', '#8A7434', 1], ['dot', Y, 10], ['strip', G, 5]] },
  'braised-pork-with-duck-eggs': { vessel: 'bowl', base: '#7A3E1C', bits: [['cube', '#A9622F', 6], ['ball', '#F6E7C4', 3], ['dot', '#2B1A10', 6]] },
  'kroeung-stir-fry': { vessel: 'plate', base: '#E2BE62', bits: [['strip', G, 9], ['slice', '#CF9A3F', 6], ['dot', P, 9], ['strip', R, 3]] },
  'sweet-and-sour-stir-fry': { vessel: 'plate', base: '#EDAF6E', bits: [['cube', Y, 6], ['slice', R, 5], ['strip', G, 5], ['dot', B, 10]] },
  'chicken-with-holy-basil': { vessel: 'plate', base: '#DDBB80', bits: [['slice', '#B9773A', 7], ['leaf', D, 8], ['strip', R, 5]] },
  'fried-fish-with-ginger-and-sweet-soybean': { vessel: 'plate', base: '#EAD9A8', bits: [['fish', '#C68A3E', 1], ['strip', '#F6E2A0', 10], ['dot', B, 9], ['strip', G, 4]] },
  'fried-fish-with-tamarind-sauce': { vessel: 'plate', base: '#D98B4A', bits: [['ring', '#A9CF86', 4], ['fish', '#B8742E', 1], ['strip', R, 4], ['leaf', G, 3]] },
  'vietnamese-style-sour-soup': { vessel: 'bowl', base: '#EBCB8A', bits: [['slice', '#FFFFFF', 5], ['cube', Y, 4], ['slice', R, 3], ['strip', '#A9CF86', 5], ['leaf', G, 3]] },
  'water-lily-sour-soup': { vessel: 'bowl', base: '#D8C49A', bits: [['strip', '#8A9A4E', 11], ['slice', '#B9C2C4', 4], ['strip', R, 3], ['leaf', G, 3]] },
  'sour-chicken-soup-with-holy-basil': { vessel: 'bowl', base: '#CFC07A', bits: [['slice', '#D9A566', 5], ['ring', '#8FBF73', 5], ['leaf', D, 6]] },
  'dried-fish-and-green-mango-soup': { vessel: 'bowl', base: '#EFE6C2', bits: [['slice', '#9A6236', 5], ['ball', Y, 3], ['strip', '#CFE08A', 9], ['dot', G, 7]] },
  'tom-yum-chicken-soup': { vessel: 'bowl', base: '#E0773A', bits: [['slice', '#F0D3A6', 6], ['ball', '#E9DCC0', 4], ['slice', R, 3], ['leaf', G, 4]] },
  'steamed-prahok-with-pork-and-egg': { vessel: 'bowl', base: '#EBC25A', bits: [['dot', '#A9673A', 16], ['strip', R, 5], ['dot', G, 9], ['mound', '#F3A32E', 1]] },
  'chicken-and-banana-flower-salad': { vessel: 'plate', base: '#EFE4C2', bits: [['strip', '#B2657A', 8], ['slice', '#F3DDB4', 5], ['leaf', G, 5], ['dot', P, 9]] },
  'cucumber-salad-with-pork': { vessel: 'plate', base: '#EAF0CE', bits: [['strip', '#8FBF73', 11], ['slice', '#E3BFA6', 5], ['dot', O, 9]] },
  'cabbage-salad-with-pork': { vessel: 'plate', base: '#F2EFCF', bits: [['noodle', '#D3E3A0', 8], ['slice', '#E3BFA6', 5], ['dot', O, 9]] },
  'pounded-green-mango-with-smoked-fish': { vessel: 'plate', base: '#E6EDB6', bits: [['strip', '#C4DB74', 11], ['slice', '#9A6236', 4], ['strip', R, 4], ['dot', O, 7]] },
  'coconut-fish-dip-with-vegetables': { vessel: 'bowl', base: '#EFD9A8', bits: [['dot', '#C99A5A', 14], ['strip', R, 5], ['leaf', G, 3]] },
  'samlor-chap-chhay-mixed-vegetable-stew': { vessel: 'bowl', base: '#DCCB8C', bits: [['leaf', G, 6], ['ring', O, 4], ['cube', '#FBF4DC', 5], ['slice', '#D9A38A', 4]] },
  'beef-bone-soup-with-vegetables': { vessel: 'bowl', base: '#CFA968', bits: [['cube', '#F2DD94', 4], ['ring', O, 4], ['cube', B, 4], ['leaf', '#B9CF86', 4]] },
  'stir-fried-kuy-teav': { vessel: 'plate', base: '#E3C48A', bits: [['noodle', W, 10], ['slice', '#D9A38A', 4], ['slice', Y, 3], ['strip', G, 5]] },
  'fried-rice-with-river-prawns': { vessel: 'plate', base: '#F3E0A8', bits: [['mound', '#FBEFC8', 1], ['slice', '#E8825A', 6], ['dot', '#2B1A10', 8], ['dot', G, 6]] },
  'stir-fried-glass-noodles': { vessel: 'plate', base: '#D9C08A', bits: [['noodle', '#F4EDD8', 9], ['slice', '#4A3A30', 5], ['slice', Y, 3], ['strip', '#D9A38A', 4]] },
  'stir-fried-straw-mushrooms-with-pork': { vessel: 'plate', base: '#D8BC86', bits: [['ball', '#A98C6B', 6], ['slice', '#D9A38A', 5], ['dot', '#2B1A10', 7]] },
  'fried-beef-with-ginger': { vessel: 'plate', base: '#EFE2BC', bits: [['slice', B, 8], ['strip', '#F2D479', 7], ['leaf', G, 2]] },
  'sweet-fried-dried-fish': { vessel: 'plate', base: '#F1E3BC', bits: [['slice', '#A8622E', 7], ['dot', Y, 12]] },
  'duck-egg-omelette-with-pork': { vessel: 'plate', base: W, bits: [['mound', '#F3BE45', 1], ['dot', '#B9774A', 8], ['strip', G, 3]] },
  'crispy-fried-shrimp': { vessel: 'plate', base: W, bits: [['slice', '#E3A03E', 8], ['strip', '#E8825A', 6], ['leaf', G, 2]] },
  'grilled-pork-ribs-with-garlic': { vessel: 'plate', base: '#F0E2BE', bits: [['cube', '#8E4A24', 7], ['dot', '#F6E2A0', 10], ['leaf', G, 2]] },
  'pot-roasted-garlic-chicken': { vessel: 'plate', base: '#F0DDAE', bits: [['mound', '#C77B34', 1], ['ball', '#F8EFD0', 5], ['leaf', G, 3]] },
  'sweet-corn-in-coconut-milk': { vessel: 'bowl', base: '#FBF3DC', bits: [['dot', Y, 20], ['dot', '#FFFFFF', 8]] },
  'sweet-red-bean-soup': { vessel: 'bowl', base: '#A65A4C', bits: [['slice', '#6E2620', 9], ['strip', '#FBF3E4', 4]] },
  'longan-sticky-rice-porridge': { vessel: 'bowl', base: '#F7EFDC', bits: [['ball', '#E6D2A2', 6], ['dot', '#FFFFFF', 14]] },
};
const BY_CATEGORY: Record<string, Art> = {
  main: { vessel: 'bowl', base: P, bits: [['slice', '#F0D8A8', 6], ['leaf', G, 4]] },
  rice: { vessel: 'bowl', base: W, bits: [['mound', '#FFFFFF', 1], ['leaf', G, 3]] },
  noodle: { vessel: 'bowl', base: '#E8CF96', bits: [['noodle', W, 9], ['dot', G, 8]] },
  soup: { vessel: 'bowl', base: '#B9A03F', bits: [['cube', O, 4], ['leaf', D, 5]] },
  curry: { vessel: 'bowl', base: '#CF6A2A', bits: [['cube', Y, 5], ['slice', '#F0C08A', 4]] },
  'stir-fried': { vessel: 'plate', base: '#E9D9A6', bits: [['strip', G, 8], ['slice', P, 6]] },
  grilled: { vessel: 'plate', base: W, bits: [['stick', B, 4], ['leaf', G, 3]] },
  snack: { vessel: 'plate', base: W, bits: [['ball', Y, 6]] },
  dessert: { vessel: 'leaf', base: '#5E9150', bits: [['ball', '#F5E3B0', 6]] },
  drink: { vessel: 'glass', base: '#CFE08A', bits: [['ball', W, 4]] },
};

const CLOTH: Record<string, string> = {
  main: '#A83226', rice: '#D99A1E', noodle: '#2F4470', soup: '#3E7C59', curry: '#C2571F', 'stir-fried': '#A83226',
  grilled: '#2F4470', snack: '#D99A1E', dessert: '#B8567A', drink: '#3E7C59',
};
export const clothFor = (category: string) => CLOTH[category] ?? '#3E7C59';

function seeded(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function Bit({ shape, color, angle }: { shape: Shape; color: string; angle: number }) {
  const edge = { stroke: '#1d2a20', strokeOpacity: 0.16, strokeWidth: 1.2 };
  switch (shape) {
    case 'dot': return <circle r="3.2" fill={color} />;
    case 'slice': return <ellipse rx="15" ry="9" fill={color} {...edge} />;
    case 'cube': return <rect x="-9" y="-9" width="18" height="18" rx="4" fill={color} {...edge} />;
    case 'leaf': return <g><path d="M-16 0Q0-13 17 0Q0 13-16 0Z" fill={color} /><path d="M-14 0H15" stroke="#fff" strokeOpacity=".35" /></g>;
    case 'strip': return <path d="M-14 2Q0-7 14 2" stroke={color} strokeWidth="4.5" fill="none" strokeLinecap="round" />;
    case 'noodle': return <path d="M-34 6Q-14-18 4 2T36-4M-32 12Q-10-10 6 8T34 4M-30 0Q-12-22 6-5T34-11" stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" />;
    case 'ring': return <g><circle r="12" fill={color} {...edge} /><circle r="8" fill="#fff" fillOpacity=".38" /></g>;
    case 'ball': return <g><circle r="13.5" fill={color} {...edge} /><circle cx="-4" cy="-4" r="3.6" fill="#fff" fillOpacity=".6" /></g>;
    case 'mound': return <g><circle r="33" fill={color} {...edge} /><path d="M-18-8q8-10 18-8M-20 8q6 14 22 12" stroke="#1d2a20" strokeOpacity=".12" strokeWidth="2" fill="none" /></g>;
    case 'stick': return <g transform={`rotate(${-angle})`}><path d="M-66 0H66" stroke="#D9BE85" strokeWidth="3" strokeLinecap="round" />{[-36, -14, 8, 30].map((x) => <rect key={x} x={x} y="-8" width="19" height="16" rx="6" fill={color} {...edge} />)}</g>;
    case 'fish': return <g transform={`rotate(${-angle - 18})`}><path d="M-52 0Q-16-30 34-5L58-20V20L34 5Q-16 30-52 0Z" fill={color} {...edge} /><path d="M-14-14L-6 14M2-13L10 12M18-9L24 8" stroke="#5B3519" strokeWidth="3" /><circle cx="-38" cy="-3" r="3" fill="#1d2a20" /></g>;
  }
}

/** Reads a short drawing line such as "bowl EDEBC8 ball FBF6E6 6, leaf B5CF7A 6". */
export function readArt(line: string): Art {
  const [vessel, base, ...rest] = line.split(' ');
  return { vessel: vessel as Art['vessel'], base: `#${base}`, bits: rest.join(' ').split(', ').map((b) => { const [shape, color, count] = b.split(' '); return [shape as Shape, `#${color}`, Number(count)]; }) };
}

export function BowlArt({ slug, category, className }: { slug: string; category: string; className?: string }) {
  const art = ART[slug] ?? (BOOK_ART[slug] ? readArt(BOOK_ART[slug]) : undefined) ?? BY_CATEGORY[category] ?? BY_CATEGORY.main;
  const random = seeded(slug);
  const inner = art.vessel === 'plate' ? 68 : art.vessel === 'glass' ? 50 : 66;
  let order = 0;
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" focusable="false">
      <ellipse cx="104" cy="110" rx={art.vessel === 'glass' ? 64 : 88} ry={art.vessel === 'glass' ? 62 : 84} fill="#1d2a20" opacity=".2" />
      {art.vessel === 'leaf' ? (
        <g>
          <path d="M100 8L124 26Q160 24 172 50L192 76Q196 104 180 124Q178 160 148 170L122 190Q96 196 76 178Q40 178 28 150L10 122Q6 94 22 76Q24 40 54 30L78 12Z" fill="#2F6239" />
          <circle cx="100" cy="100" r="75" fill="#4C8A46" />
        </g>
      ) : art.vessel === 'glass' ? (
        <g><circle cx="100" cy="100" r="61" fill="#E7EFE6" /><circle cx="100" cy="100" r="61" fill="none" stroke="#9DB3A5" strokeWidth="3" /></g>
      ) : (
        <g>
          <circle cx="100" cy="100" r="88" fill="#FFFDF5" />
          <circle cx="100" cy="100" r="88" fill="none" stroke="#1d2a20" strokeOpacity=".14" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="81" fill="none" stroke="#2F4470" strokeWidth="2.5" strokeDasharray={art.vessel === 'bowl' ? '7 5' : undefined} strokeOpacity=".75" />
        </g>
      )}
      <circle cx="100" cy="100" r={inner} fill={art.base} />
      <circle cx="100" cy="100" r={inner} fill="none" stroke="#1d2a20" strokeOpacity=".18" strokeWidth="3" />
      {art.bits.flatMap(([shape, color, count], layer) =>
        Array.from({ length: count }, (_, i) => {
          // Sunflower spacing spreads pieces evenly without a visible grid.
          const n = order++;
          const wide = shape === 'noodle' ? 0.42 : shape === 'stick' ? 0 : count === 1 ? 0 : 0.74;
          const reach = inner * wide * Math.sqrt((i + 0.6) / count);
          const theta = n * 2.39996 + layer * 0.8 + random() * 0.5;
          const x = 100 + reach * Math.cos(theta);
          const y = shape === 'stick' ? 100 + (i - (count - 1) / 2) * 25 : 100 + reach * Math.sin(theta);
          const angle = Math.round(random() * 360);
          return <g key={n} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle})`}><Bit shape={shape} color={color} angle={angle} /></g>;
        }))}
    </svg>
  );
}
