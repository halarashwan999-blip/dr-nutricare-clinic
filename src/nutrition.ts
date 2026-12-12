// Clinical nutrition calculations.
// The formulas here are the same ones the dietitian's Excel calculator uses, so the
// numbers in the app and in the spreadsheet always agree.

export type Sex = 'male' | 'female';
export type ActivityId = 'sedentary' | 'light' | 'moderate' | 'high' | 'extreme';
export type GoalId = 'lose_quarter' | 'lose_half' | 'lose_three_quarter' | 'maintain' | 'gain_quarter' | 'gain_half';
export type DietPattern =
  | 'normal'
  | 'dash'
  | 'mediterranean'
  | 'vegetarian'
  | 'thyroid'
  | 'insulin'
  | 'heart'
  | 'ra';

export interface Macros {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sodium?: number;
  potassium?: number;
}

export interface ActivityLevel {
  id: ActivityId;
  label: string;
  hint: string;
  factor: number;
}

export interface GoalOption {
  id: GoalId;
  label: string;
  hint: string;
  delta: number;
  proteinPerKg: number;
}

// Multipliers on BMR (Harris-Benedict activity factors, as in the spreadsheet).
export const ACTIVITY_LEVELS: ActivityLevel[] = [
  { id: 'sedentary', label: 'قليل الحركة (شغل مكتبي)', hint: 'شغل قاعدي طول اليوم ومفيش تمرين', factor: 1.2 },
  { id: 'light', label: 'خفيف (رياضة 1–3 أيام)', hint: 'مشي أو تمرين خفيف من حين لآخر', factor: 1.375 },
  { id: 'moderate', label: 'متوسط (رياضة 3–5 أيام)', hint: 'تمرين منتظم متوسط الشدة', factor: 1.55 },
  { id: 'high', label: 'عالي (رياضة 6–7 أيام)', hint: 'تمرين يومي أو شغل بدني', factor: 1.725 },
  { id: 'extreme', label: 'شديد (عمل بدني)', hint: 'حمل بدني كبير أو تمرين مزدوج', factor: 1.9 },
];

// 7700 kcal = 1 kg of fat, so each weekly rate maps to a daily calorie change.
export const GOAL_OPTIONS: GoalOption[] = [
  { id: 'lose_quarter', label: 'تخسيس 0.25 كجم في الأسبوع', hint: 'عجز 275 سعرة/يوم', delta: -275, proteinPerKg: 1.6 },
  { id: 'lose_half', label: 'تخسيس 0.5 كجم في الأسبوع', hint: 'عجز 550 سعرة/يوم', delta: -550, proteinPerKg: 1.6 },
  { id: 'lose_three_quarter', label: 'تخسيس 0.75 كجم في الأسبوع', hint: 'عجز 825 سعرة/يوم', delta: -825, proteinPerKg: 1.6 },
  { id: 'maintain', label: 'ثبات الوزن', hint: 'بدون تغيير', delta: 0, proteinPerKg: 1.2 },
  { id: 'gain_quarter', label: 'زيادة 0.25 كجم في الأسبوع', hint: 'زيادة 275 سعرة/يوم', delta: 275, proteinPerKg: 1.6 },
  { id: 'gain_half', label: 'زيادة 0.5 كجم في الأسبوع', hint: 'زيادة 550 سعرة/يوم', delta: 550, proteinPerKg: 1.6 },
];

export interface DietPatternInfo {
  id: DietPattern;
  label: string;
  hint: string;
  // One line the dietitian can check, and how strong the evidence behind the rule is.
  note: string;
  evidence: 'إرشادات معتمدة' | 'دليل متوسط' | 'دليل ضعيف';
}

