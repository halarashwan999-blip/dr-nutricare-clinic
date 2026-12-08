// صفحة: الدفع والاشتراك (نسخة عربية).
// صفحة مستقلة بتظهر في التاب اللي فوق. مفيش نصايح تغذية هنا، كلام دفع بس.
// الدفع من داخل مصر: فودافون كاش. من خارج مصر: PayPal (اللينك لسه، مكانه محجوز).

export default {
  slug: 'payment',
  lang: 'ar',
  altSlug: 'payment',
  hideAuthorCard: true,
  hideCtaBand: true,
  title: 'الدفع والاشتراك | NutriCare',
  description:
    'طرق دفع متابعة NutriCare: فودافون كاش من داخل مصر، وPayPal من خارج مصر، مع خطوات التحويل وتفعيل الحساب.',
  h1: 'الدفع والاشتراك',
  eyebrow: 'طرق الدفع',
  lead: 'اختاري الباقة، وادفعي من مصر عبر فودافون كاش أو من خارج مصر عبر PayPal. الحساب بيتفعّل بعد ما أتأكد من التحويل.',
  readingTime: '٢ دقائق',
  published: '2026-12-08',
  updated: '2026-12-08',
  updatedLabel: 'ديسمبر ٢٠٢٦',

  intro: '',

  body: `<section id="plans">
        <h2>الباقات والأسعار</h2>
        <div class="pay-plans">
          <div class="pay-card">
            <p class="pay-plan-name">استشارة أولى</p>
            <p class="pay-plan-price">150 ج.م <span>داخل مصر</span></p>
            <p class="pay-plan-price">15 دولار <span>من خارج مصر</span></p>
          </div>
          <div class="pay-card">
            <p class="pay-plan-name">متابعة شهرية</p>
            <p class="pay-plan-price">500 ج.م <span>كل 30 يوم داخل مصر</span></p>
            <p class="pay-plan-price">29 دولار <span>من خارج مصر</span></p>
          </div>
          <div class="pay-card">
            <p class="pay-plan-name">خطة 3 شهور</p>
            <p class="pay-plan-price">1,250 ج.م <span>90 يوم داخل مصر</span></p>
            <p class="pay-plan-price">75 دولار <span>من خارج مصر</span></p>
          </div>
        </div>
      </section>

      <section id="egypt">
        <h2>الدفع من داخل مصر</h2>
        <div class="pay-block">
          <h3>فودافون كاش</h3>
          <p class="pay-number" dir="ltr">01022972812</p>
          <p>باسم هالة رشوان. حوّلي مبلغ الباقة على الرقم، وبعدها سجّلي التحويل في حسابك.</p>
          <ol>
            <li>سجّلي حساب مريض من الموقع.</li>
            <li>اختاري الباقة اللي تناسبك.</li>
            <li>حوّلي المبلغ على رقم فودافون كاش.</li>
            <li>ادخلي رقم العملية ورقم المحفظة اللي حوّلتي منها في صفحة الفواتير.</li>
            <li>أراجع التحويل، وأفعّل الحساب بعد التأكد.</li>
          </ol>
        </div>
      </section>

      <section id="abroad">
        <h2>الدفع من خارج مصر</h2>
        <div class="pay-block">
          <h3>PayPal</h3>
          <p>الدفع بالدولار على حساب PayPal ده:</p>
          <p class="pay-email" dir="ltr">hassanienhala070@gmail.com</p>
          <a class="btn btn-primary pay-paypal" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&amp;business=hassanienhala070%40gmail.com&amp;currency_code=USD" target="_blank" rel="noreferrer">ادفع بـ PayPal</a>
          <ol>
            <li>افتحي PayPal.</li>
            <li>اختاري Send.</li>
            <li>اكتبي الإيميل اللي فوق، والمبلغ بالدولار: 15 للاستشارة الأولى، 29 للشهري، 75 لخطة 3 شهور.</li>
          </ol>
          <p dir="ltr">Before you send anything, message me on WhatsApp and I will confirm the amount and how to transfer it.</p>
        </div>
      </section>

      <section id="note">
        <h2>قبل ما تدفعي</h2>
        <div class="callout warn">
          <b>الاستشارة الأولى مش متابعة</b>
          <p>الاستشارة الأولى تقييم ووضع خطة، من غير فترة متابعة. لو حبيتي تكملي، تنفع ترقّيها لباقة شهرية.</p>
        </div>
      </section>`,

  related: [],
};
