// Renders one static article page (plain HTML, no JavaScript needed) from a
// content module in content/articles/. The stylesheet is inlined so the page
// ships as a single request and renders without the React app.
import { readFileSync } from 'node:fs';

const CSS = readFileSync(new URL('./article-page.css', import.meta.url), 'utf8');

export const SITE = {
  origin: 'https://dr-nutricare-clinic.vercel.app',
  name: 'NutriCare',
  tagline: 'تغذية علاجية ومتابعة أونلاين',
  phone: '+201022972812',
  email: 'halarashwan999@gmail.com',
  whatsapp: 'https://wa.me/201022972812?text=' + encodeURIComponent('مرحبًا هالة، قرأت صفحة نظام غذائي لمرضى السكر وأرغب في الاستفسار عن المتابعة.'),
  whatsappShort: 'https://wa.me/201022972812',
  author: 'د. هالة رشوان',
  authorTitle: 'أخصائية تغذية علاجية',
};

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const iconWhatsapp = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.5.3-.6c.1-.2 0-.4 0-.5-.1-.2-.7-1.6-.9-2.2-.2-.5-.4-.5-.6-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.2 2.4.9 2.9.8 3.4.7.5-.1 1.6-.6 1.8-1.3.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3ZM12 22a10 10 0 1 1 8.6-4.9L22 22l-5-1.3A10 10 0 0 1 12 22Z"/></svg>';
const iconCheck = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12.5 5 5L20 6.5"/></svg>';
const iconClock = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg>';
const iconArrow = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>';

function brandMark() {
  // The site's own rounded square (40% radius) with the app icon's heart:
  // solid cream heart, green pulse line cut through it.
  return `<span class="brand-mark" aria-hidden="true">
    <svg viewBox="0 0 512 512" width="40" height="40">
      <g transform="translate(96 96) scale(5)">
        <path d="M32 47c-8.5-4.4-13-10.4-13-17.2 0-5 3.6-8.8 8.2-8.8 2.3 0 4.2 1 4.8 2.6.6-1.6 2.5-2.6 4.8-2.6 4.6 0 8.2 3.8 8.2 8.8 0 6.8-4.5 12.8-13 17.2Z" fill="#f7f4ec"/>
        <path d="M20 31h5.2l2-4.4 3.1 9 2.2-6.2 1.9 1.6H44" fill="none" stroke="#175c3a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </svg>
  </span>`;
}

function heroCard(article) {
  if (!article.quickFacts) return '';
  const items = article.quickFacts.items
    .map((item) => `<li>${iconCheck}<span>${esc(item)}</span></li>`)
    .join('\n            ');
  return `<aside class="hero-card">
          <h2>${esc(article.quickFacts.title)}</h2>
          <ul>
            ${items}
          </ul>
        </aside>`;
}

function faqHtml(faq, intro) {
  if (!faq || !faq.length) return '';
  const items = faq
    .map((item) => `<h3>${esc(item.q)}</h3>\n            <p>${esc(item.a)}</p>`)
    .join('\n            ');
  return `<section id="faq">
        <h2>أسئلة بتتكرر</h2>
        ${intro ? `<p class="teaser">${esc(intro)}</p>` : ''}
        <details class="more">
          <summary>افتح الأسئلة</summary>
          <div class="more-body faq-body">
            ${items}
          </div>
        </details>
      </section>`;
}

function relatedHtml(related) {
  if (!related || !related.length) return '';
  const items = related
    .map((item) => `<li><a href="${esc(item.href)}">${esc(item.label)}</a></li>`)
    .join('\n          ');
  return `<div class="aside-card">
        <p class="aside-title">اقرأ كمان</p>
        <ul class="aside-list">
          ${items}
        </ul>
      </div>`;
}

