import { MEALS, type Meal } from '../../shared/meals';
import type { FoodCard } from '../../shared/types';
import { deviceStore } from './device';

/** What the plan shows for a dish, kept here so the plan opens with no signal. */
export type PlanDish = Pick<FoodCard, 'slug' | 'nameKm' | 'nameEn' | 'category' | 'image' | 'totalMinutes'>;
type Day = Partial<Record<Meal, PlanDish[]>>;
interface Plan { people: number; meals: Meal[]; days: Record<string, Day> }

export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Today and the six days after it. */
export function nextDays(from = new Date()): Date[] {
  return Array.from({ length: 7 }, (_, i) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + i));
}

const isDish = (d: any): d is PlanDish => typeof d?.slug === 'string' && typeof d.nameKm === 'string' && typeof d.nameEn === 'string';
const toDish = ({ slug, nameKm, nameEn, category, image, totalMinutes }: PlanDish): PlanDish => ({ slug, nameKm, nameEn, category, image, totalMinutes });

const store = deviceStore<Plan>('mhob-plan', (v) => {
  const today = dayKey(new Date());
  const days: Plan['days'] = {};
  // Days that have passed are dropped.
  for (const [date, day] of Object.entries<any>(v?.days ?? {})) {
    if (date < today) continue;
    days[date] = {};
    for (const m of MEALS) if (Array.isArray(day?.[m])) days[date][m] = day[m].filter(isDish);
  }
  const meals = MEALS.filter((m) => Array.isArray(v?.meals) && v.meals.includes(m));
  return { people: v?.people >= 1 && v.people <= 50 ? v.people : 4, meals: meals.length ? meals : ['lunch', 'dinner'], days };
});
export const usePlan = store.use;

export const setPeople = (people: number) => store.set({ ...store.get(), people });
export function toggleMeal(meal: Meal) {
  const plan = store.get();
  const meals = MEALS.filter((m) => (m === meal ? !plan.meals.includes(m) : plan.meals.includes(m)));
  if (meals.length) store.set({ ...plan, meals });
}
/** Puts new dishes in several meals at once. */
export function setMeals(changes: Array<{ date: string; meal: Meal; dishes: PlanDish[] }>) {
  const plan = store.get();
  const days = { ...plan.days };
  for (const { date, meal, dishes } of changes) days[date] = { ...days[date], [meal]: dishes.map(toDish) };
  store.set({ ...plan, days });
}
export const clearPlan = () => store.set({ ...store.get(), days: {} });
