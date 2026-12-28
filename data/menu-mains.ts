/**
 * Six main dishes. The dish names and main ingredients come from a daily menu shared by Sean.
 * The menu has no amounts, times or steps, so those were written for Mhob. A home cook checked them, but they are not kitchen-tested yet.
 */
import type { ImportRecordInput } from '../shared/schemas';
import type { Unit } from '../shared/units';
import { MENU_SOURCE } from '../shared/sources';

type Row = [km: string, en: string, quantity: number, unit: Unit, noteKm?: string, noteEn?: string];
type Text = [km: string, en: string];
const CATEGORIES = { main: ['ម្ហូបចម្បង', 'Main dishes'], 'stir-fried': ['ម្ហូបឆា', 'Stir-fried dishes'] } as const;

const garlic = (n: number): Row => ['ខ្ទឹមស', 'Garlic', n, 'clove', 'ចិញ្ច្រាំ', 'finely chopped'];
const fishSauce = (n: number): Row => ['ទឹកត្រី', 'Fish sauce', n, 'tbsp'];
const ONION: Row = ['ស្លឹកខ្ទឹម', 'Spring onion', 2, 'stalk', 'ហាន់ជាកង់', 'cut into short lengths'];
const OIL: Row = ['ប្រេងឆា', 'Cooking oil', 2, 'tbsp'];
const FRY_OIL: Row = ['ប្រេងឆា', 'Cooking oil', 100, 'ml', 'សម្រាប់ចៀន', 'for frying'];
const PEANUTS: Row = ['សណ្ដែកដី', 'Roasted peanuts', 3, 'tbsp', 'បុកបែក', 'crushed'];

