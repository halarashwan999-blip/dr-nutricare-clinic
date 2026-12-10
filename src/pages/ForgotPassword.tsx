import { useState, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { api, errorMessage } from '@/api';
import { Logo } from '@/components/brand';
import { LangSwitch } from '@/i18n';
import { Alert, Field, Spinner } from '@/components/ui-kit';
import { Button } from '@/components/ui/button';

export const FORGOT_COPY = {
  title: 'استعادة كلمة المرور',
  intro: 'اكتب رقم الموبايل المسجل في حسابك (أو البريد الإلكتروني للحسابات القديمة)، وسنبلغ الأخصائية بطلبك لتزويدك بكلمة مرور مؤقتة.',
  submit: 'إرسال الطلب',
  doneTitle: 'تم استلام طلبك',
  done: 'إذا كان هذا الرقم أو البريد مسجلًا لدينا فقد وصل طلبك إلى الأخصائية، وستتواصل معك لتزويدك بكلمة مرور مؤقتة. بعد تسجيل الدخول بها يمكنك تغييرها من صفحة «الملف الشخصي».',
  back: 'العودة إلى تسجيل الدخول',
};

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api('/api/auth/forgot', { method: 'POST', body: { email: email.trim() } });
      setDone(true);
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="site-bar mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Logo />
          <LangSwitch />
        </div>
      </header>
      <main className="mx-auto max-w-md px-4 py-12">
        <div className="card-soft p-6">
          {done ? (
            <div className="space-y-4 text-center">
              <h1 className="text-xl font-bold">{FORGOT_COPY.doneTitle}</h1>
              <p className="text-sm leading-8 text-muted-foreground">{FORGOT_COPY.done}</p>
              <a href="#/login" className="inline-block text-sm font-semibold text-primary hover:underline">{FORGOT_COPY.back}</a>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={onSubmit} noValidate>
              <h1 className="text-xl font-bold">{FORGOT_COPY.title}</h1>
              <p className="text-sm leading-7 text-muted-foreground">{FORGOT_COPY.intro}</p>
              <Field label="رقم الموبايل أو البريد الإلكتروني" htmlFor="forgot-email">
                <input id="forgot-email" type="text" dir="ltr" className="input-base text-right" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" placeholder="01012345678" />
              </Field>
              {error && <Alert tone="red">{error}</Alert>}
              <Button type="submit" className="h-11 w-full rounded-full text-sm" disabled={busy || !email.trim()}>
                {busy ? <Spinner className="text-primary-foreground" /> : null}
                {FORGOT_COPY.submit}
                {!busy && <ArrowLeft className="size-4" />}
              </Button>
              <p className="text-center text-xs"><a href="#/login" className="font-semibold text-primary hover:underline">{FORGOT_COPY.back}</a></p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
