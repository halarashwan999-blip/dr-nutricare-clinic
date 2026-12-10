import {
  ArrowLeft, BadgeCheck, CalendarClock, ClipboardList, Clock, CreditCard, LockKeyhole, MessageCircle, Ruler,
  UtensilsCrossed,
} from 'lucide-react';
import { useSession, usePatientAccess } from '@/session';
import { useApi } from '@/hooks';
import { Badge, SectionCard } from '@/components/ui-kit';
import { fmtDate } from '@/utils';
import type { AssessmentPayload } from '@/types';

// The first consultation opens the profile and the assessment only, and only while its
// window is open. These are the parts of the site that wait for a follow-up subscription.
export const FOLLOW_UP_FEATURES: Array<{ path: string; label: string; icon: typeof Ruler }> = [
  { path: '/app/meals', label: 'سجل الطعام', icon: UtensilsCrossed },
  { path: '/app/vitals', label: 'متابعة القياسات', icon: Ruler },
  { path: '/app/questions', label: 'الاستفسارات', icon: MessageCircle },
  { path: '/app/appointments', label: 'المواعيد والمتابعة', icon: CalendarClock },
];

export const FOLLOW_UP_PATHS = FOLLOW_UP_FEATURES.map((item) => item.path);

// The assessment needs an open consultation or a subscription.
export function isLockedForPatient(path: string, hasSubscription: boolean, hasConsultationAccess: boolean) {
  if (FOLLOW_UP_PATHS.includes(path)) return !hasSubscription;
  if (path === '/app/assessment') return !hasConsultationAccess;
  return false;
}

export function SubscriptionLock({ path }: { path: string }) {
  const { hasSubscription, consultationOpen, consultationUntil } = usePatientAccess();
  const feature = FOLLOW_UP_FEATURES.find((item) => item.path === path)?.label ?? 'هذه الخدمة';
  const ended = !hasSubscription && !consultationOpen;

  if (ended) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="card-soft p-6 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-700"><LockKeyhole className="size-7" /></span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">انتهت استشارتك الأولى</h1>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-muted-foreground">
            كانت استشارتك مفتوحة حتى <span>{consultationUntil ? fmtDate(consultationUntil) : 'آخر مدة'}</span>. تفتح استشارة جديدة التقييم والاستشارة لمدة أسبوع، أو تشترك في باقة المتابعة وتكمل بشكل مستمر.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a href="#/app/billing" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
              ادفع استشارة جديدة <ArrowLeft className="size-4" />
            </a>
            <a href="#/app/billing" className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border px-5 text-sm font-semibold hover:bg-muted">
              <CreditCard className="size-4" /> باقات المتابعة
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="card-soft p-6 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-700"><LockKeyhole className="size-7" /></span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">{feature} ضمن باقة المتابعة</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-muted-foreground">
          استشارتك الأولى تشمل التقييم وخطة الطعام فقط. {feature} وسجل الطعام والقياسات والاستفسارات والمواعيد تُفتح بعد الاشتراك في باقة المتابعة.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a href="#/app/billing" className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
            اشترك في المتابعة <ArrowLeft className="size-4" />
          </a>
          <a href="#/app/assessment" className="inline-flex h-10 items-center rounded-full border border-border px-5 text-sm font-semibold hover:bg-muted">
            تقييمي
          </a>
        </div>
      </div>
    </div>
  );
}

// The patient's home while the first consultation is open (or after it ends and before
// any subscription): the assessment is the whole service, the rest waits for a package.
export function ConsultationOverview() {
  const { user } = useSession();
  const { consultationOpen, consultationUntil } = usePatientAccess();
  const summary = useApi<AssessmentPayload>('/api/assessment');
  const assessmentDone = Boolean(summary.data?.weight_kg && summary.data?.user.height_cm);
  const firstName = user?.name.split(' ')[0] ?? '';

  return (
    <div className="space-y-5">
      <header>
        {consultationOpen ? (
          <Badge tone="amber"><Clock className="size-3.5" /> استشارة أولى — بدون متابعة شهرية</Badge>
        ) : (
          <Badge tone="red"><LockKeyhole className="size-3.5" /> الاستشارة مغلقة — بدون متابعة شهرية</Badge>
        )}
        <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">أهلًا {firstName}</h1>
        <p className="mt-1 text-xs leading-6 text-muted-foreground sm:text-sm">
          {consultationOpen ? (
            <>
              استشارتك الأولى مفتوحة حتى <span>{consultationUntil ? fmtDate(consultationUntil) : ''}</span>. كمّلي بياناتك وتقييمك، والأخصائية تراجع التقييم وتتواصل معك.
            </>
          ) : (
            <>
              انتهت مدة استشارتك الأولى، والتقييم مغلق الآن. ادفعي استشارة جديدة أو اشتركي في باقة المتابعة لتكملي.
            </>
          )}
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <SectionCard title="١. تقييمك" description="الطول والوزن والحالة الصحية، وهي ما تحتاجه الأخصائية لمراجعة حالتك.">
          {consultationOpen ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs">{assessmentDone ? 'تقييمك محفوظ وتراجعه الأخصائية.' : 'لم تكمل التقييم بعد.'}</span>
                {assessmentDone ? <Badge tone="green"><BadgeCheck className="size-3.5" /> تم</Badge> : <Badge tone="amber">مطلوب</Badge>}
              </div>
              <a href="#/app/assessment" className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground">
                {assessmentDone ? 'تعديل التقييم' : 'ابدأ التقييم'} <ArrowLeft className="size-3.5" />
              </a>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs">تقييمك محفوظ عند الأخصائية، والتعديل عليه يفتح باستشارة جديدة.</span>
                <Badge tone="amber"><LockKeyhole className="size-3.5" /> مغلق</Badge>
              </div>
              <a href="#/app/billing" className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground">
                ادفع استشارة جديدة <ArrowLeft className="size-3.5" />
              </a>
            </>
          )}
        </SectionCard>

        <SectionCard title="٢. خطتك الغذائية" description="خطة طعام مبنية على تقييمك، من الأخصائية.">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs">{consultationOpen ? 'خطتك تظهر هنا بمجرد ما الأخصائية تنشرها.' : 'خطتك محفوظة ومتاحة للقراءة.'}</span>
            <Badge tone={consultationOpen ? 'green' : 'blue'}><ClipboardList className="size-3.5" /> {consultationOpen ? 'متاحة' : 'للقراءة'}</Badge>
          </div>
          <a href="#/app/plan" className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground">
            عرض خطتي <ArrowLeft className="size-3.5" />
          </a>
        </SectionCard>

        <SectionCard title="٣. المتابعة الشهرية" description="تُفتح مع باقة المتابعة: 500 ج.م شهريًا أو 1,250 ج.م لخطة 3 شهور.">
          <ul className="space-y-1.5">
            {FOLLOW_UP_FEATURES.map((item) => (
              <li key={item.path} className="flex items-center gap-2 text-xs text-muted-foreground">
                <LockKeyhole className="size-3.5 shrink-0" /> {item.label}
              </li>
            ))}
          </ul>
          <a href="#/app/billing" className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground">
            اشترك في المتابعة <ArrowLeft className="size-3.5" />
          </a>
        </SectionCard>
      </div>

      <p className="text-[11px] leading-6 text-muted-foreground">
        الاستشارة الأولى تشمل التقييم وخطة الطعام لمدة أسبوع، ولا تشمل فترة متابعة. بياناتك وتقييمك وخطتك محفوظون، وعند الاشتراك تكمل من حيث توقفت.
      </p>
    </div>
  );
}
