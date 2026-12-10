/**
 * Arabic / English language layer for the site.
 *
 * The site was written in Arabic. This module adds an English mode without
 * touching the wording of any page: every Arabic string that the UI renders is
 * looked up in a translation table (i18n-dict.ts) and swapped for its English
 * equivalent, and the page direction flips between RTL and LTR.
 *
 * Switching language reloads the page with ?lang=en / ?lang=ar so that the
 * document direction, fonts and every rendered string start from a clean state.
 */
import { DICT, RULES } from './i18n-dict';

export type Lang = 'ar' | 'en';

const STORAGE_KEY = 'nutricare.lang';
const ARABIC = /[\u0600-\u06FF]/;
const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE', 'PRE']);

function readLang(): Lang {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl === 'en' || fromUrl === 'ar') return fromUrl;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'ar') return stored;
  } catch {
    /* ignore */
  }
  return 'ar';
}

let lang: Lang = readLang();

export function getLang(): Lang {
  return lang;
}

export function isEnglish(): boolean {
  return lang === 'en';
}

/** Where the other language lives, keeping the current route. */
export function switchUrl(target: Lang): string {
  const url = new URL(window.location.href);
  if (target === 'ar') url.searchParams.delete('lang');
  else url.searchParams.set('lang', target);
  return url.toString();
}

export function switchLang(target: Lang): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, target);
  } catch {
    /* ignore */
  }
  window.location.replace(switchUrl(target));
}

function normalize(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

let substringRe: RegExp | null = null;
const substringKeys = new Map<string, string>();

function buildSubstringMatcher(): RegExp {
  // Only real phrases are swapped inside longer strings. Short keys such as سم or تم
  // appear inside ordinary words (ياسمين, أسماء), so they stay exact-match only.
  const keys = Object.keys(DICT).filter((key) => key.length >= 4).sort((a, b) => b.length - a.length);
  for (const key of keys) substringKeys.set(key, DICT[key]);
  const escaped = keys.map((key) => key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(escaped.join('|'), 'g');
}

function translateCore(core: string): string | null {
  const key = normalize(core);
  if (!key) return null;
  const exact = DICT[key];
  if (exact !== undefined) return exact;
  for (const [pattern, replacement] of RULES) {
    const re = new RegExp(pattern);
    if (re.test(key)) return key.replace(re, replacement);
  }
  // Last resort: swap the Arabic fragments we know inside a longer string.
  if (key.length <= 240 && ARABIC.test(key)) {
    substringRe ??= buildSubstringMatcher();
    substringRe.lastIndex = 0;
    let touched = false;
    const mixed = key.replace(substringRe, (match) => {
      const hit = substringKeys.get(match);
      if (hit === undefined) return match;
      touched = true;
      return hit;
    });
    if (touched) return mixed;
  }
  return null;
}

function translateTextNode(node: Text): void {
  const raw = node.nodeValue;
  if (!raw || !ARABIC.test(raw)) return;
  const parent = node.parentElement;
  if (parent && (SKIP_TAGS.has(parent.tagName) || parent.isContentEditable)) return;
  const lead = raw.match(/^\s*/)?.[0] ?? '';
  const trail = raw.match(/\s*$/)?.[0] ?? '';
  const core = raw.slice(lead.length, raw.length - trail.length);
  const translated = translateCore(core);
  if (translated === null) {
    // Not in the table: at least make the punctuation read correctly in English.
    if (core.includes('\u060C') || core.includes('\u061F')) {
      node.nodeValue = `${lead}${core.replace(/\u060C/g, ',').replace(/\u061F/g, '?')}${trail}`;
    }
    return;
  }
  if (translated === core) return;
  node.nodeValue = `${lead}${translated.replace(/\u060C/g, ',').replace(/\u061F/g, '?')}${trail}`;
}

function translateAttribute(el: Element, name: string): void {
  if (!ATTRS.includes(name)) {
    if (name !== 'value') return;
    const tag = el.tagName;
    const type = (el as HTMLInputElement).type;
    if (tag !== 'INPUT' || (type !== 'submit' && type !== 'button' && type !== 'reset')) return;
  }
  const raw = el.getAttribute(name);
  if (!raw || !ARABIC.test(raw)) return;
  const translated = translateCore(raw);
  if (translated === null || translated === raw) return;
  el.setAttribute(name, translated);
}

function translateTree(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) {
    translateTextNode(root as Text);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
  const element = root as Element;
  if (element.tagName && SKIP_TAGS.has(element.tagName)) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let current = walker.nextNode();
  while (current) {
    nodes.push(current as Text);
    current = walker.nextNode();
  }
  nodes.forEach(translateTextNode);
  if (element.querySelectorAll) {
    for (const name of [...ATTRS, 'value']) {
      if (element.hasAttribute?.(name)) translateAttribute(element, name);
      element.querySelectorAll(`[${name}]`).forEach((node) => translateAttribute(node, name));
    }
  }
}

export function translateAll(): void {
  if (lang !== 'en') return;
  if (document.body) translateTree(document.body);
  const title = document.title;
  if (title && ARABIC.test(title)) {
    const translated = translateCore(title);
    if (translated) document.title = translated;
  }
  const description = document.querySelector('meta[name="description"]');
  if (description) translateAttribute(description, 'content');
}

function applyDocumentLang(): void {
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === 'en' ? 'ltr' : 'rtl';
  html.classList.toggle('lang-en', lang === 'en');
  html.classList.toggle('lang-ar', lang === 'ar');
}

let observer: MutationObserver | null = null;

function startObserver(): void {
  if (observer || lang !== 'en' || !document.body) return;
  observer = new MutationObserver((mutations) => {
    if (lang !== 'en') return;
    // Pause so our own edits do not feed back into the observer.
    observer?.disconnect();
    for (const mutation of mutations) {
      if (mutation.type === 'characterData') {
        translateTextNode(mutation.target as Text);
      } else if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((node) => translateTree(node));
      } else if (mutation.type === 'attributes' && mutation.attributeName) {
        translateAttribute(mutation.target as Element, mutation.attributeName);
      }
    }
    observer?.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRS, 'value'],
    });
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: [...ATTRS, 'value'],
  });
}

applyDocumentLang();

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      translateAll();
      startObserver();
    });
  } else {
    translateAll();
    startObserver();
  }
}

/** Small, always-visible language pill: "English" in Arabic mode, "العربية" in English mode. */
export function LangSwitch({ className = '' }: { className?: string }) {
  const english = lang === 'en';
  const label = english ? 'العربية' : 'English';
  const aria = english ? 'التبديل إلى العربية' : 'Switch to English';
  return (
    <button
      type="button"
      onClick={() => switchLang(english ? 'ar' : 'en')}
      aria-label={aria}
      title={aria}
      lang={english ? 'ar' : 'en'}
      dir={english ? 'rtl' : 'ltr'}
      data-i18n-skip="1"
      className={
        'inline-flex items-center gap-1.5 rounded-full border border-border bg-white/80 px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm transition-colors hover:bg-white ' +
        className
      }
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 text-primary" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18" />
      </svg>
      {label}
    </button>
  );
}
