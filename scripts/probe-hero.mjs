import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('https://faunarobotics.com/', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(3000);
await page.evaluate(() => document.fonts.ready);
console.log(JSON.stringify(await page.evaluate(() => {
  const h1 = document.querySelector('h1');
  const cs = getComputedStyle(h1);
  const lines = [...h1.getClientRects()].map((r) => ({ x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }));
  const media = document.querySelector('.home-hero__asset');
  const section = h1.closest('section') || h1.parentElement.parentElement;
  const sc = getComputedStyle(section);
  return {
    h1: { rect: h1.getBoundingClientRect().toJSON(), display: cs.display, lh: cs.lineHeight, fs: cs.fontSize, mt: cs.marginTop, mb: cs.marginBottom, html: h1.innerHTML.slice(0, 160) },
    lines,
    h1Parent: { cls: h1.parentElement.className, rect: h1.parentElement.getBoundingClientRect().toJSON(), pad: getComputedStyle(h1.parentElement).padding, mb: getComputedStyle(h1.parentElement).marginBottom },
    section: { cls: section.className, rect: section.getBoundingClientRect().toJSON(), pad: sc.padding, gap: sc.gap, display: sc.display },
    media: media ? { rect: media.getBoundingClientRect().toJSON(), radius: getComputedStyle(media).borderRadius, mt: getComputedStyle(media).marginTop } : null,
  };
}, ), null, 1));
await browser.close();
