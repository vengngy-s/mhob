/**
 * Four dishes from "Cambodian Traditional Food, Part 2", Nutrition Laboratory,
 * School of Public Health, National Institute of Public Health (Cambodia), 2025,
 * whose original versions were adapted from the Nham cookbook.
 * Amounts and times follow the book. The steps are written in our own words.
 * Where the book gives a range (4-5 slices), one amount is used so servings can scale.
 */
import type { ImportRecordInput } from '../shared/schemas';
import type { Unit } from '../shared/units';

export const NIPH_SOURCE = 'Nutrition Laboratory, School of Public Health, NIPH (2025), adapted from the Nham cookbook';

type Row = [km: string, en: string, quantity: number | null, unit?: Unit | null, noteKm?: string, noteEn?: string];
interface Version { km: string; en: string; change: Record<string, Row | null>; add?: Row[]; tip: [string, string] }
interface Dish {
  km: string; en: string; about: [string, string]; cat: [string, string, string]; tags: string[];
  time: [number, number]; serves: number; level: 'easy' | 'medium'; rows: Row[]; steps: Array<[string, string]>;
  tip?: [string, string]; healthier?: Version;
}

const HEALTHIER = { km: 'រូបមន្តសុខភាព', en: 'Healthier version' };

const DISHES: Dish[] = [
  {
    km: 'ស្ងោរជ្រក់បង្គា', en: 'Shrimp lime soup', cat: ['soup', 'សម្ល និងស៊ុប', 'Khmer soups'], tags: ['sngor chruok', 'shrimp', 'quick'],
    about: ['ស៊ុបបង្គាជូរស្រាល ឈ្ងុយស្លឹកគ្រៃ រំដេង និងស្លឹកក្រូចសើច ងាយធ្វើ និងរហ័ស។', 'A light, sour shrimp soup scented with lemongrass, galangal and kaffir lime. Quick to make.'],
    time: [15, 15], serves: 4, level: 'easy',
    rows: [['បង្គា', 'Shrimp', 600, 'g', 'បង្គាធំ', 'jumbo'], ['ផ្សិតចំបើង', 'Straw mushrooms', 200, 'g'], ['ទឹក', 'Water', 1, 'l'],
      ['ស្លឹកគ្រៃ', 'Lemongrass', 4, 'stalk', 'ដំ 2 ដើម ហាន់ស្ដើង 2 ដើម', 'half smashed, half thinly sliced'], ['ខ្ទឹមស', 'Garlic', 2, 'clove', 'ដំ', 'smashed'],
      ['រំដេង', 'Galangal', 5, 'slice'], ['ស្លឹកក្រូចសើច', 'Kaffir lime leaves', 5, 'leaf', 'ហាន់ស្ដើង', 'thinly sliced'], ['ទឹកក្រូចឆ្មារ', 'Lime juice', 3, 'tbsp'],
      ['ទឹកត្រី', 'Fish sauce', 1, 'tbsp'], ['ស្ករស', 'Sugar', 1.5, 'tsp'], ['អំបិល', 'Salt', 1, 'tsp'], ['ជីរនាងវង', 'Asian basil', 10, 'leaf'], ['ជីររណារ', 'Sawtooth coriander', 5, 'leaf']],
    steps: [['ពុះខ្នងបង្គា ហើយយកសរសៃខ្មៅចេញ។', 'Split the shrimp along the back and remove the vein.'],
      ['ដាំទឹកឱ្យពុះ ដាក់ខ្ទឹមស រំដេង និងស្លឹកគ្រៃដំ ស្ងោរ 5 នាទី រួចស្រង់ចេញពាក់កណ្ដាល។', 'Boil the garlic, galangal and smashed lemongrass in the water for 5 minutes, then take out half.'],
      ['ដាក់ផ្សិត ស្ងោរ 3 ទៅ 5 នាទី។', 'Add the mushrooms and cook for 3 to 5 minutes.'],
      ['ដាក់បង្គា អំបិល ស្ករ និងទឹកត្រី ស្ងោរប្រហែល 2 នាទី រហូតដល់បង្គាឆ្អិន។', 'Add the shrimp, salt, sugar and fish sauce and boil for about 2 minutes, until the shrimp are cooked.'],
      ['បិទភ្លើង ដាក់ទឹកក្រូចឆ្មារ ស្លឹកគ្រៃហាន់ និងស្លឹកក្រូចសើច រួចរោយជី។', 'Turn off the heat, add the lime juice, sliced lemongrass and lime leaves, and top with the herbs.']],
    healthier: { ...HEALTHIER, change: { Salt: ['អំបិល', 'Salt', 1, 'g'] },
      tip: ['កាត់បន្ថយអំបិលពី 6 ក្រាម មក 1 ក្រាម។ NIPH គណនាថាសូដ្យូមក្នុងមួយចំណែកថយពី 919 មក 419 មីលីក្រាម។', 'Salt is cut from 6 g to 1 g. NIPH calculated that sodium per serving drops from 919 mg to 419 mg.'] },
  },
  {
    km: 'ឆាសណ្ដែកបណ្ដុះតៅហ៊ូ និងពងទា', en: 'Bean sprouts with tofu and eggs', cat: ['stir-fried', 'ម្ហូបឆា', 'Stir-fried dishes'], tags: ['tofu', 'beansprouts', 'quick'],
    about: ['សណ្ដែកបណ្ដុះ និងផ្កាគូឆាយឆាភ្លើងខ្លាំងឱ្យស្រួយ ជាមួយតៅហ៊ូចៀន និងពង។', 'Crisp bean sprouts and Chinese chives stir-fried with golden tofu and egg.'],
    time: [10, 5], serves: 6, level: 'easy',
    rows: [['សណ្ដែកបណ្ដុះ', 'Bean sprouts', 1, 'kg'], ['តៅហ៊ូ', 'Tofu', 5, 'piece', 'ប្រហែល 625 ក្រាម', 'about 625 g'], ['ពងទា', 'Duck egg', 5, 'piece'],
      ['ផ្កាគូឆាយ', 'Chinese chive flowers', 500, 'g'], ['ខ្ទឹមស', 'Garlic', 10, 'clove', 'ចិញ្ច្រាំ', 'finely chopped'], ['ទឹកស៊ីអ៊ីវ', 'Soy sauce', 3, 'tbsp'],
      ['ប្រេងខ្យង', 'Oyster sauce', 2, 'tbsp'], ['ប្រេងឆា', 'Cooking oil', 3, 'tbsp'], ['ស្ករត្នោត', 'Palm sugar', 1, 'tsp']],
    steps: [['ហាន់តៅហ៊ូកម្រាស់ 1 ស.ម. ចៀនឱ្យលឿងតិចៗ រួចស្រង់ទុក។', 'Slice the tofu 1 cm thick, fry it in the oil until lightly golden and set aside.'],
      ['វាយពង ចៀនជាបន្ទះ រួចកាត់ឱ្យប៉ុនតៅហ៊ូ។', 'Beat and fry the eggs in the same pan, then cut them to the size of the tofu.'],
      ['លាងបន្លែឱ្យស្រស់ទឹក។ កាត់គល់រឹងនៃផ្កាគូឆាយចោល រួចកាត់ជាកង់ 2 ទៅ 3 ស.ម.។', 'Wash and drain the vegetables. Trim the hard ends of the chives and cut the rest into 2 to 3 cm lengths.'],
      ['បំពងខ្ទឹមសឱ្យលឿង ដាក់តៅហ៊ូ ពង ប្រេងខ្យង ទឹកស៊ីអ៊ីវ និងស្ករ ច្របល់ថ្នមៗ។', 'Brown the garlic, then gently stir in the tofu, eggs, oyster sauce, soy sauce and sugar.'],
      ['ដាក់ផ្កាគូឆាយ និងសណ្ដែកបណ្ដុះ ឆាភ្លើងខ្លាំង 1 ទៅ 2 នាទី។', 'Add the chives and bean sprouts and stir-fry over high heat for 1 to 2 minutes, so they stay crisp.']],
    healthier: { ...HEALTHIER, change: { 'Duck egg': ['ពងមាន់', 'Egg', 5, 'piece'], 'Soy sauce': ['ទឹកស៊ីអ៊ីវ', 'Soy sauce', 2, 'tbsp'] },
      tip: ['ប្រើពងមាន់ជំនួសពងទា និងបន្ថយទឹកស៊ីអ៊ីវ។ NIPH គណនាថាសូដ្យូមក្នុងមួយចំណែកថយពី 774 មក 595 មីលីក្រាម។', 'Uses hen eggs instead of duck eggs, and less soy sauce. NIPH calculated that sodium per serving drops from 774 mg to 595 mg.'] },
  },
  {
    km: 'សម្លប្រហើរ', en: 'Samlor brohoeu', cat: ['soup', 'សម្ល និងស៊ុប', 'Khmer soups'], tags: ['samlor proher', 'samlor prahal', 'fish', 'vegetable soup'],
    about: ['សម្លខ្មែរប្រពៃណីមានត្រី និងបន្លែច្រើនមុខ ក្រអូបស្លឹកគ្រៃ និងគ្រឿង។', 'A traditional Khmer soup of fish and many vegetables, fragrant with lemongrass paste.'],
    time: [30, 15], serves: 6, level: 'medium',
    rows: [['សាច់ត្រីរ៉ស់', 'Snakehead fish fillet', 400, 'g'], ['ល្ពៅ', 'Pumpkin', 200, 'g', 'ហាន់ជាដុំ 2 ទៅ 3 ស.ម.', 'in 2 to 3 cm cubes'], ['ត្រាវ', 'Taro', 250, 'g', 'ហាន់ជាដុំ 1.5 ស.ម.', 'in 1.5 cm cubes'],
      ['ត្រឡាច', 'Winter melon', 2, 'piece', 'ផ្លែតូច', 'small'], ['ននោង', 'Luffa', 3, 'piece', 'ផ្លែតូច', 'small'], ['ផ្ទី', 'Spinach or amaranth leaves', 150, 'g'], ['ស្លឹកបាស', 'Ivy gourd leaves', 150, 'g'],
      ['ប្រហុក', 'Prahok (fermented fish)', 50, 'g', 'គ្មានឆ្អឹង', 'without bones'], ['ទឹក', 'Water', 7, 'cup'], ['ទឹកត្រី', 'Fish sauce', 1.5, 'tbsp'], ['ស្ករត្នោត', 'Palm sugar', 1, 'tbsp'], ['អំបិល', 'Salt', 1, 'tsp'],
      ['ស្លឹកគ្រៃ', 'Lemongrass', 7, 'stalk', 'សម្រាប់គ្រឿង', 'for the paste'], ['ខ្ទឹមស', 'Garlic', 10, 'clove', 'សម្រាប់គ្រឿង', 'for the paste'], ['ខ្ទឹមក្រហម', 'Shallot', 6, 'piece', 'សម្រាប់គ្រឿង', 'for the paste'],
      ['រំដេង', 'Galangal', 4, 'slice', 'សម្រាប់គ្រឿង', 'for the paste'], ['រមៀត', 'Turmeric', 1, 'piece', 'ប្រវែង 2 ទៅ 3 ស.ម. សម្រាប់គ្រឿង', '2 to 3 cm long, for the paste'],
      ['សំបកក្រូចសើច', 'Kaffir lime rind', 1, 'piece', 'ប៉ុនមេដៃ សម្រាប់គ្រឿង', 'thumb-sized, for the paste'], ['ស្លឹកក្រូចសើច', 'Kaffir lime leaves', 5, 'leaf', 'សម្រាប់គ្រឿង', 'for the paste']],
    steps: [['ស្ងោរត្រីក្នុងទឹក 3 ពែងជាមួយអំបិល 10 នាទី ស្រង់ត្រីចេញ ហើយទុកទឹកស៊ុប។', 'Simmer the fish in 3 cups of the water with the salt for 10 minutes. Lift it out and keep the broth.'],
      ['ហាន់បន្លែជាដុំល្មម។ បុកគ្រឿងឱ្យម៉ត់ រួចបុកជាមួយសាច់ត្រី។', 'Cut up the vegetables. Pound the paste ingredients until fine, then pound in the fish.'],
      ['ថែមទឹក 4 ពែង ដាំឱ្យពុះ ដាក់ប្រហុក និងគ្រឿងបុក រង់ចាំឱ្យពុះម្ដងទៀត។', 'Add the other 4 cups of water to the broth and boil. Stir in the prahok and the paste and bring back to the boil.'],
      ['ដាក់ត្រាវ និងល្ពៅ ស្ងោររហូតដល់ទន់ល្អ។', 'Add the taro and pumpkin and cook until completely soft.'],
      ['ដាក់គ្រឿងរសជាតិ ត្រឡាច ននោង និងស្លឹកបន្លែ កូរឱ្យសព្វ រួចបិទភ្លើង។', 'Season, add the winter melon, luffa and green leaves, stir well and turn off the heat.']],
    tip: ['ត្រូវស្ងោរត្រាវឱ្យឆ្អិនល្អ ព្រោះត្រាវមិនទាន់ឆ្អិនអាចធ្វើឱ្យរមាស់មាត់ និងបំពង់ក។', 'Cook the taro all the way through. Undercooked taro can irritate the mouth and throat.'],
  },
  {
    km: 'ខសាច់ជ្រូកពងក្រួច', en: 'Braised pork with quail eggs', cat: ['main', 'ម្ហូបចម្បង', 'Main dishes'], tags: ['khor', 'kho', 'caramel pork'],
    about: ['សាច់ជ្រូករំងាស់ជាមួយស្ករត្នោត ទឹកស៊ីអ៊ីវ និងពងក្រួច ទឹកខាប់ ញ៉ាំជាមួយបាយ។', 'Pork and quail eggs simmered in a sweet and salty palm sugar gravy, served over rice.'],
    time: [20, 30], serves: 6, level: 'easy',
    rows: [['សាច់ជ្រូកបីជាន់', 'Pork belly', 1.5, 'kg'], ['ពងក្រួច', 'Quail eggs', 500, 'g'], ['ខ្ទឹមស', 'Garlic', 10, 'clove', 'ចិញ្ច្រាំ', 'finely chopped'], ['ស្ករត្នោត', 'Palm sugar', 2.5, 'tbsp'],
      ['ទឹកស៊ីអ៊ីវ', 'Soy sauce', 3, 'tbsp'], ['ប្រេងខ្យង', 'Oyster sauce', 2, 'tbsp'], ['អំបិល', 'Salt', 2, 'tsp'], ['ម្រេចខ្មៅ', 'Black pepper', 2, 'tsp', 'កិន', 'ground'], ['ទឹក', 'Water', 3, 'cup']],
    steps: [['ហាន់សាច់ជាដុំ 2 ទៅ 3 ស.ម.។ ស្ងោរពងក្រួច 10 នាទី រួចបកសំបក។', 'Cut the pork into 2 to 3 cm pieces. Boil the quail eggs for 10 minutes and peel them.'],
      ['រំលាយស្ករត្នោតលើភ្លើងតិច រហូតដល់ពណ៌ត្នោតចាស់។', 'Melt the palm sugar over low heat until dark brown.'],
      ['ដាក់ខ្ទឹមស សាច់ និងគ្រឿងរសជាតិ ច្របល់ញឹកញាប់ 10 នាទី។', 'Add the garlic, pork and seasonings and cook for 10 minutes, stirring often.'],
      ['ចាក់ទឹក ដាំឱ្យពុះ ដាក់ពង រួចរំងាស់បើកគម្រប 20 នាទី រហូតដល់សាច់ឆ្អិនល្អ។', 'Add the water and bring to the boil. Add the eggs and simmer uncovered for 20 minutes, until the pork is cooked through.']],
    healthier: { ...HEALTHIER, change: { 'Pork belly': ['សាច់ជ្រូកបីជាន់', 'Pork belly', 150, 'g'], 'Quail eggs': ['ពងក្រួច', 'Quail eggs', 320, 'g'], Salt: ['អំបិល', 'Salt', 3, 'g'] }, add: [['សាច់ជ្រូកសុទ្ធ', 'Pork tenderloin', 1.1, 'kg']],
      tip: ['ប្រើសាច់សុទ្ធជំនួសសាច់បីជាន់ស្ទើរទាំងអស់ និងបន្ថយអំបិល។ NIPH គណនាថាខ្លាញ់ក្នុងមួយចំណែកថយពី 97 មក 22 ក្រាម។', 'Swaps most of the belly for tenderloin and uses less salt. NIPH calculated that fat per serving drops from 97 g to 22 g.'] },
  },
];

