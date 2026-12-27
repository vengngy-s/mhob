/**
 * Ten everyday stir-fries. The dish names and main ingredients come from a daily menu shared by Sean.
 * The menu has no amounts, times or steps, so those were written for Mhob and are not kitchen-tested yet.
 */
import type { ImportRecordInput } from '../shared/schemas';
import type { Unit } from '../shared/units';

export const MENU_SOURCE = 'Daily menu shared by Sean. Amounts and steps written for Mhob, not yet kitchen-tested';

type Row = [km: string, en: string, quantity: number, unit: Unit, noteKm?: string, noteEn?: string];
const PORK: Row = ['សាច់ជ្រូក', 'Pork', 200, 'g', 'ហាន់ស្ដើង', 'thinly sliced'];
const BEEF: Row = ['សាច់គោ', 'Beef', 200, 'g', 'ហាន់ស្ដើង', 'thinly sliced'];
const CHICKEN: Row = ['សាច់មាន់', 'Chicken', 200, 'g', 'ហាន់ស្ដើង', 'thinly sliced'];
const MINCED: Row = ['សាច់ជ្រូកចិញ្ច្រាំ', 'Minced pork', 200, 'g'];
const water = (ml: number): Row => ['ទឹក', 'Water', ml, 'ml'];

export const STIR_FRY_BASE: Row[] = [
  ['ខ្ទឹមស', 'Garlic', 4, 'clove', 'ចិញ្ច្រាំ', 'finely chopped'], ['ប្រេងឆា', 'Cooking oil', 2, 'tbsp'], ['ទឹកត្រី', 'Fish sauce', 1, 'tbsp'],
  ['ស្ករស', 'Sugar', 1, 'tsp'], ['ស្លឹកខ្ទឹម', 'Spring onion', 2, 'stalk', 'ហាន់ជាកង់', 'cut into short lengths'], ['ម្រេចខ្មៅ', 'Black pepper', 0.5, 'tsp', 'កិន', 'ground'],
];

interface Dish { km: string; en: string; about: [string, string]; tags: string[]; minutes: number; rows: Row[]; prep: [string, string]; cook: [string, string]; tip?: [string, string] }
const SWAP: Record<string, [string, string]> = {
  pork: ['អាចប្រើសាច់គោ ឬសាច់មាន់ជំនួសបាន។', 'Beef or chicken also works.'],
  beef: ['អាចប្រើសាច់ជ្រូក ឬសាច់មាន់ជំនួសបាន។', 'Pork or chicken also works.'],
  chicken: ['អាចប្រើសាច់ជ្រូក ឬសាច់គោជំនួសបាន។', 'Pork or beef also works.'],
};

