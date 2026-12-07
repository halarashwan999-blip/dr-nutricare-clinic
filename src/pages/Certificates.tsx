import { ArrowLeft, ArrowRight, Mail, MessageCircle } from 'lucide-react';
import { Logo, BrandMark } from '@/components/brand';
import { CredentialsSection } from '@/components/credentials';
import { CONTACT } from '@/site';
import { LangSwitch } from '@/i18n';

export function CertificatesPage() {
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="site-bar mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex" aria-label="روابط الصفحة">
            <a href="#/" className="hover:text-foreground">الرئيسية</a>
            <a href="#/about" className="hover:text-foreground">من نحن</a>
            <a href="#/certificates" className="text-foreground">الشهادات والاعتمادات</a>
            <a href="#/register" className="hover:text-foreground">التسجيل</a>
          </nav>
          <div className="flex items-center gap-2">
            <LangSwitch />
            <a href="#/" className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold hover:bg-muted">
              <ArrowRight className="size-3.5" /> الرئيسية
            </a>
          </div>
        </div>
      </header>

      <main>
        <CredentialsSection />

        <section className="border-t border-border bg-card/50">
          <div className="mx-auto flex max-w-4xl flex-col items-start justify-between gap-4 px-4 py-10 sm:flex-row sm:items-center sm:px-6">
            <div>
              <p className="text-lg font-bold">عندك سؤال قبل البدء؟</p>
              <p className="mt-1 text-xs leading-6 text-muted-foreground">تواصل مباشرة على واتساب أو البريد، أو ابدأ متابعتك من الموقع.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700">
                <MessageCircle className="size-4" /> واتساب
              </a>
              <a href={CONTACT.emailLink} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-xs font-semibold hover:bg-muted">
                <Mail className="size-4" /> البريد
              </a>
              <a href="#/register" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
                ابدأ المتابعة <ArrowLeft className="size-4" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-right">
          <div className="flex items-center gap-2.5">
            <BrandMark />
            <div>
              <p className="font-bold" dir="ltr">NutriCare</p>
              <p className="text-[10px] text-muted-foreground">تغذية علاجية ومتابعة أونلاين</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <a href="#/" className="hover:text-foreground">الرئيسية</a>
            <a href="#/about" className="hover:text-foreground">من نحن</a>
            <a href="#/certificates" className="hover:text-foreground">الشهادات والاعتمادات</a>
            <a href="#/register" className="hover:text-foreground">التسجيل</a>
          </div>
        </div>
        <div className="border-t border-border/70 px-4 py-4 text-center text-[11px] text-muted-foreground">
          © {new Date().getFullYear()} <span dir="ltr">NutriCare</span> — جميع الحقوق محفوظة.
        </div>
      </footer>
    </div>
  );
}
