import type { PlanDish } from '../lib/plan';
import { BowlArt, clothFor } from './BowlArt';
import { cloth, DishPhoto } from './ui';

/** A small square picture for rows. */
export function DishThumb({ dish }: { dish: Pick<PlanDish, 'slug' | 'category' | 'image'> }) {
  return (
    <span className="krama krama-soft block size-14 shrink-0 overflow-hidden rounded-lg" style={cloth(clothFor(dish.category))}>
      <DishPhoto src={dish.image} lazy className="size-full object-cover"><BowlArt slug={dish.slug} category={dish.category} className="size-full p-[9%]" /></DishPhoto>
    </span>
  );
}
