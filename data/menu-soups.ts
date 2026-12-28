/**
 * Eight everyday soups. The dish names and main ingredients come from a daily menu shared by Sean.
 * The menu has no amounts, times or steps, so those were written for Mhob. A home cook checked them, but they are not kitchen-tested yet.
 */
import type { ImportRecordInput } from '../shared/schemas';
import type { Unit } from '../shared/units';
import { MENU_SOURCE } from '../shared/sources';

type Row = [km: string, en: string, quantity: number, unit: Unit, noteKm?: string, noteEn?: string];
type Text = [km: string, en: string];

const WATER: Row = ['ទឹក', 'Water', 1.2, 'l'];
const ONION: Row = ['ស្លឹកខ្ទឹម', 'Spring onion', 2, 'stalk', 'ហាន់ជាកង់', 'cut into short lengths'];
const PORK: Row = ['សាច់ជ្រូកចិញ្ច្រាំ', 'Minced pork', 250, 'g'];
const GARLIC: Row = ['ខ្ទឹមស', 'Garlic', 3, 'clove', 'ដំ', 'smashed'];
const SALT: Row = ['អំបិល', 'Salt', 0.5, 'tsp'];
const PEPPER: Row = ['ម្រេចខ្មៅ', 'Black pepper', 0.5, 'tsp', 'កិន', 'ground'];
const clear = (salt: boolean): Row[] => [WATER, GARLIC, ['ទឹកត្រី', 'Fish sauce', 1.5, 'tbsp'], ...(salt ? [SALT] : []), ['ស្ករស', 'Sugar', 0.5, 'tsp'], ONION, PEPPER];
const SOUR: Row[] = [WATER, ['ស្លឹកគ្រៃ', 'Lemongrass', 3, 'stalk', 'គល់ ដំ', 'lower part, smashed'], ['ទឹកត្រី', 'Fish sauce', 2, 'tbsp'], SALT, ['ស្ករស', 'Sugar', 1, 'tsp'],
  ['ទឹកក្រូចឆ្មារ', 'Lime juice', 3, 'tbsp'], ['ជីរជ្រក់', 'Chi chruok (herb for sour soup)', 1, 'bunch'], ['ម្ទេស', 'Chilli', 2, 'piece']];

const BALLS: Text = ['លាយសាច់ជ្រូកជាមួយម្រេច រួចមូលជាដុំតូចៗ។', 'Mix the pork with the pepper and roll it into small balls.'];
const BOIL_BALLS: Text = ['ដាំទឹកឱ្យពុះ ដាក់ខ្ទឹមស និងសាច់ ស្ងោរ 6 នាទី រហូតដល់ឆ្អិន។', 'Boil the water, add the garlic and pork balls, and cook for 6 minutes, until cooked through.'];
// The menu lists ហៃប៊ី and យូហ៊ឺ (dried shrimp and dried squid) for the first three soups.
const DRIED: Row[] = [['បង្គាក្រៀម', 'Dried shrimp', 2, 'tbsp', 'លាងទឹក', 'rinsed'], ['មឹកក្រៀម', 'Dried squid', 1, 'piece', 'តូច លាងទឹក កាត់ជាបន្ទះ', 'small, rinsed and cut into strips']];
const BOIL_DRIED: Text = ['ដាំទឹកឱ្យពុះ ដាក់ខ្ទឹមស បង្គាក្រៀម មឹកក្រៀម និងសាច់ ស្ងោរ 6 នាទី រហូតដល់សាច់ឆ្អិន។', 'Boil the water, add the garlic, dried shrimp, dried squid and pork balls, and cook for 6 minutes, until the pork is cooked through.'];
const TOP: Text = ['រោយស្លឹកខ្ទឹម រួចបិទភ្លើង។', 'Add the spring onion and turn off the heat.'];
const BOIL_CHICKEN: Text = ['ដាំទឹកឱ្យពុះ ដាក់គល់ស្លឹកគ្រៃដំ សាច់មាន់ និងអំបិល។', 'Boil the water, then add the smashed lemongrass, chicken and salt.'];
const SEASON: Text = ['ដាក់ទឹកត្រី និងស្ករ រួចបិទភ្លើង។', 'Add the fish sauce and sugar, then turn off the heat.'];
const SOUR_TOP: Text = ['ដាក់ទឹកក្រូចឆ្មារ ជីរ និងម្ទេស។', 'Add the lime juice, herbs and chilli.'];
const chicken = (g: number): Row => ['សាច់មាន់', 'Chicken', g, 'g', 'កាប់ជាដុំ', 'cut into pieces'];
const NO_CHILI: Text = ['បើធ្វើសម្រាប់ក្មេង អាចទុកម្ទេសដាក់ដោយឡែក។', 'Cooking for children? Serve the chilli on the side.'];

