import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { installPrompt, type InstallPromptEvent } from '@/pwa';

const DISMISS_KEY = 'nutricare.install.dismissed';

function alreadyInstalled() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(display-mode: standalone)').matches) return true;
  return (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

// A small, dismissible card that offers to put the site on the phone's home
// screen: the real install prompt on Android, and the Safari steps on iPhone.
export function InstallApp({ className = '', address = 'f' }: { className?: string; address?: 'f' | 'm' }) {
  // 'f' is the patient dashboard wording; the public pages use the masculine
  // address the rest of the site uses.
  const masc = address === 'm';
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [iphone, setIphone] = useState(false);
  const [androidHint, setAndroidHint] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (alreadyInstalled()) return;
    if (localStorage.getItem(DISMISS_KEY) === '1') return;
    const ua = navigator.userAgent;
    if (!/android|iphone|ipad|ipod|mobile/i.test(ua)) return; // phones only
    const isIphone = /iphone|ipad|ipod/i.test(ua);
    const isSafari = isIphone && /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
    if (isSafari) {
      setIphone(true);
      setVisible(true);
      return;
    }
    const show = () => {
      const event = installPrompt();
      if (event) {
        setPromptEvent(event);
        setVisible(true);
      }
    };
    show();
    window.addEventListener('nutricare:install-available', show);
    // Android Chrome sometimes keeps the prompt back (it was dismissed before,
    // or the app is already installed). Show the browser-menu steps instead of
    // leaving the visitor with nothing.
    const timer = window.setTimeout(() => {
      if (!installPrompt() && /android/i.test(ua) && /chrome|crios/i.test(ua)) {
        setAndroidHint(true);
        setVisible(true);
      }
    }, 2500);
    return () => {
      window.removeEventListener('nutricare:install-available', show);
      window.clearTimeout(timer);
    };
  }, []);

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, '1');
    setVisible(false);
  }

  async function add() {
    if (!promptEvent) return;
    await promptEvent.prompt();
    await promptEvent.userChoice;
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className={`relative rounded-2xl border border-primary/25 bg-white/85 p-4 pe-10 shadow-sm ${className}`}>
      <button
        type="button"
        onClick={dismiss}
        aria-label="إغلاق"
        className="absolute end-2.5 top-2.5 flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
      >
        <X className="size-4" />
      </button>
      <p className="text-sm font-semibold">{masc ? 'ثبّت الموقع كتطبيق على موبايلك' : 'ثبّتي الموقع كتطبيق على موبايلك'}</p>
      {iphone ? (
        <p className="mt-1 text-xs leading-6 text-muted-foreground">
          {masc ? 'من سفاري: اضغط زر المشاركة' : 'من سفاري: اضغطي زر المشاركة'} <Share className="mx-0.5 inline size-3.5 align-[-2px]" /> ثم «إضافة إلى الشاشة الرئيسية».
        </p>
      ) : (
        <>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">أيقونة على شاشة موبايلك، وتفتح على طول من غير شريط المتصفح.</p>
          {androidHint && !promptEvent ? (
            <p className="mt-1.5 text-xs leading-6 text-muted-foreground">من قائمة المتصفح ⋮ اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>
          ) : (
            <button
              type="button"
              onClick={() => void add()}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
            >
              <Download className="size-3.5" /> إضافة التطبيق
            </button>
          )}
        </>
      )}
    </div>
  );
}
