import { chromium } from 'playwright';
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('https://faunarobotics.com/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await pg.waitForTimeout(6000);

const navSel = await pg.evaluate(() => {
  const a = [...document.querySelectorAll('a')].find((x) => /^Product$/.test(x.textContent.trim()));
  let n = a;
  while (n && n !== document.body) {
    const cs = getComputedStyle(n);
    if (cs.position === 'fixed' || cs.position === 'sticky') return { cls: n.className, pos: cs.position };
    n = n.parentElement;
  }
  return { cls: a?.closest('[class*=navbar]')?.className, pos: 'none-found' };
});
console.log('nav container:', JSON.stringify(navSel));

const read = () => pg.evaluate(() => {
  const el = document.querySelector('[class*=navbar_component], [class*=navbar]');
  const cs = getComputedStyle(el);
  const r = el.getBoundingClientRect();
  return { y: +r.y.toFixed(1), pos: cs.position, transform: cs.transform,
           transition: cs.transitionDuration + ' ' + cs.transitionTimingFunction,
           cls: el.className.slice(0, 60) };
});

console.log('at top      ', JSON.stringify(await read()));
for (const [label, delta] of [['down 200', 200], ['down 600', 800], ['down 400', 1200]]) {
  await pg.evaluate((d) => window.scrollTo(0, d), delta);
  await pg.waitForTimeout(700);
  console.log(label.padEnd(12), JSON.stringify(await read()));
}
await pg.evaluate(() => window.scrollTo(0, 700));
await pg.waitForTimeout(800);
console.log('scrolled up ', JSON.stringify(await read()));
await pg.evaluate(() => window.scrollTo(0, 0));
await pg.waitForTimeout(800);
console.log('back to top ', JSON.stringify(await read()));
await b.close();
