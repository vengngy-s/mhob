import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Meal } from '../../shared/meals';
import type { Difficulty } from '../../shared/types';

export type Lang = 'km' | 'en';

const strings = {
  home: ['ទំព័រដើម', 'Home'],
  library: ['ម្ហូបទាំងអស់', 'All dishes'],
  today: ['ថ្ងៃនេះញ៉ាំអី?', 'What to eat today'],
  todayTitle: ['ថ្ងៃនេះញ៉ាំអី?', 'What should we eat today?'],
  search: ['ស្វែងរក', 'Search'],
  searchHint: ['ឈ្មោះម្ហូបជាខ្មែរ ឬអង់គ្លេស', 'Dish name in Khmer or English'],
  categories: ['ប្រភេទម្ហូប', 'Browse by type'],
  recent: ['ទើបបន្ថែមថ្មី', 'Recently added'],
  featured: ['ម្ហូបពេញនិយម', 'Khmer favourites'],
  seeAll: ['មើលម្ហូបទាំងអស់', 'See all dishes'],
  pickMeal: ['ជ្រើសរើសពេលអាហារ', 'Choose a meal'],
  lateNight: ['យប់ជ្រៅហើយ។ ចង់រៀបចំអាហារពេលណា?', 'It’s late. Which meal are you planning?'],
  otherIdeas: ['មុខផ្សេងទៀត', 'Show others'],
  surprise: ['ជ្រើសរើសឱ្យខ្ញុំ', 'Surprise me'],
  anyTime: ['រយៈពេលណាក៏បាន', 'Any cooking time'],
  allCategories: ['គ្រប់ប្រភេទ', 'All types'],
  allMeals: ['គ្រប់ពេលអាហារ', 'All meals'],
  allIngredients: ['គ្រប់គ្រឿងផ្សំ', 'Any ingredient'],
  type: ['ប្រភេទ', 'Type'],
  meal: ['ពេលអាហារ', 'Meal'],
  ingredient: ['គ្រឿងផ្សំ', 'Ingredient'],
  time: ['រយៈពេល', 'Time'],
  clear: ['លុបតម្រង', 'Clear filters'],
  none: ['រកមិនឃើញម្ហូបនេះទេ', 'No dishes match'],
  noneHelp: ['សាកពាក្យផ្សេង ឬលុបតម្រងខ្លះចេញ។', 'Try another word, or clear some filters.'],
  noneToday: ['គ្មានម្ហូបសមនឹងជម្រើសនេះទេ។ សាកបន្ថែមរយៈពេលចម្អិន។', 'Nothing fits these choices. Try allowing more cooking time.'],
  emptyLibrary: ['មិនទាន់មានម្ហូបនៅឡើយទេ។', 'There are no dishes here yet.'],
  more: ['បង្ហាញបន្ថែម', 'Show more'],
  prep: ['រៀបចំ', 'Prep'],
  cook: ['ចម្អិន', 'Cook'],
  total: ['សរុប', 'Total'],
  level: ['កម្រិត', 'Level'],
  ingredients: ['គ្រឿងផ្សំ', 'Ingredients'],
  steps: ['វិធីធ្វើ', 'Method'],
  tips: ['គន្លឹះ', 'Tip'],
  servings: ['នាក់', 'servings'],
  fewer: ['បន្ថយចំនួនអ្នកញ៉ាំ', 'Fewer servings'],
  moreServings: ['បន្ថែមចំនួនអ្នកញ៉ាំ', 'More servings'],
  toTaste: ['តាមចំណូលចិត្ត', 'to taste'],
  or: ['ឬប្រើ', 'or'],
  related: ['ម្ហូបស្រដៀងគ្នា', 'You might also like'],
  versions: ['រូបមន្ត', 'Recipe'],
  version: ['រូបមន្តទី', 'Recipe'],
  source: ['ប្រភព', 'Source'],
  region: ['តំបន់', 'Region'],
  spice: ['ភាពហឹរ', 'Heat'],
  photo: ['រូបថត', 'Photo'],
  photoAt: ['មើលម្ហូបនេះនៅ', 'See this dish on'],
  photoBy: ['ដោយ', 'By'],
  drawing: ['រូបគំនូរ មិនមែនរូបថតពិត', 'Illustration, not a photo of the dish'],
  sample: ['គំរូ', 'Sample'],
  sampleNote: ['នេះជារូបមន្តគំរូ។ បរិមាណ និងវិធីធ្វើមិនទាន់បានពិនិត្យដោយចុងភៅខ្មែរនៅឡើយទេ។', 'This is a sample recipe. A Khmer cook has not checked the amounts or steps yet.'],
  share: ['ចែករំលែក', 'Share'],
  copied: ['បានចម្លងតំណ', 'Link copied'],
  notFound: ['រកមិនឃើញទំព័រនេះទេ', 'This page doesn’t exist'],
  dishNotFound: ['ម្ហូបនេះមិនមានក្នុងបញ្ជីទេ', 'This dish isn’t in the library'],
  loadError: ['មិនអាចផ្ទុកទិន្នន័យបានទេ។ ពិនិត្យអ៊ីនធឺណិត រួចសាកម្ដងទៀត។', 'This didn’t load. Check your connection and try again.'],
  retry: ['សាកម្ដងទៀត', 'Try again'],
  loading: ['កំពុងផ្ទុក', 'Loading'],
  footer: ['រូបមន្តម្ហូបខ្មែរ សម្រាប់ចម្អិន និងរក្សាទុកជូនអ្នកជំនាន់ក្រោយ។', 'Khmer recipes to cook today and keep for the next generation.'],
  save: ['រក្សាទុក', 'Save'],
  savedDone: ['បានរក្សាទុក', 'Saved'],
  saved: ['ម្ហូបរក្សាទុក', 'Saved dishes'],
  noSaved: ['មិនទាន់មានម្ហូបរក្សាទុកទេ', 'No saved dishes yet'],
  noSavedHelp: ['ចុចបេះដូងលើម្ហូបណាមួយ ដើម្បីរក្សាទុកនៅទីនេះ។', 'Press the heart on any dish to keep it here.'],
  signIn: ['ចូលគណនី', 'Sign in'],
  signInTitle: ['ចូលគណនីដើម្បីរក្សាទុកម្ហូប', 'Sign in to save dishes'],
  signInWhy: ['អ្នកអាចរក្សាទុកម្ហូប និងដាក់ផ្កាយ ហើយមើលវាវិញនៅលើទូរសព្ទ ឬកុំព្យូទ័រណាក៏បាន។', 'You can save dishes and give stars, and find them again on any phone or computer.'],
  signInGoogle: ['បន្តជាមួយ Google', 'Continue with Google'],
  signInFailed: ['ចូលគណនីមិនបានទេ។ សូមសាកម្ដងទៀត។', 'Sign-in didn’t work. Please try again.'],
  notNow: ['ពេលក្រោយ', 'Not now'],
  signOut: ['ចាកចេញ', 'Sign out'],
  account: ['គណនីរបស់អ្នក', 'Your account'],
  deleteAccount: ['លុបគណនី', 'Delete account'],
  deleteAsk: ['លុបគណនីនេះមែនទេ? ម្ហូបរក្សាទុក និងការវាយតម្លៃរបស់អ្នកនឹងបាត់ ហើយយកមកវិញមិនបានទេ។', 'Delete this account? Your saved dishes and ratings will be gone, and this can’t be undone.'],
  deleteYes: ['បាទ/ចាស លុបគណនី', 'Yes, delete it'],
  deleteNo: ['ទេ រក្សាទុកគណនី', 'No, keep it'],
  saveFailed: ['រក្សាទុកមិនបានទេ។ ពិនិត្យអ៊ីនធឺណិត រួចសាកម្ដងទៀត។', 'That wasn’t saved. Check your connection and try again.'],
  rateThis: ['អ្នកធ្វើម្ហូបនេះហើយឬនៅ? ដាក់ផ្កាយ', 'Cooked this? Give it stars'],
  yourRating: ['ផ្កាយដែលអ្នកដាក់', 'Your rating'],
  noRatings: ['មិនទាន់មានអ្នកវាយតម្លៃ', 'No ratings yet'],
  removeRating: ['ដកផ្កាយចេញ', 'Remove my rating'],
  average: ['មធ្យមភាគផ្កាយ', 'Average rating'],
  privacy: ['ឯកជនភាព', 'Privacy'],
  privacyShort: ['យើងរក្សាទុកឈ្មោះ អ៊ីមែល និងតំណរូបប្រវត្តិរូបរបស់អ្នក ជាមួយម្ហូប និងផ្កាយដែលអ្នកដាក់។', 'We keep your name, email and profile picture link, with the dishes and stars you add.'],
  list: ['បញ្ជីទិញឥវ៉ាន់', 'Shopping list'],
  addToList: ['ដាក់ក្នុងបញ្ជីទិញឥវ៉ាន់', 'Add to shopping list'],
  changeInList: ['ប្ដូរក្នុងបញ្ជីជា', 'Change the list to'],
  inList: ['មានក្នុងបញ្ជីទិញឥវ៉ាន់', 'In your shopping list'],
  listDishes: ['ម្ហូបដែលចង់ធ្វើ', 'Dishes to cook'],
  addDishes: ['បន្ថែមម្ហូបទៀត', 'Add more dishes'],
  toBuy: ['ត្រូវទិញ', 'To buy'],
  atHome: ['មើលនៅផ្ទះសិន ប្រហែលមានហើយ', 'Check at home first'],
  remove: ['ដកចេញ', 'Remove'],
  sendList: ['ផ្ញើបញ្ជី', 'Send list'],
  copyList: ['ចម្លងបញ្ជី', 'Copy list'],
  listHere: ['បញ្ជីនេះរក្សាទុកតែក្នុងឧបករណ៍នេះប៉ុណ្ណោះ។', 'This list is kept only on this device.'],
  noList: ['បញ្ជីទិញឥវ៉ាន់នៅទទេ', 'Your shopping list is empty'],
  noListHelp: ['បើកម្ហូបណាមួយ រួចចុច “ដាក់ក្នុងបញ្ជីទិញឥវ៉ាន់”។ គ្រឿងផ្សំពីម្ហូបទាំងអស់នឹងបូកបញ្ចូលគ្នានៅទីនេះ។', 'Open a dish and press “Add to shopping list”. The ingredients of all your dishes are added up here.'],
  clearList: ['សម្អាតបញ្ជី', 'Clear list'],
  clearAsk: ['ដកម្ហូប និងគ្រឿងផ្សំទាំងអស់ចេញពីបញ្ជីមែនទេ?', 'Take every dish and ingredient off the list?'],
  clearYes: ['បាទ/ចាស សម្អាត', 'Yes, clear it'],
  clearNo: ['ទេ ទុកសិន', 'No, keep it'],
  textCopied: ['បានចម្លង', 'Copied'],
  close: ['បិទ', 'Close'],
  install: ['ដំឡើងកម្មវិធី', 'Install app'],
  installTitle: ['ដាក់ Mhob លើទូរសព្ទ', 'Put Mhob on your phone'],
  installWhy: ['បើកបានលឿនដូចកម្មវិធី។ បញ្ជីទិញឥវ៉ាន់ និងរូបមន្តដែលធ្លាប់បើក អាចមើលបានពេលគ្មានអ៊ីនធឺណិត។', 'It opens like an app. Your shopping list and recipes you have opened work without internet.'],
  installApple1: ['បើកគេហទំព័រនេះក្នុង Safari រួចចុចប៊ូតុងចែករំលែក (ការ៉េមានសញ្ញាព្រួញឡើងលើ)។ បើមិនឃើញ សូមចុច ••• សិន។', 'Open this site in Safari and tap the Share button (a square with an arrow pointing up). If you don’t see it, tap ••• first.'],
  installApple2: ['អូសចុះក្រោម រួចចុច “Add to Home Screen”។', 'Scroll down and tap “Add to Home Screen”.'],
  installApple3: ['ចុច “Add” នៅខាងលើ។', 'Tap “Add” at the top.'],
  installAndroid1: ['បើកគេហទំព័រនេះក្នុង Chrome រួចចុចចំណុចបី ⋮ នៅខាងលើ។', 'Open this site in Chrome and tap the three dots ⋮ at the top.'],
  installAndroid2: ['ចុច “Install app” ឬ “Add to Home screen”។', 'Tap “Install app” or “Add to Home screen”.'],
  installOutside: ['ការដំឡើងមិនអាចធ្វើបានក្នុង Facebook ឬ Messenger ទេ។ ចុចម៉ឺនុយ (ចំណុចបី) រួចជ្រើសបើកក្នុងកម្មវិធីរុករក។', 'Apps can’t be installed from inside Facebook or Messenger. Tap the menu (three dots) and open this page in your browser.'],
  installOutsideApple: ['ក្នុង Safari ចុចប៊ូតុងចែករំលែក រួច “Add to Home Screen”។', 'In Safari, tap the Share button, then “Add to Home Screen”.'],
  installOutsideAndroid: ['ក្នុង Chrome ចុចចំណុចបី ⋮ រួច “Install app”។', 'In Chrome, tap the three dots ⋮, then “Install app”.'],
  installComputer: ['បើកគេហទំព័រនេះលើទូរសព្ទរបស់អ្នក រួចចុច “ដំឡើងកម្មវិធី”។ លើកុំព្យូទ័រ Chrome ឬ Edge អាចបង្ហាញរូបដំឡើងនៅចុងរបារអាសយដ្ឋាន។', 'Open this site on your phone and tap “Install app”. On a computer, Chrome or Edge may show an install icon at the end of the address bar.'],
  navToday: ['ថ្ងៃនេះញ៉ាំអី?', 'Today'],
  navPlan: ['ផែនការ', 'Meal plan'],
  navSaved: ['រក្សាទុក', 'Saved'],
  plan: ['ផែនការម្ហូបប្រចាំសប្ដាហ៍', 'Weekly meal plan'],
  planHelp: ['រៀបម្ហូបសម្រាប់ 7 ថ្ងៃ រួចដាក់គ្រឿងផ្សំទាំងអស់ក្នុងបញ្ជីទិញឥវ៉ាន់តែម្ដង។', 'Plan the next 7 days, then put all the ingredients on your shopping list at once.'],
  planMeals: ['រៀបសម្រាប់', 'Plan for'],
  planPeople: ['ចំនួនអ្នកញ៉ាំ', 'How many people'],
  suggestPlan: ['ណែនាំម្ហូបពេញមួយសប្ដាហ៍', 'Suggest my week'],
  fillPlan: ['ណែនាំម្ហូបសម្រាប់ពេលដែលនៅទំនេរ', 'Suggest dishes for empty meals'],
  planToList: ['ដាក់ទាំងអស់ក្នុងបញ្ជីទិញឥវ៉ាន់', 'Add all to shopping list'],
  openList: ['បើកបញ្ជី', 'Open the list'],
  sendPlan: ['ផ្ញើផែនការ', 'Send plan'],
  copyPlan: ['ចម្លងផែនការ', 'Copy plan'],
  todayShort: ['ថ្ងៃនេះ', 'Today'],
  tomorrow: ['ថ្ងៃស្អែក', 'Tomorrow'],
  addDish: ['បន្ថែមម្ហូប', 'Add a dish'],
  swapDish: ['ប្ដូរម្ហូប', 'Suggest another'],
  noDishYet: ['មិនទាន់មានម្ហូប', 'Nothing planned'],
  planHere: ['ផែនការនេះរក្សាទុកតែក្នុងឧបករណ៍នេះប៉ុណ្ណោះ។ ថ្ងៃដែលកន្លងផុតនឹងបាត់ដោយខ្លួនឯង។', 'This plan is kept only on this device. Days that have passed disappear by themselves.'],
  clearPlan: ['សម្អាតផែនការ', 'Clear plan'],
  clearPlanAsk: ['ដកម្ហូបទាំងអស់ចេញពីផែនការមែនទេ? បញ្ជីទិញឥវ៉ាន់មិនប្រែប្រួលទេ។', 'Take every dish off the plan? Your shopping list stays as it is.'],
  skip: ['ទៅកាន់មាតិកា', 'Skip to content'],
  onlyIn: ['មានតែជាភាសាអង់គ្លេស', 'Khmer only'],
} satisfies Record<string, [string, string]>;

