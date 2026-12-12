import { useCallback, useEffect, useState } from 'react';
import { Bell, BellRing } from 'lucide-react';
import { api, errorMessage } from '@/api';
import { Modal, EmptyState } from '@/components/ui-kit';
import { fmtDateTime } from '@/utils';
import type { NotificationItem } from '@/types';

interface AlertTestResult {
  ok: boolean;
  error?: string;
  missing?: string;
}

function alertFailure(result: AlertTestResult | undefined): string {
  switch (result?.error) {
    case 'telegram_not_configured':
      return result.missing === 'token'
        ? 'مفتاح البوت (TELEGRAM_BOT_TOKEN) مش متسجل في إعدادات الموقع.'
        : result.missing === 'chat'
          ? 'رقم المحادثة (TELEGRAM_CHAT_ID) مش متسجل في إعدادات الموقع.'
          : 'إعدادات تيليجرام ناقصة في الموقع: مفتاح البوت ورقم المحادثة.';
    case 'telegram_rejected':
      return 'تيليجرام رفض الرسالة. افتحي البوت على تيليجرام واضغطي Start، وبعدين جرّبي تاني.';
    case 'telegram_unreachable':
      return 'تعذر الوصول لتيليجرام دلوقتي. جرّبي تاني بعد شوية.';
    default:
      return 'مقدرتش أبعت الإشعار التجريبي. جرّبي تاني.';
  }
}

interface NotificationsResponse {
  items: NotificationItem[];
  unread: number;
}

export function NotificationBell() {
  const [data, setData] = useState<NotificationsResponse | null>(null);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await api<NotificationsResponse>('/api/admin/notifications'));
    } catch { /* silent: bell is supplementary */ }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => { void load(); }, 45000);
    return () => window.clearInterval(timer);
  }, [load]);

  async function openPanel() {
    setOpen(true);
    if ((data?.unread ?? 0) > 0) {
      try { await api('/api/admin/notifications/read', { method: 'POST' }); } catch { /* keep unread */ }
      void load();
    }
  }

  const [testState, setTestState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [testMessage, setTestMessage] = useState('');

  async function sendTestAlert() {
    setTestState('sending');
    setTestMessage('');
    try {
      const response = await api<{ result: AlertTestResult }>('/api/admin/alert-test', { method: 'POST' });
      if (response.result?.ok) {
        setTestState('sent');
        setTestMessage('تم إرسال إشعار تجريبي. شوفيه على تيليجرام.');
        return;
      }
      setTestState('failed');
      setTestMessage(alertFailure(response.result));
    } catch (error) {
      setTestState('failed');
      setTestMessage(errorMessage(error));
    }
  }

  const unread = data?.unread ?? 0;
  const items = data?.items ?? [];

  return (
    <>
      <button
        type="button"
        onClick={() => void openPanel()}
        className="relative flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label={unread > 0 ? `الإشعارات — ${unread} غير مقروء` : 'الإشعارات'}
        title="الإشعارات"
      >
        {unread > 0 ? <BellRing className="size-4 text-primary" /> : <Bell className="size-4" />}
        {unread > 0 && (
          <span className="absolute -top-1 -left-1 flex min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-4 text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="الإشعارات"
        description="التحويلات والطلبات الجديدة التي تحتاج مراجعتك."
        footer={
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] leading-5 text-muted-foreground">
                إشعار الموبايل بيوصل على تيليجرام كرسالة قصيرة فيها لينك لوحة التحكم بس، من غير أي بيانات مريض.
              </p>
              <button
                type="button"
                onClick={() => void sendTestAlert()}
                disabled={testState === 'sending'}
                className="rounded-full border border-border px-3 py-1.5 text-[11px] font-semibold hover:bg-muted disabled:opacity-60"
              >
                {testState === 'sending' ? 'بيتبعت…' : 'جرّبي الإشعار'}
              </button>
            </div>
            {testMessage && (
              <p className={`text-[11px] leading-5 ${testState === 'sent' ? 'text-emerald-700' : 'text-red-600'}`}>{testMessage}</p>
            )}
          </div>
        }
      >
        {items.length === 0 ? (
          <EmptyState icon={<Bell className="size-5" />} title="لا توجد إشعارات" description="ستظهر هنا إشعارات تحويلات المرضى فور إرسالها." />
        ) : (
          <ul className="space-y-2.5">
            {items.map((item) => {
              const content = (
                <>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold">{item.title}</p>
                    {!item.read_at && <span className="mt-1 size-2 shrink-0 rounded-full bg-red-500" aria-label="غير مقروء" />}
                  </div>
                  <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{item.body}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">{fmtDateTime(item.created_at)}</p>
                </>
              );
              return (
                <li key={item.id}>
                  {item.link ? (
                    <a
                      href={`#${item.link}`}
                      onClick={() => setOpen(false)}
                      className={`block rounded-2xl border p-3 transition-colors hover:bg-muted/60 ${item.read_at ? 'border-border/70' : 'border-primary/30 bg-secondary/40'}`}
                    >
                      {content}
                    </a>
                  ) : (
                    <div className="rounded-2xl border border-border/70 p-3">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Modal>
    </>
  );
}
