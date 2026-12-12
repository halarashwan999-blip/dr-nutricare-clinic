// Produce in season, as she practises it in Egypt.
//
// Only the items whose season is clear are tagged: a fruit that is out of season is out of
// the plan. Everything else on the table (tomato, cucumber, onion, garlic, potato, lemon,
// parsley, dairy, meat, grains) is sold and eaten all year here, so it stays all year.
import type { Dish } from './data/dishes';

export type Season = 'winter' | 'summer';

export const SEASON_LABELS: Record<Season, string> = { winter: 'شتوي', summer: 'صيفي' };

// Food id → the only season it belongs to. Anything missing here is all year.
export const SEASON_FOODS: Record<string, Season> = {
  f34: 'winter', // موز
  f36: 'winter', // برتقال
  f37: 'winter', // جوافة
  f40: 'winter', // فراولة
  f38: 'summer', // مانجو
  f39: 'summer', // بطيخ
};

// Egypt: winter runs November to April, summer May to October.
export function currentSeason(date: Date = new Date()): Season {
  const month = date.getMonth() + 1;
  return month >= 11 || month <= 4 ? 'winter' : 'summer';
}

export function dishSeason(dish: Dish): Season | 'all' {
  let found: Season | 'all' = 'all';
  for (const item of dish.items) {
    const season = SEASON_FOODS[item.food];
    if (!season) continue;
    if (found === 'all') found = season;
    else if (found !== season) return 'all';
  }
  return found;
}

export function dishInSeason(dish: Dish, season: Season): boolean {
  const own = dishSeason(dish);
  return own === 'all' || own === season;
}

export function seasonLabel(season: Season): string {
  return `موسم ${SEASON_LABELS[season]}`;
}

export function seasonOf(value: string | null | undefined): Season {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? currentSeason() : currentSeason(date);
}
