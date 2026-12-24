import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('https://www.richtechrobotics.com/', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(3500);
await page.evaluate(() => document.fonts.ready);
console.log(JSON.stringify(await page.evaluate(() => {
  const box = document.querySelector('[class*="CtaBox"]');
  const walk = (el, d = 0) => {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    const node = {
      d, tag: el.tagName.toLowerCase(), cls: (el.className || '').toString().slice(0, 46),
      rect: { x: +r.x.toFixed(0), y: +r.y.toFixed(0), w: +r.width.toFixed(0), h: +r.height.toFixed(0) },
      bg: cs.backgroundColor, radius: cs.borderRadius, pad: cs.padding, m: cs.margin,
      gap: cs.gap, disp: cs.display,
      font: `${cs.fontSize} w${cs.fontWeight} ${cs.letterSpacing}`, color: cs.color,
      txt: (el.childNodes.length && [...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))
        ? el.textContent.trim().slice(0, 34) : '',
    };
    return [node, ...(d < 3 ? [...el.children].flatMap((c) => walk(c, d + 1)) : [])];
  };
  return walk(box);
}), null, 0).replace(/\},\{/g, '},\n{'));
await browser.close();
