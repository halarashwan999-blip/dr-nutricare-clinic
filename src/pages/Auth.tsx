import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Eye, EyeOff, HeartHandshake, LockKeyhole, UserRoundPlus, Video } from 'lucide-react';
import { useSession } from '@/session';
import { errorMessage } from '@/api';
import { go } from '@/router';
import { Logo } from '@/components/brand';
import { Alert, Badge, Field } from '@/components/ui-kit';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui-kit';
import { LangSwitch } from '@/i18n';
import { DECLINE_COPY } from '@/decline';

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

  // Registration is two steps: the account details, then height and weight. The second
  // step decides whether online follow-up suits the patient, before any payment.
  const [step, setStep] = useState<1 | 2>(1);
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [declinedBmi, setDeclinedBmi] = useState<number | null>(null);

  const isRegister = mode === 'register';

  useEffect(() => {
    // An account the site cannot follow up online stays on the apology screen.
    if (declinedBmi != null) return;
    if (status === 'ready' && user) {
      if (user.role === 'dietitian') go('/clinic/overview', { replace: true });
      else go(user.activated_at ? '/app/overview' : '/app/activation', { replace: true });
    }
  }, [status, user, declinedBmi]);

  const heightValue = height ? Number(height) : null;
  const weightValue = weight ? Number(weight) : null;
  const bmiPreview = heightValue && weightValue && heightValue >= 110 && heightValue <= 230 && weightValue >= 20 && weightValue <= 350
    ? Math.round((weightValue / ((heightValue / 100) ** 2)) * 10) / 10
    : null;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (!isRegister) {
      setBusy(true);
      try {
        const payload = await login(identifier.trim(), password);
        if (payload.user.role !== 'patient') {
          await logout();
          setError('هذا حساب أخصائية تغذية. الدخول للأخصائي من بوابته المخصصة.');
          setBusy(false);
          return;
        }
        go(payload.user.activated_at ? '/app/overview' : '/app/activation');
      } catch (reason) {
        setError(errorMessage(reason));
        setBusy(false);
      }
      return;
    }

    const mobile = phone.replace(/[\s-]/g, '');

    if (step === 1) {
      if (name.trim().length < 2) { setError('اكتب الاسم الكامل.'); return; }
      if (!MOBILE_RE.test(mobile)) {
        setError('أدخل رقم موبايل صحيح: 11 رقمًا يبدأ بـ 010 أو 011 أو 012 أو 015.');
        return;
      }
      if (password.length < 8) { setError('كلمة المرور 8 أحرف على الأقل.'); return; }
      setStep(2);
      return;
    }

    if (heightValue == null || heightValue < 110 || heightValue > 230) {
      setError('أدخل الطول بالسنتيمتر (من 110 إلى 230).');
      return;
    }
    if (weightValue == null || weightValue < 20 || weightValue > 350) {
      setError('أدخل الوزن بالكيلوجرام (من 20 إلى 350).');
      return;
    }

    setBusy(true);
    try {
      const payload = await register({
        role: 'patient', name, phone: mobile, password,
        height_cm: heightValue, weight_kg: weightValue,
      });
      // The account is created either way; when BMI is above 40 the site says so here,
      // before any payment, and nothing is charged.
      if (payload.eligible === false) {
        setDeclinedBmi(payload.bmi ?? bmiPreview);
        setBusy(false);
        return;
      }
      go(payload.user.activated_at ? '/app/overview' : '/app/activation');
    } catch (reason) {
      setError(errorMessage(reason));
      setBusy(false);
    }
  }

  const switchHref = isRegister ? '#/login' : '#/register';

  if (declinedBmi != null) {
    return (
      <div className="min-h-dvh bg-background">
        <header className="border-b border-border/70 bg-background/85 backdrop-blur">
          <div className="site-bar mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
            <Logo />
            <LangSwitch />
          </div>
        </header>
        <main className="mx-auto max-w-xl px-4 py-12 text-center sm:px-6" data-testid="bmi-decline-register">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-700"><HeartHandshake className="size-7" /></span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">{DECLINE_COPY.title}</h1>
          <p className="mt-3 text-sm leading-8 text-muted-foreground">{DECLINE_COPY.body}</p>
          <p className="mt-3 text-sm leading-8">مؤشر كتلة الجسم المحسوب: <span className="font-bold">{declinedBmi}</span></p>
          <p className="mt-3 text-sm leading-8">{DECLINE_COPY.referral}</p>
          <p className="mt-3 text-xs leading-7 text-muted-foreground">{DECLINE_COPY.unpaidNote}</p>
          <a href="#/" className="mt-6 inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground">
            {DECLINE_COPY.home} <ArrowLeft className="size-4" />
          </a>
        </main>
      </div>
    );
  }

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
                أنشئ حسابك بالاسم ورقم الموبايل والطول والوزن، حوّل قيمة الباقة على فودافون كاش، وبعد تأكيد التحويل تُفتح لك المتابعة الكاملة داخل حسابك.
              </p>
              <ul className="mt-4 space-y-2.5 text-xs text-muted-foreground">
                {['تسجيل بالاسم ورقم الموبايل والطول والوزن', 'دفع فودافون كاش وتأكيد يدوي من الأخصائية', 'باقي بياناتك الصحية تكتمل بعد التفعيل', 'سجل طعام وقياسات وخطة غذائية داخل حسابك'].map((line) => (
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
                    ? (step === 1
                      ? 'الاسم ورقم الموبايل وكلمة المرور فقط — وبعدها الطول والوزن ثم الدفع.'
                      : 'الطول والوزن نعرف بهما إن كانت المتابعة أونلاين مناسبة لك، قبل أي دفع.')
                    : 'ادخل برقم الموبايل أو البريد الإلكتروني وكلمة المرور إلى حسابك ومتابعتك.'}
                </p>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                {isRegister ? <UserRoundPlus className="size-5" /> : <LockKeyhole className="size-5" />}
              </span>
            </div>

            {isRegister && (
              <div className="mt-4 flex items-center gap-2">
                <Badge tone={step === 1 ? 'green' : 'slate'}>{step === 1 ? 'خطوة ١ من ٢' : 'خطوة ٢ من ٢'}</Badge>
                <span className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-primary transition-all" style={{ width: step === 1 ? '50%' : '100%' }} />
                </span>
              </div>
            )}

            <form className="mt-5 space-y-4" onSubmit={onSubmit} noValidate>
              {isRegister && step === 1 && (
                <Field label="الاسم الكامل" htmlFor="name">
                  <input id="name" className="input-base" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={80} autoComplete="name" placeholder="مثال: مريم فتحي" />
                </Field>
              )}

              {isRegister ? (
                step === 1 && (
                  <Field label="رقم الموبايل" htmlFor="phone" hint="رقم مصري 11 رقمًا. نستخدمه للتواصل وتأكيد التحويل، وتدخل به إلى حسابك لاحقًا.">
                    <input id="phone" type="tel" inputMode="numeric" dir="ltr" className="input-base text-right" value={phone} onChange={(event) => setPhone(event.target.value)} required autoComplete="tel" placeholder="01012345678" maxLength={14} />
                  </Field>
                )
              ) : (
                <Field label="رقم الموبايل أو البريد الإلكتروني" htmlFor="identifier">
                  <input id="identifier" type="text" dir="ltr" className="input-base text-right" value={identifier} onChange={(event) => setIdentifier(event.target.value)} required autoComplete="username" placeholder="01012345678" />
                </Field>
              )}

              {(!isRegister || step === 1) && (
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
              )}

              {isRegister && step === 2 && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="الطول (سم)" htmlFor="height">
                      <input id="height" type="number" inputMode="numeric" min={110} max={230} className="input-base" value={height} onChange={(event) => setHeight(event.target.value)} required placeholder="165" />
                    </Field>
                    <Field label="الوزن (كجم)" htmlFor="weight">
                      <input id="weight" type="number" inputMode="decimal" min={20} max={350} className="input-base" value={weight} onChange={(event) => setWeight(event.target.value)} required placeholder="78" />
                    </Field>
                  </div>
                  <div className="rounded-2xl border border-border bg-muted/40 px-4 py-3" data-testid="bmi-preview">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-semibold">مؤشر كتلة الجسم (BMI)</p>
                      <p className="text-2xl font-bold">{bmiPreview ?? '—'}</p>
                    </div>
                    <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                      المتابعة أونلاين مناسبة حتى مؤشر 40. لو كان أعلى، نعتذر عن المتابعة ونرشّح لك طبيبًا متخصصًا — بدون أي دفع.
                    </p>
                  </div>
                </>
              )}

              {error && <Alert tone="red">{error}</Alert>}

              {isRegister && step === 1 && (
                <Alert tone="blue">
                  بعد البيانات الأساسية نسألك الطول والوزن لنتأكد أن المتابعة أونلاين مناسبة لك، وبعدها تظهر تعليمات الدفع على فودافون كاش.
                </Alert>
              )}

              {isRegister && step === 2 && (
                <Alert tone="blue">
                  الطول والوزن يحددان أهلية المتابعة أونلاين. بعد إنشاء الحساب تظهر تعليمات الدفع، وباقي بياناتك الصحية (الحالة الصحية ومحيط الخصر والذراع) تكتمل بعد التفعيل من صفحة «تقييمي».
                </Alert>
              )}

              {!isRegister && (
                <div className="-mt-1 text-start">
                  <a href="#/forgot" className="text-xs font-semibold text-primary hover:underline">نسيت كلمة المرور؟</a>
                </div>
              )}

              <Button type="submit" className="h-11 w-full rounded-full text-sm" disabled={busy}>
                {busy ? <Spinner className="text-primary-foreground" /> : null}
                {isRegister ? (step === 1 ? 'التالي' : 'إنشاء الحساب ومتابعة الدفع') : 'دخول'}
                {!busy && <ArrowLeft className="size-4" />}
              </Button>

              {isRegister && step === 2 && (
                <button type="button" onClick={() => { setStep(1); setError(null); }} className="w-full text-center text-xs font-semibold text-muted-foreground hover:text-foreground">
                  رجوع لبيانات الحساب
                </button>
              )}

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
