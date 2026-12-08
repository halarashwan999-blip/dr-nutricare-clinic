import { ArrowRight, Printer } from 'lucide-react';
import { useSession } from '@/session';
import { useApi } from '@/hooks';
import { Alert, LoadingBlock } from '@/components/ui-kit';
import { Button } from '@/components/ui/button';
import { fmtDate, fmtDateTime, fmtMoney, PAYMENT_LABELS } from '@/utils';
import type { PaymentKind } from '@/types';

interface InvoiceResponse {
  number: number;
  issued_at: string;
  payment: {
    id: string;
    kind: PaymentKind;
    amount: number;
    method: string;
    reference: string;
    sender_phone: string | null;
    paid_at: string | null;
    created_at: string;
  };
  patient: { name: string; email: string | null; phone: string | null } | null;
  subscription: { starts_at: string; ends_at: string } | null;
  issuer: { name: string; title: string; phone: string; email: string; tax_id: string };
  pricing: { label: string; amount: number; note: string; days: number } | null;
}

export function InvoicePage({ id }: { id: string }) {
  const { user } = useSession();
  const { data, error, loading } = useApi<InvoiceResponse>(`/api/invoices/${id}`);
  const backHref = user?.role === 'dietitian' ? '#/clinic/payments' : '#/app/billing';

  return (
    <div className="min-h-dvh bg-muted/40 px-3 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto mb-4 flex max-w-[820px] flex-wrap items-center justify-between gap-2 print-hide">
        <a href={backHref} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold hover:bg-muted">
          <ArrowRight className="size-3.5" /> رجوع
        </a>
        <Button type="button" onClick={() => window.print()} className="rounded-full">
          <Printer className="size-4" /> طباعة / حفظ PDF
        </Button>
      </div>

      {error && <div className="mx-auto max-w-[820px]"><Alert tone="red">{error}</Alert></div>}
      {loading && !data ? <LoadingBlock label="جارٍ تحضير الفاتورة…" /> : !data ? null : (
        <div className="invoice-sheet mx-auto max-w-[820px] bg-white p-6 text-foreground shadow-sm sm:p-10" dir="rtl">
          <div className="flex flex-wrap items-start justify-between gap-6 border-b border-border pb-5">
            <div>
              <p className="text-lg font-bold">{data.issuer.name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{data.issuer.title}</p>
              <p className="mt-1 text-xs text-muted-foreground" dir="ltr">{data.issuer.phone}</p>
              <p className="text-xs text-muted-foreground" dir="ltr">{data.issuer.email}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">رقم التسجيل الضريبي: <span dir="ltr">{data.issuer.tax_id}</span></p>
            </div>
            <div className="rounded-xl border border-border px-5 py-3 text-center">
              <p className="text-sm font-bold">فاتورة سداد</p>
              <p className="mt-1 font-mono text-lg font-bold" dir="ltr">#{String(data.number).padStart(4, '0')}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{fmtDate(data.issued_at)}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 text-xs sm:grid-cols-2">
            <div>
              <p className="text-[11px] text-muted-foreground">السيد/ة</p>
              <p className="mt-0.5 text-sm font-semibold">{data.patient?.name ?? '—'}</p>
              {data.patient?.phone && <p className="mt-0.5 text-right text-muted-foreground" dir="ltr">{data.patient.phone}</p>}
            </div>
            <div className="sm:text-left">
              <p className="text-[11px] text-muted-foreground">تاريخ السداد</p>
              <p className="mt-0.5 font-semibold">{fmtDateTime(data.issued_at)}</p>
            </div>
          </div>

          <table className="mt-6 w-full text-right text-xs">
            <thead>
              <tr className="border-y border-border bg-muted/50 text-[11px]">
                <th className="px-3 py-2 font-semibold">البيان</th>
                <th className="px-3 py-2 font-semibold">فترة المتابعة</th>
                <th className="px-3 py-2 font-semibold">المبلغ</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border/70">
                <td className="px-3 py-3">
                  <p className="font-semibold">{PAYMENT_LABELS[data.payment.kind] ?? data.payment.kind}</p>
                  {data.pricing?.note && <p className="mt-0.5 text-[11px] text-muted-foreground">{data.pricing.note}</p>}
                </td>
                <td className="px-3 py-3 text-muted-foreground">
                  {data.subscription
                    ? `من ${fmtDate(data.subscription.starts_at)} إلى ${fmtDate(data.subscription.ends_at)}`
                    : 'جلسة واحدة — لا تشمل فترة متابعة'}
                </td>
                <td className="px-3 py-3 font-semibold">{fmtMoney(data.payment.amount)}</td>
              </tr>
            </tbody>
          </table>

          <div className="mt-4 flex justify-end">
            <div className="flex w-full max-w-[260px] items-center justify-between rounded-xl bg-muted/60 px-4 py-2.5">
              <span className="text-xs font-semibold">الإجمالي</span>
              <span className="text-base font-bold">{fmtMoney(data.payment.amount)}</span>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-border/70 px-4 py-3 text-[11px] leading-6 text-muted-foreground">
            <p>طريقة السداد: فودافون كاش · رقم العملية: <span dir="ltr" className="font-mono">{data.payment.reference}</span>{data.payment.sender_phone ? <> · من محفظة: <span dir="ltr" className="font-mono">{data.payment.sender_phone}</span></> : null}</p>
            <p className="mt-1">هذه الفاتورة صادرة إلكترونيًا من NutriCare مقابل باقة المتابعة المذكورة أعلاه، ولا تُعد إيصالًا طبيًا.</p>
          </div>

          <p className="mt-6 text-center text-[11px] text-muted-foreground">شكرًا لثقتك — د. هالة رشوان</p>
        </div>
      )}
    </div>
  );
}
