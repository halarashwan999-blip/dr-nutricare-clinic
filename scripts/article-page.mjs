// Renders one static article page (plain HTML, no JavaScript needed) from a
// content module in content/articles/. The stylesheet is inlined so the page
// ships as a single request and renders without the React app.
//
// Every article carries a `lang` ('ar' or 'en'). Arabic pages live at
// /<slug>/ and English pages at /en/<slug>/, and an article with `altSlug`
// links to its counterpart in the other language through the header pill.
import { readFileSync } from 'node:fs';

const CSS = readFileSync(new URL('./article-page.css', import.meta.url), 'utf8');

export const SITE = {
  origin: 'https://dr-nutricare-clinic.vercel.app',
  name: 'NutriCare',
  tagline: 'تغذية علاجية ومتابعة أونلاين',
  taglineEn: 'Clinical nutrition, followed online',
  phone: '+201022972812',
  email: 'halarashwan999@gmail.com',
  whatsapp: 'https://wa.me/201022972812?text=' + encodeURIComponent('مرحبًا هالة، قرأت صفحة نظام غذائي لمرضى السكر وأرغب في الاستفسار عن المتابعة.'),
  whatsappEn: 'https://wa.me/201022972812?text=' + encodeURIComponent('Hello Hala, I read the type 2 diabetes page on NutriCare and I would like to ask about the follow-up programme.'),
  whatsappShort: 'https://wa.me/201022972812',
  author: 'د. هالة رشوان',
  authorEn: 'Dr. Hala Rashwan',
  authorTitle: 'أخصائية تغذية علاجية',
  authorTitleEn: 'Clinical nutrition specialist',
};

/** Every string the page template itself renders, per language. */
const UI = {
  ar: {
    lang: 'ar',
    dir: 'rtl',
    otherLang: 'en',
    otherLangLabel: 'English',
    skip: 'تخطَّ إلى المحتوى',
    home: 'الرئيسية',
    homeAria: 'NutriCare — الصفحة الرئيسية',
    navAria: 'روابط الموقع',
    navCerts: 'الشهادات والاعتمادات',
    navPayment: 'الدفع',
    navWhats: 'واتساب',
    ctaTop: 'سجّل الآن',
    startFollow: 'ابدأ متابعتك',
    askWhats: 'أسأل على واتساب',
    faqTitle: 'أسئلة بتتكرر',
    faqOpen: 'افتح الأسئلة',
    relatedTitle: 'اقرأ كمان',
    authorNote:
      'المحتوى هنا معلومات عامة ومش بديل عن الطبيب المعالج، والخطط الغذائية الفردية بتتظبط على حالتك.',
    ctaBandTitle: 'عايزة خطة على حالتك مش على النت؟',
    ctaBandText:
      'المتابعة شهرية وأونلاين بالكامل من خلال الموقع: بتسجّل وجباتك وقياساتك، وأنا ببص على الأنماط وأعدّل الخطة. مفيش كشف ولا فحص طبي.',
    ctaBandBtn: 'اشترك في المتابعة',
    asideTitle: 'متابعة تغذية أونلاين',
    asideText: 'خطة فردية شهرية بإشراف أخصائية تغذية علاجية، من غير كشف ولا فحص طبي.',
    asideBtn: 'سجّل وابدأ',
    asideBtn2: 'أسأل الأول',
    priceTitle: 'الأسعار والباقات',
    priceText: 'الأسعار الحالية موجودة على الصفحة الرئيسية للموقع.',
    priceBtn: 'الصفحة الرئيسية',
    quickLinks: 'روابط سريعة',
    linkRegister: 'إنشاء حساب مريض',
    linkLogin: 'تسجيل الدخول',
    healthTitle: 'تنبيه صحي',
    healthText:
      'المحتوى والخطط الغذائية إرشادية ولا تُغني عن الطبيب المعالج. في حالات الطوارئ توجه لأقرب مستشفى.',
    footerNote: (author) =>
      `متابعة تغذية علاجية أونلاين للسمنة والنحافة وأمراض القلب والضغط والسكري، بإشراف ${author}.`,
    rights: 'جميع الحقوق محفوظة.',
    taxLabel: 'رقم التسجيل الضريبي',
    waFloat: 'واتساب',
    breadcrumbHome: 'الرئيسية',
  },
  en: {
    lang: 'en',
    dir: 'ltr',
    otherLang: 'ar',
    otherLangLabel: 'العربية',
    skip: 'Skip to content',
    home: 'Home',
    homeAria: 'NutriCare — home page',
    navAria: 'Site links',
    navCerts: 'Certificates',
    navPayment: 'Payment',
    navWhats: 'WhatsApp',
    ctaTop: 'Sign up',
    startFollow: 'Start your follow-up',
    askWhats: 'Ask on WhatsApp',
    faqTitle: 'Common questions',
    faqOpen: 'Open the questions',
    relatedTitle: 'Read next',
    authorNote:
      'This page is general information, not a substitute for your doctor. Any individual plan is set around your own case.',
    ctaBandTitle: 'Want a plan built around your case, not the internet?',
    ctaBandText:
      'Follow-up is monthly and fully online through the site: you log your meals and measurements, I look at the patterns and adjust the plan. No clinic visit and no physical examination.',
    ctaBandBtn: 'Join the follow-up',
    asideTitle: 'Online nutrition follow-up',
    asideText: 'An individual monthly plan with a clinical nutrition specialist, with no clinic visit and no medical examination.',
    asideBtn: 'Sign up and start',
    asideBtn2: 'Ask first',
    priceTitle: 'Prices and packages',
    priceText: 'Current prices are on the site home page.',
    priceBtn: 'Home page',
    quickLinks: 'Quick links',
    linkRegister: 'Create a patient account',
    linkLogin: 'Sign in',
    healthTitle: 'Health notice',
    healthText:
      'This content and these plans are guidance only and do not replace your doctor. In an emergency, go to the nearest hospital.',
    footerNote: (author) =>
      `Online clinical nutrition follow-up for obesity, underweight, heart, blood pressure and diabetes cases, reviewed by ${author}.`,
    rights: 'All rights reserved.',
    taxLabel: 'Tax registration no.',
    waFloat: 'WhatsApp',
    breadcrumbHome: 'Home',
  },
};

