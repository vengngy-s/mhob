import type { Meal } from './meals';
import { recommend, type Candidate } from './recommend';

/** The hour each meal is over, as in mealAt. */
const ENDS: Record<Meal, number> = { breakfast: 10, lunch: 14, snack: 17, dinner: 22 };
export const isOver = (meal: Meal, hour: number) => hour >= ENDS[meal];

/** Fine to choose yourself, but not what a family expects to be told to cook for lunch or dinner. */
const SIDE = new Set(['snack', 'dessert', 'drink']);
const isMainMeal = (meal: Meal) => meal === 'lunch' || meal === 'dinner';

/**
 * One dish for each meal, in order. No dish comes twice while there are others left, and meals
 * next to each other get different kinds of dish. Null when nothing suits a meal.
 */
export function suggestPlan(foods: Candidate[], meals: Meal[], used: string[] = [], random: () => number = Math.random): Array<string | null> {
  const taken = new Set(used);
  const kinds = new Map(foods.map((f) => [f.slug, f.category]));
  const plan: Array<string | null> = [];
  for (const meal of meals) {
    const suitable = foods.filter((f) => f.mealTypes.includes(meal) && !(isMainMeal(meal) && SIDE.has(f.category)));
    const near = new Set(plan.slice(-2).map((slug) => slug && kinds.get(slug)));
    // The strictest group that still has a dish in it.
    const pool = [suitable.filter((f) => !taken.has(f.slug) && !near.has(f.category)), suitable.filter((f) => !taken.has(f.slug)), suitable].find((p) => p.length);
    // Choosing among the best dozen keeps one week from looking like the next.
    const best = pool ? recommend(pool, { meal, count: 12, random }) : [];
    const pick = best[Math.floor(random() * best.length)]?.slug ?? null;
    if (pick) taken.add(pick);
    plan.push(pick);
  }
  return plan;
}
