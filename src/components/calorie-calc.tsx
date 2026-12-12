import { useEffect, useMemo, useState } from 'react';
import { Calculator, Info, RotateCcw, Sparkles } from 'lucide-react';
import { Alert, Badge, SectionCard } from '@/components/ui-kit';
import { Button } from '@/components/ui/button';
import {
  ACTIVITY_LEVELS, GOAL_OPTIONS, calculateNutrition,
  type ActivityId, type CalcResult, type GoalId,
} from '@/nutrition';
import { fmtDate } from '@/utils';

// Everything here comes from the patient's own file: the profile fields she filled in
// plus her newest measurement. The dietitian can still change any of it for this
// calculation, and the numbers follow immediately.
export interface CalcPatient {
  name: string;
  sex: 'male' | 'female' | null;
  age: number | null;
  heightCm: number | null;
  waistCm: number | null;
  waistAt?: string | null;
  neckCm: number | null;
  neckAt?: string | null;
  hipCm: number | null;
  hipAt?: string | null;
  activity: string | null;
  goal: string | null;
  targetWeightKg: number | null;
}

interface Props {
  patient: CalcPatient;
  latestWeight: { kg: number; at: string } | null;
  onApply?: (result: CalcResult) => void;
  // The current numbers, so the plan can be built without her pressing anything.
  onResult?: (result: CalcResult) => void;
  applyLabel?: string;
  busy?: boolean;
}

const toneClass: Record<string, string> = {
  green: 'text-emerald-700',
  amber: 'text-amber-700',
  red: 'text-red-700',
  slate: 'text-muted-foreground',
};

const isActivity = (value: string | null): value is ActivityId =>
  ACTIVITY_LEVELS.some((item) => item.id === value);
const isGoal = (value: string | null): value is GoalId =>
  GOAL_OPTIONS.some((item) => item.id === value);

interface Form {
  activity: ActivityId;
  goal: GoalId;
  neck: string;
  hip: string;
  target: string;
  sex: 'male' | 'female' | '';
  age: string;
  height: string;
  weight: string;
}

function initialForm(patient: CalcPatient, latestWeight: Props['latestWeight']): Form {
  let goal: GoalId = 'maintain';
  if (isGoal(patient.goal)) goal = patient.goal;
  else if (patient.targetWeightKg && latestWeight && patient.targetWeightKg < latestWeight.kg) goal = 'lose_half';
  else if (patient.targetWeightKg && latestWeight && patient.targetWeightKg > latestWeight.kg) goal = 'gain_quarter';
  return {
    activity: isActivity(patient.activity) ? patient.activity : 'sedentary',
    goal,
    neck: patient.neckCm != null ? String(patient.neckCm) : '',
    hip: patient.hipCm != null ? String(patient.hipCm) : '',
    target: patient.targetWeightKg != null ? String(patient.targetWeightKg) : '',
    sex: patient.sex ?? '',
    age: patient.age != null ? String(patient.age) : '',
    height: patient.heightCm != null ? String(patient.heightCm) : '',
    weight: latestWeight ? String(latestWeight.kg) : '',
  };
}

function sourceHint(value: number | null, at?: string | null): string {
  if (value == null) return 'مش مسجل في الملف';
  return at ? `من قياس ${fmtDate(at)}` : 'من ملف المريضة';
}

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