const DISHES: Dish[] = [
  { km: 'ឆាស្ពៃតឿ', en: 'Stir-fried baby bok choy', about: ['ស្ពៃតឿស្រួយ ឆាជាមួយសាច់ជ្រូក និងខ្ទឹមស។', 'Crisp baby bok choy with pork and garlic.'], tags: ['cha spey', 'quick'], minutes: 3,
    rows: [['ស្ពៃតឿ', 'Baby bok choy', 500, 'g'], PORK], prep: ['លាងស្ពៃ ហើយកាត់ជាពីរ ឬបួន។ ហាន់សាច់ស្ដើងៗ។', 'Wash the bok choy and cut it into halves or quarters. Slice the meat thinly.'],
    cook: ['ដាក់ស្ពៃ ទឹកត្រី និងស្ករ ឆាភ្លើងខ្លាំង 3 នាទី។', 'Add the bok choy, fish sauce and sugar and stir-fry over high heat for 3 minutes.'], tip: SWAP.pork },
  { km: 'ឆាស្ពៃជូរ', en: 'Stir-fried pickled mustard greens', about: ['ស្ពៃជូរឆាជាមួយសាច់ជ្រូក រសជាតិជូរប្រៃ ញ៉ាំជាមួយបាយក្ដៅៗ។', 'Sour, salty mustard greens with pork, good with hot rice.'], tags: ['cha spey chrouk', 'pickled'], minutes: 5,
    rows: [['ស្ពៃជូរ', 'Pickled mustard greens', 400, 'g', 'លាងទឹក ហើយច្របាច់', 'rinsed and squeezed'], PORK], prep: ['លាងស្ពៃជូរឱ្យបាត់ប្រៃខ្លះ ច្របាច់ទឹកចេញ រួចហាន់។ ហាន់សាច់ស្ដើងៗ។', 'Rinse the greens to remove some of the salt, squeeze out the water and chop. Slice the meat thinly.'],
    cook: ['ដាក់ស្ពៃជូរ ទឹកត្រី និងស្ករ ឆា 5 នាទី។', 'Add the greens, fish sauce and sugar and stir-fry for 5 minutes.'], tip: ['ស្ពៃជូរប្រៃស្រាប់ ដូច្នេះភ្លក់មុននឹងដាក់ទឹកត្រីទាំងអស់។', 'The greens are already salty, so taste before adding all the fish sauce.'] },
  { km: 'ឆាម្ទេសប្លោក', en: 'Stir-fried bell pepper', about: ['ម្ទេសប្លោក ខ្ទឹមបារាំង និងការ៉ុត ឆាជាមួយសាច់គោ។', 'Bell pepper, onion and carrot with beef.'], tags: ['cha mtes', 'beef'], minutes: 4,
    rows: [['ម្ទេសប្លោក', 'Bell pepper', 300, 'g'], ['ខ្ទឹមបារាំង', 'Onion', 1, 'piece'], ['ការ៉ុត', 'Carrot', 1, 'piece'], BEEF], prep: ['ហាន់ម្ទេសប្លោក ខ្ទឹមបារាំង និងការ៉ុតជាចំណិតស្ដើង។ ហាន់សាច់ស្ដើងៗ។', 'Slice the pepper, onion and carrot thinly. Slice the meat thinly.'],
    cook: ['ដាក់ការ៉ុត ខ្ទឹមបារាំង ម្ទេសប្លោក ទឹកត្រី និងស្ករ ឆាភ្លើងខ្លាំង 4 នាទី។', 'Add the carrot, onion, pepper, fish sauce and sugar and stir-fry over high heat for 4 minutes.'], tip: SWAP.beef },
  { km: 'ឆាត្រឡាច', en: 'Stir-fried winter melon', about: ['ត្រឡាចទន់ផ្អែមធម្មជាតិ ឆាជាមួយសាច់ជ្រូកចិញ្ច្រាំ។', 'Soft, mild winter melon with minced pork.'], tags: ['cha tralach'], minutes: 8,
    rows: [['ត្រឡាច', 'Winter melon', 600, 'g', 'ចិតសំបក', 'peeled'], MINCED, water(100)], prep: ['ចិតសំបកត្រឡាច យកគ្រាប់ចេញ រួចហាន់ស្ដើងៗ។', 'Peel the winter melon, remove the seeds and slice thinly.'],
    cook: ['ដាក់ត្រឡាច ទឹកត្រី ស្ករ និងទឹក ឆា 8 នាទី រហូតដល់ត្រឡាចទន់។', 'Add the winter melon, fish sauce, sugar and water and cook for 8 minutes, stirring, until soft.'] },
  { km: 'ឆាស្ពៃក្ដោប', en: 'Stir-fried cabbage', about: ['ស្ពៃក្ដោបផ្អែមស្រួយ ឆាជាមួយសាច់ជ្រូក។', 'Sweet, crisp cabbage with pork.'], tags: ['cha spey kdaob'], minutes: 5,
    rows: [['ស្ពៃក្ដោប', 'Cabbage', 500, 'g'], PORK], prep: ['លាងស្ពៃក្ដោប ហើយហាន់ជាចំណិតល្មម។ ហាន់សាច់ស្ដើងៗ។', 'Wash the cabbage and cut it into strips. Slice the meat thinly.'],
    cook: ['ដាក់ស្ពៃក្ដោប ទឹកត្រី និងស្ករ ឆាភ្លើងខ្លាំង 5 នាទី។', 'Add the cabbage, fish sauce and sugar and stir-fry over high heat for 5 minutes.'], tip: SWAP.pork },
  { km: 'ឆាផ្កាខាត់ណា', en: 'Stir-fried cauliflower', about: ['ផ្កាខាត់ណាឆាជាមួយសាច់មាន់ និងខ្ទឹមស។', 'Cauliflower with chicken and garlic.'], tags: ['cha phka khatna'], minutes: 6,
    rows: [['ផ្កាខាត់ណា', 'Cauliflower', 500, 'g'], CHICKEN, water(50)], prep: ['កាត់ផ្កាខាត់ណាជាកញ្ចុំតូចៗ រួចលាងឱ្យស្អាត។ ហាន់សាច់ស្ដើងៗ។', 'Cut the cauliflower into small florets and wash well. Slice the meat thinly.'],
    cook: ['ដាក់ផ្កាខាត់ណា ទឹកត្រី ស្ករ និងទឹក ឆា 6 នាទី។', 'Add the cauliflower, fish sauce, sugar and water and cook for 6 minutes, stirring.'], tip: SWAP.chicken },
  { km: 'ឆាត្រសក់', en: 'Stir-fried cucumber', about: ['ត្រសក់ឆាជាមួយសាច់ជ្រូក រសជាតិស្រាល និងស្រស់។', 'Light, fresh cucumber with pork.'], tags: ['cha trasak', 'quick'], minutes: 3,
    rows: [['ត្រសក់', 'Cucumber', 500, 'g'], PORK], prep: ['ពុះត្រសក់ យកគ្រាប់ចេញ រួចហាន់បញ្ឆិត។ ហាន់សាច់ស្ដើងៗ។', 'Halve the cucumber, scoop out the seeds and slice at an angle. Slice the meat thinly.'],
    cook: ['ដាក់ត្រសក់ ទឹកត្រី និងស្ករ ឆាភ្លើងខ្លាំង 3 នាទី។', 'Add the cucumber, fish sauce and sugar and stir-fry over high heat for 3 minutes.'], tip: SWAP.pork },
  { km: 'ឆាល្ពៅ', en: 'Stir-fried pumpkin', about: ['ល្ពៅផ្អែមទន់ ឆាជាមួយសាច់ជ្រូកចិញ្ច្រាំ។', 'Sweet, soft pumpkin with minced pork.'], tags: ['cha lpov'], minutes: 10,
    rows: [['ល្ពៅ', 'Pumpkin', 500, 'g', 'ចិតសំបក', 'peeled'], MINCED, water(150)], prep: ['ចិតសំបកល្ពៅ យកគ្រាប់ចេញ រួចហាន់ជាចំណិតស្ដើង។', 'Peel the pumpkin, remove the seeds and cut into thin slices.'],
    cook: ['ដាក់ល្ពៅ ទឹកត្រី ស្ករ និងទឹក ចម្អិន 10 នាទី រហូតដល់ល្ពៅទន់ កូរម្ដងម្កាល។', 'Add the pumpkin, fish sauce, sugar and water and cook for 10 minutes, stirring now and then, until soft.'] },
  { km: 'ឆាត្រកួន', en: 'Stir-fried morning glory', about: ['ត្រកួនស្រួយ ឆាភ្លើងខ្លាំងជាមួយសាច់ជ្រូកចិញ្ច្រាំ។', 'Crunchy morning glory with minced pork, cooked fast over high heat.'], tags: ['cha trakuon', 'water spinach', 'quick'], minutes: 2,
    rows: [['ត្រកួន', 'Morning glory', 500, 'g'], MINCED], prep: ['លាងត្រកួនឱ្យស្អាត រួចកាត់ជាកង់ៗ។', 'Wash the morning glory well and cut it into short lengths.'],
    cook: ['ដាក់ត្រកួន ទឹកត្រី និងស្ករ ឆាភ្លើងខ្លាំង 2 នាទី។', 'Add the morning glory, fish sauce and sugar and stir-fry over high heat for 2 minutes.'] },
  { km: 'ឆាត្រប់', en: 'Stir-fried eggplant', about: ['ត្រប់ស្វាយវែងទន់ ឆាជាមួយសាច់ជ្រូកចិញ្ច្រាំ។', 'Soft long eggplant with minced pork.'], tags: ['cha trob', 'aubergine'], minutes: 8,
    rows: [['ត្រប់', 'Eggplant', 500, 'g', 'ត្រប់ស្វាយវែង', 'the long purple kind'], MINCED, water(100)], prep: ['លាងត្រប់ ហើយហាន់ជាដុំតូចៗ។', 'Wash the eggplant and cut it into small pieces.'],
    cook: ['ដាក់ត្រប់ ទឹកត្រី ស្ករ និងទឹក ឆា 8 នាទី រហូតដល់ត្រប់ទន់។', 'Add the eggplant, fish sauce, sugar and water and cook for 8 minutes, stirring, until soft.'] },
];

