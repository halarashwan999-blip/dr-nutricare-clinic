import { ArrowRight, Printer } from 'lucide-react';
import { useApi } from '@/hooks';
import { Alert, LoadingBlock } from '@/components/ui-kit';
import { Button } from '@/components/ui/button';
import { CONDITION_LABELS, fmtDate } from '@/utils';
import { CONTACT } from '@/site';
import type { PatientDetail } from '@/types';

interface Meal {
  name: string;
  items: { text: string; grams?: number | null }[];
  calories?: number;
  time?: string;
}

export function PlanPrintPage({ id }: { id: string }) {
  const { data, error, loading } = useApi<PatientDetail>(`/api/admin/patients/${id}`);
  const patient = data?.patient;
  const plan = data?.plan;
  const meals = (plan?.content?.meals ?? []) as Meal[];
  const showMacros = plan?.content?.targets?.showMacros === true;

  return (
    <div className="min-h-dvh bg-muted/40 px-3 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto mb-4 flex max-w-[820px] flex-wrap items-center justify-between gap-2 print-hide">
        <a href={`#/clinic/patients/${id}`} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold hover:bg-muted">
          <ArrowRight className="size-3.5" /> رجوع لملف المريض
        </a>
        <Button type="button" onClick={() => window.print()} className="rounded-full">
          <Printer className="size-4" /> طباعة / حفظ PDF
        </Button>
      </div>

      {error && <div className="mx-auto max-w-[820px]"><Alert tone="red">{error}</Alert></div>}
      {loading && !data ? <LoadingBlock label="جارٍ تحضير الخطة…" /> : !data ? null : !plan ? (
        <div className="mx-auto max-w-[820px] rounded-2xl bg-white p-8 text-center text-sm shadow-sm">
          لا توجد خطة محفوظة لهذا المريض بعد. أنشئ الخطة من ملف المريض ثم اطبعها من هنا.
        </div>
      ) : (
        <div className="plan-sheet mx-auto max-w-[820px] bg-white p-6 text-foreground shadow-sm sm:p-10" dir="rtl">
          <div className="flex flex-wrap items-start justify-between gap-6 border-b border-border pb-4">
            <div>
              <p className="text-lg font-bold">{CONTACT.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{CONTACT.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground" dir="ltr">{CONTACT.phone}</p>
            </div>
            <div className="text-left text-xs">
              <p className="text-sm font-bold">خطة غذائية علاجية</p>
              <p className="mt-1 text-muted-foreground">تاريخ الطباعة: {fmtDate(new Date().toISOString())}</p>
              <p className="text-muted-foreground">آخر تحديث للخطة: {fmtDate(plan.published_at ?? plan.created_at)}</p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
            <div>
              <p className="text-[11px] text-muted-foreground">المريض/ة</p>
              <p className="mt-0.5 text-sm font-semibold">{patient?.name ?? '—'}</p>
              {patient?.condition && <p className="mt-0.5 text-muted-foreground">{CONDITION_LABELS[patient.condition]}</p>}
            </div>
            <div className="sm:text-left">
              {showMacros && <p className="text-[11px] text-muted-foreground">هدف السعرات اليومي</p>}
              {showMacros && <p className="mt-0.5 text-sm font-semibold">{plan.target_calories} سعرة</p>}
              <p className="mt-0.5 text-muted-foreground">{plan.title}</p>
            </div>
          </div>

          <h2 className="mt-6 border-b-2 border-primary pb-1.5 text-sm font-bold">وجبات اليوم</h2>
          <table className="mt-2 w-full text-right text-xs">
            <thead>
              <tr className="border-b border-border text-[11px] text-muted-foreground">
                <th className="px-2 py-2 font-semibold">الوجبة</th>
                <th className="px-2 py-2 font-semibold">الوقت</th>
                <th className="px-2 py-2 font-semibold">المقادير</th>
                {showMacros && <th className="px-2 py-2 font-semibold">السعرات</th>}
              </tr>
            </thead>
            <tbody>
              {meals.length === 0 ? (
                <tr><td colSpan={showMacros ? 4 : 3} className="px-2 py-4 text-muted-foreground">لا توجد وجبات في هذه الخطة.</td></tr>
              ) : meals.map((meal, index) => (
                <tr key={`${meal.name}-${index}`} className="border-b border-border/60 align-top">
                  <td className="px-2 py-2.5 font-semibold">{meal.name}</td>
                  <td className="px-2 py-2.5 text-muted-foreground">{meal.time ?? '—'}</td>
                  <td className="px-2 py-2.5">
                    <ul className="space-y-1">
                      {meal.items.map((item, itemIndex) => {
                        const line = typeof item === 'string' ? item : item.text;
                        return <li key={`${line}-${itemIndex}`}>{line}</li>;
                      })}
                    </ul>
                  </td>
                  {showMacros && <td className="px-2 py-2.5 text-muted-foreground">{meal.calories != null ? `${meal.calories}` : '—'}</td>}
                </tr>
              ))}
            </tbody>
          </table>

          {plan.notes && (
            <div className="mt-5 rounded-xl border border-border/70 bg-muted/40 px-4 py-3">
              <p className="text-xs font-bold">ملاحظات الأخصائي</p>
              <p className="mt-1 whitespace-pre-line text-xs leading-6 text-muted-foreground">{plan.notes}</p>
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold">إرشادات عامة</p>
              <ul className="mt-1.5 space-y-1 text-xs leading-6 text-muted-foreground">
                {plan.content.guidelines.length === 0 ? <li>—</li> : plan.content.guidelines.map((line) => <li key={line}>• {line}</li>)}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold">تجنّب قدر الإمكان</p>
              <ul className="mt-1.5 space-y-1 text-xs leading-6 text-muted-foreground">
                {plan.content.avoid.length === 0 ? <li>—</li> : plan.content.avoid.map((line) => <li key={line}>• {line}</li>)}
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3 text-[11px] text-muted-foreground">
            <p>الخطة إرشادية ولا تُغني عن الطبيب المعالج. التزم بالأدوية والفحوصات الدورية حسب توجيهات طبيبك.</p>
            <p className="font-semibold text-foreground">{CONTACT.name} — {CONTACT.phone}</p>
          </div>
        </div>
      )}
    </div>
  );
}
