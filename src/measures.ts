// Household amounts for the dish table.
//
// Each reviewed dish row already says how much of an ingredient the recipe uses in the
// words the dietitian wrote ("نص ملعقة كبيرة", "٢ ملاعق صغيرة", "تلتين كوب"). The grams
// for that amount are in the same row, so the grams behind one household unit are
// derived from the row itself: gramsPerUnit = grams / amount. Nothing is estimated here.

const FRACTIONS: Record<string, number> = {
  نص: 0.5,
  ربع: 0.25,
  تلت: 1 / 3,
  تلتين: 2 / 3,
  'تلات أرباع': 0.75,
  'ثلاثة أرباع': 0.75,
};

const PLURALS: Record<string, string> = {
  'ملاعق كبيرة': 'ملعقة كبيرة',
  'ملاعق صغيرة': 'ملعقة صغيرة',
  'ملاعق وسط': 'ملعقة وسط',
  'أكواب': 'كوب',
  'بيضات': 'بيضة',
  'حبات': 'حبة',
  'حبات وسط': 'حبة وسط',
  'حبات كبيرة': 'حبة كبيرة',
  'حبات صغيرة': 'حبة صغيرة',
  'أقراص': 'قرص',
  'شرائح': 'شريحة',
  'قطع': 'قطعة',
  'قطع بحجم الكف': 'قطعة بحجم الكف',
  'أفخاذ': 'فخذ',
  'أجنحة': 'جناح',
  'أرغفة': 'رغيف',
  'كفوف': 'كف',
  'مغارف': 'مغرفة',
};

const DIGITS: Record<string, string> = {
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
  '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
};

function latinDigits(value: string): string {
  return value.replace(/[٠-٩]/g, (digit) => DIGITS[digit] ?? digit);
}

export interface HouseholdMeasure {
  amount: number;
  unit: string;
  gramsPerUnit: number;
}

// "نص ملعقة كبيرة" + 5 g → 0.5 of "ملعقة كبيرة", 10 g per spoon.
export function parseMeasure(measure: string, grams: number): HouseholdMeasure {
  const text = latinDigits((measure ?? '').trim()).replace(/\s+/g, ' ');
  if (!text) return { amount: 1, unit: 'حصة', gramsPerUnit: grams };

  // "قطعة ونص" and "كوب ونص" mean one and a half of the unit; "حبة وربع" one and a quarter.
  const andHalf = text.match(/^(.+?) ونص$/);
  if (andHalf) {
    const unit = PLURALS[andHalf[1]] ?? andHalf[1];
    return { amount: 1.5, unit, gramsPerUnit: grams / 1.5 };
  }
  const andQuarter = text.match(/^(.+?) وربع$/);
  if (andQuarter) {
    const unit = PLURALS[andQuarter[1]] ?? andQuarter[1];
    return { amount: 1.25, unit, gramsPerUnit: grams / 1.25 };
  }

  const words = text.split(' ');
  // "تلات أرباع" is two words for one amount.
  if (words.length > 2 && FRACTIONS[`${words[0]} ${words[1]}`] != null) {
    const fraction = FRACTIONS[`${words[0]} ${words[1]}`];
    const unit = PLURALS[words.slice(2).join(' ')] ?? words.slice(2).join(' ');
    return { amount: fraction, unit: unit || 'حصة', gramsPerUnit: grams / fraction };
  }

  const [first, ...rest] = words;
  const number = Number(first);
  if (Number.isFinite(number) && number > 0) {
    const unit = PLURALS[rest.join(' ')] ?? rest.join(' ') ?? '';
    return { amount: number, unit: unit || 'حصة', gramsPerUnit: grams / number };
  }

  const fraction = FRACTIONS[first];
  if (fraction != null) {
    const unit = PLURALS[rest.join(' ')] ?? rest.join(' ');
    return { amount: fraction, unit: unit || 'حصة', gramsPerUnit: grams / fraction };
  }

  const unit = PLURALS[text] ?? text;
  return { amount: 1, unit, gramsPerUnit: grams };
}

// The amount a person reads, in quarters where that is how people speak.
// A person has to be able to measure this in a kitchen: whole numbers first, halves when
// that is the only way, and never a quarter or a third of a spoon.
// Cups and loaves can be cut in quarters (ربع كوب، ربع رغيف); a tomato, a cucumber or an
// egg cannot, so pieces only move in halves.
export function amountStep(unit: string): number {
  return /كوب|رغيف|كوباية/.test(unit) ? 0.25 : 0.5;
}

export function roundAmount(amount: number, unit = ''): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  const step = amountStep(unit);
  const snapped = Math.round(amount / step) * step;
  const floor = unit && amountStep(unit) === 0.5 ? 0.5 : step;
  return Math.max(floor, snapped);
}

export function formatAmount(amount: number): string {
  const rounded = roundAmount(amount);
  if (Math.abs(rounded - 0.5) < 0.001) return 'نص';
  if (Number.isInteger(rounded)) return String(rounded);
  return rounded.toFixed(1);
}

export function formatHousehold(amount: number, unit: string): string {
  return `${formatAmount(amount)} ${unit}`.trim();
}

export function gramsForAmount(amount: number, gramsPerUnit: number): number {
  return Math.round(roundAmount(amount) * gramsPerUnit);
}

// Chicken breast is counted the way she counts it, not weighed: one small breast is 120 g.
export function chickenLabel(grams: number): string {
  if (grams >= 200) return 'صدر كبير';
  if (grams >= 140) return 'صدر';
  if (grams >= 110) return 'صدر دجاجة صغيرة';
  // Below one breast, keep it in quarters of that small breast.
  const ratio = Math.round((grams / 120) * 4) / 4;
  if (ratio <= 0.25) return 'ربع صدر صغير';
  if (ratio <= 0.5) return 'نص صدر صغير';
  return 'تلات أرباع صدر صغير';
}

// Her spoons: a tablespoon of added fat is 10 g, so a teaspoon is 3.3 g.
export const SPOON_OIL_GRAMS = 10;
export const TEASPOON_OIL_GRAMS = 3.3;

// Added fat is counted in whole spoons: never "1.25 ملعقة". A small amount becomes one
// teaspoon, and the meal is rebalanced around it.
export function oilSpoons(grams: number): { amount: number; unit: string; gramsPerUnit: number } {
  if (grams >= 9) {
    return { amount: Math.max(1, Math.round(grams / SPOON_OIL_GRAMS)), unit: 'ملعقة كبيرة', gramsPerUnit: SPOON_OIL_GRAMS };
  }
  return { amount: Math.max(1, Math.round(grams / TEASPOON_OIL_GRAMS)), unit: 'ملعقة صغيرة', gramsPerUnit: TEASPOON_OIL_GRAMS };
}

export function oilLabel(grams: number): string {
  const spoon = oilSpoons(grams);
  return `${spoon.amount} ${spoon.unit}`;
}
