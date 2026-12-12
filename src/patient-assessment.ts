// What the patient reads about herself: a short line about where she stands, and a few
// plain notes. No recommended numbers, no risk talk, no calorie goal — those stay with the
// dietitian.
import type { ConditionId } from './types';
import { bmiBand, bpBand, glucoseBand, waistBand, waistToHeight } from './utils';

export interface PatientNote {
  summary: string;
  alerts: string[];
}

export function patientNote(input: {
  bmi: number | null;
  waist: number | null;
  height: number | null;
  gender: 'male' | 'female' | null;
  systolic: number | null;
  diastolic: number | null;
  glucose: number | null;
  glucoseContext: 'fasting' | 'post_meal' | 'random' | null;
  conditions: ConditionId[];
}): PatientNote | null {
  const { bmi, waist, height, gender, systolic, diastolic, glucose, glucoseContext, conditions } = input;
  if (bmi == null) return null;

  const band = bmiBand(bmi);
  const waistInfo = waistBand(waist, gender);
  const ratio = waistToHeight(waist, height);

  let summary: string;
  if (bmi >= 30) summary = 'تقييمك المبدئي: وزنك أعلى من النطاق الصحي بشكل واضح.';
  else if (bmi >= 25) summary = 'تقييمك المبدئي: وزنك أعلى من النطاق الصحي.';
  else if (bmi < 18.5) summary = 'تقييمك المبدئي: وزنك أقل من النطاق الصحي.';
  else summary = `تقييمك المبدئي: وزنك في النطاق الصحي.`;

  const alerts: string[] = [];
  if (waist != null && waistInfo.tone !== 'green' && waistInfo.tone !== 'slate') {
    alerts.push('محيط خصرك محتاج متابعة مع القياسات الجاية.');
  }
  if (ratio != null && ratio > 0.5) {
    alerts.push('محيط الخصر أكبر من نص طولك، ومتابعته مهمة.');
  }
  if (bmi >= 25) alerts.push('الوزن أعلى من النطاق الصحي، وبنشتغل عليه في الخطة.');
  if (bmi < 18.5) alerts.push('الوزن أقل من النطاق الصحي، وبنشتغل عليه في الخطة.');
  if (conditions.includes('diabetes') || conditions.includes('insulin_resistance')) {
    alerts.push('الكربوهيدرات موزعة على الوجبات، وبنراجع قراءات السكر مع بعض.');
  }
  if (conditions.includes('hypertension') || conditions.includes('heart')) {
    alerts.push('الملح متظبط في الخطة، وبنراجع الضغط مع بعض.');
  }
  if (conditions.includes('thyroid')) {
    alerts.push('مواعيد دواء الغدة مهمة، وبنراجع التحاليل مع طبيبك.');
  }
  const bp = bpBand(systolic, diastolic);
  if (bp.tone === 'red') {
    alerts.push('آخر قراءة ضغط مسجلة أعلى من المعتاد. أعيدي القياس وسجليه، وكلّمي طبيبك لو اتكرر.');
  }
  const sugar = glucoseBand(glucose, glucoseContext);
  if (sugar.tone === 'red') {
    alerts.push('آخر قراءة سكر مسجلة أعلى من المعتاد. أعيدي القياس وسجليه، وكلّمي طبيبك لو اتكرر.');
  }

  return { summary: summary || band.label, alerts: [...new Set(alerts)] };
}
