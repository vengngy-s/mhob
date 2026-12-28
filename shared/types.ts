import type { Meal } from './meals';
import type { Unit } from './units';
import type { Reason } from './recommend';
import { freePhotoUrl } from './photos';

export type Difficulty = 'easy' | 'medium' | 'hard';
export type Status = 'draft' | 'published';

export interface Category { slug: string; nameKm: string; nameEn: string; count: number }
export interface IngredientOption { id: string; nameKm: string; nameEn: string }

/** `stars` is the average, or null when nobody has rated the dish. */
export interface Rating { stars: number | null; ratings: number }

/** The signed-in visitor, with the dishes they saved and rated. */
export interface Me {
  user: { name: string; email: string; isAdmin: boolean } | null;
  saved: string[];
  rated: Record<string, number>;
}

export interface FoodCard extends Rating {
  slug: string;
  nameKm: string;
  nameEn: string;
  category: string;
  mealTypes: Meal[];
  totalMinutes: number;
  isFeatured: boolean;
  isSample: boolean;
  image: string | null;
}

export interface FoodList { items: FoodCard[]; total: number; page: number; pageSize: number }

export interface Recipe {
  id: string;
  nameKm: string;
  nameEn: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: Difficulty;
  tipsKm: string;
  tipsEn: string;
  source: string;
  status: Status;
  isDefault: boolean;
  ingredients: Array<{
    ingredientKm: string;
    ingredientEn: string;
    quantity: number | null;
    unit: Unit | null;
    noteKm: string;
    noteEn: string;
    substituteKm: string;
    substituteEn: string;
  }>;
  steps: Array<{ textKm: string; textEn: string }>;
}

export interface FoodImage { id: string; key: string; altText: string; credit: string; isMain: boolean }

export interface FoodDetail extends Rating {
  slug: string;
  nameKm: string;
  nameEn: string;
  descriptionKm: string;
  descriptionEn: string;
  category: { slug: string; nameKm: string; nameEn: string };
  mealTypes: Meal[];
  region: string;
  spiciness: number | null;
  tags: string[];
  isSample: boolean;
  images: FoodImage[];
  photoLink: string;
  photoLinkBy: string;
  recipes: Recipe[];
  related: FoodCard[];
}

export interface TodayResult {
  /** Null outside meal hours when no meal was chosen. */
  meal: Meal | null;
  currentMeal: Meal | null;
  items: Array<FoodCard & { reasons: Reason[] }>;
}

export type ImportOutcome = 'imported' | 'draft' | 'duplicate' | 'review' | 'invalid' | 'failed';
export interface ImportResult { rowRef: string; name: string; outcome: ImportOutcome; message: string }

export const imageUrl = (key: string, size: 'full' | 'thumb' = 'full') => freePhotoUrl(key, size) ?? `/images/${key}/${size}`;