export const DIET_PATTERNS: DietPatternInfo[] = [
  { id: 'normal', label: 'عادي', hint: 'كل الوجبات من غير فلتر', note: 'مفيش قواعد زيادة.', evidence: 'إرشادات معتمدة' },
  { id: 'dash', label: 'DASH (ضغط الدم)', hint: 'صوديوم أقل، بدون مقلي أو دهون مشبعة', note: 'يستبعد أي وجبة صوديومها أكتر من ٦٠٠ مجم أو فيها دهون مشبعة عالية أو مقلية أو جبنة/مخلل/تونة مملحة.', evidence: 'إرشادات معتمدة' },
  { id: 'mediterranean', label: 'البحر المتوسط', hint: 'زيت زيتون وخضار وسمك، بدون لحوم حمراء', note: 'يستبعد اللحوم الحمراء والمقلي والدهون المشبعة.', evidence: 'دليل متوسط' },
  { id: 'vegetarian', label: 'نباتي', hint: 'بدون لحوم وأسماك، البيض واللبن مسموحين', note: 'نباتي لاكتو-أوفو: بيض ولبن وجبنة مسموحين، ومفيش لحوم أو أسماك أو جمبري.', evidence: 'إرشادات معتمدة' },
  { id: 'thyroid', label: 'الغدة الدرقية', hint: 'بدون خضار جويتروجين بكميات كبيرة', note: 'يستبعد وجبات الكرنب والقرنبيط النيء/الكبيرة. الدليل على ضرر الخضار الجويتروجين بالمطبخ العادي ضعيف، والطبخ بيقلل التأثير، والأهم هو كفاية اليود والالتزام بالدوا.', evidence: 'دليل ضعيف' },
  { id: 'insulin', label: 'مقاومة الأنسولين', hint: 'بدون سكر مضاف وكارب مكرر قليل الألياف', note: 'يستبعد السكر المضاف، والوجبات اللي كاربها مكرر وأليافها أقل من ٥ جم.', evidence: 'دليل متوسط' },
  { id: 'heart', label: 'القلب', hint: 'صوديوم أقل ودهون مشبعة أقل وسمك أكتر', note: 'يستبعد الملح العالي والدهون المشبعة والمقلي، ويرجّح وجبات السمك والأوميغا ٣.', evidence: 'إرشادات معتمدة' },
  { id: 'ra', label: 'التهاب المفاصل الروماتويدي', hint: 'نظام متوسطي: سمك وخضار وزيت زيتون', note: 'يستبعد المقلي والدهون المشبعة واللحوم الحمراء، ويرجّح السمك والخضار والبقوليات. الدليل على نمط غذائي عام مش على أطعمة معيّنة مضادة للالتهاب.', evidence: 'دليل متوسط' },
];

export interface CalcInput {
  sex: Sex | null;
  age: number | null;
  heightCm: number | null;
  weightKg: number | null;
  waistCm?: number | null;
  neckCm?: number | null;
  hipCm?: number | null;
  activity: ActivityId;
  goal: GoalId;
  targetWeightKg?: number | null;
}

export interface CalcResult {
  bmi: number | null;
  bmiLabel: string;
  bmiTone: 'green' | 'amber' | 'red' | 'slate';
  healthyLow: number | null;
  healthyHigh: number | null;
  idealWeight: number | null;
  bodyFat: number | null;
  bodyFatLabel: string;
  fatMass: number | null;
  leanMass: number | null;
  waistHeightRatio: number | null;
  waistLabel: string;
  waistTone: 'green' | 'amber' | 'red' | 'slate';
  bmr: number | null;
  tdee: number | null;
  calorieTarget: number | null;
  calorieDelta: number | null;
  proteinWeight: number | null;
  protein: number | null;
  fat: number | null;
  carbs: number | null;
  water: number | null;
  weeksToTarget: number | null;
  warnings: string[];
  bodyFatMissing: string | null;
}

const round = (value: number, digits = 0) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

export function bmiLabelOf(bmi: number): { label: string; tone: 'green' | 'amber' | 'red' } {
  if (bmi < 18.5) return { label: 'نقص في الوزن', tone: 'amber' };
  if (bmi < 25) return { label: 'وزن طبيعي', tone: 'green' };
  if (bmi < 30) return { label: 'زيادة في الوزن', tone: 'amber' };
  if (bmi < 35) return { label: 'سمنة درجة أولى', tone: 'red' };
  if (bmi < 40) return { label: 'سمنة درجة تانية', tone: 'red' };
  return { label: 'سمنة مفرطة', tone: 'red' };
}