export type StringKey = keyof typeof strings;

export const MEAL_NAMES: Record<Meal, [string, string]> = {
  breakfast: ['អាហារពេលព្រឹក', 'Breakfast'], lunch: ['អាហារថ្ងៃត្រង់', 'Lunch'],
  snack: ['អាហារសម្រន់', 'Snack'], dinner: ['អាហារពេលល្ងាច', 'Dinner'],
};
export const MEAL_NOW: Record<Meal, [string, string]> = {
  breakfast: ['ព្រឹកនេះញ៉ាំអី?', 'What’s for breakfast?'], lunch: ['ថ្ងៃត្រង់នេះញ៉ាំអី?', 'What’s for lunch?'],
  snack: ['រសៀលនេះញ៉ាំអី?', 'Time for a snack?'], dinner: ['ល្ងាចនេះញ៉ាំអី?', 'What’s for dinner?'],
};
export const LEVELS: Record<Difficulty, [string, string]> = {
  easy: ['ងាយ', 'Easy'], medium: ['មធ្យម', 'Medium'], hard: ['ពិបាក', 'Hard'],
};
export const SPICE: Array<[string, string]> = [['មិនហឹរ', 'Not spicy'], ['ហឹរតិច', 'Mild'], ['ហឹរ', 'Spicy'], ['ហឹរខ្លាំង', 'Very spicy']];

