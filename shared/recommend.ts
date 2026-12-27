import type { Meal } from './meals';

/**
 * Rule-based recommendations. This file knows nothing about the database or the
 * web page. Later phases add factors (favorites, history, ingredients at home)
 * by extending Candidate, WEIGHTS and scoreFood.
 */
export interface Candidate {
  slug: string;
  category: string;
  mealTypes: Meal[];
  totalMinutes: number;
  isFeatured: boolean;
}

export interface RecommendContext {
  meal: Meal;
  maxMinutes?: number;
  /** Dishes already shown on this device, newest first. */
  recent?: string[];
  count?: number;
  /** Ignore scores and pick any suitable dish. */
  surprise?: boolean;
  random?: () => number;
}

export type Reason =
  | { code: 'meal'; meal: Meal }
  | { code: 'quick'; minutes: number }
  | { code: 'withinLimit'; minutes: number }
  | { code: 'slow'; minutes: number }
  | { code: 'notRecent' }
  | { code: 'featured' }
  | { code: 'surprise' };

export interface Recommendation {
  slug: string;
  score: number;
  reasons: Reason[];
}

export const WEIGHTS = { mealFit: 0.35, time: 0.25, fresh: 0.2, featured: 0.05, chance: 0.15 };

/** Minutes that feel comfortable for each meal. Longer dishes score lower. */
const COMFORTABLE: Record<Meal, number> = { breakfast: 40, lunch: 50, snack: 35, dinner: 70 };
const QUICK = 30;

function scoreFood(food: Candidate, ctx: RecommendContext, random: () => number): number {
  // A dish made for one meal suits it better than a dish served all day.
  const mealFit = 1 / Math.sqrt(food.mealTypes.length);
  const comfortable = COMFORTABLE[ctx.meal];
  const time = food.totalMinutes <= comfortable ? 1 : comfortable / food.totalMinutes;
  const seenAt = ctx.recent?.indexOf(food.slug) ?? -1;
  const fresh = seenAt === -1 ? 1 : Math.min(0.9, seenAt / 12);
  return (
    WEIGHTS.mealFit * mealFit +
    WEIGHTS.time * time +
    WEIGHTS.fresh * fresh +
    WEIGHTS.featured * (food.isFeatured ? 1 : 0) +
    WEIGHTS.chance * random()
  );
}

function explain(food: Candidate, ctx: RecommendContext): Reason[] {
  const reasons: Reason[] = [];
  if (ctx.surprise) reasons.push({ code: 'surprise' });
  reasons.push({ code: 'meal', meal: ctx.meal });
  if (food.totalMinutes <= QUICK) reasons.push({ code: 'quick', minutes: food.totalMinutes });
  else if (ctx.maxMinutes) reasons.push({ code: 'withinLimit', minutes: ctx.maxMinutes });
  else if (food.totalMinutes > COMFORTABLE[ctx.meal]) reasons.push({ code: 'slow', minutes: food.totalMinutes });
  if (food.isFeatured) reasons.push({ code: 'featured' });
  if (ctx.recent?.length && !ctx.recent.includes(food.slug)) reasons.push({ code: 'notRecent' });
  return reasons;
}

export function recommend(foods: Candidate[], ctx: RecommendContext): Recommendation[] {
  const random = ctx.random ?? Math.random;
  const count = ctx.count ?? 3;
  const suitable = foods.filter(
    (f) => f.mealTypes.includes(ctx.meal) && (!ctx.maxMinutes || f.totalMinutes <= ctx.maxMinutes),
  );
  // Leave out recently shown dishes, unless that would leave too few.
  const unseen = suitable.filter((f) => !ctx.recent?.includes(f.slug));
  const pool = unseen.length >= count ? unseen : suitable;

  const ranked = pool
    .map((food) => ({ food, score: ctx.surprise ? random() : scoreFood(food, ctx, random) }))
    .sort((a, b) => b.score - a.score);

  // Prefer one dish per category, then fill any gaps with the next best.
  const picked: typeof ranked = [];
  const categories = new Set<string>();
  for (const item of ranked) {
    if (picked.length === count) break;
    if (categories.has(item.food.category)) continue;
    categories.add(item.food.category);
    picked.push(item);
  }
  for (const item of ranked) {
    if (picked.length === count) break;
    if (!picked.includes(item)) picked.push(item);
  }
  return picked.map(({ food, score }) => ({
    slug: food.slug,
    score: Math.round(score * 1000) / 1000,
    reasons: explain(food, ctx),
  }));
}
