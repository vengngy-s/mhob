import { lineKey, type ListDish } from '../../shared/shopping';
import { deviceStore } from './device';

/* The shopping list lives on this device only, so it needs no account. */
const MAX_DISHES = 60;
interface List { dishes: ListDish[]; got: string[] }

const isDish = (d: any): d is ListDish => typeof d?.slug === 'string' && typeof d.recipe === 'string' && d.base > 0 && d.servings > 0 && Array.isArray(d.ingredients);
const store = deviceStore<List>('mhob-list', (v) => (Array.isArray(v?.dishes) && Array.isArray(v.got) ? { dishes: v.dishes.filter(isDish), got: v.got } : { dishes: [], got: [] }));
export const useList = store.use;

/** Adds dishes, or changes the servings of those already there. */
export function putDishes(added: ListDish[]) {
  const list = store.get();
  const dishes = [...list.dishes];
  // Needing more of something means it is no longer all bought.
  const more = new Set<string>();
  for (const dish of added) {
    const at = dishes.findIndex((d) => d.recipe === dish.recipe);
    if (at === -1 || dish.servings > dishes[at].servings) dish.ingredients.forEach((i) => more.add(lineKey(i)));
    if (at === -1) dishes.push(dish); else dishes[at] = dish;
  }
  store.set({ dishes: dishes.slice(-MAX_DISHES), got: list.got.filter((k) => !more.has(k)) });
}
export function removeDish(recipe: string) {
  const list = store.get();
  const dishes = list.dishes.filter((d) => d.recipe !== recipe);
  const left = new Set(dishes.flatMap((d) => d.ingredients.map(lineKey)));
  store.set({ dishes, got: list.got.filter((k) => left.has(k)) });
}
export function setGot(key: string, on: boolean) {
  const list = store.get();
  store.set({ ...list, got: on ? [...list.got, key] : list.got.filter((k) => k !== key) });
}
export const clearList = () => store.set({ dishes: [], got: [] });