interface Dish { km: string; en: string; about: Text; tags: string[]; spicy: number; cook: number; rows: Row[]; steps: Text[]; tip?: Text }
const DISHES: Dish[] = [
  { km: 'ស្ងោរត្រឡាច', en: 'Winter melon soup', about: ['ស៊ុបថ្លា មានត្រឡាច ការ៉ុត និងសាច់ជ្រូកចិញ្ច្រាំមូល។', 'A clear soup of winter melon, carrot and small pork balls.'], tags: ['sngor tralach'], spicy: 0, cook: 25,
    rows: [['ត្រឡាច', 'Winter melon', 500, 'g', 'ចិតសំបក ហាន់ជាដុំ', 'peeled, cut into chunks'], ['ការ៉ុត', 'Carrot', 1, 'piece', 'ហាន់ជាកង់', 'sliced'], PORK, ...clear(true), ...DRIED],
    steps: [BALLS, BOIL_DRIED, ['ដាក់ត្រឡាច ការ៉ុត ទឹកត្រី អំបិល និងស្ករ ស្ងោរ 12 នាទី រហូតដល់ទន់។', 'Add the winter melon, carrot, fish sauce, salt and sugar and cook for 12 minutes, until soft.'], TOP] },
  { km: 'ស្ងោរស្ពៃ', en: 'Leafy greens soup', about: ['ស៊ុបថ្លា ងាយធ្វើ មានស្ពៃ និងសាច់ជ្រូកចិញ្ច្រាំមូល។', 'A simple clear soup of leafy greens and small pork balls.'], tags: ['sngor spey', 'quick'], spicy: 0, cook: 15,
    rows: [['ស្ពៃក្រញ៉ាញ់', 'Leafy greens (spey kranhanh)', 400, 'g', 'ហាន់ជាកង់', 'cut into pieces'], PORK, ...clear(true), ...DRIED],
    steps: [BALLS, BOIL_DRIED, ['ដាក់ស្ពៃ ទឹកត្រី អំបិល និងស្ករ ស្ងោរ 3 នាទី។', 'Add the greens, fish sauce, salt and sugar and cook for 3 minutes.'], TOP] },
  { km: 'ស្ងោរម្រះ', en: 'Bitter melon soup', about: ['ស៊ុបថ្លា រសល្វីងតិចៗ មានម្រះ មីសួ និងសាច់ជ្រូកចិញ្ច្រាំមូល។', 'A clear, gently bitter soup with glass noodles and small pork balls.'], tags: ['sngor mreah', 'bitter gourd'], spicy: 0, cook: 25,
    rows: [['ម្រះ', 'Bitter melon', 400, 'g', 'យកគ្រាប់ចេញ ហាន់ជាកង់', 'seeds removed, sliced'], ['មីសួ', 'Glass noodles', 50, 'g', 'ត្រាំទឹកឱ្យទន់', 'soaked until soft'], PORK, ...clear(true), ...DRIED],
    steps: [BALLS, BOIL_DRIED, ['ដាក់ម្រះ ទឹកត្រី អំបិល និងស្ករ ស្ងោរ 9 នាទី រួចដាក់មីសួ ស្ងោរ 3 នាទីទៀត។', 'Add the bitter melon, fish sauce, salt and sugar and cook for 9 minutes. Add the glass noodles and cook for 3 more minutes.'], TOP] },
  { km: 'ស្ងោរស្ពៃកំប៉ុង', en: 'Canned pickled greens soup', about: ['ស៊ុបរសប្រៃជូរតិចៗ មានស្ពៃកំប៉ុង និងសាច់ជ្រូកចិញ្ច្រាំមូល។', 'A lightly salty, sour soup of canned pickled greens and small pork balls.'], tags: ['sngor spey kampong', 'pickled'], spicy: 0, cook: 20,
    rows: [['ស្ពៃកំប៉ុង', 'Canned pickled greens', 300, 'g', 'លាងទឹក ហាន់', 'rinsed and cut'], PORK, ...clear(false)],
    steps: [BALLS, BOIL_BALLS, ['ដាក់ស្ពៃកំប៉ុង និងស្ករ ស្ងោរ 10 នាទី រួចភ្លក់ ហើយដាក់ទឹកត្រីតាមចំណូលចិត្ត។', 'Add the pickled greens and sugar and cook for 10 minutes. Taste, then add fish sauce as needed.'], TOP],
    tip: ['ស្ពៃកំប៉ុងប្រៃស្រាប់ ដូច្នេះមិនបាច់ដាក់អំបិលទេ។', 'The greens are already salty, so no salt is added.'] },
  { km: 'ស្ងោរជ្រក់', en: 'Chicken lime soup', about: ['ស៊ុបមាន់រសជូរ ក្រអូបស្លឹកគ្រៃ និងជីរ។', 'Sour chicken soup scented with lemongrass and herbs.'], tags: ['sngor chruok', 'sngor chruok moan'], spicy: 1, cook: 40,
    rows: [chicken(800), ...SOUR], steps: [BOIL_CHICKEN, ['រំងាស់ភ្លើងតិច 30 នាទី រហូតដល់សាច់ឆ្អិនល្អ។', 'Simmer over low heat for 30 minutes, until the chicken is cooked through.'], SEASON, SOUR_TOP], tip: NO_CHILI },
  { km: 'ស្ងោរជ្រក់ត្រយ៉ូងចេក', en: 'Chicken lime soup with banana blossom', about: ['ស៊ុបមាន់រសជូរ មានត្រយ៉ូងចេក ក្រអូបស្លឹកគ្រៃ និងជីរ។', 'Sour chicken soup with tender banana blossom, lemongrass and herbs.'], tags: ['sngor chruok', 'ត្រយូងចេក', 'banana flower'], spicy: 1, cook: 40,
    rows: [chicken(700), ['ត្រយូងចេក', 'Banana flower', 1, 'piece', 'ហាន់ស្ដើង ត្រាំទឹកក្រូចឆ្មារ', 'thinly sliced, soaked in water with lime'], ...SOUR],
    steps: [BOIL_CHICKEN, ['រំងាស់ភ្លើងតិច 20 នាទី ដាក់ត្រយ៉ូងចេក រួចស្ងោរ 10 នាទីទៀត រហូតដល់សាច់ឆ្អិនល្អ។', 'Simmer over low heat for 20 minutes. Add the banana blossom and cook for 10 more minutes, until the chicken is cooked through.'], SEASON, SOUR_TOP],
    tip: ['ត្រាំត្រយ៉ូងចេកក្នុងទឹកក្រូចឆ្មារ ដើម្បីកុំឱ្យឡើងខ្មៅ។', 'Soaking the sliced blossom in water with lime stops it turning black.'] },
  { km: 'ស្ងោរជ្រក់ត្រី', en: 'Fish lime soup', about: ['ស៊ុបត្រីរសជូរស្រាល ក្រអូបស្លឹកគ្រៃ និងជីរ។', 'A light, sour fish soup scented with lemongrass and herbs.'], tags: ['sngor chruok', 'sngor chruok trey', 'quick'], spicy: 1, cook: 15,
    rows: [['ត្រីសាច់ស', 'White fish fillet', 700, 'g', 'កាត់ជាដុំ', 'cut into pieces'], ...SOUR],
    steps: [['ដាំទឹកឱ្យពុះ ដាក់គល់ស្លឹកគ្រៃដំ ត្រី និងអំបិល។', 'Boil the water, then add the smashed lemongrass, fish and salt.'], ['រំងាស់ភ្លើងតិច 10 នាទី រហូតដល់ត្រីឆ្អិនល្អ។', 'Simmer over low heat for 10 minutes, until the fish is cooked through.'], SEASON, SOUR_TOP], tip: NO_CHILI },
  { km: 'ស្ងោរង៉ាំងូវ', en: 'Pickled lime chicken soup', about: ['ស៊ុបមាន់ក្រអូបក្រូចង៉ាំងូវ និងខ្ទឹមសបំពង។', 'Chicken soup with the deep, salty-sour taste of pickled lime, topped with fried garlic.'], tags: ['sngor ngam ngov', 'preserved lime'], spicy: 0, cook: 40,
    rows: [chicken(800), ['ក្រូចង៉ាំងូវ', 'Pickled lime', 1, 'piece'], WATER, ['ខ្ទឹមស', 'Garlic', 4, 'clove', 'ចិញ្ច្រាំ', 'finely chopped'], ['ទឹកត្រី', 'Fish sauce', 2, 'tbsp'], SALT, ['ស្ករស', 'Sugar', 1, 'tsp'], ONION, ['ខ្ទឹមសបំពង', 'Fried garlic', 1, 'tbsp']],
    steps: [['ដាំទឹកឱ្យពុះ ដាក់សាច់មាន់ ក្រូចង៉ាំងូវ និងខ្ទឹមស។', 'Boil the water, then add the chicken, pickled lime and garlic.'], ['រំងាស់ភ្លើងតិច 30 នាទី រហូតដល់សាច់ឆ្អិនល្អ។', 'Simmer over low heat for 30 minutes, until the chicken is cooked through.'],
      ['ភ្លក់ រួចដាក់ស្ករ ទឹកត្រី និងអំបិលតាមចំណូលចិត្ត។', 'Taste, then add the sugar, fish sauce and salt as needed.'], ['រោយស្លឹកខ្ទឹម និងខ្ទឹមសបំពង រួចបិទភ្លើង។', 'Top with the spring onion and fried garlic, then turn off the heat.']],
    tip: ['ក្រូចង៉ាំងូវប្រៃ ដូច្នេះភ្លក់មុននឹងដាក់អំបិល។', 'Pickled lime is salty, so taste before adding salt.'] },
];

export const MENU_SOUP_RECORDS: ImportRecordInput[] = DISHES.map((d) => ({
  rowRef: d.en,
  food: { nameKm: d.km, nameEn: d.en, descriptionKm: d.about[0], descriptionEn: d.about[1], categorySlug: 'soup', mealTypes: ['lunch', 'dinner'], spiciness: d.spicy, tags: d.tags, isSample: false },
  category: { slug: 'soup', nameKm: 'សម្ល និងស៊ុប', nameEn: 'Khmer soups' },
  recipe: {
    nameKm: '', nameEn: '', prepMinutes: 15, cookMinutes: d.cook, servings: 4, difficulty: 'easy', tipsKm: d.tip?.[0], tipsEn: d.tip?.[1], source: MENU_SOURCE,
    ingredients: d.rows.map(([ingredientKm, ingredientEn, quantity, unit, noteKm, noteEn]) => ({ ingredientKm, ingredientEn, quantity, unit, noteKm, noteEn })),
    steps: d.steps.map(([textKm, textEn]) => ({ textKm, textEn })),
  },
}));
