import { chromium } from 'playwright';
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
await pg.goto('https://faunarobotics.com/', { waitUntil: 'domcontentloaded', timeout: 90000 });
await pg.waitForTimeout(6000);

const read = () => pg.evaluate(() => {
  const pick = (sel) => {
    const e = document.querySelector(sel);
    if (!e) return sel + ': missing';
    const cs = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    return `${sel.padEnd(26)} y=${r.y.toFixed(0).padStart(5)} h=${r.height.toFixed(0).padStart(3)} op=${cs.opacity} vis=${cs.visibility} t=${cs.transform === 'none' ? 'none' : cs.transform} dur=${cs.transitionDuration.split(',')[0]}`;
  };
  return {
    scrollY: Math.round(window.scrollY),
    cls: document.querySelector('.navbar').className,
    rows: ['.navbar-logo__wrapper', '.navbar-menu__list', '.navbar-buttons', '.button-large'].map(pick),
  };
});

const at = async (label, y) => {
  await pg.evaluate((v) => window.scrollTo(0, v), y);
  await pg.waitForTimeout(900);
  const r = await read();
  console.log(`\n${label}  scrollY=${r.scrollY}  cls="${r.cls}"`);
  r.rows.forEach((x) => console.log('   ' + x));
};

await at('TOP', 0);
await at('DOWN to 500', 500);
await at('DOWN to 1400', 1400);
await at('UP to 900', 900);
await at('UP to 300', 300);
await at('BACK TO TOP', 0);
await b.close();
