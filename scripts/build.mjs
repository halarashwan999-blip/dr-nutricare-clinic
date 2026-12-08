import './check-node.mjs';
// Set this before importing Vite: the desktop terminal can inherit development mode.
process.env.NODE_ENV = 'production';
const { build } = await import('vite');
await build({ mode: 'production' });

// Article pages are plain HTML written straight into dist/ after Vite copies
// public/ over, so each one keeps a real, indexable URL of its own.
const { buildArticles } = await import('./articles.mjs');
const articles = await buildArticles();
console.log(`articles: ${articles.length} → ${articles.map((article) => `/${article.slug}/`).join(', ')}`);
