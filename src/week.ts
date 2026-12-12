// A week of meals, not one day.
//
// The same dish table and the same portion engine as the day suggestion: each day gets
// its own breakfast, snacks, lunch and dinner sized to the day's targets, and each meal
// carries a couple of alternatives so the patient can swap without calling.
import { MEAL_LABELS, MEAL_ORDER, MEAL_TIMES } from './utils';
import type { MealType } from './types';
import { addMacros } from './nutrition';
import { balanceSlot, itemMacros, planLines, slotTargets, suggestSlot, type Candidate, type DayTargets, type SuggestContext } from './suggest';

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

  // Friday is the one day taameya and other fried breakfasts are allowed, so the pools are
  // built twice: the everyday one and the Friday one.
  const poolCache = new Map<string, Candidate[]>();
  const poolFor = (slot: MealType, fried: boolean): Candidate[] => {
    const key = `${slot}:${fried ? 'friday' : 'normal'}`;
    const cached = poolCache.get(key);
    if (cached) return cached;
    const built = suggestSlot(slot, targets, fried ? { ...ctx, allowFried: true } : ctx, 40);
    poolCache.set(key, built);
    return built;
  };

  // How often a combination has already been used: the least used one wins, then the one
  // that fits the target best. That keeps a short list from repeating the same plate.
  // Salt is written only for a patient with high blood pressure.
  const salt = ctx.conditions.includes('hypertension');
  const used = new Map<string, number>();
  const week: WeekDay[] = [];

  for (let index = 0; index < days; index += 1) {
    const isFriday = WEEK_DAYS[index] === 'الجمعة';
    const meals: WeekMeal[] = MEAL_ORDER.map((slot) => {
      const pool = poolFor(slot, isFriday);
      const ordered = [...pool].sort((a, b) => (used.get(keyOf(a)) ?? 0) - (used.get(keyOf(b)) ?? 0) || a.score - b.score);
      const main = ordered[0];
      if (main) used.set(keyOf(main), (used.get(keyOf(main)) ?? 0) + 1);
      const alt = ordered
        .slice(1)
        .filter((candidate) => candidate !== main)
        .slice(0, alternatives)
        .map((candidate) => ({ items: planLines(candidate.items, { salt }), calories: Math.round(candidate.macros.kcal) }));
      for (const candidate of ordered.slice(1, alternatives + 1)) {
        used.set(keyOf(candidate), (used.get(keyOf(candidate)) ?? 0) + 1);
      }
      // The rounded amounts move the meal off its target, so the starchy line is nudged
      // back until the day still adds up.
      const balanced = main ? balanceSlot(main.items, slotTargets(targets, slot)) : [];
      const macros = addMacros(balanced.map(itemMacros));
      return {
        slot,
        name: MEAL_LABELS[slot],
        time: MEAL_TIMES[slot],
        calories: Math.round(macros.kcal),
        items: balanced.length > 0 ? planLines(balanced, { salt }) : [],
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
