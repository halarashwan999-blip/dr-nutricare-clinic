// Meal suggestions: pick Egyptian dishes and size the portions so the day lands on
// the calorie and macro targets the calculator produced.
import type { ConditionId, MealType } from './types';
import { DISHES, type Dish, type DishItem, type DishSlot } from './data/dishes';
import { amountStep, chickenLabel, formatHousehold, oilLabel, oilSpoons, parseMeasure, roundAmount } from './measures';
import { FOOD_BY_ID } from './data/foods';
import { type DietPattern, type Macros, addMacros } from './nutrition';
import { dishInSeason, type Season } from './seasons';
import { MEAL_ORDER, MEAL_SHARES } from './utils';

export interface SuggestionItem {
  dishId: string;
  multiplier: number;
  // True when the day's oil allowance was already spent, so this dish is built
  // without its oil line.
  noOil?: boolean;
  // Grams the dietitian set for a single ingredient, keyed by food id. A line she
  // edited keeps her number instead of following the dish multiplier.
  overrides?: Record<string, number>;
}

// One ingredient of a dish, as the dietitian reads it: a household amount and the grams
// behind it. gramsPerUnit comes from the reviewed recipe row, so 1 كوب is that row's cup.
export interface MealLine {
  foodId: string;
  name: string;
  grams: number;
  amount: number;
  unit: string;
  gramsPerUnit: number;
}

function ingredientGrams(item: SuggestionItem, ingredient: DishItem): number {
  const override = item.overrides?.[ingredient.food];
  return override != null ? override : ingredient.grams * item.multiplier;
}

export interface SlotSuggestion {
  slot: MealType;
  items: SuggestionItem[];
  macros: Macros;
}

export interface SuggestContext {
  pattern: DietPattern;
  conditions: ConditionId[];
  // When set, only dishes whose produce is in season are offered.
  season?: Season;
  // Fried food is a Friday breakfast only; every other day it stays out.
  allowFried?: boolean;
}

