// A week of meals, not one day.
//
// The same dish table and the same portion engine as the day suggestion: each day gets
// its own breakfast, snacks, lunch and dinner sized to the day's targets, and each meal
// carries a couple of alternatives so the patient can swap without calling.
import { MEAL_LABELS, MEAL_ORDER, MEAL_TIMES } from './utils';
import type { MealType } from './types';
import { planLines, slotTargets, suggestSlot, type Candidate, type DayTargets, type SuggestContext } from './suggest';

export const WEEK_DAYS = ['السبت', 'الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة'];

export interface WeekAlternative {
  items: { text: string; grams: number }[];
  calories: number;
}

export interface WeekMeal {
  slot: MealType;
  name: string;
  time: string;
  calories: number;
  items: { text: string; grams: number }[];
  alternatives: WeekAlternative[];
}

export interface WeekDay {
  day: string;
  meals: WeekMeal[];
}

const keyOf = (candidate: Candidate) => candidate.items.map((item) => item.dishId).join('+');

export interface WeekOptions {
  days?: number;
  alternatives?: number;
}

// Seven different days: a dish used on one day is not offered again on another until the
// pool runs out, so the week does not repeat the same plate five times.
export function buildWeek(targets: DayTargets, ctx: SuggestContext, options: WeekOptions = {}): WeekDay[] {
  const days = Math.min(WEEK_DAYS.length, Math.max(1, options.days ?? WEEK_DAYS.length));
  const alternatives = Math.max(0, Math.min(4, options.alternatives ?? 2));

  const pools = {} as Record<MealType, Candidate[]>;
  for (const slot of MEAL_ORDER) pools[slot] = suggestSlot(slot, targets, ctx, 40);

  const used = new Set<string>();
  const week: WeekDay[] = [];

  for (let index = 0; index < days; index += 1) {
    const meals: WeekMeal[] = MEAL_ORDER.map((slot) => {
      const pool = pools[slot];
      const main = pool.find((candidate) => !used.has(keyOf(candidate))) ?? pool[0];
      if (main) used.add(keyOf(main));
      const alt = pool
        .filter((candidate) => candidate !== main && !used.has(keyOf(candidate)))
        .slice(0, alternatives)
        .map((candidate) => ({ items: planLines(candidate.items), calories: Math.round(candidate.macros.kcal) }));
      for (const candidate of pool.filter((entry) => entry !== main).slice(0, alternatives)) used.add(keyOf(candidate));
      return {
        slot,
        name: MEAL_LABELS[slot],
        time: MEAL_TIMES[slot],
        calories: Math.round(main?.macros.kcal ?? 0),
        items: main ? planLines(main.items) : [],
        alternatives: alt,
      };
    });
    week.push({ day: WEEK_DAYS[index], meals });
  }

  return week;
}

// What each day adds up to, so the dietitian can see the week holds the same target.
export function weekDayCalories(day: WeekDay): number {
  return day.meals.reduce((total, meal) => total + meal.calories, 0);
}

export function slotTargetFor(targets: DayTargets, slot: MealType): DayTargets {
  return slotTargets(targets, slot);
}
