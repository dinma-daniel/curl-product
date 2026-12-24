import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const OUT = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });

await page.goto('https://faunarobotics.com/', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(3500);
await page.evaluate(() => document.fonts.ready);

await page.screenshot({ path: `${OUT}/fauna-hero.png` });

const data = await page.evaluate(() => {
  const rootStyle = getComputedStyle(document.documentElement);
  const vars = {};
  for (const sheet of document.styleSheets) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; }
    for (const r of rules || []) {
      if (r.style && r.selectorText && /:root|html|body/.test(r.selectorText)) {
        for (const p of r.style) if (p.startsWith('--')) vars[p] = rootStyle.getPropertyValue(p).trim();
      }
    }
  }

  const seen = new Map();
  const els = [...document.querySelectorAll('body *')].slice(0, 900);
  for (const el of els) {
    const cs = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    const text = (el.textContent || '').trim().slice(0, 60);
    const hasOwnText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!hasOwnText) continue;
    const key = `${cs.fontFamily}|${cs.fontSize}|${cs.fontWeight}|${cs.letterSpacing}|${cs.lineHeight}|${cs.textTransform}`;
    if (!seen.has(key)) {
      seen.set(key, {
        tag: el.tagName.toLowerCase(),
        cls: (el.className || '').toString().slice(0, 70),
        font: cs.fontFamily, size: cs.fontSize, weight: cs.fontWeight,
        tracking: cs.letterSpacing, leading: cs.lineHeight,
        transform: cs.textTransform, color: cs.color,
        sample: text,
      });
    }
  }

  const colors = {};
  for (const el of els) {
    const cs = getComputedStyle(el);
    for (const k of ['color', 'backgroundColor', 'borderTopColor']) {
      const v = cs[k];
      if (v && v !== 'rgba(0, 0, 0, 0)' && !v.startsWith('rgba(0, 0, 0, 0)')) colors[v] = (colors[v] || 0) + 1;
    }
  }

  const radii = {};
  for (const el of els) {
    const r = getComputedStyle(el).borderRadius;
    if (r && r !== '0px') radii[r] = (radii[r] || 0) + 1;
  }

  return {
    title: document.title,
    bodyBg: getComputedStyle(document.body).backgroundColor,
    bodyFont: getComputedStyle(document.body).fontFamily,
    vars,
    type: [...seen.values()],
    colors: Object.entries(colors).sort((a, b) => b[1] - a[1]).slice(0, 24),
    radii: Object.entries(radii).sort((a, b) => b[1] - a[1]).slice(0, 12),
    fonts: [...new Set([...document.fonts].map((f) => `${f.family} ${f.weight} ${f.style}`))],
  };
});

writeFileSync(`${OUT}/fauna.json`, JSON.stringify(data, null, 2));
console.log('title:', data.title);
console.log('bodyBg:', data.bodyBg, '| bodyFont:', data.bodyFont);
console.log('\nloaded fonts:'); console.log(data.fonts.join('\n'));
console.log('\ncss vars:', JSON.stringify(data.vars, null, 1).slice(0, 1500));
await browser.close();