/** Every article page that exists in both languages, for the footer links. */
export const ARTICLE_LINKS = [
  { slug: 'diabetes-diet', ar: 'نصائح لمرضى السكر', en: 'Advice for diabetes' },
  { slug: 'blood-pressure', ar: 'نصائح لمرضى الضغط', en: 'Advice for high blood pressure' },
  { slug: 'thyroid', ar: 'نصائح لمرضى الغدة الدرقية', en: 'Advice for thyroid conditions' },
  { slug: 'heart-health', ar: 'نصائح لمرضى القلب', en: 'Advice for heart conditions' },
  { slug: 'underweight-malnutrition', ar: 'نصائح للنحافة وسوء التغذية', en: 'Advice for underweight and malnutrition' },
];

/** Footer article links in the page's own language. */
function articleLinksHtml(article, ui) {
  return ARTICLE_LINKS.map((item) => {
    const href = ui.lang === 'en' ? `/en/${item.slug}/` : `/${item.slug}/`;
    const label = ui.lang === 'en' ? item.en : item.ar;
    const current = item.slug === article.slug ? ' aria-current="page"' : '';
    return `<li><a href="${href}"${current}>${esc(label)}</a></li>`;
  }).join('\n          ');
}

export function articlePath(article) {
  return article.lang === 'en' ? `/en/${article.slug}/` : `/${article.slug}/`;
}

/** The same page in the other language, when the article declares one. */
function alternatePath(article) {
  if (!article.altSlug) return null;
  return article.lang === 'en' ? `/${article.altSlug}/` : `/en/${article.altSlug}/`;
}

/** Keeps internal links in the page's language: English pages point at ?lang=en. */
function localizeHref(href, lang) {
  if (lang !== 'en') return href;
  if (/^(https?:|mailto:|tel:|\/en\/)/.test(href)) return href;
  const [beforeHash, ...hashParts] = href.split('#');
  const hash = hashParts.length ? `#${hashParts.join('#')}` : '';
  const [path, query] = beforeHash.split('?');
  const params = new URLSearchParams(query || '');
  params.set('lang', 'en');
  return `${path || '/'}?${params.toString()}${hash}`;
}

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

function faqHtml(article, ui) {
  const { faq, faqIntro } = article;
  if (!faq || !faq.length) return '';
  const items = faq
    .map((item) => `<h3>${esc(item.q)}</h3>\n            <p>${esc(item.a)}</p>`)
    .join('\n            ');
  return `<section id="faq">
        <h2>${ui.faqTitle}</h2>
        ${faqIntro ? `<p class="teaser">${esc(faqIntro)}</p>` : ''}
        <details class="more">
          <summary>${ui.faqOpen}</summary>
          <div class="more-body faq-body">
            ${items}
          </div>
        </details>
      </section>`;
}

function relatedHtml(article, ui) {
  if (!article.related || !article.related.length) return '';
  const items = article.related
    .map((item) => `<li><a href="${esc(localizeHref(item.href, ui.lang))}">${esc(item.label)}</a></li>`)
    .join('\n          ');
  return `<div class="aside-card">
        <p class="aside-title">${ui.relatedTitle}</p>
        <ul class="aside-list">
          ${items}
        </ul>
      </div>`;
}

