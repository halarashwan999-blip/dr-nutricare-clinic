import { useState, type FormEvent } from 'react';
import { useSession } from '@/session';
import { useApi } from '@/hooks';
import { api, errorMessage } from '@/api';
import { Alert, Badge, EmptyState, LoadingBlock, SectionCard, Spinner } from '@/components/ui-kit';
import { Button } from '@/components/ui/button';
import { MeasureHint, MeasureSketch } from '@/components/measure-sketch';
import { TrendChart } from '@/components/TrendChart';
import { WeekGrid } from '@/components/week-table';
import { patientNote } from '@/patient-assessment';
import { downloadPlanPdf } from '@/lib/plan-pdf';
import { InbodyUpload } from '@/components/inbody-upload';
import { PatientQuestions } from '@/pages/patient/Questions';
import { ACTIVITY_LEVELS, GOAL_OPTIONS } from '@/nutrition';
import {
  MEAL_LABELS, MEAL_ORDER, STATUS_LABELS, fmtMonthYear, bmiBand, bmiOf, bpBand, fmtDate, fmtDateTime, fmtShort, glucoseBand, todayInput, waistBand,
} from '@/utils';
import type { Appointment, ConditionId, Meal, Plan, User, Vital } from '@/types';

type Tone = 'green' | 'amber' | 'red' | 'slate';

// «أضف قياس» jumps to the measurement box that sits above «حالتي».
function focusWeight() {
  const field = document.getElementById('m-weight');
  field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  field?.focus();
}

interface PlanResponse {
  plan: Plan | null;
  source: 'assigned' | 'template';
  reviewed: boolean;
}

interface Note { id: string; body: string; created_at: string }
interface PlanRow { id: string; title: string; target_calories: number | null; published_at: string | null; created_at: string }