export const NIPH_RECORDS: ImportRecordInput[] = DISHES.flatMap((d) => {
  const [slug, nameKm, nameEn] = d.cat;
  const record = (rows: Row[], name: { km: string; en: string }, tip?: [string, string]): ImportRecordInput => ({
    rowRef: `${d.en} ${name.en}`.trim(),
    food: {
      nameKm: d.km, nameEn: d.en, descriptionKm: d.about[0], descriptionEn: d.about[1], categorySlug: slug,
      mealTypes: ['lunch', 'dinner'], spiciness: 0, tags: d.tags, isSample: true,
    },
    category: { slug, nameKm, nameEn },
    recipe: {
      nameKm: name.km, nameEn: name.en, prepMinutes: d.time[0], cookMinutes: d.time[1], servings: d.serves, difficulty: d.level,
      tipsKm: tip?.[0], tipsEn: tip?.[1], source: NIPH_SOURCE,
      ingredients: rows.map(([ingredientKm, ingredientEn, quantity, unit, noteKm, noteEn]) => ({ ingredientKm, ingredientEn, quantity, unit: unit ?? null, noteKm, noteEn })),
      steps: d.steps.map(([textKm, textEn]) => ({ textKm, textEn })),
    },
  });
  const h = d.healthier;
  if (!h) return [record(d.rows, { km: '', en: '' }, d.tip)];
  const swapped = d.rows.flatMap((r) => (r[1] in h.change ? (h.change[r[1]] ? [h.change[r[1]]!] : []) : [r]));
  return [record(d.rows, { km: 'រូបមន្តដើម', en: 'Original' }, d.tip), record([...(h.add ?? []), ...swapped], h, h.tip)];
});