interface Dish { km: string; en: string; about: Text; category: keyof typeof CATEGORIES; tags: string[]; spicy: number; cook: number; rows: Row[]; steps: Text[]; tip?: Text }
const DISHES: Dish[] = [
  { km: 'ខ សាច់ជ្រូក', en: 'Braised pork with duck eggs', category: 'main', tags: ['kho', 'khor', 'caramel pork'], spicy: 0, cook: 50,
    about: ['សាច់ជ្រូកបីជាន់ និងពងទារំងាស់ជាមួយស្ករក្រហម ញ៉ាំជាមួយបាយក្ដៅៗ។', 'Pork belly and duck eggs simmered in a dark, sweet and salty gravy, served with hot rice.'],
    rows: [['សាច់ជ្រូកបីជាន់', 'Pork belly', 800, 'g'], ['ពងទា', 'Duck egg', 4, 'piece'], ['ស្ករក្រហម', 'Brown sugar', 3, 'tbsp'], garlic(5), ['ម្រេចខ្មៅ', 'Black pepper', 1, 'tsp', 'កិន', 'ground'], fishSauce(3), ['ទឹក', 'Water', 800, 'ml']],
    steps: [['ស្ងោរពងទា 10 នាទី រួចបកសំបក។ ហាន់សាច់ជាដុំ 3 ស.ម.។', 'Boil the eggs for 10 minutes and peel them. Cut the pork into 3 cm pieces.'], ['រំលាយស្ករលើភ្លើងតិច រហូតដល់ពណ៌ត្នោតចាស់។', 'Melt the sugar over low heat until dark brown.'],
      ['ដាក់ខ្ទឹមស សាច់ ទឹកត្រី និងម្រេច ច្របល់ 5 នាទី។', 'Add the garlic, pork, fish sauce and pepper and stir for 5 minutes.'], ['ចាក់ទឹក ដាក់ពង រំងាស់ភ្លើងតិច 40 នាទី រហូតដល់សាច់ទន់។', 'Add the water and eggs and simmer over low heat for 40 minutes, until the pork is tender.']],
    tip: ['ស្កររលាយក្ដៅខ្លាំង ប្រយ័ត្នខ្ទាតពេលដាក់សាច់។', 'Melted sugar is very hot and can spit, so take care when adding the pork.'] },
  { km: 'ឆាគ្រឿង', en: 'Kroeung stir-fry', category: 'stir-fried', tags: ['cha kroeung', 'lemongrass'], spicy: 1, cook: 15,
    about: ['សាច់មាន់ និងសណ្ដែកកួរឆាជាមួយគ្រឿង ក្រអូបស្លឹកក្រូចសើច។', 'Chicken and long beans in fragrant lemongrass paste, with kaffir lime leaves and peanuts.'],
    rows: [['សាច់មាន់', 'Chicken', 400, 'g', 'ហាន់ស្ដើង', 'thinly sliced'], ['សណ្ដែកកួរ', 'Long beans', 300, 'g', 'កាត់ជាកង់', 'cut into short lengths'], ['គ្រឿង', 'Kroeung (lemongrass paste)', 4, 'tbsp'], ['ម្ទេស', 'Chilli', 1, 'tsp', 'កិន', 'ground'], PEANUTS,
      ['ស្លឹកក្រូចសើច', 'Kaffir lime leaves', 4, 'leaf', 'ហាន់ស្ដើង', 'thinly sliced'], ['ខ្ទឹមសរំលីង', 'Toasted garlic', 1, 'tbsp'], OIL, fishSauce(1.5), ['ស្ករស', 'Sugar', 2, 'tsp']],
    steps: [['ដាំប្រេងឱ្យក្ដៅ ឆាគ្រឿង និងម្ទេសឱ្យក្រអូប។', 'Heat the oil and fry the kroeung and chilli until fragrant.'], ['ដាក់សាច់ ឆា 6 នាទី រហូតដល់ឆ្អិន។', 'Add the chicken and stir-fry for 6 minutes, until cooked through.'],
      ['ដាក់សណ្ដែកកួរ ទឹកត្រី និងស្ករ ឆា 5 នាទី។', 'Add the long beans, fish sauce and sugar and stir-fry for 5 minutes.'], ['ដាក់ស្លឹកក្រូចសើច សណ្ដែកដី និងខ្ទឹមសរំលីង រួចបិទភ្លើង។', 'Add the lime leaves, peanuts and toasted garlic, then turn off the heat.']],
    tip: ['អាចប្រើសាច់គោជំនួសសាច់មាន់បាន។', 'Beef also works in place of chicken.'] },
  { km: 'ឆាជូរអែម', en: 'Sweet and sour stir-fry', category: 'stir-fried', tags: ['cha chou em', 'pineapple'], spicy: 0, cook: 12,
    about: ['ប៉េងប៉ោះ ម្ទេសប្លោក និងម្នាស់ ឆាជាមួយសាច់ជ្រូកចិញ្ច្រាំ រសជូរផ្អែម។', 'Tomato, bell pepper and pineapple with minced pork in a sweet and sour sauce.'],
    rows: [['សាច់ជ្រូកចិញ្ច្រាំ', 'Minced pork', 250, 'g'], ['ប៉េងប៉ោះ', 'Tomato', 2, 'piece'], ['ម្ទេសប្លោក', 'Bell pepper', 1, 'piece'], ['ម្នាស់', 'Pineapple', 200, 'g'], ONION, garlic(4), ['ម្រេចខ្មៅ', 'Black pepper', 0.5, 'tsp', 'កិន', 'ground'], OIL, fishSauce(1.5), ['ស្ករស', 'Sugar', 1, 'tbsp'], ['ទឹកក្រូចឆ្មារ', 'Lime juice', 1, 'tbsp']],
    steps: [['ហាន់ប៉េងប៉ោះ ម្ទេសប្លោក និងម្នាស់ជាដុំល្មម។', 'Cut the tomatoes, bell pepper and pineapple into pieces.'], ['បំពងខ្ទឹមសក្នុងប្រេង រួចដាក់សាច់ ឆា 5 នាទី រហូតដល់ឆ្អិន។', 'Fry the garlic in the oil, add the pork and stir-fry for 5 minutes, until cooked through.'],
      ['ដាក់បន្លែ ម្នាស់ ទឹកត្រី និងស្ករ ឆា 5 នាទី។', 'Add the vegetables, pineapple, fish sauce and sugar and stir-fry for 5 minutes.'], ['ដាក់ទឹកក្រូចឆ្មារ ស្លឹកខ្ទឹម និងម្រេច រួចបិទភ្លើង។', 'Add the lime juice, spring onion and pepper, then turn off the heat.']] },
  { km: 'ឆាមាន់ម្រះព្រៅ', en: 'Chicken with holy basil', category: 'stir-fried', tags: ['cha moan mreah prov', 'spicy'], spicy: 2, cook: 15,
    about: ['សាច់មាន់ឆាហឹរ ក្រអូបម្រះព្រៅ និងស្លឹកគ្រៃ។', 'Spicy chicken stir-fry, fragrant with holy basil and lemongrass.'],
    rows: [['សាច់មាន់', 'Chicken', 500, 'g', 'ហាន់ស្ដើង', 'thinly sliced'], ['ត្រកួន', 'Morning glory', 200, 'g', 'កាត់ជាកង់', 'cut into short lengths'], ['ម្រះព្រៅ', 'Holy basil', 1, 'bunch', 'បេះយកស្លឹក', 'leaves picked'], ['ស្លឹកគ្រៃ', 'Lemongrass', 2, 'stalk', 'គល់', 'lower part'], PEANUTS, ['ម្ទេស', 'Chilli', 3, 'piece'], ['ខ្ទឹមស', 'Garlic', 5, 'clove'], OIL, fishSauce(2), ['ស្ករស', 'Sugar', 1, 'tsp']],
    steps: [['ចិញ្ច្រាំគល់ស្លឹកគ្រៃ ខ្ទឹមស និងម្ទេសឱ្យម៉ត់។', 'Finely chop the lemongrass, garlic and chillies.'], ['ឆាគ្រឿងចិញ្ច្រាំក្នុងប្រេងឱ្យក្រអូប ដាក់សាច់ ឆា 8 នាទី រហូតដល់ឆ្អិន។', 'Fry them in the oil until fragrant, add the chicken and stir-fry for 8 minutes, until cooked through.'],
      ['ដាក់ត្រកួន ទឹកត្រី និងស្ករ ឆា 2 នាទី។', 'Add the morning glory, fish sauce and sugar and stir-fry for 2 minutes.'], ['ដាក់ម្រះព្រៅ និងសណ្ដែកដី ច្របល់ រួចបិទភ្លើង។', 'Stir in the basil and peanuts, then turn off the heat.']] },
  { km: 'ចៀនជួន', en: 'Fried fish with ginger and sweet soybean', category: 'main', tags: ['chien chuon', 'trey chien'], spicy: 0, cook: 25,
    about: ['ត្រីចៀនលឿង ស្រោចទឹកជ្រលក់ខ្ញី និងសៀងផ្អែម។', 'Golden fried fish under a ginger and sweet fermented soybean sauce.'],
    rows: [['ត្រីទាំងមូល', 'Whole fish', 700, 'g', 'សម្អាត', 'cleaned'], ['ខ្ញី', 'Ginger', 100, 'g', 'ហាន់សសៃ', 'finely shredded'], ['សៀងផ្អែម', 'Sweet fermented soybean', 3, 'tbsp'], ONION, garlic(4), FRY_OIL, ['ស្ករស', 'Sugar', 1, 'tsp'], ['ទឹក', 'Water', 100, 'ml']],
    steps: [['ជូតត្រីឱ្យស្ងួត រួចចៀនម្ខាង 6 ទៅ 7 នាទី រហូតដល់លឿង និងឆ្អិនល្អ។', 'Pat the fish dry and fry for 6 to 7 minutes on each side, until golden and cooked through.'], ['ទុកប្រេងបន្តិច បំពងខ្ទឹមស និងខ្ញីហាន់សសៃឱ្យក្រអូប។', 'Leave a little oil in the pan and fry the garlic and shredded ginger until fragrant.'],
      ['ដាក់សៀងផ្អែម ស្ករ និងទឹក រំងាស់ 3 នាទី។', 'Add the soybean, sugar and water and simmer for 3 minutes.'], ['ស្រោចទឹកជ្រលក់លើត្រី រួចរោយស្លឹកខ្ទឹម។', 'Pour the sauce over the fish and top with the spring onion.']],
    tip: ['ត្រីស្ងួតល្អ ប្រេងមិនសូវខ្ទាត ហើយមិនសូវជាប់ខ្ទះ។', 'A dry fish spits less in the oil and sticks less to the pan.'] },
  { km: 'ត្រីចៀនអំពិលទុំ', en: 'Fried fish with tamarind sauce', category: 'main', tags: ['trey chien ampil tum', 'trey chien'], spicy: 0, cook: 25,
    about: ['ត្រីចៀនស្រួយ ស្រោចទឹកអំពិលទុំរសជូរផ្អែម ញ៉ាំជាមួយត្រសក់។', 'Crisp fried fish with a sweet and sour tamarind sauce, served with cucumber.'],
    rows: [['ត្រីទាំងមូល', 'Whole fish', 800, 'g', 'សម្អាត', 'cleaned'], ['អំពិលទុំ', 'Tamarind', 50, 'g'], garlic(5), ONION, ['ត្រសក់', 'Cucumber', 1, 'piece', 'ហាន់', 'sliced'], FRY_OIL, ['ស្ករត្នោត', 'Palm sugar', 2, 'tbsp'], fishSauce(2), ['ទឹក', 'Water', 150, 'ml', 'ក្ដៅ', 'hot']],
    steps: [['ត្រាំអំពិលទុំក្នុងទឹកក្ដៅ រួចច្រោះយកទឹក។', 'Soak the tamarind in the hot water, then strain it.'], ['ជូតត្រីឱ្យស្ងួត រួចចៀនម្ខាង 7 ទៅ 8 នាទី រហូតដល់ស្រួយ និងឆ្អិនល្អ។', 'Pat the fish dry and fry for 7 to 8 minutes on each side, until crisp and cooked through.'],
      ['បំពងខ្ទឹមស ដាក់ទឹកអំពិល ស្ករត្នោត និងទឹកត្រី រំងាស់ឱ្យខាប់។', 'Fry the garlic, add the tamarind water, palm sugar and fish sauce, and simmer until thick.'], ['ស្រោចលើត្រី រោយស្លឹកខ្ទឹម ញ៉ាំជាមួយត្រសក់។', 'Pour over the fish, top with the spring onion and serve with cucumber.']],
    tip: ['អាចប្រើស្វាយខ្ចីជំនួសត្រសក់បាន។', 'Green mango also works in place of cucumber.'] },
];

export const MENU_MAIN_RECORDS: ImportRecordInput[] = DISHES.map((d) => ({
  rowRef: d.en,
  food: { nameKm: d.km, nameEn: d.en, descriptionKm: d.about[0], descriptionEn: d.about[1], categorySlug: d.category, mealTypes: ['lunch', 'dinner'], spiciness: d.spicy, tags: d.tags, isSample: false },
  category: { slug: d.category, nameKm: CATEGORIES[d.category][0], nameEn: CATEGORIES[d.category][1] },
  recipe: {
    nameKm: '', nameEn: '', prepMinutes: 15, cookMinutes: d.cook, servings: 4, difficulty: 'easy', tipsKm: d.tip?.[0], tipsEn: d.tip?.[1], source: MENU_SOURCE,
    ingredients: d.rows.map(([ingredientKm, ingredientEn, quantity, unit, noteKm, noteEn]) => ({ ingredientKm, ingredientEn, quantity, unit, noteKm, noteEn })),
    steps: d.steps.map(([textKm, textEn]) => ({ textKm, textEn })),
  },
}));
