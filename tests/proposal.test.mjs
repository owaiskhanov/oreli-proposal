import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { once } from 'node:events';
import { createStaticServer } from '../server.mjs';

const root = new URL('../', import.meta.url);
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
const js = await readFile(new URL('../app.js', import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../site.webmanifest', import.meta.url), 'utf8'));

 test('Nutovia proposal contains seven accessible horizontal presentation slides', () => {
  assert.equal((html.match(/<section class="slide/g) || []).length, 7);
  for (const heading of ['Our Main Goal', 'Website revamp &amp; higher cart value', 'Social media management', 'High-converting Meta ads', 'Clear plans. Focused growth.', 'More jars. Every cart.']) {
    assert.ok(html.includes(heading), `Missing slide content: ${heading}`);
  }
  assert.ok(html.includes('aria-label="Slide navigation"'));
  assert.ok(html.includes('id="dots" role="tablist"'));
});

test('domain metadata, social image, and favicon links use Nutovia.in', async () => {
  assert.ok(html.includes('<link rel="canonical" href="https://nutovia.in/" />'));
  assert.ok(html.includes('property="og:url" content="https://nutovia.in/"'));
  assert.ok(html.includes('property="og:image" content="https://nutovia.in/assets/brand/social-share.png"'));
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  assert.ok(html.includes('name="twitter:image" content="https://nutovia.in/assets/brand/social-share.png"'));
  const png = await readFile(new URL('../assets/brand/social-share.png', import.meta.url));
  assert.equal(png.toString('ascii', 1, 4), 'PNG');
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  for (const file of ['favicon.ico', 'favicon-16x16.png', 'favicon-32x32.png', 'favicon-48x48.png', 'favicon-192.png', 'favicon-512.png', 'apple-touch-icon.png']) {
    assert.ok((await stat(new URL(`../assets/brand/${file}`, import.meta.url))).size > 0, `${file} is missing`);
  }
});

test('manifest is branded for Nutovia and includes installable icon sizes', () => {
  assert.match(manifest.name, /Nutovia/);
  assert.equal(manifest.theme_color, '#F7F2E9');
  assert.ok(manifest.icons.some((icon) => icon.sizes === '192x192'));
  assert.ok(manifest.icons.some((icon) => icon.sizes === '512x512'));
});

test('copy uses no em dashes and uses the bundled thin Lucide icon sprite', () => {
  const emDash = String.fromCharCode(0x2014);
  assert.ok(!html.includes(emDash));
  assert.ok(!css.includes(emDash));
  assert.ok(!js.includes(emDash));
  assert.equal((html.match(/<symbol id="icon-/g) || []).length, 20);
  assert.match(css, /stroke-width:\s*1\.6/);
});

test('deck is horizontal, locked against vertical page scrolling, and navigable', () => {
  assert.match(css, /overflow:\s*hidden;\s*\/\* no vertical page scroll \*\//);
  assert.ok(css.includes('position: relative;') && css.includes('position: absolute;'));
  assert.ok(css.includes('transition: transform .72s var(--deck-ease);'));
  assert.match(css, /@media \(max-width: 680px\)[\s\S]*?\.slide \{ overflow-x: hidden; overflow-y: auto;/);
  assert.ok(js.includes('Vertical wheel gestures scroll overflowing slide content, never change slides.'));
  assert.ok(js.includes('slide.style.transform = `translate3d(${(i - index) * 100}vw, 0, 0)`;'));
  assert.ok(js.includes("case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ':"));
  assert.ok(js.includes("case 'ArrowLeft': case 'ArrowUp': case 'PageUp':"));
  assert.ok(js.includes("deck.addEventListener('touchstart'"));
  assert.ok(js.includes("deck.addEventListener('wheel'"));
  assert.ok(js.includes('window.__nutoviaDeck'));
  assert.ok(js.includes('prefers-reduced-motion'));
});

test('proposal includes the requested Nutovia sales content and generated visuals', async () => {
  assert.ok(html.includes('srcset="assets/products-mobile.jpg"'));
  assert.ok(html.includes('srcset="assets/combo-mobile.jpg"'));
  assert.ok(html.includes('srcset="assets/social-management-mobile.jpg"'));
  assert.ok(!html.includes('Monthly service charge'));
  assert.ok(!html.includes('₹29,999'));
  assert.ok(html.includes('10 to 12 edited reels'));
  assert.ok(html.includes('3 to 5 posts across both formats'));
  assert.ok(html.includes('2 visits, targeting footage for 5 to 6 reels per visit'));
  assert.ok(html.includes('Scope of work'));
  assert.ok(html.includes('pricing-slide'));
  assert.equal((html.match(/class="pricing-card"/g) || []).length, 2);
  assert.equal((html.match(/class="pricing-card pricing-card--featured"/g) || []).length, 1);
  assert.ok(!html.includes('service-price-tag'));
  assert.ok(!css.includes('.pricing-card--featured {'));
  assert.ok(!css.includes('.pricing-card--featured .pricing-amount'));
  for (const phrase of ['Technical SEO foundations', 'SEO + AISO discovery', 'Google &amp; ChatGPT product mapping', 'Core Web Vitals', 'structured product data']) {
    assert.ok(html.includes(phrase), `Missing revamp scope: ${phrase}`);
  }
  for (const price of ['₹15,000/-', '₹30,000/-', '₹7,500/-', '15 days', 'Ad spend ₹28,500/-']) {
    assert.ok(html.includes(price), `Missing pricing detail: ${price}`);
  }
  for (const pointer of ['Creative testing', 'Relevant audiences', 'Retargeting', 'Measure and refine']) {
    assert.ok(html.includes(pointer), `Missing Meta ads pointer: ${pointer}`);
  }
  assert.ok(css.includes('background-image: url("assets/hero-mobile.jpg")'));
  for (const phrase of ['palm-oil-free', '100g, 200g, 340g', 'Content calendar']) {
    assert.ok(html.includes(phrase), `Missing requested proposal detail: ${phrase}`);
  }
  for (const file of ['hero.jpg', 'hero-mobile.jpg', 'products.jpg', 'products-mobile.jpg', 'combo.jpg', 'combo-mobile.jpg', 'meta-ads.jpg', 'seo.jpg', 'seo-mobile.jpg', 'social-management.jpg', 'social-management-mobile.jpg', 'poppy-blue.jpg']) {
    assert.ok((await stat(new URL(`../assets/${file}`, import.meta.url))).size > 0, `Missing visual: ${file}`);
  }
});

test('static server serves the presentation, visuals and safe error responses', async (t) => {
  const server = createStaticServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const page = await fetch(base);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
  assert.match(await page.text(), /Nutovia/);
  for (const [path, type] of [['styles.css', /text\/css/], ['app.js', /javascript/], ['assets/brand/favicon.ico', /image\/x-icon/], ['assets/brand/social-share.png', /image\/png/], ['assets/social-management.jpg', /image\/jpeg/], ['assets/social-management-mobile.jpg', /image\/jpeg/], ['site.webmanifest', /manifest\+json/]]) {
    const response = await fetch(`${base}/${path}`);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get('content-type'), type, path);
  }
  assert.equal((await fetch(`${base}/.git/config`)).status, 403);
  assert.equal((await fetch(`${base}/missing-page`)).status, 404);
  assert.equal((await fetch(base, { method: 'POST' })).status, 405);
});
