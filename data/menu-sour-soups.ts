/**
 * The last six dishes of the daily menu shared by Sean: names and main ingredients come from the menu.
 * The menu has no amounts, times or steps, so those were written for Mhob. A home cook checked them, but they are not kitchen-tested yet.
 */
import type { ImportRecordInput } from '../shared/schemas';
import type { Unit } from '../shared/units';
import { MENU_SOURCE } from '../shared/sources';

type Row = [km: string, en: string, quantity: number | null, unit: Unit | null, noteKm?: string, noteEn?: string];
type Text = [km: string, en: string];
const CATEGORIES = { main: ['ម្ហូបចម្បង', 'Main dishes'], soup: ['សម្ល និងស៊ុប', 'Khmer soups'] } as const;

const water = (l: number): Row => ['ទឹក', 'Water', l, 'l'];
const fishSauce = (n: number): Row => ['ទឹកត្រី', 'Fish sauce', n, 'tbsp'];
const chicken = (g: number): Row => ['សាច់មាន់', 'Chicken', g, 'g', 'កាប់ជាដុំ', 'cut into pieces'];
const lemongrass = (n: number): Row => ['ស្លឹកគ្រៃ', 'Lemongrass', n, 'stalk', 'គល់ ដំ', 'lower part, smashed'];
const prahok = (n: number): Row => ['ប្រហុក', 'Prahok (fermented fish)', n, 'tbsp'];
const TAMARIND: Row = ['អំពិលទុំ', 'Tamarind', 40, 'g'];
const CHILLI: Row = ['ម្ទេស', 'Chilli', 2, 'piece'];
const ONION: Row = ['ខ្ទឹមបារាំង', 'Onion', 1, 'piece', 'ហាន់', 'sliced'];
const LIME: Row = ['ទឹកក្រូចឆ្មារ', 'Lime juice', 2, 'tbsp'];
const GREEN: Row = ['ស្លឹកខ្ទឹម', 'Spring onion', 2, 'stalk', 'ហាន់', 'chopped'];
const sugar = (n: number, unit: Unit): Row => ['ស្ករស', 'Sugar', n, unit];

