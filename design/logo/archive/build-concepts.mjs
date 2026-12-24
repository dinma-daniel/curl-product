// Draws the logo concepts. Letters are built from one circle, one stem and one
// stroke weight, so the product parts can stand in for them exactly.
// Run from the project root: node design/logo/build.mjs
import fs from "node:fs";
import sharp from "sharp";

const OUT = "design/logo";
const W = 24; // stroke
const R = 38; // bowl radius, centre line: x-height = 2R + W = 100
const LIGHT = { ink: "#1b1a1c", bg: "#ebe5dc", wood: "#b98a5a" };
const DARK = { ink: "#f4efe7", bg: "#1b1a1c", wood: "#d9b893" };

const st = (d, c, w = W, cap = "butt") =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="miter"/>`;
const pt = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)].map((n) => +n.toFixed(2));

// Each letter draws from its left edge x (baseline y = 0) and returns its width.
const L = {
  o: (x, c) => [`<circle cx="${x + 50}" cy="-50" r="${R}" fill="none" stroke="${c}" stroke-width="${W}"/>`, 100],
  e: (x, c) => {
    const [ex, ey] = pt(x + 50, -50, R, 42);
    return [st(`M${x + 14} -50H${x + 50 + R}A${R} ${R} 0 1 0 ${ex} ${ey}`, c), 100];
  },
  c: (x, c) => {
    const [ax, ay] = pt(x + 50, -50, R, -46);
    const [bx, by] = pt(x + 50, -50, R, 46);
    return [st(`M${ax} ${ay}A${R} ${R} 0 1 0 ${bx} ${by}`, c), 92];
  },
  n: (x, c) => [st(`M${x + 12} 0V-100M${x + 12} 0V-50A${R - 1} ${R} 0 0 1 ${x + 86} -50V0`, c), 98],
  u: (x, c) => [st(`M${x + 12} -100V-50A${R - 1} ${R} 0 0 0 ${x + 86} -50V-100M${x + 86} -100V0`, c), 98],
  r: (x, c) => [st(`M${x + 12} 0V-100M${x + 12} -50A38 38 0 0 1 ${x + 50} -88H${x + 60}`, c), 60],
  l: (x, c) => [st(`M${x + 12} 0V-150`, c), 24],
  k: (x, c) => [st(`M${x + 12} 0V-150`, c) + `<path d="M${x + 20} -60L${x + 60} -100H${x + 92}L${x + 20} -28ZM${x + 38} -48L${x + 57} -67L${x + 98} 0H${x + 68}Z" fill="${c}"/>`, 98],
  h: (x, c) => [st(`M${x + 12} 0V-150M${x + 12} 0V-50A${R - 1} ${R} 0 0 1 ${x + 86} -50V0`, c), 98],
  b: (x, c) => [`<circle cx="${x + 50}" cy="-50" r="${R}" fill="none" stroke="${c}" stroke-width="${W}"/>` + st(`M${x + 12} -150V0`, c), 100],
  m: (x, c) => [st(`M${x + 12} 0V-100M${x + 12} -54A32 34 0 0 1 ${x + 76} -54V0M${x + 76} -54A32 34 0 0 1 ${x + 140} -54V0`, c), 152],
  s: (x, c) => [st(`M${x + 65} -72C${x + 61} -83 ${x + 52} -88.5 ${x + 39} -88.5C${x + 22} -88.5 ${x + 13} -80 ${x + 13} -70C${x + 13} -43 ${x + 67} -59 ${x + 67} -31C${x + 67} -19 ${x + 56} -11.5 ${x + 39} -11.5C${x + 24} -11.5 ${x + 14} -18 ${x + 10} -30`, c), 79],
  p: (x, c) => [`<circle cx="${x + 50}" cy="-50" r="${R}" fill="none" stroke="${c}" stroke-width="${W}"/>` + st(`M${x + 12} -100V46`, c), 100],
};
const GAP = 15;
function word(text, x, c) {
  let s = "";
  for (const ch of text) {
    const [d, w] = L[ch](x, c);
    s += d;
    x += w + GAP;
  }
  return [s, x - GAP];
}

/** A rope-wrapped post: slanted turns with hairline gaps, clipped to the stem. */
let uid = 0;
function post(x, y1, y2, c, w = W, turn = 11) {
  const id = `p${uid++}`;
  let s = "";
  for (let y = y1 - 8; y < y2 + 8; y += turn) s += `M${x - 4} ${y + 5}L${x + w + 4} ${y - 1}`;
  return `<clipPath id="${id}"><rect x="${x}" y="${y1}" width="${w}" height="${y2 - y1}"/></clipPath><g clip-path="url(#${id})">${st(s, c, turn - 3)}</g>`;
}

/** A resting cat, seen from behind-left, sitting on y = 0 around x = 0. */
const loaf = (c) =>
  `<path d="M-40 0C-46 -26 -26 -42 -4 -39C2 -38 6 -40 8 -44L9 -62L20 -54Q27 -56 34 -54L45 -62L46 -40C46 -30 42 -24 38 -20C40 -12 40 -6 39 0Z" fill="${c}"/>`;

/** 1. perch: the h is the post, with the cat on its platform. */
function perch(t) {
  const [a, x] = word("perc", 0, t.ink);
  const hx = x + GAP;
  const arch = st(`M${hx + 12} -50A${R - 1} ${R} 0 0 1 ${hx + 86} -50V0`, t.ink);
  const stem = `<rect x="${hx - 3}" y="-150" width="30" height="150" fill="${t.bg}"/>` + post(hx, -146, 0, t.wood);
  const top = `<rect x="${hx - 32}" y="-160" width="94" height="16" rx="8" fill="${t.ink}"/>`;
  const cat = `<g transform="translate(${hx + 10} -159)">${loaf(t.ink)}</g>`;
  const tail = st(`M${hx - 24} -166C${hx - 46} -164 ${hx - 44} -142 ${hx - 34} -128C${hx - 28} -119 ${hx - 36} -110 ${hx - 43} -114`, t.ink, 9, "round");
  return { body: a + arch + stem + top + cat + tail, box: [-2, -224, hx + 102, 272] };
}

/** Cat head, front on: centred on x = 0, chin at y = 0, 40 wide. */
const catHead = (c) =>
  `<path d="M-21 -18L-20 -47L-8 -37Q0 -39 8 -37L20 -47L21 -18C21 -6 12 0 0 0C-12 0 -21 -6 -21 -18Z" fill="${c}"/>`;

/** 3. hush: the h is a standing cat. Tail up, back arched, head at the end. */
function hush(t) {
  const c = t.ink;
  const body = `<path d="M0 0V-62C0 -86 20 -100 46 -100H72C88 -100 98 -88 98 -70V0H74V-36C74 -48 66 -54 49 -54C32 -54 24 -48 24 -36V0Z" fill="${c}"/>`;
  const tail = st("M11 -50C11 -84 8 -104 8 -126C8 -144 18 -152 31 -149", c, 19, "round");
  const head = `<g transform="translate(100 -74) scale(1.18)">${catHead(c)}</g>`;
  const [w, end] = word("ush", 140, c);
  return { body: body + tail + head + w, box: [-3, -160, end + 5, 162] };
}

/** 2. curl: a cat asleep in a ring, drawn as one line. */
function curlMark(t) {
  // One solid sleeping shape; two cut lines fold it into head, back and tail.
  const disc = `<circle cx="100" cy="100" r="76" fill="${t.ink}"/>`;
  const ears = `<path d="M34 96L22 34L70 50ZM74 34L106 6L118 40Z" fill="${t.ink}" stroke="${t.ink}" stroke-width="6" stroke-linejoin="round"/>`;
  const eyes = st("M46 88Q55 97 63 86M80 74Q89 81 96 70", t.bg, 6, "round") + `<path d="M71 91L81 87L79 96Z" fill="${t.bg}" stroke="${t.bg}" stroke-width="3" stroke-linejoin="round"/>`;
  const folds = st("M116 12C144 62 128 104 92 120C76 127 58 128 44 124", t.bg, 8, "round") + st("M186 92C170 142 132 154 100 150C84 148 70 144 58 138", t.bg, 8, "round");
  return disc + ears + folds + eyes;
}
function curl(t) {
  const [w, end] = word("curl", 226, t.ink);
  return { body: `<g transform="translate(0 -150)">${curlMark(t)}</g>` + w, box: [18, -150, end - 16, 178] };
}

/** 4. elm: the E is the tree. Post, deck and two platforms, cat on the middle one. */
function elm(t) {
  const c = t.ink;
  const bar = (y, w) => `<rect x="0" y="${y}" width="${w}" height="20" rx="10" fill="${c}"/>`;
  const cat = `<g transform="translate(77 -76) scale(-0.78 0.78)">${loaf(c)}</g>`;
  const tail = st("M102 -80C117 -78 119 -62 112 -53C107 -46 110 -37 118 -39", c, 8, "round");
  const [w, end] = word("lm", 140, c);
  return { body: post(12, -146, -4, t.wood, 26) + bar(-160, 108) + bar(-78, 108) + bar(-20, 118) + cat + tail + w, box: [0, -160, end, 160] };
}

const CONCEPTS = { perch, curl, hush, elm };
const svg = ({ body, box }, attrs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(" ")}" ${attrs}>${body}</svg>`;

