import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const seo = Object.freeze({
  url: 'https://forest.weiweipaigu.com/',
  title: '撒野森林探索｜免費生態探索小遊戲',
  description: '探索日夜森林，尋找 25 種生物、收集圖鑑，跟著瑋瑋老師一起認識台灣的自然生態。',
  image: 'https://forest.weiweipaigu.com/assets/social/forest-share.jpg',
  imageAlt: '撒野森林探索遊戲畫面：森林、荷花池及探險家',
  imageWidth: 1440,
  imageHeight: 683,
  favicon: 'https://www.weiweipaigu.com/assets/07_Logo/favicon.png',
});

export function isProductionBuild(env) {
  if (env.CF_PAGES !== '1') return false;
  if (!env.CF_PAGES_BRANCH) throw new Error('Cloudflare Pages branch is missing; refusing to publish indexable HTML.');
  return env.CF_PAGES_BRANCH === 'main';
}

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const name = (key, value) => `<meta name="${key}" content="${esc(value)}">`;
const property = (key, value) => `<meta property="${key}" content="${esc(value)}">`;

export function renderProductionHtml(html) {
  const headPattern = /<head\b[^>]*>[\s\S]*?<\/head>/gi;
  const heads = html.match(headPattern);
  if (heads?.length !== 1) throw new Error('Expected exactly one HTML head.');
  const original = heads[0];
  const robots = /<meta\s+name=["']robots["']\s+content=["'][^"']*["']\s*\/?\s*>/gi;
  const titles = /<title>[\s\S]*?<\/title>/gi;
  const robotsTags = original.match(robots);
  if (robotsTags?.length !== 1 || !/\bnoindex\b/i.test(robotsTags[0]) ||
      original.match(titles)?.length !== 1) {
    throw new Error('Unexpected preview SEO markers; build stopped to keep indexing policy explicit.');
  }
  if (/<meta\b[^>]*\b(?:name|property)=["'](?:description|og:[^"']+|twitter:[^"']+)["']/i.test(original) ||
      /<link\b[^>]*\brel=["']canonical["']/i.test(original)) {
    throw new Error('Unexpected existing production metadata in the preview head.');
  }
  const metadata = [
    name('description', seo.description),
    `<link rel="canonical" href="${esc(seo.url)}">`,
    `<link rel="icon" type="image/png" href="${esc(seo.favicon)}">`,
    property('og:type', 'website'),
    property('og:locale', 'zh_TW'),
    property('og:site_name', '瑋瑋老師的撒野記事錄'),
    property('og:title', seo.title),
    property('og:description', seo.description),
    property('og:url', seo.url),
    property('og:image', seo.image),
    property('og:image:type', 'image/jpeg'),
    property('og:image:width', seo.imageWidth),
    property('og:image:height', seo.imageHeight),
    property('og:image:alt', seo.imageAlt),
    name('twitter:card', 'summary_large_image'),
    name('twitter:title', seo.title),
    name('twitter:description', seo.description),
    name('twitter:image', seo.image),
    name('twitter:image:alt', seo.imageAlt),
  ].join('\n');
  const head = original.replace(robots, name('robots', 'index,follow'))
    .replace(titles, `<title>${esc(seo.title)}</title>\n${metadata}\n`);
  return html.replace(original, () => head);
}

export function buildCloudflareSeo(dir = fileURLToPath(new URL('../preview/', import.meta.url)), env = process.env) {
  if (!isProductionBuild(env)) {
    console.log('Forest SEO: non-production build; preserving source preview noindex.');
    return false;
  }
  const index = resolve(dir, 'index.html');
  const image = resolve(dir, 'assets/social/forest-share.jpg');
  // Confirm the deployed social preview file is available before making the page indexable.
  const bytes = readFileSync(image);
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('Forest share image must be a JPEG.');
  const html = renderProductionHtml(readFileSync(index, 'utf8'));
  // Generate real crawl files only for the production custom-domain build.
  // Without these files Cloudflare's SPA fallback returns game HTML for both URLs.
  const robots = `User-agent: *\nAllow: /\nSitemap: ${seo.url}sitemap.xml\n`;
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${esc(seo.url)}</loc></url>\n</urlset>\n`;
  writeFileSync(resolve(dir, 'robots.txt'), robots, 'utf8');
  writeFileSync(resolve(dir, 'sitemap.xml'), sitemap, 'utf8');
  writeFileSync(index, html, 'utf8'); // Cloudflare's disposable build checkout only.
  console.log('Forest SEO: production metadata prepared for ' + seo.url);
  return true;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildCloudflareSeo();
}
