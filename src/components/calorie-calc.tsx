import { useMemo, useState } from 'react';
import { Calculator, Info, Sparkles } from 'lucide-react';
import { Alert, Badge, SectionCard } from '@/components/ui-kit';
import { Button } from '@/components/ui/button';
import {
  ACTIVITY_LEVELS, GOAL_OPTIONS, calculateNutrition,
  type ActivityId, type CalcResult, type GoalId,
} from '@/nutrition';
import { fmtDate } from '@/utils';

export interface CalcPatient {
  name: string;
  sex: 'male' | 'female' | null;
  age: number | null;
  heightCm: number | null;
  waistCm: number | null;
  targetWeightKg: number | null;
}

interface Props {
  patient: CalcPatient;
  latestWeight: { kg: number; at: string } | null;
  onApply?: (result: CalcResult) => void;
  applyLabel?: string;
  busy?: boolean;
}

const toneClass: Record<string, string> = {
  green: 'text-emerald-700',
  amber: 'text-amber-700',
  red: 'text-red-700',
  slate: 'text-muted-foreground',
};

function Stat({ label, value, unit, hint, tone }: { label: string; value: string | number | null; unit?: string; hint?: string; tone?: string }) {
  return (
    <div className="rounded-xl border border-border/70 bg-card px-3 py-2.5">
      <p className="text-[11px] leading-4 text-muted-foreground">{label}</p>
      <p className={`mt-0.5 text-base font-semibold ${tone ? toneClass[tone] ?? '' : ''}`}>
        {value ?? '—'}
        {unit && value != null ? <span className="ms-1 text-[11px] font-normal text-muted-foreground">{unit}</span> : null}
      </p>
      {hint ? <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function CalorieCalc({ patient, latestWeight, onApply, applyLabel = 'استخدمي الأرقام دي في الخطة', busy }: Props) {
  const [activity, setActivity] = useState<ActivityId>('sedentary');
  const [goal, setGoal] = useState<GoalId>(() => {
    if (patient.targetWeightKg && latestWeight && patient.targetWeightKg < latestWeight.kg) return 'lose_half';
    if (patient.targetWeightKg && latestWeight && patient.targetWeightKg > latestWeight.kg) return 'gain_quarter';
    return 'maintain';
  });
  const [neck, setNeck] = useState('');
  const [hip, setHip] = useState('');
  const [targetWeight, setTargetWeight] = useState(patient.targetWeightKg ? String(patient.targetWeightKg) : '');

  const result = useMemo(() => calculateNutrition({
    sex: patient.sex,
    age: patient.age,
    heightCm: patient.heightCm,
    weightKg: latestWeight?.kg ?? null,
    waistCm: patient.waistCm,
    neckCm: neck.trim() ? Number(neck) : null,
    hipCm: hip.trim() ? Number(hip) : null,
    activity,
    goal,
    targetWeightKg: targetWeight.trim() ? Number(targetWeight) : null,
  }), [patient, latestWeight, neck, hip, activity, goal, targetWeight]);

  const missingWeight = !latestWeight;
  const missingHeight = !patient.heightCm;

  return (
    <SectionCard
      title={<span className="inline-flex items-center gap-2"><Calculator className="size-4 text-primary" /> حاسبة السعرات والماكروز</span>}
      description="بتقرا الطول والوزن والسن المسجلين، وتطلع نفس أرقام ملف الإكسيل بالظبط."
      action={<Badge tone="slate">Mifflin-St Jeor · US Navy</Badge>}
    >
      {(missingWeight || missingHeight) && (
        <div className="mb-3">
          <Alert tone="amber">
            {missingHeight ? 'الطول مش مسجل في الملف. ' : ''}
            {missingWeight ? 'مفيش وزن مسجل في القياسات.' : ''}
            {' '}كمّلي البيانات الأول عشان الحاسبة تشتغل.
          </Alert>
        </div>
      )}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="calc-activity" className="mb-1 block text-[11px] font-semibold">مستوى النشاط</label>
          <select id="calc-activity" className="input-base" value={activity} onChange={(event) => setActivity(event.target.value as ActivityId)}>
            {ACTIVITY_LEVELS.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="calc-goal" className="mb-1 block text-[11px] font-semibold">الهدف</label>
          <select id="calc-goal" className="input-base" value={goal} onChange={(event) => setGoal(event.target.value as GoalId)}>
            {GOAL_OPTIONS.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="calc-target" className="mb-1 block text-[11px] font-semibold">الوزن المستهدف (اختياري)</label>
          <input id="calc-target" className="input-base" inputMode="decimal" value={targetWeight} onChange={(event) => setTargetWeight(event.target.value)} placeholder="كجم" />
        </div>
        <div>
          <label htmlFor="calc-neck" className="mb-1 block text-[11px] font-semibold">محيط الرقبة (لنسبة الدهون)</label>
          <input id="calc-neck" className="input-base" inputMode="decimal" value={neck} onChange={(event) => setNeck(event.target.value)} placeholder="سم" />
        </div>
        <div>
          <label htmlFor="calc-hip" className="mb-1 block text-[11px] font-semibold">محيط الأرداف (للستات)</label>
          <input id="calc-hip" className="input-base" inputMode="decimal" value={hip} onChange={(event) => setHip(event.target.value)} placeholder="سم" />
        </div>
        <div className="flex items-end">
          <p className="text-[10px] leading-4 text-muted-foreground">
            {latestWeight
              ? `الوزن المستخدم ${latestWeight.kg} كجم · قياس ${fmtDate(latestWeight.at)}`
              : 'مفيش وزن مسجل'}
            {patient.heightCm ? ` · الطول ${patient.heightCm} سم` : ''}
            {patient.age ? ` · السن ${patient.age}` : ''}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        <Stat label="مؤشر كتلة الجسم" value={result.bmi} hint={result.bmiLabel} tone={result.bmiTone} />
        <Stat label="نطاق الوزن الصحي" value={result.healthyLow != null && result.healthyHigh != null ? `${result.healthyLow} – ${result.healthyHigh}` : null} unit="كجم" />
        <Stat label="الوزن المثالي (Devine)" value={result.idealWeight} unit="كجم" hint="مرجع سريع، مش هدف" />
        <Stat label="نسبة الدهون" value={result.bodyFat} unit="%" hint={result.bodyFat != null ? result.bodyFatLabel : (result.bodyFatMissing ?? '')} />
        <Stat label="كتلة الدهون" value={result.fatMass} unit="كجم" />
        <Stat label="الكتلة الخالية من الدهون" value={result.leanMass} unit="كجم" hint="عضلات + عظام + مية" />
        <Stat label="محيط الوسط ÷ الطول" value={result.waistHeightRatio} hint="الأفضل أقل من 0.5" />
        <Stat label="تقييم محيط الوسط" value={result.waistLabel} tone={result.waistTone} hint={patient.waistCm ? `${patient.waistCm} سم` : 'غير مسجل'} />
        <Stat label="معدل الأيض الأساسي BMR" value={result.bmr} unit="سعرة" />
        <Stat label="إجمالي الطاقة TDEE" value={result.tdee} unit="سعرة" />
        <Stat label="سعرات الهدف" value={result.calorieTarget} unit="سعرة/يوم" tone="green" hint="بحد أدنى آمن 1200/1500" />
        <Stat label="فرق السعرات عن TDEE" value={result.calorieDelta} unit="سعرة" hint="موجب = عجز (تخسيس)" />
        <Stat label="البروتين" value={result.protein} unit="جم/يوم" hint={result.proteinWeight != null ? `محسوب على ${result.proteinWeight} كجم` : undefined} />
        <Stat label="الدهون" value={result.fat} unit="جم/يوم" hint="25٪ من سعرات الهدف" />
        <Stat label="الكربوهيدرات" value={result.carbs} unit="جم/يوم" hint="الباقي بعد البروتين والدهون" />
        <Stat label="الماء" value={result.water} unit="لتر/يوم" hint="35 مل لكل كجم" />
        {result.weeksToTarget != null && (
          <Stat label="المدة المتوقعة للهدف" value={result.weeksToTarget} unit="أسبوع" hint="تقدير على معدل الهدف" />
        )}
      </div>

      {result.warnings.length > 0 && (
        <div className="mt-3">
          <Alert tone="amber" title="تنبيهات">
            <ul className="list-inside list-disc space-y-0.5">
              {result.warnings.map((warning) => <li key={warning}>{warning}</li>)}
            </ul>
          </Alert>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
        <p className="inline-flex items-center gap-1.5 text-[10px] leading-4 text-muted-foreground">
          <Info className="size-3" /> أرقام تقديرية لبالبغين الأصحاء، مش بديل عن التقييم الإكلينيكي. الحاسبة بتستخدم نفس معادلات ملف الإكسيل.
        </p>
        {onApply && (
          <Button type="button" size="sm" onClick={() => onApply(result)} disabled={busy || result.calorieTarget == null} className="rounded-full">
            <Sparkles className="size-3.5" /> {applyLabel}
          </Button>
        )}
      </div>
    </SectionCard>
  );
}