const cell = (fn, t, x, y, w, h, max) => {
  const g = fn(t);
  const k = Math.min((w - 2 * 90) / g.box[2], (max ?? h - 160) / g.box[3]);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${t.bg}"/><g transform="translate(${x + (w - g.box[2] * k) / 2 - g.box[0] * k} ${y + (h - g.box[3] * k) / 2 - g.box[1] * k}) scale(${k})">${g.body}</g>`;
};
let sheet = "";
Object.entries(CONCEPTS).forEach(([name, fn], i) => {
  fs.writeFileSync(`${OUT}/${name}.svg`, svg(fn(LIGHT)));
  fs.writeFileSync(`${OUT}/${name}-dark.svg`, svg(fn(DARK)));
  const t = i === 1 || i === 2 ? DARK : LIGHT;
  sheet += cell(fn, t, (i % 2) * 800, Math.floor(i / 2) * 500, 800, 500);
});
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000">${sheet}</svg>`)).png().toFile(`${OUT}/concepts.png`);

// Small sizes, on both grounds.
let small = "";
Object.values(CONCEPTS).forEach((fn, i) =>
  [LIGHT, DARK].forEach((t, j) => {
    small += `<rect x="${i * 300}" y="${j * 90}" width="300" height="90" fill="${t.bg}"/>`;
    [40, 22].forEach((h, k) => {
      const g = fn(t);
      const s = h / g.box[3];
      small += `<g transform="translate(${i * 300 + 24 + k * 160 - g.box[0] * s} ${j * 90 + 45 - h / 2 - g.box[1] * s}) scale(${s})">${g.body}</g>`;
    });
  }),
);
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="180">${small}</svg>`)).png().toFile(`${OUT}/small.png`);

// The marks alone, large, for checking the drawing.
const marks = [(t) => `<g transform="translate(40 175)">${hush(t).body.slice(0, hush(t).body.indexOf("</g>") + 4)}</g>`, curlMark].map((m, i) => `<rect x="${i * 600}" width="600" height="600" fill="${LIGHT.bg}"/><g transform="translate(${i * 600 + 50} 50) scale(2.5)">${m(LIGHT)}</g>`).join("");
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600">${marks}</svg>`)).png().toFile(`${OUT}/marks.png`);
