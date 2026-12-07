import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ApiError, api, errorMessage } from '@/api';
import { Alert, Modal, SectionCard, Spinner } from '@/components/ui-kit';
import { Button } from '@/components/ui/button';

type Preview = {
  patients: { id: string; email: string; name: string; condition: string | null; created_at: string }[];
  subscriptions: number;
  payments: number;
  dependent_counts: Record<string, number>;
};

const DEPENDENT_LABELS: Record<string, string> = {
  meal_logs: 'وجبات',
  vitals: 'قياسات',
  plans: 'خطط',
  appointments: 'مواعيد',
  notifications: 'إشعارات',
  notes: 'ملاحظات',
  questions: 'أسئلة',
  inbody_reports: 'تقارير InBody',
  sessions: 'جلسات دخول',
};

export function TestDataCleanup({ standalone = false }: { standalone?: boolean }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [ack, setAck] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleted, setDeleted] = useState<Record<string, number> | null>(null);
  const [failures, setFailures] = useState<string[]>([]);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    api<Preview>('/api/admin/test-data')
      .then((data) => {
        setPreview(data);
        setError(null);
      })
      .catch((reason: unknown) => {
        const code = reason instanceof ApiError ? ` (${reason.code}${reason.status ? ` ${reason.status}` : ''})` : '';
        setPreview(null);
        setError(`${errorMessage(reason)}${code}`);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function purge() {
    setBusy(true);
    setFormError(null);
    try {
      const result = await api<{ deleted: Record<string, number>; failures?: string[] }>('/api/admin/test-data/purge', {
        method: 'POST',
        body: { confirm: 'DELETE' },
      });
      setDeleted(result.deleted);
      setFailures(result.failures ?? []);
      setOpen(false);
    } catch (reason) {
      setFormError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  if (deleted) {
    const rowsTotal = Object.entries(deleted)
      .filter(([table]) => table !== 'patients' && table !== 'subscriptions' && table !== 'payments')
      .reduce((sum, [, count]) => sum + count, 0);
    return (
      <SectionCard title="تنظيف بيانات الاختبار" description="أداة مؤقتة تُزال بعد الاستخدام.">
        <Alert tone="green" title="تم حذف بيانات الاختبار">
          <ul className="mt-1 space-y-1">
            <li><span>حسابات المرضى</span>: {deleted.patients ?? 0}</li>
            <li><span>الاشتراكات</span>: {deleted.subscriptions ?? 0}</li>
            <li><span>المدفوعات</span>: {deleted.payments ?? 0}</li>
            <li><span>سجلات مرتبطة</span>: {rowsTotal}</li>
          </ul>
          <p className="mt-2">أعيدي تحميل اللوحة لترى الأرقام محدثة.</p>
        </Alert>
        {failures.length > 0 && (
          <Alert tone="red" title="لم تكتمل بعض الخطوات">
            <ul className="mt-1 space-y-1">
              {failures.map((failure) => <li key={failure}>{failure}</li>)}
            </ul>
          </Alert>
        )}
        <div className="mt-4">
          <Button type="button" className="rounded-full px-5" onClick={() => window.location.reload()}>تحديث اللوحة</Button>
        </div>
      </SectionCard>
    );
  }

  if (loading) {
    if (!standalone) return null;
    return (
      <SectionCard title="تنظيف بيانات الاختبار">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <Spinner className="text-primary" /> جارٍ تحميل الأعداد…
        </div>
      </SectionCard>
    );
  }

  if (error) {
    if (!standalone) return null;
    return (
      <SectionCard title="تنظيف بيانات الاختبار" description="أداة مؤقتة لحذف كل ما أُنشئ أثناء التجربة.">
        <Alert tone="red" title="تعذر تحميل الأعداد">
          {error}
        </Alert>
        <div className="mt-4">
          <Button type="button" variant="outline" className="rounded-full px-5" onClick={load}>إعادة المحاولة</Button>
        </div>
      </SectionCard>
    );
  }

  if (!preview) return null;

  const pending = preview.patients.length + preview.subscriptions + preview.payments;
  const dependentTotal = Object.values(preview.dependent_counts).reduce((sum, count) => sum + count, 0);

  if (pending === 0) {
    if (!standalone) return null;
    return (
      <SectionCard title="تنظيف بيانات الاختبار" description="أداة مؤقتة لحذف كل ما أُنشئ أثناء التجربة.">
        <Alert tone="green" title="لا توجد بيانات لحذفها.">
          كل حسابات المرضى والاشتراكات والمدفوعات محذوفة بالفعل.
        </Alert>
        <div className="mt-4">
          <Button type="button" variant="outline" className="rounded-full px-5" onClick={load}>تحديث الأعداد</Button>
        </div>
      </SectionCard>
    );
  }

  return (
    <SectionCard title="تنظيف بيانات الاختبار" description="أداة مؤقتة لحذف كل ما أُنشئ أثناء التجربة.">
      <Alert tone="red" title="حذف نهائي">
        سيُحذف كل حساب مريض وكل اشتراك وكل دفعة مسجلة أثناء التجربة، مع الوجبات والقياسات والخطط والمواعيد والملاحظات والأسئلة والإشعارات وتقارير InBody وجلسات الدخول المرتبطة بها. لا يمكن التراجع. حساب الأخصائية لا يُحذف.
      </Alert>
      <ul className="mt-3 space-y-1 text-xs leading-6">
        <li><span>حسابات المرضى</span>: {preview.patients.length}</li>
        <li><span>الاشتراكات</span>: {preview.subscriptions}</li>
        <li><span>المدفوعات</span>: {preview.payments}</li>
        <li><span>سجلات مرتبطة</span>: {dependentTotal}</li>
      </ul>
      <div className="mt-4">
        <Button
          type="button"
          variant="destructive"
          className="rounded-full px-5"
          onClick={() => {
            setAck(false);
            setFormError(null);
            setOpen(true);
          }}
        >
          <Trash2 className="size-4" /> مراجعة ما سيُحذف
        </Button>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title="تأكيد حذف بيانات الاختبار"
        description="راجعي القائمة قبل التأكيد."
        footer={(
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-start gap-2 text-[11px] leading-5">
              <input type="checkbox" checked={ack} onChange={(event) => setAck(event.target.checked)} className="mt-0.5 size-4" />
              <span>أفهم أن الحذف نهائي ولا يمكن التراجع عنه.</span>
            </label>
            <div className="flex gap-2">
              <Button variant="ghost" type="button" onClick={() => setOpen(false)} className="rounded-full">إلغاء</Button>
              <Button variant="destructive" type="button" disabled={!ack || busy} onClick={() => void purge()} className="rounded-full px-6">
                {busy ? <Spinner className="text-white" /> : <Trash2 className="size-4" />} حذف نهائي
              </Button>
            </div>
          </div>
        )}
      >
        <div className="space-y-4 text-xs leading-6">
          <div>
            <p className="font-semibold">حسابات المرضى</p>
            <ul className="mt-1 space-y-1">
              {preview.patients.map((patient) => (
                <li key={patient.id} className="rounded-lg bg-muted/60 px-3 py-2">
                  <span className="font-semibold">{patient.name}</span>
                  <span className="text-muted-foreground"> — {patient.email}</span>
                </li>
              ))}
              {preview.patients.length === 0 && <li className="text-muted-foreground">لا توجد حسابات مرضى.</li>}
            </ul>
          </div>
          <div>
            <p className="font-semibold">سجلات أخرى</p>
            <ul className="mt-1 grid gap-1 sm:grid-cols-2">
              <li><span>الاشتراكات</span>: {preview.subscriptions}</li>
              <li><span>المدفوعات</span>: {preview.payments}</li>
              {Object.entries(preview.dependent_counts)
                .filter(([, count]) => count > 0)
                .map(([table, count]) => (
                  <li key={table}>
                    <span>{DEPENDENT_LABELS[table] ?? table}</span>: {count}
                  </li>
                ))}
            </ul>
          </div>
          {formError && <Alert tone="red">{formError}</Alert>}
        </div>
      </Modal>
    </SectionCard>
  );
}
