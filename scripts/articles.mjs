// Builds every article in content/articles/ into a static page at
// dist/<slug>/index.html and adds it to the sitemap.
// Runs after `vite build`, so the generated pages sit next to the app in the
// same dist/ folder that Vercel serves. No extra dependency, no extra service.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';

import { renderArticle, SITE } from './article-page.mjs';

const CONTENT_DIR = new URL('../content/articles/', import.meta.url);
const DIST_DIR = new URL('../dist/', import.meta.url);
const SITEMAP = new URL('sitemap.xml', DIST_DIR);

function sitemapEntry(article) {
  return `  <url>
    <loc>${SITE.origin}/${article.slug}/</loc>
    <lastmod>${article.updated}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`;
}

async function updateSitemap(articles) {
  let xml;
  try {
    xml = await readFile(SITEMAP, 'utf8');
  } catch {
    xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
</urlset>
`;
  }
  const missing = articles.filter((article) => !xml.includes(`<loc>${SITE.origin}/${article.slug}/</loc>`));
  if (!missing.length) return;
  const additions = missing.map(sitemapEntry).join('\n');
  xml = xml.replace('</urlset>', `${additions}\n</urlset>`);
  await writeFile(SITEMAP, xml, 'utf8');
}

export async function buildArticles() {
  const files = (await readdir(CONTENT_DIR)).filter((name) => name.endsWith('.mjs')).sort();
  const built = [];
  for (const file of files) {
    const { default: article } = await import(new URL(file, CONTENT_DIR).href);
    if (!article?.slug) throw new Error(`${file}: missing slug`);
    const outDir = new URL(`${article.slug}/`, DIST_DIR);
    await mkdir(outDir, { recursive: true });
    await writeFile(new URL('index.html', outDir), renderArticle(article), 'utf8');
    built.push(article);
  }
  await updateSitemap(built);
  return built;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const built = await buildArticles();
  console.log(`articles: ${built.length} → ${built.map((article) => `/${article.slug}/`).join(', ')}`);
}