const WEEKDAYS = ['អាទិត្យ', 'ច័ន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍'];
const MONTHS = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];

interface I18n {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: StringKey) => string;
  pair: (p: [string, string]) => string;
  minutes: (n: number) => string;
  /** "4 servings" or "4 នាក់". */
  people: (n: number) => string;
  /** "Monday 28 December". Khmer names are written out because some phones lack them. */
  date: (d: Date) => string;
}

const Context = createContext<I18n>(null!);
export const useI18n = () => useContext(Context);

function savedLang(): Lang {
  try { return localStorage.getItem('mhob-lang') === 'en' ? 'en' : 'km'; } catch { return 'km'; }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(savedLang);
  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem('mhob-lang', lang); } catch { /* private browsing */ }
  }, [lang]);
  const value = useMemo<I18n>(() => {
    const at = lang === 'km' ? 0 : 1;
    return {
      lang, setLang, t: (k) => strings[k][at], pair: (p) => p[at],
      people: (n) => `${n} ${lang === 'en' && n === 1 ? 'serving' : strings.servings[at]}`,
      date: (d) => (lang === 'km' ? `ថ្ងៃ${WEEKDAYS[d.getDay()]} ទី${d.getDate()} ${MONTHS[d.getMonth()]}` : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')),
      minutes: (n) => {
        const h = Math.floor(n / 60);
        const m = n % 60;
        const words = lang === 'km' ? ['ម៉ោង', 'នាទី'] : ['hr', 'min'];
        return [h && `${h} ${words[0]}`, (m || !h) && `${m} ${words[1]}`].filter(Boolean).join(' ');
      },
    };
  }, [lang]);
  return <Context value={value}>{children}</Context>;
}

/** Shows recipe text in the chosen language, or the other one with a small label. */
export function Text({ km, en }: { km: string; en: string }) {
  const { lang, t } = useI18n();
  const wanted = lang === 'km' ? km : en;
  if (wanted) return <>{wanted}</>;
  const other = lang === 'km' ? en : km;
  if (!other) return null;
  return (
    <span lang={lang === 'km' ? 'en' : 'km'}>
      {other} <small lang={lang} className="ml-1 rounded bg-husk px-1.5 py-0.5 font-sans text-xs font-medium text-stem">{t('onlyIn')}</small>
    </span>
  );
}