function structuredData(article, ui) {
  const pageUrl = `${SITE.origin}${articlePath(article)}`;
  const author = article.lang === 'en' ? SITE.authorEn : SITE.author;
  const authorTitle = article.lang === 'en' ? SITE.authorTitleEn : SITE.authorTitle;
  const webpage = {
    '@type': article.condition ? 'MedicalWebPage' : 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: article.title,
    description: article.description,
    inLanguage: article.lang === 'en' ? 'en' : 'ar-EG',
    datePublished: article.published,
    dateModified: article.updated,
    author: { '@type': 'Person', name: author, jobTitle: authorTitle },
    publisher: { '@type': 'Organization', name: SITE.name, url: `${SITE.origin}/` },
    isPartOf: { '@id': `${SITE.origin}/#clinic` },
  };
  if (article.condition) {
    webpage.about = { '@type': 'MedicalCondition', name: article.condition.name, alternateName: article.condition.en };
    webpage.audience = { '@type': 'Patient' };
  }
  const graph = [
    webpage,
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: ui.breadcrumbHome, item: `${SITE.origin}/` },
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
  const ui = UI[article.lang || 'ar'];
  const pageUrl = `${SITE.origin}${articlePath(article)}`;
  const ogImage = `${SITE.origin}/images/og-nutricare.jpg`;
  const altPath = alternatePath(article);
  const tagline = article.lang === 'en' ? SITE.taglineEn : SITE.tagline;
  const author = article.lang === 'en' ? SITE.authorEn : SITE.author;
  const whatsapp = article.lang === 'en' ? SITE.whatsappEn : SITE.whatsapp;
  const langPill = altPath
    ? `<a class="lang-pill" href="${altPath}" hreflang="${ui.otherLang}" lang="${ui.otherLang}" data-lang="${ui.otherLang}">${ui.otherLangLabel}</a>`
    : '';
  const alternates = altPath
    ? `  <link rel="alternate" hreflang="${ui.lang}" href="${pageUrl}" />
  <link rel="alternate" hreflang="${ui.otherLang}" href="${SITE.origin}${altPath}" />
  <link rel="alternate" hreflang="x-default" href="${SITE.origin}/${article.slug}/" />`
    : '';
  const robots = article.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1';

  return `<!doctype html>
<html lang="${ui.lang}" dir="${ui.dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(article.title)}</title>
  <meta name="description" content="${esc(article.description)}" />
  <meta name="robots" content="${robots}" />
  <link rel="canonical" href="${pageUrl}" />
${alternates}
  <meta name="author" content="${esc(author)}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="${esc(SITE.name)}" />
  <meta property="og:locale" content="${article.lang === 'en' ? 'en_US' : 'ar_EG'}" />
  <meta property="og:title" content="${esc(article.title)}" />
  <meta property="og:description" content="${esc(article.description)}" />
  <meta property="og:url" content="${pageUrl}" />
  <meta property="og:image" content="${ogImage}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:secure_url" content="${ogImage}" />
  <meta property="og:image:alt" content="${esc('NutriCare — ' + article.h1)}" />
  <meta property="article:published_time" content="${esc(article.published)}" />
  <meta property="article:modified_time" content="${esc(article.updated)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(article.title)}" />
  <meta name="twitter:description" content="${esc(article.description)}" />
  <meta name="twitter:image" content="${ogImage}" />
  <meta name="theme-color" content="#175c3a" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
${CSS}
  </style>
  <script type="application/ld+json">
${structuredData(article, ui)}
  </script>
</head>
<body>
  <a class="skip" href="#content">${ui.skip}</a>

  <header class="site-header">
    <div class="wrap">
      <a class="brand" href="${localizeHref('/', ui.lang)}" aria-label="${ui.homeAria}">
        ${brandMark()}
        <span class="brand-text">
          <span class="brand-name" dir="ltr">NutriCare</span>
          <span class="brand-sub">${esc(tagline)}</span>
        </span>
      </a>
      <nav class="header-nav" aria-label="${ui.navAria}">
        <a href="${localizeHref('/', ui.lang)}">${ui.home}</a>
        <a href="${localizeHref('/#/certificates', ui.lang)}">${ui.navCerts}</a>
        <a href="${ui.lang === 'en' ? '/en/payment/' : '/payment/'}">${ui.navPayment}</a>
        <a href="${SITE.whatsappShort}" target="_blank" rel="noreferrer">${ui.navWhats}</a>
      </nav>
      <div class="header-actions">
        <a class="pay-tab" href="${ui.lang === 'en' ? '/en/payment/' : '/payment/'}">${ui.navPayment}</a>
        ${langPill}
        <a class="btn btn-primary btn-sm" href="${localizeHref('/#/register', ui.lang)}">${ui.ctaTop}</a>
      </div>
    </div>
  </header>

  <div class="hero">
    <div class="wrap hero-inner">
      <div class="hero-copy">
        <p class="eyebrow">${esc(article.eyebrow)}</p>
        <h1>${esc(article.h1)}</h1>
        ${article.lead ? `<p class="lead">${esc(article.lead)}</p>` : ''}
        <div class="hero-actions">
          <a class="btn btn-primary" href="${localizeHref('/#/register', ui.lang)}">${ui.startFollow} ${iconArrow}</a>
          <a class="btn btn-wa" href="${whatsapp}" target="_blank" rel="noreferrer">${iconWhatsapp} ${ui.askWhats}</a>
        </div>
      </div>
    </div>
  </div>

  <main class="wrap article-shell" id="content">
    <article class="prose">
      ${article.intro ? `<p class="lede">${article.intro}</p>` : ''}
${article.body}
      ${faqHtml(article, ui)}

      ${article.hideAuthorCard ? '' : `<div class="author">
        <span class="author-mark" aria-hidden="true">${article.lang === 'en' ? 'H' : 'ه'}</span>
        <p><b>${esc(author)}</b> — ${esc(article.lang === 'en' ? SITE.authorTitleEn : SITE.authorTitle)}.<br />
        ${ui.authorNote}</p>
      </div>`}

      ${article.hideCtaBand ? '' : `<div class="cta-band">
        <div>
          <h2>${ui.ctaBandTitle}</h2>
          <p>${ui.ctaBandText}</p>
        </div>
        <div class="hero-actions">
          <a class="btn btn-white" href="${localizeHref('/#/register', ui.lang)}">${ui.ctaBandBtn}</a>
          <a class="btn btn-wa" href="${whatsapp}" target="_blank" rel="noreferrer">${iconWhatsapp} ${ui.waFloat}</a>
        </div>
      </div>`}
    </article>

  </main>

  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <a class="brand" href="${localizeHref('/', ui.lang)}" aria-label="${ui.homeAria}">
          ${brandMark()}
          <span class="brand-text">
            <span class="brand-name" dir="ltr">NutriCare</span>
            <span class="brand-sub">${esc(tagline)}</span>
          </span>
        </a>
        <p style="margin-top:12px">${esc(ui.footerNote(author))}</p>
      </div>
      <div>
        <h3>${ui.quickLinks}</h3>
        <ul>
          ${articleLinksHtml(article, ui)}
          <li><a href="${localizeHref('/#/certificates', ui.lang)}">${ui.navCerts}</a></li>
          <li><a href="${localizeHref('/#/register', ui.lang)}">${ui.linkRegister}</a></li>
          <li><a href="${localizeHref('/#/login', ui.lang)}">${ui.linkLogin}</a></li>
        </ul>
      </div>
      <div>
        <h3>${ui.healthTitle}</h3>
        <p>${ui.healthText}</p>
      </div>
    </div>
    <div class="footer-bottom wrap">© 2026 <span dir="ltr">NutriCare</span> — ${ui.rights}${article.taxId ? ` · ${ui.taxLabel}: <span dir="ltr">${article.taxId}</span>` : ''}</div>
  </footer>

  <a class="wa-float" href="${whatsapp}" target="_blank" rel="noreferrer" aria-label="${ui.waFloat}">${iconWhatsapp}<span>${ui.waFloat}</span></a>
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

    // Language: the site remembers the visitor's choice in localStorage under
    // nutricare.lang, the same key the React app uses. The pill below sends a
    // visitor to the same page in the other language, and a visitor whose saved
    // language does not match this page is moved to the matching one once.
    (function () {
      var PAGE_LANG = '${ui.lang}';
      var pill = document.querySelector('.lang-pill');
      if (pill) {
        pill.addEventListener('click', function () {
          try { window.localStorage.setItem('nutricare.lang', pill.getAttribute('data-lang')); } catch (e) {}
        });
      }
      if (!pill) return;
      try {
        var param = new URLSearchParams(window.location.search).get('lang');
        var saved = param || window.localStorage.getItem('nutricare.lang');
        if (saved && (saved === 'ar' || saved === 'en') && saved !== PAGE_LANG && !window.sessionStorage.getItem('nutricare.lang-bounce')) {
          window.sessionStorage.setItem('nutricare.lang-bounce', '1');
          window.localStorage.setItem('nutricare.lang', saved);
          window.location.replace(pill.getAttribute('href'));
        }
      } catch (e) {}
    })();
  </script>
</body>
</html>
`;
}
