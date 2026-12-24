import { chromium } from 'playwright';
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('https://faunarobotics.com/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await pg.waitForTimeout(6000);

const read = () => pg.evaluate(() => {
  const bar = document.querySelector('.navbar');
  const parts = [...bar.querySelectorAll('*')]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 60 && r.height > 20; })
    .slice(0, 6)
    .map((e) => {
      const cs = getComputedStyle(e);
      const r = e.getBoundingClientRect();
      return { cls: (e.className || '').toString().slice(0, 28), y: +r.y.toFixed(0),
               t: cs.transform === 'none' ? 'none' : cs.transform.replace(/matrix\(|\)/g, ''),
               op: cs.opacity, dur: cs.transitionDuration };
    });
  return { scrollY: Math.round(window.scrollY), barClass: bar.className, parts };
});

for (const [label, y] of [['top', 0], ['down 400', 400], ['down 900', 900], ['down 1600', 1600]]) {
  await pg.evaluate((v) => window.scrollTo(0, v), y);
  await pg.waitForTimeout(900);
  const r = await read();
  console.log(`\n${label} (scrollY ${r.scrollY})  bar="${r.barClass}"`);
  r.parts.forEach((p) => console.log(`   ${p.cls.padEnd(30)} y=${String(p.y).padStart(5)} op=${p.op} t=${p.t} dur=${p.dur}`));
}
// now scroll UP from deep
await pg.evaluate(() => window.scrollTo(0, 1200));
await pg.waitForTimeout(900);
const up = await read();
console.log(`\nscrolled UP to ${up.scrollY}  bar="${up.barClass}"`);
up.parts.forEach((p) => console.log(`   ${p.cls.padEnd(30)} y=${String(p.y).padStart(5)} op=${p.op} t=${p.t} dur=${p.dur}`));
await b.close();
