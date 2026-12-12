import { useEffect, useRef, useState } from 'react';
import { BadgeCheck, ClipboardList, FileClock, Plus, Save, Send, Sparkles } from 'lucide-react';
import { api, errorMessage } from '@/api';
import { useCatalog } from '@/catalog';
import { Alert, Badge, EmptyState, SectionCard, Spinner } from '@/components/ui-kit';
import { Button } from '@/components/ui/button';
import { CONDITION_LABELS, fmtDate, fmtDateTime } from '@/utils';
import type { PatientDetail, Plan, PlanItem } from '@/types';
import { CalorieCalc } from '@/components/calorie-calc';
import { MealSuggestions, type SuggestedMeal } from '@/components/meal-suggestions';
import { WeekTable } from '@/components/week-table';
import { buildWeek, type WeekDay } from '@/week';
import { SEASON_LABELS, currentSeason, seasonLabel, type Season } from '@/seasons';
import type { DietPattern, Macros } from '@/nutrition';

interface MealDraft {
  name: string;
  time: string;
  calories: string;
  items: PlanItem[];
}

export function PlanManager({ detail, onChanged }: { detail: PatientDetail; onChanged: () => void }) {
  const { catalog } = useCatalog();
  const patient = detail.patient;
  const conditions = patient.conditions?.length ? patient.conditions : (patient.condition ? [patient.condition] : []);
  const template = catalog?.plans?.find((item) => item.condition === (patient.condition ?? 'obesity'));

  const [title, setTitle] = useState('');
  const [calories, setCalories] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [publishing, setPublishing] = useState<string | null>(null);
  const [mealDraft, setMealDraft] = useState<MealDraft[]>([]);
  const [mealsBusy, setMealsBusy] = useState(false);
  const [mealsNotice, setMealsNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [targets, setTargets] = useState<Macros | null>(null);
  const [pattern, setPattern] = useState<DietPattern>('normal');
  const [showMacros, setShowMacros] = useState(false);
  const [week, setWeek] = useState<WeekDay[]>([]);
  const [weekBusy, setWeekBusy] = useState(false);
  const [weekSaved, setWeekSaved] = useState(false);
  const [season, setSeason] = useState<Season>(currentSeason());
  const [liveTargets, setLiveTargets] = useState<Macros | null>(null);
  const autoWeek = useRef('');
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current || !patient) return;
    initialized.current = true;
    const current = detail.plan;
    setTitle(current?.title ?? (template ? `${template.title} — ${patient.name.split(' ')[0]}` : `${patient.name} — خطة تغذية علاجية`));
    setCalories(String(current?.target_calories ?? patient.target_calories ?? template?.target_calories ?? 1800));
    setNotes('');
    const stored = current?.content?.targets;
    if (stored?.calories && stored.protein && stored.carbs && stored.fat) {
      setTargets({ kcal: stored.calories, protein: stored.protein, carbs: stored.carbs, fat: stored.fat });
    }
    if (stored?.pattern) setPattern(stored.pattern);
    setShowMacros(stored?.showMacros === true);
  }, [detail.plan, patient, template]);

  const history = detail.plan_history ?? [];
  const current = detail.plan;
  const currentId = current?.id ?? '';

  // A saved week comes back as it was stored, alternatives and all.
  useEffect(() => {
    const stored = current?.content.week ?? [];
    setWeek(stored.map((day) => ({
      day: day.day,
      meals: day.meals.map((meal) => ({
        slot: 'breakfast' as const,
        name: meal.name,
        time: meal.time ?? '',
        calories: meal.calories ?? 0,
        items: (meal.items ?? []).map((item) => ({ text: item.text, grams: item.grams ?? 0 })),
        alternatives: (meal.alternatives ?? []).map((alt) => ({
          calories: alt.calories ?? 0,
          items: (alt.items ?? []).map((item) => ({ text: item.text, grams: item.grams ?? 0 })),
        })),
      })),
    })));
    setWeekSaved(stored.length > 0);
  }, [currentId]);

  useEffect(() => {
    if (!current) { setMealDraft([]); return; }
    setMealDraft(current.content.meals.map((meal) => ({
      name: meal.name,
      time: meal.time ?? '',
      calories: meal.calories != null ? String(meal.calories) : '',
      items: (meal.items ?? []).map((item) => (typeof item === 'string' ? { text: item, grams: null } : item)),
    })));
    setMealsNotice(null);
  }, [currentId]);

  function updateMeal(index: number, patch: Partial<MealDraft>) {
    setMealDraft((list) => list.map((meal, position) => (position === index ? { ...meal, ...patch } : meal)));
  }

  async function saveMeals() {
    if (!current) return;
    setError(null);
    setMealsNotice(null);
    const meals = mealDraft.map((meal) => ({
      name: meal.name,
      time: meal.time.trim() ? meal.time.trim() : null,
      calories: meal.calories.trim() === '' ? null : Number(meal.calories),
      items: meal.items.map((item) => ({ text: item.text, grams: item.grams ?? null })),
    }));
    setMealsBusy(true);
    try {
      const result = await api<{ message?: string }>(`/api/admin/patients/${patient.id}/plans/${current.id}/meals`, {
        method: 'PATCH',
        body: { meals },
      });
      setMealsNotice(result.message ?? 'تم حفظ الوجبات.');
      onChanged();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setMealsBusy(false);
    }
  }

  async function createDraft() {
    setError(null);
    setNotice(null);
    if (title.trim().length < 3) {
      setError('اكتب عنوانًا واضحًا للخطة.');
      return;
    }
    const target = Number(calories);
    if (!Number.isFinite(target) || target < 800 || target > 5000) {
      setError('هدف السعرات يجب أن يكون بين 800 و5000 سعرة.');
      return;
    }
    setBusy(true);
    try {
      const result = await api<{ message?: string }>(`/api/admin/patients/${patient.id}/plan`, {
        method: 'POST',
        body: {
          title: title.trim(),
          target_calories: target,
          ...(notes.trim() ? { notes: notes.trim() } : {}),
          ...(targets ? { targets: {
            calories: Math.round(targets.kcal),
            protein: Math.round(targets.protein),
            carbs: Math.round(targets.carbs),
            fat: Math.round(targets.fat),
            pattern,
            showMacros,
          } } : {}),
        },
      });
      setNotice(result.message ?? 'تم حفظ المسودة.');
      setNotes('');
      onChanged();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  async function publish(plan: Plan) {
    setError(null);
    setNotice(null);
    setPublishing(plan.id);
    try {
      const result = await api<{ message?: string }>(`/api/admin/patients/${patient.id}/plans/${plan.id}/publish`, { method: 'POST' });
      setNotice(result.message ?? 'تم اعتماد الخطة وإرسالها للمريض.');
      onChanged();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setPublishing(null);
    }
  }

  // Every input the calculator needs comes from the patient's own file: her newest
  // measurement when she has one, the profile field otherwise.
  const latestWeightVital = detail.vitals.find((vital) => vital.weight_kg != null) ?? null;
  const latestWaist = detail.vitals.find((vital) => vital.waist_cm != null) ?? null;
  const latestNeck = detail.vitals.find((vital) => vital.neck_cm != null) ?? null;
  const latestHip = detail.vitals.find((vital) => vital.hip_cm != null) ?? null;
  const age = patient.birth_year ? new Date().getFullYear() - patient.birth_year : null;
  const calcPatient = {
    name: patient.name,
    sex: patient.gender,
    age,
    heightCm: patient.height_cm,
    waistCm: latestWaist?.waist_cm ?? patient.waist_cm,
    waistAt: latestWaist?.measured_at ?? null,
    neckCm: latestNeck?.neck_cm ?? patient.neck_cm,
    neckAt: latestNeck?.measured_at ?? null,
    hipCm: latestHip?.hip_cm ?? patient.hip_cm,
    hipAt: latestHip?.measured_at ?? null,
    activity: patient.activity_level,
    goal: patient.goal,
    targetWeightKg: patient.target_weight,
  };

  function applyTargets(result: { calorieTarget: number | null; protein: number | null; carbs: number | null; fat: number | null }) {
    if (result.calorieTarget == null || result.protein == null || result.carbs == null || result.fat == null) return;
    setTargets({ kcal: result.calorieTarget, protein: result.protein, carbs: result.carbs, fat: result.fat });
    setCalories(String(result.calorieTarget));
    setNotice('الأرقام اتحطت كهدف للخطة. اقترحي الوجبات تحت، أو عدّلي الخطة بنفسك.');
  }

  function applySuggestedMeals(meals: SuggestedMeal[]) {
    setMealDraft(meals.map((meal) => ({
      name: meal.name,
      time: meal.time,
      calories: String(Math.round(meal.macros.kcal)),
      items: meal.items.map((item) => ({ text: item.text, grams: item.grams })),
    })));
    setNotice('الوجبات اتحولت لمسودة الخطة. راجعيها واحفظيها.');
  }

  async function saveWeek() {
    if (!current || week.length === 0) return;
    setError(null);
    setWeekBusy(true);
    try {
      const result = await api<{ message?: string }>(`/api/admin/patients/${patient.id}/plans/${current.id}/meals`, {
        method: 'PATCH',
        body: {
          meals: mealDraft.map((meal) => ({
            name: meal.name,
            time: meal.time.trim() ? meal.time.trim() : null,
            calories: meal.calories.trim() === '' ? null : Number(meal.calories),
            items: meal.items.map((item) => ({ text: item.text, grams: item.grams ?? null })),
          })),
          week: week.map((day) => ({
            day: day.day,
            meals: day.meals.map((meal) => ({
              name: meal.name,
              time: meal.time || null,
              calories: meal.calories,
              items: meal.items.map((item) => ({ text: item.text, grams: item.grams })),
              alternatives: meal.alternatives.map((alt) => ({
                calories: alt.calories,
                items: alt.items.map((item) => ({ text: item.text, grams: item.grams })),
              })),
            })),
          })),
        },
      });
      setWeekSaved(true);
      setNotice(result.message ?? 'تم حفظ الأسبوع في الخطة.');
      onChanged();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setWeekBusy(false);
    }
  }

  // The week builds itself from her file as soon as the calculator has numbers: she opens
  // the patient, reviews and edits, then saves. No building from zero.
  useEffect(() => {
    if (!liveTargets || liveTargets.kcal == null || liveTargets.protein == null) return;
    if (week.length > 0) return;
    const signature = `${patient.id}:${Math.round(liveTargets.kcal)}:${pattern}:${season}:${conditions.join(',')}`;
    if (autoWeek.current === signature) return;
    autoWeek.current = signature;
    setWeek(buildWeek(
      { kcal: liveTargets.kcal, protein: liveTargets.protein, carbs: liveTargets.carbs ?? 0, fat: liveTargets.fat ?? 0 },
      { pattern, conditions, season },
    ));
  }, [liveTargets, week.length, patient.id, pattern, season, conditions]);

  function generateWeek() {
    if (!targets) return;
    setWeekBusy(true);
    try {
      setWeek(buildWeek(
        { kcal: targets.kcal, protein: targets.protein, carbs: targets.carbs, fat: targets.fat },
        { pattern, conditions, season },
      ));
    } finally {
      setWeekBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <CalorieCalc
        patient={calcPatient}
        latestWeight={latestWeightVital ? { kg: latestWeightVital.weight_kg ?? 0, at: latestWeightVital.measured_at } : null}
        onApply={applyTargets}
        onResult={(result) => setLiveTargets({
          kcal: result.calorieTarget ?? 0,
          protein: result.protein ?? 0,
          carbs: result.carbs ?? 0,
          fat: result.fat ?? 0,
        })}
        applyLabel="استخدمي الأرقام دي كهدف للخطة"
      />

      <MealSuggestions
        targets={targets ? { kcal: targets.kcal, protein: targets.protein, carbs: targets.carbs, fat: targets.fat } : null}
        pattern={pattern}
        onPatternChange={setPattern}
        season={season}
        onSeasonChange={setSeason}
        conditions={conditions}
        onApply={applySuggestedMeals}
        busy={mealsBusy}
      />

      {week.length > 0 ? (
        <WeekTable
          week={week}
          season={season}
          target={targets?.kcal ?? patient.target_calories ?? 0}
          onRegenerate={generateWeek}
          onSave={current ? saveWeek : undefined}
          busy={weekBusy}
          saved={weekSaved}
        />
      ) : (
        <SectionCard
          title="الخطة الأسبوعية"
          description="سبعة أيام بوجباتها وبدايلها، الكميات محسوبة على نفس هدف اليوم."
          action={<Badge tone="blue">جديد</Badge>}
        >
          {targets ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] leading-5 text-muted-foreground">
                الهدف {Math.round(targets.kcal)} سعرة · بروتين {Math.round(targets.protein)} جم · كارب {Math.round(targets.carbs)} جم · دهون {Math.round(targets.fat)} جم.
              </p>
              <Button type="button" size="sm" className="rounded-full" onClick={generateWeek} disabled={weekBusy}>
                اقترحي أسبوع كامل
              </Button>
            </div>
          ) : (
            <p className="text-[11px] text-muted-foreground">احسبي السعرات والماكروز من الحاسبة فوق الأول، وبعدين اقترحي الأسبوع.</p>
          )}
        </SectionCard>
      )}

      <SectionCard
        title="الخطة الغذائية"
        description="كل حاجة هنا مسودة. الخطة ما بتوصلش للمريضة غير بعد ما تعتمديها بنفسك."
        action={current ? <Badge tone={current.status === 'published' ? 'green' : 'amber'}>{current.status === 'published' ? 'معتمدة ومرسلة' : 'مسودة قيد المراجعة'}</Badge> : undefined}
      >
        {error && <div className="mb-3"><Alert tone="red">{error}</Alert></div>}
        {notice && <div className="mb-3"><Alert tone="green">{notice}</Alert></div>}

        {current ? (
          <div className="rounded-2xl border border-border/80 bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{current.title}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {CONDITION_LABELS[current.condition]} · هدف {current.target_calories} سعرة يوميًا · {current.content.meals.length} وجبات
                  {current.created_at ? ` · أُنشئت ${fmtDate(current.created_at)}` : ''}
                </p>
              </div>
              <Badge tone={current.status === 'published' ? 'green' : 'amber'}>{current.status === 'published' ? 'مرسلة للمريض' : 'لم تُرسل بعد'}</Badge>
            </div>
            {(current.content.guidelines ?? []).length > 0 && (
              <ul className="mt-2 space-y-0.5 rounded-xl bg-muted/50 px-3 py-2">
                {(current.content.guidelines ?? []).map((line, index) => (
                  <li key={index} className="text-[11px] leading-5 text-muted-foreground">• {line}</li>
                ))}
              </ul>
            )}
            {current.notes && <p className="mt-2 rounded-xl bg-amber-50/70 px-3 py-2 text-[11px] leading-5 text-amber-950">ملاحظات: {current.notes}</p>}
            {/* Every line with its amount, so the plan she approved reads the same here. */}
            <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
              {current.content.meals.map((meal, index) => (
                <li key={`${meal.name}-${index}`} className="rounded-lg bg-muted/60 px-2.5 py-1.5 text-[11px]">
                  <p>
                    <span className="font-semibold">{meal.name}</span>
                    {meal.time ? <span className="text-muted-foreground"> · {meal.time}</span> : null}
                    {meal.calories ? <span className="text-muted-foreground"> · {meal.calories} سعرة</span> : null}
                  </p>
                  <ul className="mt-0.5 space-y-0.5">
                    {(meal.items ?? []).map((item, itemIndex) => (
                      <li key={itemIndex} className="text-[11px] leading-5 text-muted-foreground">
                        {item.text}
                        {item.grams != null ? <span className="text-[10px]"> · {item.grams} جم</span> : null}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            {current.status !== 'published' && (
              <div className="mt-3 flex justify-end">
                <Button type="button" onClick={() => void publish(current)} disabled={publishing === current.id} className="rounded-full px-5">
                  {publishing === current.id ? <Spinner className="text-primary-foreground" /> : <Send className="size-4" />} اعتماد وإرسال للمريض
                </Button>
              </div>
            )}
          </div>
        ) : (
          <EmptyState icon={<ClipboardList className="size-5" />} title="لا توجد خطة مخصصة بعد" description="أنشئ مسودة خطة من النموذج أدناه؛ سيتولد محتواها من حالة المريض وأمراضه المصاحبة." />
        )}
      </SectionCard>

      {current && (
        <SectionCard
          title="وجبات الخطة وأوقاتها"
          description="حدّدي وقت كل وجبة وعدّلي المقادير لمريضتك. كل سطر في خانة المقادير عنصر واحد، تقدري تزيدي سطر أو تمسحيه."
          action={<Badge tone="slate">{mealDraft.length} وجبات</Badge>}
        >
          {mealsNotice && <div className="mb-3"><Alert tone="green">{mealsNotice}</Alert></div>}
          <div className="space-y-3">
            {mealDraft.map((meal, index) => (
              <div key={meal.name + index} className="rounded-2xl border border-border/80 bg-card p-3">
                <div className="flex flex-wrap items-end gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{meal.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {meal.items.length} عنصر
                      {meal.items.some((item) => item.grams != null)
                        ? ` · ${Math.round(meal.items.reduce((total, item) => total + (item.grams ?? 0), 0))} جم`
                        : ''}
                    </p>
                  </div>
                  <div className="w-28">
                    <label htmlFor={'meal-time-' + index} className="text-[11px] font-semibold">الوقت</label>
                    <input
                      id={'meal-time-' + index}
                      className="input-base mt-1"
                      value={meal.time}
                      onChange={(event) => updateMeal(index, { time: event.target.value })}
                      maxLength={20}
                      placeholder="8:00 ص"
                    />
                  </div>
                  <div className="w-24">
                    <label htmlFor={'meal-cal-' + index} className="text-[11px] font-semibold">سعرات</label>
                    <input
                      id={'meal-cal-' + index}
                      type="number"
                      inputMode="numeric"
                      className="input-base mt-1"
                      value={meal.calories}
                      onChange={(event) => updateMeal(index, { calories: event.target.value })}
                      placeholder="350"
                    />
                  </div>
                </div>
                <label htmlFor={'meal-items-' + index} className="mt-2 block text-[11px] font-semibold">المقادير (كل سطر فيه الكمية المحسوبة والجرامات جنبه)</label>
                <textarea
                  id={'meal-items-' + index}
                  className="input-base mt-1 min-h-20 resize-y py-2 text-xs leading-6"
                  value={meal.items.map((item) => item.text).join('\n')}
                  onChange={(event) => updateMeal(index, {
                    items: event.target.value.split('\n').map((line) => {
                      const text = line.trim();
                      const known = meal.items.find((item) => item.text === text);
                      return { text, grams: known?.grams ?? null };
                    }).filter((item) => item.text.length > 0),
                  })}
                  rows={Math.max(3, meal.items.length + 1)}
                />
                {meal.items.some((item) => item.grams != null) && (
                  <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-muted-foreground">
                    {meal.items.filter((item) => item.grams != null).map((item, itemIndex) => (
                      <span key={itemIndex}>{item.text}: <b className="font-semibold">{item.grams} جم</b></span>
                    ))}
                  </p>
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-muted-foreground">التعديل يخص هذه المريضة فقط، ولا يغيّر القالب العام.</p>
            <Button type="button" onClick={() => void saveMeals()} disabled={mealsBusy} className="rounded-full px-5">
              {mealsBusy ? <Spinner className="text-primary-foreground" /> : <Save className="size-4" />} حفظ الوجبات
            </Button>
          </div>
        </SectionCard>
      )}

      <SectionCard
        title="إنشاء مسودة خطة جديدة"
        description="يعتمد المحتوى تلقائيًا على الحالة الأساسية والأمراض المصاحبة (سمنة + ضغط/سكر/غدة...). راجعها ثم اعتمدها."
        action={<Badge tone="blue"><Sparkles className="size-3.5" /> مبنية على الحالة</Badge>}
      >
        <div className="grid gap-3 sm:grid-cols-[1.6fr_.7fr]">
          <div className="space-y-1.5">
            <label htmlFor="plan-title" className="text-xs font-semibold">عنوان الخطة</label>
            <input id="plan-title" className="input-base" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={80} placeholder="خطة تغذية علاجية لخسارة الوزن" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="plan-calories" className="text-xs font-semibold">هدف السعرات</label>
            <input id="plan-calories" type="number" inputMode="numeric" min={800} max={5000} className="input-base" value={calories} onChange={(event) => setCalories(event.target.value)} />
          </div>
        </div>
        <div className="mt-3 space-y-1.5">
          <label htmlFor="plan-notes" className="text-xs font-semibold">ملاحظات للمريض (اختياري)</label>
          <textarea id="plan-notes" className="input-base min-h-24 resize-y py-2.5 text-sm" value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={2000} placeholder="تعديلات خاصة: حساسية غذائية، أدوية، مواعيد وجبات..." />
        </div>
        <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
          الحالات المراعية: {conditions.length ? conditions.map((id) => CONDITION_LABELS[id]).join('، ') : 'لم تُسجل أمراض مصاحبة'}.
          {targets ? ` · هدف الماكروز: بروتين ${Math.round(targets.protein)} جم · كارب ${Math.round(targets.carbs)} جم · دهون ${Math.round(targets.fat)} جم` : ''}
        </p>
        <label className="mt-2 flex items-center gap-2 text-[11px] font-semibold">
          <input type="checkbox" checked={showMacros} onChange={(event) => setShowMacros(event.target.checked)} />
          اعرضي السعرات والهدف للمريضة (افتراضيًا بتشوف المكيال بس)
        </label>
        <div className="mt-3 flex justify-end">
          <Button type="button" onClick={() => void createDraft()} disabled={busy} className="rounded-full px-5">
            {busy ? <Spinner className="text-primary-foreground" /> : <Plus className="size-4" />} حفظ المسودة
          </Button>
        </div>
      </SectionCard>

      <SectionCard title="سجل الخطط" description={`${history.length} خطة محفوظة لهذا المريض`}>
        {history.length === 0 ? (
          <p className="text-xs text-muted-foreground">لا يوجد سجل خطط بعد.</p>
        ) : (
          <ul className="divide-y divide-border/70">
            {history.map((plan) => (
              <li key={plan.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                <div>
                  <p className="text-sm font-semibold">{plan.title}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <FileClock className="size-3" /> {plan.created_at ? fmtDateTime(plan.created_at) : '—'}
                    {plan.published_at ? ` · اعتُمدت ${fmtDate(plan.published_at)}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={plan.status === 'published' ? 'green' : 'amber'}>{plan.status === 'published' ? 'معتمدة' : 'مسودة'}</Badge>
                  {plan.status !== 'published' && (
                    <Button type="button" size="sm" variant="outline" onClick={() => void publish(plan)} disabled={publishing === plan.id} className="rounded-full">
                      {publishing === plan.id ? <Spinner /> : <BadgeCheck className="size-3.5" />} اعتماد
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
