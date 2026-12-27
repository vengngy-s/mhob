export const MEALS = ['breakfast', 'lunch', 'snack', 'dinner'] as const;
export type Meal = (typeof MEALS)[number];

export const TIME_ZONE = 'Asia/Phnom_Penh';

const hourFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: TIME_ZONE });

export function phnomPenhHour(date: Date): number {
  return Number(hourFormat.format(date));
}

/** Null between 22:00 and 05:00, when the visitor picks a meal. */
export function mealAt(date: Date): Meal | null {
  const h = phnomPenhHour(date);
  if (h >= 5 && h < 10) return 'breakfast';
  if (h >= 10 && h < 14) return 'lunch';
  if (h >= 14 && h < 17) return 'snack';
  if (h >= 17 && h < 22) return 'dinner';
  return null;
}
