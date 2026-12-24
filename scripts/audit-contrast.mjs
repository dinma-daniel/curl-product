import { chromium } from 'playwright';

const base = process.argv[2];
const ROUTES = ['/'];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
let total = 0;

for (const route of ROUTES) {
  await page.goto(base + route, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);

  const fails = await page.evaluate(() => {
    const lum = ([r, g, b]) => {
      const c = [r, g, b].map((v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const cr = (a, b) => {
      const [x, y] = [lum(a), lum(b)];
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    };
    // Chrome serialises a color-mix() result as `color(srgb r g b)` with the
    // channels in 0–1, not 0–255. Read raw they land near black, so every
    // mixed background — most of this theme's — reported as a failure.
    const parse = (s) => {
      const n = (s.match(/[\d.]+/g) || []).map(Number);
      if (!s.startsWith("color(srgb")) return n;
      return [n[0] * 255, n[1] * 255, n[2] * 255, n[3] === undefined ? 1 : n[3]];
    };
    // Walk up until something actually paints, compositing any alpha on the way.
    // Limitation: an element positioned OVER an unrelated painted box (the nav
    // floating on Stage's card) resolves to its DOM ancestor, not what is
    // visually behind it — those need checking by hand.
    const bgOf = (el) => {
      let node = el, stack = [];
      while (node && node !== document.documentElement) {
        const p = parse(getComputedStyle(node).backgroundColor);
        if (p.length >= 3 && (p[3] === undefined || p[3] > 0)) {
          stack.push(p);
          if (p[3] === undefined || p[3] === 1) break;
        }
        node = node.parentElement;
      }
      let out = [248, 240, 227];
      for (const p of stack.reverse()) {
        const a = p[3] === undefined ? 1 : p[3];
        out = [0, 1, 2].map((i) => Math.round(a * p[i] + (1 - a) * out[i]));
      }
      return out;
    };

    const out = [];
    for (const el of document.querySelectorAll('body *')) {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!own) continue;
      // Only skip what is genuinely off-screen. aria-hidden means "not
      // announced", not "not visible" — decorative labels are still read by
      // eye, and skipping them once let an ink-on-ink chart tag through.
      const clip = getComputedStyle(el).clipPath;
      if (clip && clip !== 'none' && /inset\(50%/.test(clip)) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;

      const size = parseFloat(cs.fontSize);
      const weight = +cs.fontWeight || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const need = large ? 3 : 4.5;

      const fg = parse(cs.color);
      const bg = bgOf(el);
      const composited = fg[3] !== undefined && fg[3] < 1
        ? [0, 1, 2].map((i) => Math.round(fg[3] * fg[i] + (1 - fg[3]) * bg[i]))
        : fg.slice(0, 3);
      const ratio = cr(composited, bg);
      if (ratio < need) {
        out.push({
          text: (el.textContent || '').trim().slice(0, 26),
          cls: (el.className || '').toString().split(/\s+/)[0].slice(0, 34),
          size: Math.round(size), ratio: +ratio.toFixed(2), need,
        });
      }
    }
    return out;
  });

  total += fails.length;
  console.log(`\n${route}  ${fails.length ? fails.length + ' below threshold' : 'clean'}`);
  for (const f of fails) {
    console.log(`   ${String(f.ratio).padStart(5)}:1  need ${f.need}   ${String(f.size).padStart(2)}px  ${f.cls.padEnd(34)} ${JSON.stringify(f.text)}`);
  }
}
console.log(`\ntotal: ${total}`);
await browser.close();
