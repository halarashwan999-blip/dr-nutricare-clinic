// Physical activity advice for the dietitian's file, per condition.
//
// The numbers are the WHO recommendations for adults 18–64, which also cover people with
// chronic conditions such as hypertension and diabetes: 150–300 minutes of moderate
// aerobic activity a week, plus muscle strengthening on two or more days.
// https://www.who.int/europe/news-room/fact-sheets/item/physical-activity
import type { ConditionId } from './types';

const BASE = 'نشاط هوائي ١٥٠ دقيقة أسبوعيًا (نص ساعة × ٥ أيام) + تقوية عضلات يومين في الأسبوع.';

export const ACTIVITY_ADVICE: Partial<Record<ConditionId, string>> = {
  obesity: BASE,
  insulin_resistance: BASE,
  diabetes: BASE,
  hypertension: BASE,
  heart: `${BASE} بحذر وبعد موافقة الطبيب.`,
  arthritis: `${BASE} بحذر وبعد موافقة الطبيب.`,
};

// One line per condition, without repeating the same sentence twice.
export function activityAdvice(conditions: ConditionId[]): { condition: ConditionId; line: string }[] {
  const seen = new Set<string>();
  const out: { condition: ConditionId; line: string }[] = [];
  for (const condition of conditions) {
    const line = ACTIVITY_ADVICE[condition];
    if (!line || seen.has(line)) continue;
    seen.add(line);
    out.push({ condition, line });
  }
  return out;
}