function structuredData(article) {
  const pageUrl = `${SITE.origin}/${article.slug}/`;
  const graph = [
    {
      '@type': 'MedicalWebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: article.title,
      description: article.description,
      inLanguage: 'ar-EG',
      datePublished: article.published,
      dateModified: article.updated,
      about: { '@type': 'MedicalCondition', name: article.condition.name, alternateName: article.condition.en },
      audience: { '@type': 'Patient' },
      author: { '@type': 'Person', name: SITE.author, jobTitle: SITE.authorTitle },
      publisher: { '@type': 'Organization', name: SITE.name, url: `${SITE.origin}/` },
      isPartOf: { '@id': `${SITE.origin}/#clinic` },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE.origin}/` },
        { '@type': 'ListItem', position: 2, name: article.h1, item: pageUrl },
      ],
    },
  ];
  if (article.faq && article.faq.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: article.faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
}

export function renderArticle(article) {
  const pageUrl = `${SITE.origin}/${article.slug}/`;
  const ogImage = `${SITE.origin}/images/og-nutricare.jpg`;

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(article.title)}</title>
  <meta name="description" content="${esc(article.description)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${pageUrl}" />
  <meta name="author" content="${esc(SITE.author)}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="${esc(SITE.name)}" />
  <meta property="og:locale" content="ar_EG" />
  <meta property="og:title" content="${esc(article.title)}" />
  <meta property="og:description" content="${esc(article.description)}" />
  <meta property="og:url" content="${pageUrl}" />
  <meta property="og:image" content="${ogImage}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="article:published_time" content="${esc(article.published)}" />
  <meta property="article:modified_time" content="${esc(article.updated)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(article.title)}" />
  <meta name="twitter:description" content="${esc(article.description)}" />
  <meta name="twitter:image" content="${ogImage}" />
  <meta name="theme-color" content="#175c3a" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
${CSS}
  </style>
  <script type="application/ld+json">
${structuredData(article)}
  </script>
</head>
<body>
  <a class="skip" href="#content">تخطَّ إلى المحتوى</a>

  <header class="site-header">
    <div class="wrap">
      <a class="brand" href="/" aria-label="NutriCare — الصفحة الرئيسية">
        ${brandMark()}
        <span class="brand-text">
          <span class="brand-name" dir="ltr">NutriCare</span>
          <span class="brand-sub">${esc(SITE.tagline)}</span>
        </span>
      </a>
      <nav class="header-nav" aria-label="روابط الموقع">
        <a href="/">الرئيسية</a>
        <a href="/#/certificates">الشهادات والاعتمادات</a>
        <a href="${SITE.whatsappShort}" target="_blank" rel="noreferrer">واتساب</a>
      </nav>
      <a class="btn btn-primary btn-sm" href="/#/register">سجّل الآن</a>
    </div>
  </header>

  <div class="hero">
    <div class="wrap hero-inner">
      <div class="hero-copy">
        <p class="eyebrow">${esc(article.eyebrow)}</p>
        <h1>${esc(article.h1)}</h1>
        <p class="lead">${esc(article.lead)}</p>
        <div class="meta-row">
          <span>${iconClock} قراءة في ${esc(article.readingTime)}</span>
          <span>آخر تحديث: ${esc(article.updatedLabel)}</span>
          <span>إشراف: ${esc(SITE.author)}</span>
        </div>
        <div class="hero-actions">
          <a class="btn btn-primary" href="/#/register">ابدأ متابعتك ${iconArrow}</a>
          <a class="btn btn-wa" href="${SITE.whatsapp}" target="_blank" rel="noreferrer">${iconWhatsapp} اسألي على واتساب</a>
        </div>
      </div>
      ${heroCard(article)}
    </div>
  </div>

  <main class="wrap article-shell" id="content">
    <article class="prose">
      <p class="lede">${article.intro}</p>
${article.body}
      ${faqHtml(article.faq, article.faqIntro)}

      <div class="author">
        <span class="author-mark" aria-hidden="true">ه</span>
        <p><b>${esc(SITE.author)}</b> — ${esc(SITE.authorTitle)}.<br />
        المحتوى هنا معلومات عامة ومش بديل عن الطبيب المعالج، والخطط الغذائية الفردية بتتظبط على حالتك وتحاليلك وأدويتك.</p>
      </div>

      <div class="cta-band">
        <div>
          <h2>عايزة خطة على حالتك مش على النت؟</h2>
          <p>المتابعة شهرية وأونلاين بالكامل من خلال الموقع: بتسجّل وجباتك وقياساتك، وأنا ببص على الأنماط وأعدّل الخطة. مفيش كشف ولا فحص ولا تحاليل.</p>
        </div>
        <div class="hero-actions">
          <a class="btn btn-white" href="/#/register">اشترك في المتابعة</a>
          <a class="btn btn-wa" href="${SITE.whatsapp}" target="_blank" rel="noreferrer">${iconWhatsapp} واتساب</a>
        </div>
      </div>
    </article>

    <aside class="aside">
      <div class="aside-card">
        <h2>متابعة تغذية أونلاين</h2>
        <p>خطة فردية شهرية بإشراف أخصائية تغذية علاجية، من غير كشف ولا فحص طبي.</p>
        <a class="btn btn-primary" href="/#/register">سجّل وابدأ</a>
        <a class="btn btn-ghost" href="${SITE.whatsapp}" target="_blank" rel="noreferrer">${iconWhatsapp} اسألي الأول</a>
      </div>
      ${relatedHtml(article.related)}
      <div class="aside-card">
        <p class="aside-title">الأسعار والباقات</p>
        <p>الأسعار الحالية موجودة على الصفحة الرئيسية للموقع.</p>
        <a class="btn btn-ghost" href="/">الصفحة الرئيسية</a>
      </div>
    </aside>
  </main>

  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <a class="brand" href="/" aria-label="NutriCare — الصفحة الرئيسية">
          ${brandMark()}
          <span class="brand-text">
            <span class="brand-name" dir="ltr">NutriCare</span>
            <span class="brand-sub">${esc(SITE.tagline)}</span>
          </span>
        </a>
        <p style="margin-top:12px">متابعة تغذية علاجية أونلاين للسمنة والنحافة وأمراض القلب والضغط والسكري، بإشراف ${esc(SITE.author)}.</p>
      </div>
      <div>
        <h3>روابط سريعة</h3>
        <ul>
          <li><a href="/">الصفحة الرئيسية</a></li>
          <li><a href="/#/certificates">الشهادات والاعتمادات</a></li>
          <li><a href="/#/register">إنشاء حساب مريض</a></li>
          <li><a href="/#/login">تسجيل الدخول</a></li>
        </ul>
      </div>
      <div>
        <h3>تنبيه صحي</h3>
        <p>المحتوى والخطط الغذائية إرشادية ولا تُغني عن الطبيب المعالج أو تعديل الأدوية. في حالات الطوارئ توجه لأقرب مستشفى.</p>
      </div>
    </div>
    <div class="footer-bottom wrap">© 2026 <span dir="ltr">NutriCare</span> — جميع الحقوق محفوظة.</div>
  </footer>

  <a class="wa-float" href="${SITE.whatsapp}" target="_blank" rel="noreferrer" aria-label="تواصل عبر واتساب">${iconWhatsapp}<span>واتساب</span></a>
  <script>
    // A section a visitor lands on directly (from a search result, for example)
    // opens itself, so the answer is never hidden behind a closed box.
    (function () {
      function openTarget() {
        var id = location.hash.slice(1);
        if (!id) return;
        var section = document.getElementById(id);
        var box = section && section.querySelector('details');
        if (box) box.open = true;
      }
      openTarget();
      window.addEventListener('hashchange', openTarget);
    })();
  </script>
</body>
</html>
`;
}
