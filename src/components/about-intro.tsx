import { ArrowLeft, Award, GraduationCap, Mail, MessageCircle, Sparkles, Stethoscope } from 'lucide-react';
import { DietitianPhoto } from '@/components/credentials';
import { ABOUT, CONTACT } from '@/site';

export function AboutIntroSection({ compact = false, showIntro = true }: { compact?: boolean; showIntro?: boolean }) {
  return (
    <section className="hero-wash relative overflow-hidden border-b border-border">
      <div className="clinic-grid absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[.8fr_1.2fr] lg:py-16">
        <div className={`mx-auto w-full ${compact ? 'max-w-[228px] sm:max-w-[240px] lg:max-w-[260px]' : 'max-w-sm'}`}>
          <DietitianPhoto card={!compact} />
        </div>
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white/70 px-3 py-1 text-[11px] font-semibold text-primary">
            <Stethoscope className="size-3.5" /> من نحن
          </p>
          <h1 className="mt-4 text-3xl font-bold leading-snug tracking-tight sm:text-4xl">
            {CONTACT.name}
            <span className="mt-2 block text-lg font-semibold text-primary sm:text-xl">{CONTACT.title}</span>
          </h1>
          {showIntro && (
            <p className="mt-4 text-sm leading-8 text-muted-foreground sm:text-base">{ABOUT.intro}</p>
          )}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><GraduationCap className="size-5" /></span>
              <div>
                <p className="text-xs font-semibold">بكالوريوس الصيدلة</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">عام 2007</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary"><Award className="size-5" /></span>
              <div>
                <p className="text-xs font-semibold">دبلوم التغذية العلاجية</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">جامعة الزقازيق</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 sm:col-span-2">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><Sparkles className="size-5" /></span>
              <div>
                <p className="text-xs font-semibold">خبرة 10 سنوات في وضع خطط التغذية العلاجية</p>
                <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground">خطط فردية للسمنة والنحافة وأمراض القلب والضغط والسكري والغدة الدرقية.</p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700">
              <MessageCircle className="size-4" /> واتساب <span dir="ltr">{CONTACT.phone}</span>
            </a>
            <a href={CONTACT.emailLink} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-xs font-semibold hover:bg-muted">
              <Mail className="size-4" /> راسلني بالبريد
            </a>
            <a href="#/register" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
              ابدأ المتابعة <ArrowLeft className="size-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