// The patient's whole app: the numbers she records, what the dietitian wrote, the
// approved plan and the way to reach her. Everything else lives on the dietitian side.
export function PatientHome() {
  const { user, refresh } = useSession();
  const vitals = useApi<Vital[]>('/api/vitals?limit=60');
  const plan = useApi<PlanResponse>('/api/plans/current');
  const notes = useApi<Note[]>('/api/notes');
  const history = useApi<PlanRow[]>('/api/plans/history');
  const meals = useApi<Meal[]>('/api/meals?date=' + todayInput());
  const appointments = useApi<Appointment[]>('/api/appointments');

  if (!user) return null;
  const readings = vitals.data ?? [];
  const latestWeight = readings.find((item) => item.weight_kg != null);
  const latestBp = readings.find((item) => item.systolic != null && item.diastolic != null);
  const latestGlucose = readings.find((item) => item.glucose != null);
  const bmi = bmiOf(latestWeight?.weight_kg, user.height_cm);
  const bmiInfo = bmiBand(bmi);
  const bpInfo = bpBand(latestBp?.systolic ?? null, latestBp?.diastolic ?? null);
  const glucoseInfo = glucoseBand(latestGlucose?.glucose ?? null, latestGlucose?.glucose_context ?? null);
  const waistInfo = waistBand(user.waist_cm, user.gender);
  const note = patientNote({
    bmi,
    waist: user.waist_cm,
    height: user.height_cm,
    gender: user.gender,
    systolic: latestBp?.systolic ?? null,
    diastolic: latestBp?.diastolic ?? null,
    glucose: latestGlucose?.glucose ?? null,
    glucoseContext: latestGlucose?.glucose_context ?? null,
    conditions: user.conditions ?? [],
  });
  const hasBp = (user.conditions ?? []).includes('hypertension');
  const hasDiabetes = (user.conditions ?? []).includes('diabetes');
  const approved = plan.data?.reviewed ? plan.data.plan : null;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">أهلًا {user.name.split(' ')[0]}</h1>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">قياساتك، وخطتك المعتمدة، وملاحظات الأخصائية في مكان واحد.</p>
      </header>

      <MeasurementsCard
        user={user}
        readings={readings}
        latestWeight={latestWeight}
        latestBp={latestBp}
        latestGlucose={latestGlucose}
        bmi={bmi}
        bmiInfo={bmiInfo}
        note={note}
        bpInfo={bpInfo}
        glucoseInfo={glucoseInfo}
        waistInfo={waistInfo}
        hasBp={hasBp}
        hasDiabetes={hasDiabetes}
        loading={vitals.loading}
        vitalsError={vitals.error}
        reloadVitals={vitals.reload}
        reloadUser={refresh}
      />

      <FoodLogCard meals={meals.data ?? []} loading={meals.loading} reload={meals.reload} />

      <SectionCard title="خطتي الغذائية المعتمدة" description={approved?.published_at ? `اعتمدتها الأخصائية في ${fmtDate(approved.published_at)}` : 'خطتك تظهر هنا بعد ما الأخصائية تعتمدها.'}>
        {plan.loading && !plan.data ? <LoadingBlock /> : !approved ? (
          <EmptyState
            icon={<span className="text-base">📋</span>}
            title="لسه مفيش خطة معتمدة"
            description="بنجهز خطتك على قياس حالتك، وأول ما تتعتمد هتلاقيها هنا."
          />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl bg-primary px-5 py-3 text-center text-primary-foreground">
                <p className="text-2xl font-bold">{approved.target_calories ?? '—'}</p>
                <p className="text-[10px] opacity-85">سعرة يوميًا</p>
              </div>
              <div>
                <p className="text-sm font-bold">{approved.title}</p>
                <p className="text-[11px] text-muted-foreground">
                  خطة أسبوعية — {fmtMonthYear(approved.published_at ?? approved.created_at)}
                </p>
                <p className="text-[11px] text-muted-foreground">المقادير بالمقاييس البيتية.</p>
              </div>
            </div>
            <div className="divide-y divide-border">
              {(approved.content?.meals ?? []).map((meal, index) => (
                <div key={`${meal.name}-${index}`} className="py-2.5">
                  <p className="text-xs font-bold">{meal.name}{meal.time ? <span className="font-normal text-muted-foreground"> · {meal.time}</span> : null}</p>
                  <ul className="mt-1 space-y-1">
                    {(meal.items ?? []).map((item, itemIndex) => (
                      <li key={itemIndex} className="text-[12.5px] leading-6 text-muted-foreground">{item.text}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {(approved.content?.week ?? []).length > 0 && (
              <div>
                <p className="mb-1 text-xs font-bold">خطة الأسبوع</p>
                <WeekGrid
                  week={(approved.content.week ?? []).map((day) => ({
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
                  }))}
                />
              </div>
            )}
            {(approved.content?.guidelines ?? []).length > 0 && (
              <div className="rounded-xl bg-muted/60 px-3 py-2">
                <p className="text-xs font-bold">إرشادات</p>
                <ul className="mt-1 space-y-1">
                  {(approved.content.guidelines ?? []).map((line, index) => (
                    <li key={index} className="text-[12px] leading-6 text-muted-foreground">• {line}</li>
                  ))}
                </ul>
              </div>
            )}
            {approved.notes && <p className="rounded-xl bg-muted/60 px-3 py-2 text-[12px] leading-6">{approved.notes}</p>}
            <PdfButton plan={approved} patientName={user.name} />
          </div>
        )}
      </SectionCard>

      <SectionCard title="ملاحظات الأخصائية" description="اللي بيتكتب هنا من الأخصائية.">
        {notes.loading && !notes.data ? <LoadingBlock /> : (notes.data ?? []).length === 0 ? (
          <EmptyState title="مفيش ملاحظات لسه" description="أول ما الأخصائية تكتب ملاحظة هتلاقيها هنا." />
        ) : (
          <ul className="space-y-3">
            {(notes.data ?? []).map((note) => (
              <li key={note.id} className="border-r-[3px] border-primary/30 pr-3">
                <p className="text-[13px] leading-6">{note.body}</p>
                <p className="mt-1 text-[10.5px] text-muted-foreground">{fmtDate(note.created_at)}</p>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <SectionCard title="سجل الخطط" description="الخطط المعتمدة اللي مشيتي عليها، الأحدث الأول.">
        {history.loading && !history.data ? <LoadingBlock /> : (history.data ?? []).length === 0 ? (
          <EmptyState title="مفيش خطط قديمة" description="هنا هتلاقي كل خطة معتمدة بالتاريخ." />
        ) : (
          <ul className="divide-y divide-border">
            {(history.data ?? []).map((row) => (
              <li key={row.id} className="flex items-center justify-between py-2.5 text-[12.5px]">
                <span>{row.title}</span>
                <span className="text-[10.5px] text-muted-foreground">{fmtDate(row.published_at ?? row.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <AppointmentsCard items={appointments.data ?? []} loading={appointments.loading} />

      <PatientQuestions embedded />

      <SectionCard title="صور InBody" description="صوّري تقرير الجهاز وارفعيه، والأخصائية تراجعه.">
        <InbodyUpload />
      </SectionCard>
    </div>
  );
}

// One button, one file. The PDF is built in the browser so it works on a phone with no
// printer nearby, and the same file prints cleanly if she wants paper.
function PdfButton({ plan, patientName }: { plan: Plan; patientName: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <Button
        type="button"
        size="sm"
        className="rounded-full text-xs"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            await downloadPlanPdf(plan, patientName);
          } catch {
            setError('تعذر تجهيز الملف. جرّبي تاني.');
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? <Spinner /> : null} تنزيل PDF
      </Button>
      {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}
    </div>
  );
}

function Row({ sketch, label, value, date, tone, badge }: {
  sketch?: 'waist' | 'neck' | 'hip' | 'arm';
  label: string;
  value: string;
  date?: string | null;
  tone?: Tone;
  badge?: string;
}) {
  return (
    <tr>
      <td className="py-2">
        <div className="flex items-center gap-2">
          {sketch && <MeasureSketch kind={sketch} />}
          <span className="text-[12.5px] font-medium">{label}</span>
        </div>
      </td>
      <td className="py-2 text-[12.5px] font-bold">{value}</td>
      <td className="py-2 text-[11px] text-muted-foreground">{date ?? '—'}</td>
      <td className="py-2">{badge ? <Badge tone={tone ?? 'slate'}>{badge}</Badge> : <span className="text-[11px] text-muted-foreground">—</span>}</td>
    </tr>
  );
}

function MeasurementsCard({ user, readings, latestWeight, latestBp, latestGlucose, bmi, bmiInfo, note, bpInfo, glucoseInfo, waistInfo, hasBp, hasDiabetes, loading, vitalsError, reloadVitals, reloadUser }: {
  user: User;
  readings: Vital[];
  latestWeight?: Vital;
  latestBp?: Vital;
  latestGlucose?: Vital;
  bmi: number | null;
  bmiInfo: { label: string; tone: Tone };
  note: { summary: string; alerts: string[] } | null;
  bpInfo: { label: string; tone: Tone };
  glucoseInfo: { label: string; tone: Tone };
  waistInfo: { label: string; tone: Tone };
  hasBp: boolean;
  hasDiabetes: boolean;
  loading: boolean;
  vitalsError: string | null;
  reloadVitals: () => void;
  reloadUser: () => void;
}) {
  const activity = ACTIVITY_LEVELS.find((item) => item.id === user.activity_level);
  const goal = GOAL_OPTIONS.find((item) => item.id === user.goal);
  return (
    <SectionCard title="القياسات" description="آخر قيمة مسجلة لكل بند، ومكان القياس بالظبط.">
      {note && (
        <div className="mb-3 rounded-xl border border-border/70 bg-muted/40 px-3 py-2">
          <p className="text-[12px] font-semibold">{note.summary}</p>
          {note.alerts.length > 0 && (
            <ul className="mt-1 space-y-0.5">
              {note.alerts.map((line) => (
                <li key={line} className="text-[11px] leading-5 text-muted-foreground">• {line}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      {(!user.gender || !user.birth_year || !user.height_cm) && (
        <div className="mb-3">
          <Alert tone="amber" title="ناقصنا الجنس والسن والطول">
            اكتبيهم مرة واحدة في بوكس «مقاسات الجسم» تحت (الجنس · سنة الميلاد · الطول)، وهيفضلوا محفوظين.
            الأخصائية بتستخدمهم في حساب سعراتك وماكروزك.
          </Alert>
        </div>
      )}
      <div className="mb-3 grid gap-2 sm:grid-cols-3">
        <MeasureHint kind="waist" />
        <MeasureHint kind="neck" />
        <MeasureHint kind="arm" />
      </div>
      {loading && readings.length === 0 ? <LoadingBlock /> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-right">
            <thead>
              <tr className="border-b border-border text-[11px] text-muted-foreground">
                <th className="py-2 font-medium">القياس</th>
                <th className="py-2 font-medium">آخر قيمة</th>
                <th className="py-2 font-medium">التاريخ</th>
                <th className="py-2 font-medium">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {/* The four tape measurements sit together, then weight and what it means. */}
              <Row sketch="waist" label="محيط الخصر" value={user.waist_cm ? `${user.waist_cm} سم` : '—'} tone={waistInfo.tone} badge={user.waist_cm ? waistInfo.label : undefined} />
              <Row sketch="neck" label="محيط الرقبة" value={user.neck_cm ? `${user.neck_cm} سم` : '—'} />
              <Row sketch="hip" label="محيط الأرداف" value={user.hip_cm ? `${user.hip_cm} سم` : '—'} />
              <Row sketch="arm" label="محيط الذراع" value={user.arm_cm ? `${user.arm_cm} سم` : '—'} />
              <Row label="الوزن" value={latestWeight?.weight_kg ? `${latestWeight.weight_kg} كجم` : '—'} date={latestWeight ? fmtShort(latestWeight.measured_at) : null} />
              <Row label="مؤشر كتلة الجسم" value={bmi != null ? String(bmi) : '—'} tone={bmiInfo.tone} badge={bmi != null ? bmiInfo.label : undefined} />
              {hasBp && (
                <Row label="الضغط" value={latestBp ? `${latestBp.systolic} / ${latestBp.diastolic}` : '—'} date={latestBp ? fmtShort(latestBp.measured_at) : null} tone={bpInfo.tone} badge={latestBp ? bpInfo.label : undefined} />
              )}
              {hasDiabetes && (
                <Row label="آخر قراءة سكر" value={latestGlucose ? `${latestGlucose.glucose} مجم/دل` : '—'} date={latestGlucose ? fmtShort(latestGlucose.measured_at) : null} tone={glucoseInfo.tone} badge={latestGlucose ? glucoseInfo.label : undefined} />
              )}
              <Row label="مستوى النشاط" value={activity?.label ?? '—'} />
              <Row label="الهدف" value={goal?.label ?? '—'} />
              <Row label="الوزن المستهدف" value={user.target_weight ? `${user.target_weight} كجم` : '—'} />
            </tbody>
          </table>
        </div>
      )}
      <Trends readings={readings} error={vitalsError} onAdd={focusWeight} />
      {/* The measurement box stays open on the page, above «حالتي», the way she uses it. */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <VitalForm reload={reloadVitals} hasBp={hasBp} hasDiabetes={hasDiabetes} />
        <BodyForm user={user} reload={reloadUser} />
      </div>
      <ConditionsBox user={user} reload={reloadUser} />
    </SectionCard>
  );
}

const TREND_METRICS: { key: keyof Vital; label: string; unit: string }[] = [
  { key: 'weight_kg', label: 'اتجاه الوزن', unit: 'كجم' },
  { key: 'waist_cm', label: 'اتجاه محيط الخصر', unit: 'سم' },
  { key: 'arm_cm', label: 'اتجاه محيط الذراع', unit: 'سم' },
];

// Every repeated measure gets its own line: weight and waist first, the rest when the
// patient has actually recorded them more than once.
function Trends({ readings, error, onAdd }: { readings: Vital[]; error: string | null; onAdd: () => void }) {
  const cards = TREND_METRICS.map((metric) => ({
    ...metric,
    points: [...readings]
      .filter((item) => item[metric.key] != null)
      .slice(0, 20)
      .reverse()
      .map((item) => ({ label: fmtShort(item.measured_at), value: item[metric.key] as number })),
  })).filter((metric) => metric.key === 'weight_kg' || metric.points.length > 0);

  if (error) {
    return (
      <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3">
        <p className="text-[11.5px] text-red-700">تعذر تحميل قياساتك: {error}</p>
      </div>
    );
  }
  // One «أضف قياس» button for the whole section, on the first card that needs it.
  const firstEmpty = cards.findIndex((metric) => metric.points.length < 2);
  return (
    <div className="mt-4 space-y-3">
      {cards.map((metric, index) => (
        <TrendCard
          key={String(metric.key)}
          label={metric.label}
          unit={metric.unit}
          points={metric.points}
          onAdd={index === firstEmpty ? onAdd : undefined}
        />
      ))}
    </div>
  );
}

function TrendCard({ label, unit, points, onAdd }: { label: string; unit: string; points: { label: string; value: number }[]; onAdd?: () => void }) {
  if (points.length === 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-border p-3">
        <p className="text-[11.5px] text-muted-foreground">مفيش قراءة {label.replace('اتجاه ', '')} مسجلة لسه</p>
        {onAdd && (
          <Button type="button" size="sm" variant="outline" className="rounded-full text-[11px]" onClick={onAdd}>
            أضف قياس
          </Button>
        )}
      </div>
    );
  }
  if (points.length < 2) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-border p-3">
        <p className="text-[11.5px] text-muted-foreground">
          عندك قراءة واحدة ({points[0].value} {unit}) — الرسم يظهر بعد قياس تاني
        </p>
        {onAdd && (
          <Button type="button" size="sm" variant="outline" className="rounded-full text-[11px]" onClick={onAdd}>
            أضف قياس
          </Button>
        )}
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-border p-3">
      <p className="mb-2 text-xs font-bold">{label}</p>
      <TrendChart data={points} height={170} unit={unit} color="#2f5d3a" />
    </div>
  );
}

function VitalForm({ reload, hasBp, hasDiabetes }: { reload: () => void; hasBp: boolean; hasDiabetes: boolean }) {
  const [weight, setWeight] = useState('');
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [glucose, setGlucose] = useState('');
  const [waist, setWaist] = useState('');
  const [arm, setArm] = useState('');
  const [neck, setNeck] = useState('');
  const [hip, setHip] = useState('');
  const [context, setContext] = useState<'fasting' | 'post_meal' | 'random'>('fasting');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null); setNotice(null);
    if (!weight && !systolic && !glucose && !waist && !arm && !neck && !hip) { setError('سجّلي قياس واحد على الأقل.'); return; }
    if ((systolic && !diastolic) || (!systolic && diastolic)) { setError('الضغط يحتاج الرقمين معًا.'); return; }
    setBusy(true);
    try {
      await api('/api/vitals', {
        method: 'POST',
        body: {
          weight_kg: weight ? Number(weight) : null,
          systolic: systolic ? Number(systolic) : null,
          diastolic: diastolic ? Number(diastolic) : null,
          glucose: glucose ? Number(glucose) : null,
          glucose_context: glucose ? context : null,
          waist_cm: waist ? Number(waist) : null,
          arm_cm: arm ? Number(arm) : null,
          neck_cm: neck ? Number(neck) : null,
          hip_cm: hip ? Number(hip) : null,
        },
      });
      // Keep the values shown in the table in step with the newest measurement.
      const measured: Record<string, number> = {};
      if (waist) measured.waist_cm = Number(waist);
      if (arm) measured.arm_cm = Number(arm);
      if (neck) measured.neck_cm = Number(neck);
      if (hip) measured.hip_cm = Number(hip);
      if (Object.keys(measured).length > 0) await api('/api/profile', { method: 'PATCH', body: measured });
      setWeight(''); setSystolic(''); setDiastolic(''); setGlucose('');
      setWaist(''); setArm(''); setNeck(''); setHip('');
      setNotice('اتسجل.');
      reload();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2 rounded-xl border border-border p-3">
      <p className="text-xs font-bold">سجّلي قياس جديد</p>
      <label className="block text-[11px] text-muted-foreground" htmlFor="m-weight">الوزن (كجم)</label>
      <input id="m-weight" className="input-base" inputMode="decimal" value={weight} onChange={(event) => setWeight(event.target.value)} placeholder="70" />
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="m-waist">الخصر (سم)</label>
          <input id="m-waist" className="input-base" inputMode="decimal" value={waist} onChange={(event) => setWaist(event.target.value)} placeholder="92" />
        </div>
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="m-hip">الأرداف (سم)</label>
          <input id="m-hip" className="input-base" inputMode="decimal" value={hip} onChange={(event) => setHip(event.target.value)} placeholder="102" />
        </div>
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="m-arm">الذراع (سم)</label>
          <input id="m-arm" className="input-base" inputMode="decimal" value={arm} onChange={(event) => setArm(event.target.value)} placeholder="28" />
        </div>
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="m-neck">الرقبة (سم)</label>
          <input id="m-neck" className="input-base" inputMode="decimal" value={neck} onChange={(event) => setNeck(event.target.value)} placeholder="34" />
        </div>
      </div>
      {hasBp && (
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-muted-foreground" htmlFor="m-sys">الضغط الانقباضي</label>
            <input id="m-sys" className="input-base" inputMode="numeric" value={systolic} onChange={(event) => setSystolic(event.target.value)} placeholder="120" />
          </div>
          <div>
            <label className="block text-[11px] text-muted-foreground" htmlFor="m-dia">الانبساطي</label>
            <input id="m-dia" className="input-base" inputMode="numeric" value={diastolic} onChange={(event) => setDiastolic(event.target.value)} placeholder="80" />
          </div>
        </div>
      )}
      {hasDiabetes && (
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-muted-foreground" htmlFor="m-glu">السكر (مجم/دل)</label>
            <input id="m-glu" className="input-base" inputMode="numeric" value={glucose} onChange={(event) => setGlucose(event.target.value)} placeholder="96" />
          </div>
          <div>
            <label className="block text-[11px] text-muted-foreground" htmlFor="m-ctx">وقت القياس</label>
            <select id="m-ctx" className="input-base" value={context} onChange={(event) => setContext(event.target.value as 'fasting' | 'post_meal' | 'random')}>
              <option value="fasting">صائم</option>
              <option value="post_meal">بعد الأكل</option>
              <option value="random">عشوائي</option>
            </select>
          </div>
        </div>
      )}
      {error && <Alert tone="red">{error}</Alert>}
      {notice && <p className="text-[11px] text-primary">{notice}</p>}
      <Button type="submit" size="sm" className="rounded-full" disabled={busy}>{busy ? <Spinner /> : 'حفظ القياس'}</Button>
    </form>
  );
}

function BodyForm({ user, reload }: { user: User; reload: () => void }) {
  // Her own basics, entered once: the dietitian's calculator reads them from here.
  const [sex, setSex] = useState<'male' | 'female' | ''>(user.gender ?? '');
  const [birthYear, setBirthYear] = useState(user.birth_year ? String(user.birth_year) : '');
  const [height, setHeight] = useState(user.height_cm ? String(user.height_cm) : '');
  const [waist, setWaist] = useState(user.waist_cm ? String(user.waist_cm) : '');
  const [arm, setArm] = useState(user.arm_cm ? String(user.arm_cm) : '');
  const [neck, setNeck] = useState(user.neck_cm ? String(user.neck_cm) : '');
  const [hip, setHip] = useState(user.hip_cm ? String(user.hip_cm) : '');
  const [activity, setActivity] = useState(user.activity_level ?? '');
  const [goal, setGoal] = useState(user.goal ?? '');
  const [target, setTarget] = useState(user.target_weight ? String(user.target_weight) : '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null); setNotice(null); setBusy(true);
    try {
      await api('/api/profile', {
        method: 'PATCH',
        body: {
          ...(sex ? { gender: sex } : {}),
          ...(birthYear ? { birth_year: Number(birthYear) } : {}),
          ...(height ? { height_cm: Number(height) } : {}),
          waist_cm: waist ? Number(waist) : null,
          arm_cm: arm ? Number(arm) : null,
          neck_cm: neck ? Number(neck) : null,
          hip_cm: hip ? Number(hip) : null,
          activity_level: activity || null,
          goal: goal || null,
          target_weight: target ? Number(target) : null,
        },
      });
      setNotice('اتحفظت.');
      reload();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2 rounded-xl border border-border p-3">
      <p className="text-xs font-bold">مقاسات الجسم</p>
      <p className="text-[10.5px] leading-5 text-muted-foreground">الجنس والسن والطول بيساعدوا الأخصائية تحسب سعراتك وماكروزك بدقة، فاكتبيهم مرة واحدة.</p>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="b-sex">الجنس</label>
          <select id="b-sex" className="input-base" value={sex} onChange={(event) => setSex(event.target.value as 'male' | 'female' | '')}>
            <option value="">اختاري</option>
            <option value="female">أنثى</option>
            <option value="male">ذكر</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="b-birth">سنة الميلاد</label>
          <input id="b-birth" className="input-base" inputMode="numeric" value={birthYear} onChange={(event) => setBirthYear(event.target.value)} placeholder="1992" />
        </div>
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="b-height">الطول (سم)</label>
          <input id="b-height" className="input-base" inputMode="decimal" value={height} onChange={(event) => setHeight(event.target.value)} placeholder="163" />
        </div>
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="b-waist">الخصر (سم)</label>
          <input id="b-waist" className="input-base" inputMode="decimal" value={waist} onChange={(event) => setWaist(event.target.value)} placeholder="92" />
        </div>
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="b-arm">الذراع (سم)</label>
          <input id="b-arm" className="input-base" inputMode="decimal" value={arm} onChange={(event) => setArm(event.target.value)} placeholder="28" />
        </div>
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="b-neck">الرقبة (سم)</label>
          <input id="b-neck" className="input-base" inputMode="decimal" value={neck} onChange={(event) => setNeck(event.target.value)} placeholder="34" />
        </div>
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="b-hip">الأرداف (سم)</label>
          <input id="b-hip" className="input-base" inputMode="decimal" value={hip} onChange={(event) => setHip(event.target.value)} placeholder="102" />
        </div>
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="b-act">مستوى النشاط</label>
          <select id="b-act" className="input-base" value={activity} onChange={(event) => setActivity(event.target.value)}>
            <option value="">اختاري</option>
            {ACTIVITY_LEVELS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="b-goal">الهدف</label>
          <select id="b-goal" className="input-base" value={goal} onChange={(event) => setGoal(event.target.value)}>
            <option value="">اختاري</option>
            {GOAL_OPTIONS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[11px] text-muted-foreground" htmlFor="b-target">الوزن المستهدف (كجم)</label>
          <input id="b-target" className="input-base" inputMode="decimal" value={target} onChange={(event) => setTarget(event.target.value)} placeholder="65" />
        </div>
      </div>
      {error && <Alert tone="red">{error}</Alert>}
      {notice && <p className="text-[11px] text-primary">{notice}</p>}
      <Button type="submit" size="sm" variant="outline" className="rounded-full" disabled={busy}>{busy ? <Spinner /> : 'حفظ المقاسات'}</Button>
    </form>
  );
}

// The dietitian confirms the time; the patient reads it here. No call links.
function AppointmentsCard({ items, loading }: { items: Appointment[]; loading: boolean }) {
  const upcoming = [...items]
    .filter((item) => item.status !== 'cancelled')
    .sort((a, b) => a.scheduled_at.localeCompare(b.scheduled_at))
    .slice(0, 5);
  return (
    <SectionCard title="مواعيدي" description="المواعيد اللي حددتها الأخصائية.">
      {loading && items.length === 0 ? <LoadingBlock /> : upcoming.length === 0 ? (
        <EmptyState title="مفيش مواعيد" description="أول ما تحدد الأخصائية ميعاد هتلاقيه هنا." />
      ) : (
        <ul className="divide-y divide-border">
          {upcoming.map((item) => (
            <li key={item.id} className="flex items-center justify-between py-2.5 text-[12.5px]">
              <span>{fmtDateTime(item.scheduled_at)}</span>
              <Badge tone={item.status === 'confirmed' ? 'green' : item.status === 'completed' ? 'slate' : 'amber'}>
                {STATUS_LABELS[item.status]}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

// What the patient says about herself. Every box she ticks opens the fields that belong
// to it, and the dietitian sees the same list in the patient file.
const PATIENT_CONDITIONS: { id: ConditionId; label: string }[] = [
  { id: 'pregnant', label: 'حامل' },
  { id: 'lactating', label: 'مرضع' },
  { id: 'thyroid', label: 'مريضة غدة درقية' },
  { id: 'heart', label: 'مريضة قلب' },
  { id: 'diabetes', label: 'مريضة سكر' },
  { id: 'insulin_resistance', label: 'مريضة مقاومة أنسولين' },
  { id: 'hypertension', label: 'مريضة ضغط' },
  { id: 'arthritis', label: 'التهاب مفاصل' },
];

function ConditionsBox({ user, reload }: { user: User; reload: () => void }) {
  const [selected, setSelected] = useState<ConditionId[]>(user.conditions ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const dirty = JSON.stringify([...selected].sort()) !== JSON.stringify([...(user.conditions ?? [])].sort());

  function toggle(id: ConditionId) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
    setNotice(null);
  }

  async function save() {
    setBusy(true); setError(null); setNotice(null);
    try {
      await api('/api/profile', { method: 'PATCH', body: { conditions: selected } });
      setNotice('اتحفظت.');
      reload();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-border p-3">
      <p className="text-xs font-bold">حالتي</p>
      <p className="mt-0.5 text-[11px] text-muted-foreground">علّمي على اللي يخصك، والخانات بتاعتها هتظهر في القياسات.</p>
      <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
        {PATIENT_CONDITIONS.map((item) => (
          <label key={item.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-[12.5px] hover:bg-muted/50">
            <input
              type="checkbox"
              className="size-4 accent-[#2f5d3a]"
              checked={selected.includes(item.id)}
              onChange={() => toggle(item.id)}
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
      {error && <Alert tone="red">{error}</Alert>}
      {notice && <p className="mt-1 text-[11px] text-primary">{notice}</p>}
      <Button type="button" size="sm" variant="outline" className="mt-2 rounded-full text-[11px]" disabled={busy || !dirty} onClick={() => void save()}>
        {busy ? <Spinner /> : 'حفظ الحالات'}
      </Button>
    </div>
  );
}

function FoodLogCard({ meals, loading, reload }: { meals: Meal[]; loading: boolean; reload: () => void }) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save(type: string) {
    const text = (drafts[type] ?? '').trim();
    if (!text) return;
    setBusy(type); setError(null);
    try {
      await api('/api/meals', { method: 'POST', body: { meal_type: type, name: text } });
      setDrafts((prev) => ({ ...prev, [type]: '' }));
      reload();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(null);
    }
  }

  return (
    <SectionCard title="سجل الأكل" description="اكتبي أكلت إيه زي ما هو — من غير أي أرقام. الحساب عند الأخصائية.">
      {loading && meals.length === 0 ? <LoadingBlock /> : null}
      <div className="space-y-2">
        {MEAL_ORDER.map((type) => {
          const logged = meals.filter((meal) => meal.meal_type === type);
          return (
            <div key={type} className="grid gap-2 sm:grid-cols-[92px_1fr_86px] sm:items-center">
              <p className="text-[12.5px] font-bold">{MEAL_LABELS[type]}</p>
              <div>
                {logged.map((meal) => (
                  <p key={meal.id} className="rounded-lg bg-muted/60 px-2.5 py-1.5 text-[12px]">{meal.name}</p>
                ))}
                <input
                  className="input-base mt-1"
                  value={drafts[type] ?? ''}
                  onChange={(event) => setDrafts((prev) => ({ ...prev, [type]: event.target.value }))}
                  placeholder={logged.length ? 'أضيفي حاجة كمان…' : 'اكتبي أكلت إيه…'}
                />
              </div>
              <Button type="button" size="sm" variant="outline" className="rounded-full text-[11px]" disabled={busy === type || !(drafts[type] ?? '').trim()} onClick={() => void save(type)}>
                {busy === type ? <Spinner /> : 'حفظ'}
              </Button>
            </div>
          );
        })}
      </div>
      {error && <Alert tone="red">{error}</Alert>}
    </SectionCard>
  );
}
