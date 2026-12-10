import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Eye, EyeOff, LockKeyhole, UserRoundPlus, Video } from 'lucide-react';
import { useSession } from '@/session';
import { errorMessage } from '@/api';
import { go } from '@/router';
import { Logo } from '@/components/brand';
import { Alert, Badge, Field } from '@/components/ui-kit';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui-kit';
import { LangSwitch } from '@/i18n';

const MOBILE_RE = /^01[0125][0-9]{8}$/;

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { status, user, login, register, logout } = useSession();
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const isRegister = mode === 'register';

  useEffect(() => {
    if (status === 'ready' && user) {
      if (user.role === 'dietitian') go('/clinic/overview', { replace: true });
      else go(user.activated_at ? '/app/overview' : '/app/activation', { replace: true });
    }
  }, [status, user]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (!isRegister) {
        const payload = await login(identifier.trim(), password);
        if (payload.user.role !== 'patient') {
          await logout();
          setError('هذا حساب أخصائية تغذية. الدخول للأخصائي من بوابته المخصصة.');
          setBusy(false);
          return;
        }
        go(payload.user.activated_at ? '/app/overview' : '/app/activation');
        return;
      }

      const mobile = phone.replace(/[\s-]/g, '');
      if (!MOBILE_RE.test(mobile)) {
        setError('أدخل رقم موبايل صحيح: 11 رقمًا يبدأ بـ 010 أو 011 أو 012 أو 015.');
        setBusy(false);
        return;
      }
      if (password.length < 8) {
        setError('كلمة المرور 8 أحرف على الأقل.');
        setBusy(false);
        return;
      }

      const payload = await register({ role: 'patient', name, phone: mobile, password });
      go(payload.user.activated_at ? '/app/overview' : '/app/activation');
    } catch (reason) {
      setError(errorMessage(reason));
      setBusy(false);
    }
  }

  const switchHref = isRegister ? '#/login' : '#/register';

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="site-bar mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Logo />
          <div className="flex items-center gap-3">
            <LangSwitch />
            <a href={switchHref} className="text-xs font-semibold text-primary hover:underline">
              {isRegister ? 'لديّ حساب — دخول' : 'ليس لديك حساب؟ سجّل الآن'}
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[.95fr_1.05fr] lg:items-start lg:gap-12 lg:py-14">
        <aside className="order-2 hidden lg:order-1 lg:block">
          <div className="sticky top-8 overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl">
            <img src="/images/online-followup.webp" alt="جلسة متابعة تغذية علاجية أونلاين" className="aspect-[4/3] w-full object-cover" width={1536} height={1024} loading="lazy" decoding="async" />
            <div className="p-6">
              <Badge tone="green"><Video className="size-3.5" /> المتابعة إلكترونية فقط</Badge>
              <h2 className="mt-3 text-xl font-bold">متابعة تغذية علاجية من بيتك</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                أنشئ حسابك بالاسم ورقم الموبايل، حوّل قيمة الباقة على فودافون كاش، وبعد تأكيد التحويل تُفتح لك المتابعة الكاملة داخل حسابك.
              </p>
              <ul className="mt-4 space-y-2.5 text-xs text-muted-foreground">
                {['تسجيل في دقيقة بالاسم ورقم الموبايل', 'دفع فودافون كاش وتأكيد يدوي من الأخصائية', 'بياناتك الصحية تكتمل بعد التفعيل', 'سجل طعام وقياسات وخطة غذائية داخل حسابك'].map((line) => (
                  <li key={line} className="flex items-center gap-2"><span className="flex size-5 items-center justify-center rounded-full bg-secondary text-primary"><Check className="size-3" /></span>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        <section className="order-1 lg:order-2">
          <div className="card-soft mx-auto w-full max-w-xl p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold tracking-tight">{isRegister ? 'إنشاء حساب المريض' : 'تسجيل الدخول'}</h1>
                <p className="mt-1 text-xs leading-6 text-muted-foreground sm:text-sm">
                  {isRegister
                    ? 'الاسم ورقم الموبايل وكلمة المرور فقط — وبعدها خطوات الدفع مباشرة.'
                    : 'ادخل برقم الموبايل أو البريد الإلكتروني وكلمة المرور إلى حسابك ومتابعتك.'}
                </p>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                {isRegister ? <UserRoundPlus className="size-5" /> : <LockKeyhole className="size-5" />}
              </span>
            </div>

            <form className="mt-5 space-y-4" onSubmit={onSubmit} noValidate>
              {isRegister && (
                <Field label="الاسم الكامل" htmlFor="name">
                  <input id="name" className="input-base" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={80} autoComplete="name" placeholder="مثال: مريم فتحي" />
                </Field>
              )}

              {isRegister ? (
                <Field label="رقم الموبايل" htmlFor="phone" hint="رقم مصري 11 رقمًا. نستخدمه للتواصل وتأكيد التحويل، وتدخل به إلى حسابك لاحقًا.">
                  <input id="phone" type="tel" inputMode="numeric" dir="ltr" className="input-base text-right" value={phone} onChange={(event) => setPhone(event.target.value)} required autoComplete="tel" placeholder="01012345678" maxLength={14} />
                </Field>
              ) : (
                <Field label="رقم الموبايل أو البريد الإلكتروني" htmlFor="identifier">
                  <input id="identifier" type="text" dir="ltr" className="input-base text-right" value={identifier} onChange={(event) => setIdentifier(event.target.value)} required autoComplete="username" placeholder="01012345678" />
                </Field>
              )}

              <Field label="كلمة المرور" htmlFor="password" hint={isRegister ? '8 أحرف على الأقل. احتفظ بها للدخول بعد التفعيل.' : undefined}>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    className="input-base pl-11"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    minLength={isRegister ? 8 : undefined}
                    maxLength={200}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute inset-y-0 left-2 my-auto flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </Field>

              {error && <Alert tone="red">{error}</Alert>}

              {isRegister && (
                <Alert tone="blue">
                  بعد التسجيل تظهر لك تعليمات الدفع على فودافون كاش. لا تُفتح بيانات المتابعة إلا بعد تأكيد الأخصائية للتحويل، وبعدها تكمل الطول والوزن والحالة الصحية من صفحة «تقييمي».
                </Alert>
              )}

              {!isRegister && (
                <div className="-mt-1 text-start">
                  <a href="#/forgot" className="text-xs font-semibold text-primary hover:underline">نسيت كلمة المرور؟</a>
                </div>
              )}

              <Button type="submit" className="h-11 w-full rounded-full text-sm" disabled={busy}>
                {busy ? <Spinner className="text-primary-foreground" /> : null}
                {isRegister ? 'إنشاء الحساب ومتابعة الدفع' : 'دخول'}
                {!busy && <ArrowLeft className="size-4" />}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                {isRegister ? 'لديك حساب بالفعل؟ ' : 'جديد هنا؟ '}
                <a href={switchHref} className="font-semibold text-primary hover:underline">{isRegister ? 'سجّل الدخول' : 'أنشئ حسابًا'}</a>
              </p>
            </form>
          </div>

          <p className="mx-auto mt-4 max-w-xl text-center text-[11px] leading-6 text-muted-foreground">
            باستخدامك الموقع فأنت توافق على أن المحتوى إرشادي ولا يغني عن الطبيب المعالج. المتابعة الغذائية إلكترونية بالكامل.
          </p>
        </section>
      </main>
    </div>
  );
}
