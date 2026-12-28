import { useSyncExternalStore } from 'react';
import { lineKey, type ListDish } from '../../shared/shopping';

/* The shopping list lives on this device only, so it needs no account. */
const KEY = 'mhob-list';
export const MAX_DISHES = 30;
interface List { dishes: ListDish[]; got: string[] }
const EMPTY: List = { dishes: [], got: [] };

const isDish = (d: any): d is ListDish => typeof d?.slug === 'string' && typeof d.recipe === 'string' && d.base > 0 && d.servings > 0 && Array.isArray(d.ingredients);
function read(): List {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return Array.isArray(v?.dishes) && Array.isArray(v.got) ? { dishes: v.dishes.filter(isDish), got: v.got } : EMPTY;
  } catch { return EMPTY; }
}

let list = read();
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());
function write(next: List) {
  list = next;
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private browsing: kept until the page closes */ }
  tell();
}
// Another tab changed the list.
addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) { list = read(); tell(); } });

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useList = () => useSyncExternalStore(subscribe, () => list);

/** Adds the dish, or changes its servings when it is already there. */
export function putDish(dish: ListDish) {
  const before = list.dishes.find((d) => d.recipe === dish.recipe);
  // Needing more of something means it is no longer all bought.
  const more = !before || dish.servings > before.servings ? new Set(dish.ingredients.map(lineKey)) : null;
  write({
    dishes: before ? list.dishes.map((d) => (d === before ? dish : d)) : [...list.dishes, dish].slice(-MAX_DISHES),
    got: more ? list.got.filter((k) => !more.has(k)) : list.got,
  });
}
export function removeDish(recipe: string) {
  const dishes = list.dishes.filter((d) => d.recipe !== recipe);
  const left = new Set(dishes.flatMap((d) => d.ingredients.map(lineKey)));
  write({ dishes, got: list.got.filter((k) => left.has(k)) });
}
export const setGot = (key: string, on: boolean) => write({ ...list, got: on ? [...list.got, key] : list.got.filter((k) => k !== key) });
export const clearList = () => write(EMPTY);