interface Dish { km: string; en: string; about: Text; category: keyof typeof CATEGORIES; tags: string[]; spicy: number; prep: number; cook: number; rows: Row[]; steps: Text[]; tip?: Text }
const DISHES: Dish[] = [
  { km: 'ម្ជូរយួន', en: 'Vietnamese-style sour soup', category: 'soup', tags: ['សម្លម្ជូរវៀតណាម', 'canh chua', 'fish'], spicy: 1, prep: 20, cook: 25,
    about: ['សម្លម្ជូរអំពិលទុំ មានត្រី ម្នាស់ ក្រអៅឈូក និងប៉េងប៉ោះ រោយខ្ទឹមសបំពង។', 'Tamarind sour soup with fish, pineapple, lotus stem and tomato, topped with fried garlic.'],
    rows: [['ត្រីសាច់ស', 'White fish fillet', 600, 'g', 'ត្រីសណ្ដាយ ឬត្រីផ្ទក់ កាត់ជាដុំ', 'cut into pieces; the menu uses trey sanday or trey phtok'], ['ត្រឡាច', 'Winter melon', 300, 'g', 'ចិតសំបក ហាន់ជាដុំ', 'peeled, cut into chunks'], ['ក្រអៅឈូក', 'Lotus stem', 200, 'g', 'កាត់ជាកង់', 'cut into lengths'], ['ម្នាស់', 'Pineapple', 200, 'g', 'ហាន់ជាដុំ', 'cut into chunks'], ['ប៉េងប៉ោះ', 'Tomato', 2, 'piece', 'ពុះជាបួន', 'quartered'], ['ពងទា', 'Duck egg', 2, 'piece'], TAMARIND, ['ជីររណារ', 'Sawtooth coriander', 1, 'bunch'], CHILLI, ['ខ្ទឹមសបំពង', 'Fried garlic', 2, 'tbsp'], water(1.5), fishSauce(3), sugar(1, 'tbsp'), ['អំបិល', 'Salt', 0.5, 'tsp']],
    steps: [['ដាំទឹកឱ្យពុះ ដាក់អំពិលទុំ កូរឱ្យរលាយ រួចច្រោះកាកចេញ។', 'Boil the water, stir in the tamarind until dissolved, then strain.'], ['ដាក់ត្រី ត្រឡាច និងម្នាស់ ស្ងោរ 12 នាទី រហូតដល់ត្រីឆ្អិន។', 'Add the fish, winter melon and pineapple and cook for 12 minutes, until the fish is cooked.'],
      ['ដាក់ក្រអៅឈូក ប៉េងប៉ោះ ទឹកត្រី ស្ករ និងអំបិល រួចបំបែកពងដាក់ ស្ងោរ 5 នាទី រហូតដល់ពងឆ្អិន។', 'Add the lotus stem, tomatoes, fish sauce, sugar and salt, crack in the eggs and cook for 5 minutes, until the eggs are set.'], ['បិទភ្លើង រោយជីរ ម្ទេស និងខ្ទឹមសបំពង។', 'Turn off the heat and top with the herbs, chilli and fried garlic.']] },
  { km: 'ម្ជូរប្រលិត', en: 'Water lily sour soup', category: 'soup', tags: ['samlor machu prolit', 'fish'], spicy: 1, prep: 15, cook: 20,
    about: ['សម្លម្ជូរអំពិលទុំ មានប្រលិតស្រួយ ត្រី និងម្អម។', 'Tamarind sour soup with crisp water lily stems, small fish and rice paddy herb.'],
    rows: [['ប្រលិត', 'Water lily stems', 400, 'g'], ['ត្រីតូចៗ', 'Small fish', 500, 'g', 'សម្អាត', 'cleaned'], ['ម្អម', 'Rice paddy herb', 1, 'bunch'], TAMARIND, prahok(1), CHILLI, water(1.2), fishSauce(1), sugar(2, 'tsp')],
    steps: [['បកសំបកប្រលិត រួចកាត់ជាកង់។', 'Peel the water lily stems and cut them into lengths.'], ['ដាំទឹកឱ្យពុះ ដាក់អំពិលទុំ និងប្រហុក ស្ងោរ 5 នាទី រួចច្រោះ។', 'Boil the water with the tamarind and prahok for 5 minutes, then strain.'],
      ['ដាក់ត្រី ស្ងោរ 8 នាទី រហូតដល់ឆ្អិន។', 'Add the fish and cook for 8 minutes, until cooked through.'], ['ដាក់ប្រលិត ទឹកត្រី និងស្ករ ស្ងោរ 2 នាទី រួចដាក់ម្អម និងម្ទេស។', 'Add the water lily stems, fish sauce and sugar and cook for 2 minutes, then add the rice paddy herb and chilli.']] },
  { km: 'ម្ជូរព្រៃ', en: 'Sour chicken soup with holy basil', category: 'soup', tags: ['samlor machu prey', 'chicken'], spicy: 0, prep: 15, cook: 35,
    about: ['សម្លម្ជូរសាច់មាន់ មានត្រប់មូល ប្រហុក និងម្រះព្រៅ។', 'Sour chicken soup with round eggplants, prahok and holy basil.'],
    rows: [chicken(700), ['ត្រប់', 'Eggplant', 300, 'g', 'ត្រប់មូល ពុះជាបួន', 'the small round kind, quartered'], ['ម្រះព្រៅ', 'Holy basil', 1, 'bunch', 'បេះយកស្លឹក', 'leaves picked'], ONION, ['ខ្ទឹមស', 'Garlic', 4, 'clove', 'ដំ', 'smashed'], prahok(1), lemongrass(3), water(1.2), fishSauce(1), sugar(1, 'tsp'), LIME],
    steps: [['ដាំទឹកឱ្យពុះ ដាក់ស្លឹកគ្រៃដំ ខ្ទឹមស និងសាច់មាន់ រំងាស់ 20 នាទី។', 'Boil the water, add the smashed lemongrass, garlic and chicken, and simmer for 20 minutes.'], ['លាយប្រហុកជាមួយទឹកស៊ុបបន្តិច រួចច្រោះដាក់ចូល។', 'Mix the prahok with a little of the broth and strain it into the pot.'],
      ['ដាក់ត្រប់ ខ្ទឹមបារាំង ទឹកត្រី និងស្ករ ស្ងោរ 10 នាទី រហូតដល់សាច់ឆ្អិនល្អ។', 'Add the eggplants, onion, fish sauce and sugar and cook for 10 minutes, until the chicken is cooked through.'], ['បិទភ្លើង ដាក់ទឹកក្រូចឆ្មារ និងម្រះព្រៅ។', 'Turn off the heat and add the lime juice and basil.']] },
  { km: 'ជ្រក់ត្រីងៀត', en: 'Dried fish and green mango soup', category: 'soup', tags: ['chruok trey ngeat', 'dried fish'], spicy: 0, prep: 15, cook: 20,
    about: ['ស៊ុបរសជូរស្វាយខ្ចី មានត្រីងៀតអាំង និងពងទាស្ងោរ។', 'A sour green mango soup with grilled dried fish and boiled duck eggs.'],
    rows: [['ត្រីងៀត', 'Dried fish', 200, 'g'], ['ពងទា', 'Duck egg', 3, 'piece'], ['ស្វាយខ្ចី', 'Green mango', 1, 'piece', 'ហាន់សសៃ', 'shredded'], ['ជីរជ្រក់', 'Chi chruok (herb for sour soup)', 1, 'bunch'], GREEN, water(0.8), sugar(1, 'tbsp')],
    steps: [['ស្ងោរពងទា 10 នាទី បកសំបក រួចកាត់ជាចំណិត។', 'Boil the eggs for 10 minutes, peel and slice them.'], ['អាំងត្រីងៀតឱ្យឆ្អិនល្អ រួចហែកជាដុំ។', 'Grill the dried fish until cooked through, then break it into pieces.'],
      ['ដាំទឹកឱ្យពុះ ដាក់ត្រី និងស្ករ ស្ងោរ 5 នាទី។', 'Boil the water, add the fish and sugar, and cook for 5 minutes.'], ['ដាក់ស្វាយខ្ចីហាន់សសៃ ពង ជីរ និងស្លឹកខ្ទឹម។', 'Add the shredded mango, eggs, herbs and spring onion.']],
    tip: ['ត្រីងៀតប្រៃស្រាប់ ដូច្នេះភ្លក់មុននឹងដាក់អំបិល ឬទឹកត្រីបន្ថែម។', 'Dried fish is already salty, so taste before adding any salt or fish sauce.'] },
  { km: 'តុងយ៉ាំ', en: 'Tom yum chicken soup', category: 'soup', tags: ['tom yam', 'spicy'], spicy: 2, prep: 15, cook: 35,
    about: ['ស៊ុបមាន់រសជូរហឹរ មានផ្សិតចំបើង ស្លឹកគ្រៃ និងស្លឹកក្រូចសើច។', 'Hot and sour chicken soup with straw mushrooms, lemongrass and kaffir lime leaves.'],
    rows: [chicken(600), ['ដុំតុងយ៉ាំ', 'Tom yum cube', 1, 'piece'], ['ផ្សិតចំបើង', 'Straw mushrooms', 200, 'g'], ONION, ['ប៉េងប៉ោះ', 'Tomato', 2, 'piece', 'ពុះជាបួន', 'quartered'], LIME, ['ស្លឹកក្រូចសើច', 'Kaffir lime leaves', 4, 'leaf'], lemongrass(2), ['ខ្ទឹមសរំលីង', 'Toasted garlic', 1, 'tbsp'], water(1.2), fishSauce(1), sugar(1, 'tsp')],
    steps: [['ដាំទឹកឱ្យពុះ ដាក់ស្លឹកគ្រៃដំ ស្លឹកក្រូចសើច និងសាច់មាន់ រំងាស់ 25 នាទី រហូតដល់ឆ្អិនល្អ។', 'Boil the water, add the smashed lemongrass, lime leaves and chicken, and simmer for 25 minutes, until cooked through.'], ['ដាក់ដុំតុងយ៉ាំ កូរឱ្យរលាយ។', 'Stir in the tom yum cube until dissolved.'],
      ['ដាក់ផ្សិត ខ្ទឹមបារាំង ប៉េងប៉ោះ ទឹកត្រី និងស្ករ ស្ងោរ 5 នាទី។', 'Add the mushrooms, onion, tomatoes, fish sauce and sugar and cook for 5 minutes.'], ['បិទភ្លើង ដាក់ទឹកក្រូចឆ្មារ និងខ្ទឹមសរំលីង។', 'Turn off the heat and add the lime juice and toasted garlic.']],
    tip: ['ដុំតុងយ៉ាំប្រៃស្រាប់ ដូច្នេះភ្លក់មុននឹងដាក់ទឹកត្រី។', 'The cube is already salty, so taste before adding the fish sauce.'] },
  { km: 'ប្រហុកចំហុយ', en: 'Steamed prahok with pork and egg', category: 'main', tags: ['prahok chamhuy', 'dip'], spicy: 1, prep: 15, cook: 25,
    about: ['ប្រហុកចំហុយជាមួយសាច់ជ្រូកចិញ្ច្រាំ និងពងទា ញ៉ាំជាមួយបន្លែអន្លក់។', 'Fermented fish steamed with minced pork and duck eggs, eaten with raw vegetables.'],
    rows: [['សាច់ជ្រូកចិញ្ច្រាំ', 'Minced pork', 250, 'g'], ['ពងទា', 'Duck egg', 3, 'piece'], prahok(2), CHILLI, GREEN, ['ខ្ទឹមស', 'Garlic', 3, 'clove'], ['ក្រូចឆ្មារ', 'Lime', 1, 'piece'], ['បន្លែអន្លក់', 'Raw vegetables for dipping', null, null], sugar(1, 'tsp')],
    steps: [['ចិញ្ច្រាំប្រហុក និងខ្ទឹមសឱ្យម៉ត់។', 'Finely chop the prahok and garlic.'], ['លាយប្រហុក ខ្ទឹមស សាច់ ពង និងស្ករឱ្យសព្វ រួចដាក់ក្នុងចាន។', 'Mix the prahok, garlic, pork, eggs and sugar well and put the mixture in a bowl.'],
      ['រោយម្ទេស និងស្លឹកខ្ទឹម ចំហុយ 25 នាទី រហូតដល់កណ្ដាលឆ្អិនល្អ។', 'Top with the chilli and spring onion and steam for 25 minutes, until cooked through in the middle.'], ['ញ៉ាំជាមួយបន្លែអន្លក់ និងក្រូចឆ្មារ។', 'Serve with the raw vegetables and lime.']],
    tip: ['ចានរាក់ឆ្អិនលឿនជាងចានជ្រៅ។ បើកណ្ដាលនៅទន់ ឬក្រហម ចំហុយបន្ថែម 5 នាទី។', 'A shallow bowl cooks faster than a deep one. If the middle is still soft or pink, steam for 5 more minutes.'] },
];

export const MENU_SOUR_SOUP_RECORDS: ImportRecordInput[] = DISHES.map((d) => ({
  rowRef: d.en,
  food: { nameKm: d.km, nameEn: d.en, descriptionKm: d.about[0], descriptionEn: d.about[1], categorySlug: d.category, mealTypes: ['lunch', 'dinner'], spiciness: d.spicy, tags: d.tags, isSample: false },
  category: { slug: d.category, nameKm: CATEGORIES[d.category][0], nameEn: CATEGORIES[d.category][1] },
  recipe: {
    nameKm: '', nameEn: '', prepMinutes: d.prep, cookMinutes: d.cook, servings: 4, difficulty: 'easy', tipsKm: d.tip?.[0], tipsEn: d.tip?.[1], source: MENU_SOURCE,
    ingredients: d.rows.map(([ingredientKm, ingredientEn, quantity, unit, noteKm, noteEn]) => ({ ingredientKm, ingredientEn, quantity, unit, noteKm, noteEn })),
    steps: d.steps.map(([textKm, textEn]) => ({ textKm, textEn })),
  },
}));