export function CalorieCalc({ patient, latestWeight, onApply, onResult, applyLabel = 'استخدمي الأرقام دي في الخطة', busy }: Props) {
  const initial = useMemo(() => initialForm(patient, latestWeight), [patient, latestWeight]);
  const [form, setForm] = useState<Form>(initial);

  // The patient's file can arrive or change after the first render (a new measurement,
  // an edited profile), so the fields follow it until the dietitian edits them herself.
  useEffect(() => { setForm(initial); }, [initial]);

  const edited = form.activity !== initial.activity
    || form.goal !== initial.goal
    || form.neck !== initial.neck
    || form.hip !== initial.hip
    || form.target !== initial.target
    || form.sex !== initial.sex
    || form.age !== initial.age
    || form.height !== initial.height
    || form.weight !== initial.weight;

  const result = useMemo(() => calculateNutrition({
    sex: form.sex === '' ? null : form.sex,
    age: form.age.trim() ? Number(form.age) : null,
    heightCm: form.height.trim() ? Number(form.height) : null,
    weightKg: form.weight.trim() ? Number(form.weight) : null,
    waistCm: patient.waistCm,
    neckCm: form.neck.trim() ? Number(form.neck) : null,
    hipCm: form.hip.trim() ? Number(form.hip) : null,
    activity: form.activity,
    goal: form.goal,
    targetWeightKg: form.target.trim() ? Number(form.target) : null,
  }), [patient, latestWeight, form]);

  useEffect(() => {
    onResult?.(result);
  }, [result, onResult]);

  // Exactly what is missing, in her words, so a dash never stands there unexplained.
  const missingCore = [
    !form.sex ? 'الجنس' : null,
    !form.age.trim() ? 'السن' : null,
    !form.height.trim() ? 'الطول' : null,
    !form.weight.trim() ? 'الوزن' : null,
  ].filter((item): item is string => item != null);
  const missingFat = [
    patient.waistCm == null ? 'محيط الوسط' : null,
    !form.neck.trim() ? 'محيط الرقبة' : null,
    form.sex === 'female' && !form.hip.trim() ? 'محيط الأرداف' : null,
  ].filter((item): item is string => item != null);
  const needsCore = missingCore.join(' و');
  const set = (patch: Partial<Form>) => setForm((prev) => ({ ...prev, ...patch }));

  const fromFile = [
    form.weight.trim() ? `الوزن ${form.weight} كجم${latestWeight ? ` (قياس ${fmtDate(latestWeight.at)})` : ''}` : null,
    form.height.trim() ? `الطول ${form.height} سم` : null,
    form.age.trim() ? `السن ${form.age}` : null,
    form.sex ? (form.sex === 'female' ? 'أنثى' : 'ذكر') : null,
    patient.waistCm != null ? `الوسط ${patient.waistCm} سم` : null,
  ].filter(Boolean).join(' · ');

  return (
    <SectionCard
      title={<span className="inline-flex items-center gap-2"><Calculator className="size-4 text-primary" /> حاسبة السعرات والماكروز</span>}
      description="بتتقرا من ملف المريضة أوتوماتيك: الوزن والطول والسن والجنس والوسط والرقبة والأرداف والنشاط والهدف. عدّلي أي رقم لو حبتي."
      action={<Badge tone="slate">Mifflin-St Jeor · US Navy</Badge>}
    >
      {missingCore.length > 0 && (
        <div className="mb-3">
          <Alert tone="amber" title={`محتاجة ${needsCore} عشان الحساب يطلع`}>
            الخانات الناقصة معلّمة بالأصفر تحت. اكتبيها هنا مرة واحدة، أو خلي المريضة تكتبها في ملفها.
            {missingCore.length > 0 ? ' من غيرهم BMR وTDEE وسعرات الهدف والماكروز ما بيتحسبوش.' : ''}
          </Alert>
        </div>
      )}

      {fromFile && (
        <p className="mb-3 rounded-xl bg-muted/40 px-3 py-2 text-[11px] leading-5 text-muted-foreground">
          الأرقام دي جاية من ملف {patient.name}: {fromFile}
        </p>
      )}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor="calc-height" className="mb-1 block text-[11px] font-semibold">الطول (سم)</label>
          <input
            id="calc-height"
            className={`input-base ${form.height.trim() ? '' : 'ring-2 ring-amber-400'}`}
            inputMode="decimal"
            value={form.height}
            onChange={(event) => set({ height: event.target.value })}
            placeholder="163"
          />
          <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">{patient.heightCm != null ? 'من ملف المريضة' : 'مش مسجل في الملف'}</p>
        </div>
        <div>
          <label htmlFor="calc-weight" className="mb-1 block text-[11px] font-semibold">الوزن (كجم)</label>
          <input
            id="calc-weight"
            className={`input-base ${form.weight.trim() ? '' : 'ring-2 ring-amber-400'}`}
            inputMode="decimal"
            value={form.weight}
            onChange={(event) => set({ weight: event.target.value })}
            placeholder="78"
          />
          <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
            {latestWeight ? `من قياس ${fmtDate(latestWeight.at)}` : 'مفيش وزن مسجل في القياسات'}
          </p>
        </div>
        <div>
          <label htmlFor="calc-activity" className="mb-1 block text-[11px] font-semibold">مستوى النشاط</label>
          <select id="calc-activity" className="input-base" value={form.activity} onChange={(event) => set({ activity: event.target.value as ActivityId })}>
            {ACTIVITY_LEVELS.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
          <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
            {patient.activity ? 'من ملف المريضة' : 'مش مسجل — اختاري'}
          </p>
        </div>
        <div>
          <label htmlFor="calc-goal" className="mb-1 block text-[11px] font-semibold">الهدف</label>
          <select id="calc-goal" className="input-base" value={form.goal} onChange={(event) => set({ goal: event.target.value as GoalId })}>
            {GOAL_OPTIONS.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
          <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
            {patient.goal ? 'من ملف المريضة' : 'مش مسجل — مقترح من الوزن المستهدف'}
          </p>
        </div>
        <div>
          <label htmlFor="calc-sex" className="mb-1 block text-[11px] font-semibold">الجنس</label>
          <select id="calc-sex" className={`input-base ${form.sex ? '' : 'ring-2 ring-amber-400'}`} value={form.sex} onChange={(event) => set({ sex: event.target.value as Form['sex'] })}>
            <option value="">اختاري</option>
            <option value="female">أنثى</option>
            <option value="male">ذكر</option>
          </select>
          <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
            {patient.sex ? 'من ملف المريضة' : 'مش مسجل في الملف'}
          </p>
        </div>
        <div>
          <label htmlFor="calc-age" className="mb-1 block text-[11px] font-semibold">السن (سنة)</label>
          <input id="calc-age" className={`input-base ${form.age.trim() ? '' : 'ring-2 ring-amber-400'}`} inputMode="numeric" value={form.age} onChange={(event) => set({ age: event.target.value })} placeholder="36" />
          <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
            {patient.age != null ? 'محسوب من سنة الميلاد في الملف' : 'مش مسجل في الملف'}
          </p>
        </div>
        <div>
          <label htmlFor="calc-target" className="mb-1 block text-[11px] font-semibold">الوزن المستهدف (كجم)</label>
          <input id="calc-target" className="input-base" inputMode="decimal" value={form.target} onChange={(event) => set({ target: event.target.value })} placeholder="كجم" />
          <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">
            {patient.targetWeightKg != null ? 'من ملف المريضة' : 'مش مسجل في الملف'}
          </p>
        </div>
        <div>
          <label htmlFor="calc-neck" className="mb-1 block text-[11px] font-semibold">محيط الرقبة (سم)</label>
          <input id="calc-neck" className="input-base" inputMode="decimal" value={form.neck} onChange={(event) => set({ neck: event.target.value })} placeholder="سم" />
          <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">{sourceHint(patient.neckCm, patient.neckAt)}</p>
        </div>
        <div>
          <label htmlFor="calc-hip" className="mb-1 block text-[11px] font-semibold">محيط الأرداف (سم)</label>
          <input id="calc-hip" className="input-base" inputMode="decimal" value={form.hip} onChange={(event) => set({ hip: event.target.value })} placeholder="سم" />
          <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">{sourceHint(patient.hipCm, patient.hipAt)}</p>
        </div>
        <div className="flex items-end">
          <div className="w-full">
            <p className="text-[10px] leading-4 text-muted-foreground">
              محيط الوسط: {patient.waistCm != null ? `${patient.waistCm} سم` : 'مش مسجل'}
              {patient.waistAt ? ` (قياس ${fmtDate(patient.waistAt)})` : ''}
            </p>
            {edited && (
              <Button type="button" variant="ghost" size="sm" className="mt-1 h-7 rounded-full px-2 text-[11px]" onClick={() => setForm(initial)}>
                <RotateCcw className="size-3" /> رجّعي بيانات الملف
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        <Stat label="مؤشر كتلة الجسم" value={result.bmi} hint={result.bmiLabel} tone={result.bmiTone} />
        <Stat label="نطاق الوزن الصحي" value={result.healthyLow != null && result.healthyHigh != null ? `${result.healthyLow} – ${result.healthyHigh}` : null} unit="كجم" />
        <Stat label="الوزن المثالي (Devine)" value={result.idealWeight} unit="كجم" hint="مرجع سريع، مش هدف" />
        <Stat label="نسبة الدهون" value={result.bodyFat} unit="%" hint={result.bodyFat != null ? result.bodyFatLabel : (result.bodyFatMissing ?? (missingFat.length ? `محتاجة ${missingFat.join(' و')}` : ''))} />
        <Stat label="كتلة الدهون" value={result.fatMass} unit="كجم" />
        <Stat label="الكتلة الخالية من الدهون" value={result.leanMass} unit="كجم" hint="عضلات + عظام + مية" />
        <Stat label="محيط الوسط ÷ الطول" value={result.waistHeightRatio} hint="الأفضل أقل من 0.5" />
        <Stat label="تقييم محيط الوسط" value={result.waistLabel} tone={result.waistTone} hint={patient.waistCm ? `${patient.waistCm} سم` : 'غير مسجل'} />
        <Stat label="معدل الأيض الأساسي BMR" value={result.bmr} unit="سعرة" hint={result.bmr == null ? `محتاج ${needsCore}` : undefined} />
        <Stat label="إجمالي الطاقة TDEE" value={result.tdee} unit="سعرة" hint={result.tdee == null ? 'بيتحسب من BMR' : undefined} />
        <Stat label="سعرات الهدف" value={result.calorieTarget} unit="سعرة/يوم" tone="green" hint={result.calorieTarget == null ? 'بتتحسب من TDEE' : 'بحد أدنى آمن 1200/1500'} />
        <Stat label="فرق السعرات عن TDEE" value={result.calorieDelta} unit="سعرة" hint="موجب = عجز (تخسيس)" />
        <Stat label="البروتين" value={result.protein} unit="جم/يوم" hint={result.protein == null ? 'بيتحسب من الهدف' : (result.proteinWeight != null ? `محسوب على ${result.proteinWeight} كجم` : undefined)} />
        <Stat label="الدهون" value={result.fat} unit="جم/يوم" hint={result.fat == null ? 'بيتحسب من الهدف' : '25٪ من سعرات الهدف'} />
        <Stat label="الكربوهيدرات" value={result.carbs} unit="جم/يوم" hint={result.carbs == null ? 'بيتحسب من الهدف' : 'الباقي بعد البروتين والدهون'} />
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