export interface DayTargets {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

const SLOT_KIND: Record<MealType, DishSlot> = {
  breakfast: 'breakfast',
  snack_am: 'snack',
  lunch: 'lunch',
  snack_pm: 'snack',
  dinner: 'dinner',
};

// Added fats share one daily allowance: oil, ghee, tahini, peanut butter.
const OIL_FOODS = new Set(
  Object.values(FOOD_BY_ID)
    .filter((food) => ['زيت زيتون', 'زيت ذرة', 'سمنة', 'طحينة', 'زبدة فول سوداني'].includes(food.ar))
    .map((food) => food.id),
);

export function isOilFood(foodId: string): boolean {
  return OIL_FOODS.has(foodId);
}

export function dishOilGrams(dish: Dish, multiplier = 1): number {
  return dish.items
    .filter((item) => isOilFood(item.food))
    .reduce((total, item) => total + item.grams * multiplier, 0);
}

export function dishPerPortion(dish: Dish, skipOil = false): Macros {
  return addMacros(dish.items.filter((item) => !(skipOil && isOilFood(item.food))).map((item) => {
    const food = FOOD_BY_ID[item.food];
    const factor = item.grams / 100;
    return {
      kcal: food.kcal * factor,
      protein: food.protein * factor,
      carbs: food.carbs * factor,
      fat: food.fat * factor,
      fiber: food.fiber * factor,
      sodium: food.sodium * factor,
      potassium: food.potassium * factor,
    };
  }));
}

export function dishMacros(dish: Dish, multiplier = 1, skipOil = false, overrides?: Record<string, number>): Macros {
  if (overrides && Object.keys(overrides).length > 0) {
    return addMacros(dish.items.filter((item) => !(skipOil && isOilFood(item.food))).map((item) => {
      const food = FOOD_BY_ID[item.food];
      const factor = ingredientGrams({ dishId: dish.id, multiplier, overrides }, item) / 100;
      return {
        kcal: food.kcal * factor,
        protein: food.protein * factor,
        carbs: food.carbs * factor,
        fat: food.fat * factor,
        fiber: food.fiber * factor,
        sodium: food.sodium * factor,
        potassium: food.potassium * factor,
      };
    }));
  }
  const per = dishPerPortion(dish, skipOil);
  return {
    kcal: per.kcal * multiplier,
    protein: per.protein * multiplier,
    carbs: per.carbs * multiplier,
    fat: per.fat * multiplier,
    fiber: (per.fiber ?? 0) * multiplier,
    sodium: (per.sodium ?? 0) * multiplier,
    potassium: (per.potassium ?? 0) * multiplier,
  };
}

export function dishGrams(dish: Dish, multiplier = 1, skipOil = false, overrides?: Record<string, number>): number {
  return Math.round(dish.items
    .filter((item) => !(skipOil && isOilFood(item.food)))
    .reduce((total, item) => total + ingredientGrams({ dishId: dish.id, multiplier, overrides }, item), 0));
}

// The editable lines of one dish: amounts in the household words of the recipe row.
export function itemLines(item: SuggestionItem): MealLine[] {
  const dish = DISHES.find((entry) => entry.id === item.dishId);
  if (!dish) return [];
  return dish.items
    .filter((ingredient) => !(item.noOil && isOilFood(ingredient.food)))
    .map((ingredient) => {
      const exactGrams = ingredientGrams(item, ingredient);
      // Chicken breast is counted in breasts (one small breast is 120 g), and added fat in
      // her spoons: a tablespoon is 10 g and a teaspoon is 3.3 g. Both keep their exact
      // grams; every other amount is rounded to something a person can measure.
      if (ingredient.food === 'f49') {
        return {
          foodId: ingredient.food,
          name: FOOD_BY_ID[ingredient.food]?.ar ?? ingredient.food,
          grams: exactGrams,
          amount: exactGrams / 120,
          unit: 'صدر دجاجة صغيرة',
          gramsPerUnit: 120,
        };
      }
      if (isOilFood(ingredient.food)) {
        const spoon = oilSpoons(exactGrams);
        return {
          foodId: ingredient.food,
          name: FOOD_BY_ID[ingredient.food]?.ar ?? ingredient.food,
          grams: Math.round(spoon.amount * spoon.gramsPerUnit),
          amount: spoon.amount,
          unit: spoon.unit,
          gramsPerUnit: spoon.gramsPerUnit,
        };
      }
      const household = parseMeasure(ingredient.measure, ingredient.grams);
      const amount = roundAmount(household.gramsPerUnit > 0 ? exactGrams / household.gramsPerUnit : 0, household.unit);
      return {
        foodId: ingredient.food,
        name: FOOD_BY_ID[ingredient.food]?.ar ?? ingredient.food,
        grams: Math.round(amount * household.gramsPerUnit),
        amount,
        unit: household.unit,
        gramsPerUnit: household.gramsPerUnit,
      };
    });
}

// Set one line's household amount. The other lines keep the grams they had, so her edit
// stays put even if the dish multiplier changes afterwards.
export function withLineAmount(item: SuggestionItem, foodId: string, amount: number): SuggestionItem {
  const lines = itemLines(item);
  const overrides: Record<string, number> = {};
  for (const line of lines) overrides[line.foodId] = Math.max(0, Math.round(line.grams));
  const line = lines.find((entry) => entry.foodId === foodId);
  if (line) overrides[foodId] = Math.max(0, Math.round(amount * line.gramsPerUnit));
  return { ...item, multiplier: 1, overrides };
}

// The numbers follow the amounts the patient actually reads, not the raw recipe grams.
export function itemMacros(item: SuggestionItem): Macros {
  const dish = DISHES.find((entry) => entry.id === item.dishId);
  if (!dish) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  return addMacros(itemLines(item).map((line) => {
    const food = FOOD_BY_ID[line.foodId];
    const factor = line.grams / 100;
    return {
      kcal: food.kcal * factor,
      protein: food.protein * factor,
      carbs: food.carbs * factor,
      fat: food.fat * factor,
      fiber: food.fiber * factor,
      sodium: food.sodium * factor,
      potassium: food.potassium * factor,
    };
  }));
}

// The four patterns that are pre-tagged on every dish.
const TAGGED: DietPattern[] = ['dash', 'mediterranean', 'vegetarian'];

const RED_MEAT = new Set(['لحم مفروم', 'لحم بقري', 'لحم ضاني']);
// Dinner is the light meal. Her list for it: cheeses, fava beans, yogurt, liver, eggs,
// legumes, vegetables and bread. So the butcher's cuts, the grilled chicken and every
// fish are out of the evening meal; liver and eggs stay in.
const DINNER_MEAT = new Set([
  'لحم مفروم', 'لحم بقري', 'لحم ضاني', 'صدر دجاج', 'ورك دجاج',
  'سمك بلطي', 'سمك بورى', 'سمك ماكريل', 'تونة معلبة', 'جمبري',
]);
// Dairy, coffee and iron supplements block levothyroxine absorption, so the
// thyroid pattern keeps dairy out of the meal that comes with the morning tablet.
const DAIRY = new Set(['لبن كامل', 'لبن خالي الدسم', 'زبادي', 'زبادي يوناني', 'جبنة قريش', 'جبنة بيضاء', 'جبنة رومي']);

function hasDairy(dish: Dish): boolean {
  return dish.items.some((item) => DAIRY.has(FOOD_BY_ID[item.food]?.ar ?? ''));
}

function hasRedMeat(dish: Dish): boolean {
  return dish.items.some((item) => RED_MEAT.has(FOOD_BY_ID[item.food]?.ar ?? ''));
}

function hasDinnerMeat(dish: Dish): boolean {
  return dish.items.some((item) => DINNER_MEAT.has(FOOD_BY_ID[item.food]?.ar ?? ''));
}

// Rules for the condition patterns. They filter the same table the dietitian
// reviewed; nothing here claims a medical outcome.
function patternAllows(dish: Dish, pattern: DietPattern): boolean {
  switch (pattern) {
    case 'normal':
      return true;
    case 'thyroid':
      // Large or raw goitrogenic vegetables; cooking lowers the effect.
      return !dish.flags.includes('goitrogen');
    case 'insulin':
      return !dish.flags.includes('sugar')
        && !(dish.flags.includes('refined') && (dishPerPortion(dish).fiber ?? 0) < 5);
    case 'heart':
      return !dish.flags.includes('salt')
        && !dish.flags.includes('satfat')
        && !dish.flags.includes('fried');
    case 'ra':
      return !dish.flags.includes('fried') && !dish.flags.includes('satfat') && !hasRedMeat(dish);
    default:
      return dish.patterns.includes(pattern);
  }
}

// Diet pattern is a hard filter; the patient's conditions add their own exclusions.
export function isAllowed(dish: Dish, ctx: SuggestContext): boolean {
  if (!patternAllows(dish, ctx.pattern)) return false;
  const { conditions } = ctx;
  if (conditions.includes('diabetes') && dish.flags.includes('sugar')) return false;
  if ((conditions.includes('hypertension') || conditions.includes('heart')) && dish.flags.includes('salt')) return false;
  if (conditions.includes('heart') && (dish.flags.includes('satfat') || dish.flags.includes('fried'))) return false;
  if (conditions.includes('thyroid') && dish.flags.includes('goitrogen')) return false;
  // Insulin resistance follows the same rule as the insulin pattern: no added sugar, and
  // no refined carbohydrate unless the dish carries enough fibre with it.
  if (conditions.includes('insulin_resistance')
    && (dish.flags.includes('sugar') || (dish.flags.includes('refined') && (dishPerPortion(dish).fiber ?? 0) < 5))) return false;
  // Arthritis follows the same table rules as the RA pattern: nothing fried, no saturated
  // fat, and no red meat.
  if (conditions.includes('arthritis')
    && (dish.flags.includes('fried') || dish.flags.includes('satfat') || hasRedMeat(dish))) return false;
  return true;
}

export function allowedDishes(slot: MealType, ctx: SuggestContext): Dish[] {
  const kind = SLOT_KIND[slot];
  return DISHES.filter((dish) => {
    if (!dish.slots.includes(kind) || !isAllowed(dish, ctx)) return false;
    if (ctx.season && !dishInSeason(dish, ctx.season)) return false;
    // Breakfast is cheese, eggs, fava and taameya, with no heavy meat, and taameya only
    // on Friday. Rumi cheese is out of the breakfast table.
    if (slot === 'breakfast') {
      if (hasDinnerMeat(dish)) return false;
      if (dish.items.some((item) => item.food === 'f48')) return false;
      if (dish.flags.includes('fried') && !ctx.allowFried) return false;
    }
    // Her rule for the evening meal: nothing from the butcher or the poultry, except the
    // homemade shawarma she asked to keep there.
    if (slot === 'dinner' && hasDinnerMeat(dish) && !dish.name.includes('شاورما')) return false;
    // Thyroid: breakfast is the meal around the morning tablet, so no dairy there.
    if (ctx.pattern === 'thyroid' && slot === 'breakfast' && hasDairy(dish)) return false;
    return true;
  });
}

function relative(actual: number, target: number): number {
  if (!target) return 0;
  return Math.abs(actual - target) / target;
}

// Calories weigh most, then protein; carbs and fat share the rest.
function score(actual: Macros, target: DayTargets): number {
  return relative(actual.kcal, target.kcal) * 3
    + relative(actual.protein, target.protein) * 2
    + relative(actual.carbs, target.carbs)
    + relative(actual.fat, target.fat);
}

export interface Candidate {
  items: SuggestionItem[];
  macros: Macros;
  score: number;
}

function candidateFor(items: SuggestionItem[]): Candidate {
  return { items, macros: addMacros(items.map(itemMacros)), score: 0 };
}

export function slotTargets(targets: DayTargets, slot: MealType): DayTargets {
  const share = MEAL_SHARES[slot];
  return {
    kcal: targets.kcal * share,
    protein: targets.protein * share,
    carbs: targets.carbs * share,
    fat: targets.fat * share,
  };
}

// Ranked options for one meal. The first one is the suggestion; the rest feed the swap list.
export function suggestSlot(slot: MealType, targets: DayTargets, ctx: SuggestContext, limit = 12): Candidate[] {
  const goal = slotTargets(targets, slot);
  const pool = allowedDishes(slot, ctx);
  const mains = pool.filter((dish) => dish.role === (slot === 'snack_am' || slot === 'snack_pm' ? 'snack' : 'main'));
  const sides = pool.filter((dish) => dish.role === 'side');
  const results: Candidate[] = [];

  for (const dish of mains) {
    // Portion sized to the meal's own targets, not a fixed step of the recipe.
    const single = candidateFor([{ dishId: dish.id, multiplier: fitMultiplier([{ dishId: dish.id, multiplier: 1 }], goal) }]);
    single.score = score(single.macros, goal);
    results.push(single);
    if (slot === 'lunch' || slot === 'dinner') {
      for (const side of sides) {
        const items = [{ dishId: dish.id, multiplier: 1 }, { dishId: side.id, multiplier: 1 }];
        const withSide = candidateFor(fitSlot(items, goal));
        withSide.score = score(withSide.macros, goal);
        results.push(withSide);
      }
    }
  }

  results.sort((a, b) => a.score - b.score);
  // Keep the list readable: one entry per main dish, best portion for each.
  const seen = new Set<string>();
  const deduped: Candidate[] = [];
  for (const item of results) {
    const key = item.items.map((entry) => entry.dishId).join('+');
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
    if (deduped.length >= limit) break;
  }
  return deduped;
}

// Added fat for the whole day comes out of the fat target, not out of each meal:
// roughly 40% of the fat target, kept between one and four tablespoons.
export function oilAllowanceGrams(fatTarget: number): number {
  // Snapped to her 10 g tablespoon so the patient reads whole or half spoons.
  const grams = Math.round((fatTarget * 0.4) / 10) * 10;
  return Math.min(40, Math.max(10, grams));
}

export interface DayPlan {
  slots: SlotSuggestion[];
  oilAllowance: number;
  oilUsed: number;
}

export function suggestDay(targets: DayTargets, ctx: SuggestContext, oilAllowance = oilAllowanceGrams(targets.fat)): DayPlan {
  let remaining = oilAllowance;
  const slots: SlotSuggestion[] = [];
  for (const slot of MEAL_ORDER) {
    const options = suggestSlot(slot, targets, ctx, 8);
    // Prefer a meal whose oil still fits the allowance, then one with the least oil.
    const fitting = options.find((option) => option.items.reduce((total, item) => {
      const dish = DISHES.find((entry) => entry.id === item.dishId);
      return total + (dish ? dishOilGrams(dish, item.multiplier) : 0);
    }, 0) <= remaining + 0.01);
    if (fitting) {
      const oil = fitting.items.reduce((total, item) => {
        const dish = DISHES.find((entry) => entry.id === item.dishId);
        return total + (dish ? dishOilGrams(dish, item.multiplier) : 0);
      }, 0);
      remaining -= oil;
      slots.push({ slot, items: fitting.items, macros: fitting.macros });
      continue;
    }
    // No candidate fits: build the best one without its oil.
    const best = options[0];
    const items = (best?.items ?? []).map((item) => ({ ...item, noOil: true }));
    const macros = addMacros(items.map((item) => {
      const dish = DISHES.find((entry) => entry.id === item.dishId);
      return dish ? dishMacros(dish, item.multiplier, true) : { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    }));
    slots.push({ slot, items, macros });
  }
  return { slots, oilAllowance, oilUsed: Math.max(0, oilAllowance - Math.max(0, remaining)) };
}

// One line per ingredient. `text` is what the patient reads (household measure
// only); `grams` stays with the line so the dietitian's view can show the numbers.
export function pieceLabel(dish: Dish, multiplier = 1): string | null {
  if (!dish.pieces) return null;
  const count = Math.max(1, Math.round(dish.pieces.count * multiplier));
  return `${count} ${dish.pieces.unit}`;
}

// Her rule for salt: it never appears in the patient's lines unless she has high blood
// pressure.
export interface PlanLineOptions {
  salt?: boolean;
}

export function planLines(items: SuggestionItem[], options: PlanLineOptions = {}): { text: string; grams: number }[] {
  const lines: { text: string; grams: number }[] = [];
  for (const item of items) {
    const dish = DISHES.find((entry) => entry.id === item.dishId);
    if (!dish) continue;
    // Mahshi is counted in rolls, not weighed, so it gets one dish-level line.
    const pieces = pieceLabel(dish, item.multiplier);
    if (pieces) {
      lines.push({ text: `${dish.name} ${pieces}`, grams: dishGrams(dish, item.multiplier, item.noOil, item.overrides) });
      continue;
    }
    // A green salad side is served in spoons, six or ten, not as a bowl. A main dish that
    // happens to come with salad keeps its own lines.
    if (dish.role === 'side' && dish.name.includes('سلطة')) {
      const recipeGrams = dishGrams(dish, 1, item.noOil, item.overrides);
      const grams = dishGrams(dish, item.multiplier, item.noOil, item.overrides);
      const spoons = Math.max(6, Math.min(10, Math.round((grams / recipeGrams) * 10)));
      lines.push({ text: `${dish.name} ${spoons} ملاعق`, grams });
      continue;
    }
    for (const line of itemLines(item)) {
      const grams = Math.round(line.grams);
      if (grams <= 0) continue;
      // Salt only reaches the patient with high blood pressure.
      if (line.foodId === 'f79' && !options.salt) continue;
      const label = line.foodId === 'f49'
        ? chickenLabel(grams)
        : isOilFood(line.foodId)
          ? oilLabel(grams)
          : formatHousehold(line.amount, line.unit);
      lines.push({ text: `${line.name} ${label}`, grams });
    }
  }
  return lines;
}

export function dayTotals(items: SuggestionItem[]): Macros {
  return addMacros(items.map(itemMacros));
}

// The multiplier that lands a set of dishes on a meal's targets. Portions move in
// twentieths so the household amount that comes out is readable, never invented.
export function fitMultiplier(items: SuggestionItem[], target: DayTargets): number {
  let best = 1;
  let bestScore = Number.POSITIVE_INFINITY;
  for (let step = 8; step <= 50; step += 1) {
    const multiplier = step / 20;
    const macros = addMacros(items.map((item) => {
      const dish = DISHES.find((entry) => entry.id === item.dishId);
      return dish ? dishMacros(dish, multiplier, item.noOil, item.overrides) : { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    }));
    const value = score(macros, target);
    if (value < bestScore) { bestScore = value; best = multiplier; }
  }
  return best;
}

// After rounding, the meal can drift off its target. The starchy line is the flexible one,
// so it moves by one measure step until the meal is back on target.
const STARCH = new Set(['f01', 'f02', 'f03', 'f04', 'f05', 'f06', 'f07', 'f28', 'f29']);

export function balanceSlot(items: SuggestionItem[], target: DayTargets): SuggestionItem[] {
  let current = items;
  for (let pass = 0; pass < 16; pass += 1) {
    const macros = addMacros(current.map(itemMacros));
    const delta = target.kcal - macros.kcal;
    if (Math.abs(delta) <= 25) break;

    interface Move { index: number; foodId: string; step: number; perStep: number; starch: boolean }
    const moves: Move[] = [];
    current.forEach((item, index) => {
      for (const line of itemLines(item)) {
        const step = amountStep(line.unit);
        const perStep = (line.gramsPerUnit * step * (FOOD_BY_ID[line.foodId]?.kcal ?? 0)) / 100;
        if (perStep <= 0) continue;
        if (delta < 0 && line.amount - step < step) continue;
        moves.push({ index, foodId: line.foodId, step, perStep, starch: STARCH.has(line.foodId) });
      }
    });
    if (moves.length === 0) break;
    // Prefer moving the starch, and among those the one closest to a single measure step.
    const starches = moves.filter((move) => move.starch);
    const pool = starches.length > 0 ? starches : moves;
    const chosen = pool.reduce((best, move) => (move.perStep < best.perStep ? move : best), pool[0]);

    const item = current[chosen.index];
    const line = itemLines(item).find((entry) => entry.foodId === chosen.foodId);
    if (!line) break;
    const direction = delta > 0 ? chosen.step : -chosen.step;
    current = current.map((entry, index) => index === chosen.index
      ? withLineAmount(entry, chosen.foodId, line.amount + direction)
      : entry);
  }
  return current;
}

export function fitSlot(items: SuggestionItem[], target: DayTargets): SuggestionItem[] {
  const multiplier = fitMultiplier(items, target);
  return items.map((item) => ({ ...item, multiplier }));
}

export function flatItems(day: SlotSuggestion[]): SuggestionItem[] {
  return day.flatMap((slot) => slot.items);
}
