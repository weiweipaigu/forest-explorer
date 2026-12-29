import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { seo, isProductionBuild, renderProductionHtml, buildCloudflareSeo } from '../scripts/build-cloudflare-seo.mjs';

const source = readFileSync(new URL('../preview/index.html', import.meta.url), 'utf8');
const image = readFileSync(new URL('../preview/assets/social/forest-share.jpg', import.meta.url));
const providerHeaders = readFileSync(new URL('../preview/_headers', import.meta.url), 'utf8');
const prod = {CF_PAGES: '1', CF_PAGES_BRANCH: 'main'};

test('only the main branch of Cloudflare Pages is a production build', () => {
  assert.equal(isProductionBuild(prod), true);
  assert.equal(isProductionBuild({CF_PAGES:'1', CF_PAGES_BRANCH:'feature/test'}), false);
  assert.equal(isProductionBuild({CF_PAGES_BRANCH:'main'}), false);
  assert.throws(() => isProductionBuild({CF_PAGES:'1'}), /branch is missing/);
});

test('the GitHub Pages and local preview source retains its robots noindex', () => {
  assert.match(source, /<meta name="robots" content="noindex,nofollow,noarchive">/);
  assert.doesNotMatch(source, /<link rel="canonical"/);
});

test('production uses the approved title, description and self-canonical, with a JPEG share image', () => {
  const output = renderProductionHtml(source);
  assert.ok(output.includes(`<title>${seo.title}</title>`));
  assert.ok(output.includes(`<meta name="description" content="${seo.description}">`));
  assert.ok(output.includes(`<link rel="canonical" href="${seo.url}">`));
  assert.ok(output.includes(`<link rel="icon" type="image/png" href="${seo.favicon}">`));
  assert.ok(output.includes('<meta name="robots" content="index,follow">'));
  assert.doesNotMatch(output.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)[0], /noindex/i);
  assert.ok(output.includes(`<meta property="og:image" content="${seo.image}">`));
  assert.ok(output.includes('<meta property="og:image:type" content="image/jpeg">'));
  assert.ok(output.includes('<meta property="og:image:width" content="1440">'));
  assert.ok(output.includes('<meta property="og:image:height" content="683">'));
  assert.ok(output.includes('<meta name="twitter:card" content="summary_large_image">'));
  assert.equal(image[0], 0xff);
  assert.equal(image[1], 0xd8);
  assert.ok(image.length > 1000);
});

test('all game body markup, scripts, styles and runtime assets remain byte-identical', () => {
  const output = renderProductionHtml(source);
  const body = html => html.slice(html.search(/<body\b/i));
  assert.equal(body(output), body(source));
  const blocks = html => [...html.matchAll(/<(?:script|style)\b[\s\S]*?<\/(?:script|style)>/gi)].map(m => m[0]);
  assert.deepEqual(blocks(output), blocks(source));
});

test('unexpected or already-modified preview metadata fails safely', () => {
  assert.throws(() => renderProductionHtml(source.replace('noindex,nofollow,noarchive','index,follow')), /markers/);
  assert.throws(() => renderProductionHtml(source.replace('</head>', '<link rel="canonical" href="https://example.com/"></head>')), /metadata/);
  assert.throws(() => renderProductionHtml(renderProductionHtml(source)), /markers/);
});

test('provider-hosted production aliases and preview URLs have noindex headers; custom domain is not matched', () => {
  assert.match(providerHeaders, /https:\/\/:project\.pages\.dev\/\*\n  X-Robots-Tag: noindex/);
  assert.match(providerHeaders, /https:\/\/:version\.:project\.pages\.dev\/\*\n  X-Robots-Tag: noindex/);
  assert.doesNotMatch(providerHeaders, /https:\/\/forest\.weiweipaigu\.com/);
});

test('production generates valid robots and sitemap; preview is unchanged', () => {
  const dir = mkdtempSync(join(tmpdir(), 'forest-seo-'));
  try {
    mkdirSync(join(dir, 'assets/social'), {recursive: true});
    const target = join(dir, 'index.html');
    const imgTarget = join(dir, 'assets/social/forest-share.jpg');
    writeFileSync(target, source, 'utf8');
    writeFileSync(imgTarget, image);
    assert.equal(buildCloudflareSeo(dir, {CF_PAGES:'1', CF_PAGES_BRANCH:'feature/test'}),false);
    assert.equal(readFileSync(target, 'utf8'), source);
    assert.equal(existsSync(join(dir,'robots.txt')),false);
    assert.equal(existsSync(join(dir,'sitemap.xml')),false);
    assert.equal(buildCloudflareSeo(dir, prod),true);
    assert.equal(readFileSync(target, 'utf8'),renderProductionHtml(source));
    assert.equal(readFileSync(join(dir,'robots.txt'),'utf8'),`User-agent: *\nAllow: /\nSitemap: ${seo.url}sitemap.xml\n`);
    assert.equal(readFileSync(join(dir,'sitemap.xml'),'utf8'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${seo.url}</loc></url>\n</urlset>\n`);
    assert.equal(existsSync(new URL('../preview/robots.txt',import.meta.url)),false);
    assert.equal(existsSync(new URL('../preview/sitemap.xml',import.meta.url)),false);
    assert.deepEqual(readFileSync(imgTarget), image);
    assert.equal(readFileSync(new URL('../preview/index.html', import.meta.url),'utf8'), source);
  } finally { rmSync(dir,{recursive:true,force:true}); }
});