export function bodyFatLabelOf(bodyFat: number, sex: Sex): string {
  if (sex === 'male') {
    if (bodyFat < 6) return 'دهون أساسية (منخفض جدًا)';
    if (bodyFat < 14) return 'رياضي';
    if (bodyFat < 18) return 'لياقة';
    if (bodyFat < 25) return 'متوسط';
    return 'سمنة';
  }
  if (bodyFat < 14) return 'دهون أساسية (منخفض جدًا)';
  if (bodyFat < 21) return 'رياضي';
  if (bodyFat < 25) return 'لياقة';
  if (bodyFat < 32) return 'متوسط';
  return 'سمنة';
}

export function waistLabelOf(waistCm: number, sex: Sex): { label: string; tone: 'green' | 'amber' | 'red' } {
  if (sex === 'male') {
    if (waistCm < 94) return { label: 'طبيعي', tone: 'green' };
    if (waistCm < 102) return { label: 'مرتفع', tone: 'amber' };
    return { label: 'مرتفع جدًا', tone: 'red' };
  }
  if (waistCm < 80) return { label: 'طبيعي', tone: 'green' };
  if (waistCm < 88) return { label: 'مرتفع', tone: 'amber' };
  return { label: 'مرتفع جدًا', tone: 'red' };
}

export function calculateNutrition(input: CalcInput): CalcResult {
  const { sex, age, heightCm, weightKg } = input;
  const activity = ACTIVITY_LEVELS.find((item) => item.id === input.activity) ?? ACTIVITY_LEVELS[0];
  const goal = GOAL_OPTIONS.find((item) => item.id === input.goal) ?? GOAL_OPTIONS[3];
  const meters = heightCm ? heightCm / 100 : null;

  const bmi = weightKg && meters ? round(weightKg / (meters * meters), 1) : null;
  const band = bmi != null ? bmiLabelOf(bmi) : null;
  const healthyLow = meters ? round(18.5 * meters * meters, 1) : null;
  const healthyHigh = meters ? round(24.9 * meters * meters, 1) : null;

  // Devine formula (1974).
  const idealWeight = heightCm && sex
    ? round((sex === 'male' ? 50 : 45.5) + 2.3 * (heightCm / 2.54 - 60), 1)
    : null;

  // US Navy circumference method (Hodgdon & Beckett 1984) with the Siri correction.
  const waist = input.waistCm ?? null;
  const neck = input.neckCm ?? null;
  const hip = input.hipCm ?? null;
  let bodyFat: number | null = null;
  let bodyFatMissing: string | null = null;
  if (!sex || !heightCm) bodyFatMissing = 'محتاجة النوع والطول الأول.';
  else if (!waist || !neck) bodyFatMissing = 'محتاجة محيط الوسط ومحيط الرقبة.';
  else if (sex === 'female' && !hip) bodyFatMissing = 'محتاجة محيط الأرداف لحساب نسبة الدهون للستات.';
  else if (sex === 'male' && waist - neck <= 0) bodyFatMissing = 'محيط الوسط لازم يكون أكبر من محيط الرقبة.';
  else if (sex === 'female' && waist + (hip ?? 0) - neck <= 0) bodyFatMissing = 'راجعي قياسات الوسط والأرداف والرقبة.';
  else {
    const value = sex === 'male'
      ? 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(heightCm)) - 450
      : 495 / (1.29579 - 0.35004 * Math.log10(waist + (hip ?? 0) - neck) + 0.221 * Math.log10(heightCm)) - 450;
    bodyFat = Number.isFinite(value) ? round(value, 1) : null;
    if (bodyFat == null) bodyFatMissing = 'القياسات مش منطقية، راجعيها.';
  }
  const bodyFatLabel = bodyFat != null && sex ? bodyFatLabelOf(bodyFat, sex) : '—';
  const fatMass = bodyFat != null && weightKg ? round((weightKg * bodyFat) / 100, 1) : null;
  const leanMass = fatMass != null && weightKg ? round(weightKg - fatMass, 1) : null;

  const waistHeightRatio = waist && heightCm ? round(waist / heightCm, 2) : null;
  const waistBand = waist && sex ? waistLabelOf(waist, sex) : null;

  // Mifflin-St Jeor (1990).
  const bmr = weightKg && heightCm && age && sex
    ? round(10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161), 0)
    : null;
  const tdee = bmr != null ? round(bmr * activity.factor, 0) : null;

  // Safety floor: never below 1200 kcal for women or 1500 for men.
  const floor = sex === 'male' ? 1500 : 1200;
  const calorieTarget = tdee != null && sex ? round(Math.max(floor, tdee + goal.delta) / 10, 0) * 10 : null;
  const calorieDelta = tdee != null && calorieTarget != null ? tdee - calorieTarget : null;

  // Above BMI 35 the protein is set on an adjusted weight so it stays realistic.
  const proteinWeight = weightKg && bmi != null && idealWeight != null
    ? (bmi >= 35 ? round(idealWeight + 0.25 * (weightKg - idealWeight), 1) : weightKg)
    : null;
  const protein = proteinWeight != null ? round(proteinWeight * goal.proteinPerKg, 0) : null;
  const fat = calorieTarget != null ? round((calorieTarget * 0.25) / 9, 0) : null;
  const carbs = calorieTarget != null && protein != null && fat != null
    ? Math.max(0, round((calorieTarget - protein * 4 - fat * 9) / 4, 0))
    : null;
  const water = weightKg ? round(weightKg * 0.035, 1) : null;
  const weeksToTarget = input.targetWeightKg && weightKg && calorieDelta
    ? round((Math.abs(weightKg - input.targetWeightKg) * 7700) / (Math.abs(calorieDelta) * 7), 1)
    : null;

  const warnings: string[] = [];
  if (calorieTarget != null && tdee != null && calorieTarget <= floor && tdee + goal.delta <= floor) {
    warnings.push('السعرات وصلت للحد الأدنى الآمن، راجعي الهدف.');
  }
  if (bmi != null && bmi < 18.5 && goal.delta < 0) {
    warnings.push('الوزن أقل من الطبيعي، التخسيس مش مناسب.');
  }
  if (protein != null && calorieTarget != null && protein * 4 > calorieTarget * 0.45) {
    warnings.push('البروتين عالي مقارنة بالسعرات، قللي جم/كجم.');
  }
  if (bodyFat != null && (bodyFat < 3 || bodyFat > 60)) {
    warnings.push('نسبة الدهون مش منطقية، راجعي قياسات الشريط.');
  }
  if (fat != null && calorieTarget != null && fat * 9 > calorieTarget * 0.5) {
    warnings.push('الدهون عالية مقارنة بالسعرات.');
  }
  if (sex === 'female' && !hip && waist) {
    warnings.push('محتاجة محيط الأرداف لحساب نسبة الدهون.');
  }
  if (weeksToTarget != null && weeksToTarget > 52) {
    warnings.push('المدة أطول من سنة، الهدف واقعي أكتر لو اتقسم مراحل.');
  }

  return {
    bmi,
    bmiLabel: band?.label ?? '—',
    bmiTone: band?.tone ?? 'slate',
    healthyLow,
    healthyHigh,
    idealWeight,
    bodyFat,
    bodyFatLabel,
    fatMass,
    leanMass,
    waistHeightRatio,
    waistLabel: waistBand?.label ?? '—',
    waistTone: waistBand?.tone ?? 'slate',
    bmr,
    tdee,
    calorieTarget,
    calorieDelta,
    proteinWeight,
    protein,
    fat,
    carbs,
    water,
    weeksToTarget,
    warnings,
    bodyFatMissing,
  };
}

export function macrosOf(per: Macros, multiplier = 1): Macros {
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

export function addMacros(list: Macros[]): Macros {
  return list.reduce<Macros>((total, item) => ({
    kcal: total.kcal + item.kcal,
    protein: total.protein + item.protein,
    carbs: total.carbs + item.carbs,
    fat: total.fat + item.fat,
    fiber: (total.fiber ?? 0) + (item.fiber ?? 0),
    sodium: (total.sodium ?? 0) + (item.sodium ?? 0),
    potassium: (total.potassium ?? 0) + (item.potassium ?? 0),
  }), { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0, potassium: 0 });
}
