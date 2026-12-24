import { chromium } from 'playwright';
const OUT = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('https://www.richtechrobotics.com/', { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(3500);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: `${OUT}/rt-hero.png` });

const data = await page.evaluate(() => {
  const news = [...document.querySelectorAll('*')].find((el) =>
    /recent news/i.test(el.textContent || '') && el.getBoundingClientRect().width < 500 &&
    el.getBoundingClientRect().width > 200);
  const info = (el, name) => {
    if (!el) return { name, missing: true };
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return { name, cls: (el.className||'').toString().slice(0,50),
      rect: {x:+r.x.toFixed(1), y:+r.y.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)},
      bg: cs.backgroundColor, radius: cs.borderRadius, pad: cs.padding, gap: cs.gap };
  };
  // the big hero media card
  const media = [...document.querySelectorAll('div,section,video,img')]
    .map((el)=>({el, r: el.getBoundingClientRect(), cs: getComputedStyle(el)}))
    .filter((o)=>o.r.width>900 && o.r.height>500 && o.cs.borderRadius!=='0px' && o.r.y<200)
    .sort((a,b)=>b.r.width-a.r.width)[0];
  const out = { media: info(media?.el, 'media') };
  let cur = news, i = 0;
  while (cur && i < 6) { out['a'+i] = info(cur, 'ancestor'+i); cur = cur.parentElement; i++; }
  return out;
});
console.log(JSON.stringify(data, null, 1));
await browser.close();