export const MENU_STIR_FRY_RECORDS: ImportRecordInput[] = DISHES.map((d) => ({
  rowRef: d.en,
  food: {
    nameKm: d.km, nameEn: d.en, descriptionKm: d.about[0], descriptionEn: d.about[1], categorySlug: 'stir-fried',
    mealTypes: ['lunch', 'dinner'], spiciness: 0, tags: d.tags, isSample: true,
  },
  category: { slug: 'stir-fried', nameKm: 'ម្ហូបឆា', nameEn: 'Stir-fried dishes' },
  recipe: {
    nameKm: '', nameEn: '', prepMinutes: 10, cookMinutes: d.minutes + 5, servings: 4, difficulty: 'easy',
    tipsKm: d.tip?.[0], tipsEn: d.tip?.[1], source: MENU_SOURCE,
    ingredients: [...d.rows, ...STIR_FRY_BASE].map(([ingredientKm, ingredientEn, quantity, unit, noteKm, noteEn]) => ({ ingredientKm, ingredientEn, quantity, unit, noteKm, noteEn })),
    steps: [d.prep, ['ដាំប្រេងឱ្យក្ដៅ បំពងខ្ទឹមសឱ្យក្រអូប រួចដាក់សាច់ ឆាប្រហែល 4 នាទី រហូតដល់ឆ្អិន។', 'Heat the oil and fry the garlic until fragrant. Add the meat and stir-fry for about 4 minutes, until cooked through.'] as [string, string],
      d.cook, ['ដាក់ស្លឹកខ្ទឹម រោយម្រេច រួចបិទភ្លើង។', 'Add the spring onion and pepper, then turn off the heat.'] as [string, string]].map(([textKm, textEn]) => ({ textKm, textEn })),
  },
}));
