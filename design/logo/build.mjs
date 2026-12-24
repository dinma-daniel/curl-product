// Draws the two logos, Elm and curl: wordmarks, single-colour versions, icons.
// Everything is built from one stroke weight with round ends, so the letters
// match the cat tree's rounded platforms. Cut-outs are masks, not background
// colour, so every file is transparent and sits on any ground.
// Run from the project root: node design/logo/build.mjs
import fs from "node:fs";
import sharp from "sharp";

const OUT = "design/logo";
const LIGHT = { ink: "#1b1a1c", wood: "#b98a5a", bg: "#ebe5dc" };
const DARK = { ink: "#f4efe7", wood: "#d9b893", bg: "#1b1a1c" };
const MONO = { ink: "#1b1a1c", wood: "#1b1a1c", bg: "#ffffff" };

let uid = 0; // unique mask ids
const W = 24; // stroke
const H = W / 2; // inset of a round end
const stroke = (d, c, w = W) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const pt = (cx, cy, r, deg) =>
  [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)].map((n) => n.toFixed(2)).join(" ");

/* Letters: left edge x, baseline y = 0, x-height 100. Return [svg, width]. */
const L = {
  l: (x, c, h = 160) => [stroke(`M${x + H} ${-H}V${-h + H}`, c), W],
  m: (x, c) => [
    stroke(`M${x + H} ${-H}V-56A32 32 0 0 1 ${x + H + 64} -56V${-H}M${x + H + 64} -56A32 32 0 0 1 ${x + H + 128} -56V${-H}`, c),
    128 + W,
  ],
  c: (x, c) => [stroke(`M${pt(x + 50, -50, 38, -48)}A38 38 0 1 0 ${pt(x + 50, -50, 38, 48)}`, c), 88],
  u: (x, c) => [stroke(`M${x + H} -88V-48A36 36 0 0 0 ${x + H + 72} -48V-88`, c), 72 + W],
  r: (x, c) => [stroke(`M${x + H} ${-H}V-52A36 36 0 0 1 ${x + H + 40} -88`, c), 40 + W],
};
function word(text, x, c, gap) {
  let s = "";
  for (const ch of text) {
    const [d, w] = L[ch](x, c);
    s += d;
    x += w + gap;
  }
  return [s, x - gap];
}

/**
 * Sisal post: a solid column with fine wound lines that sag with its roundness.
 * It runs from y1 to y2; lines are spaced evenly down to `last`, so none lands
 * on the join with whatever covers its foot.
 */
function sisal(x, w, y1, y2, last, c) {
  const id = `rope${uid++}`;
  const turns = Math.round((last - y1) / 6.4);
  const step = (last - y1) / turns;
  let d = "";
  for (let i = 1; i <= turns; i++) {
    const y = y1 + step * i;
    d += `M${x - 3} ${y.toFixed(2)}Q${x + w / 2} ${(y + 5).toFixed(2)} ${x + w + 3} ${y.toFixed(2)}`;
  }
  const area = `x="${x - 3}" y="${y1 - 3}" width="${w + 6}" height="${y2 - y1 + 6}"`;
  return (
    `<mask id="${id}" maskUnits="userSpaceOnUse" ${area}><rect ${area} fill="#fff"/>` +
    stroke(d, "#000", 1.5) +
    `</mask><rect x="${x}" y="${y1}" width="${w}" height="${y2 - y1}" fill="${c}" mask="url(#${id})"/>`
  );
}

/* ------------------------------------------------------------------ Elm */
/**
 * The E is the product: top platform, sisal post, and the bent-wood den as the
 * lower half, open to the right, with the cat curled up inside. The post runs
 * down behind the den's curve so no corner shows; the den is drawn over it.
 */
function treeE(t, { detail = true } = {}) {
  const id = `elm${uid++}`;
  const top = `<rect x="0" y="-160" width="104" height="22" rx="11" fill="${t.ink}"/>`;
  const post = detail ? sisal(20, 26, -139.500, -76, -102, t.wood) : `<rect x="20" y="-145" width="27" height="69" fill="${t.wood}"/>`;
  const den = stroke("M105 -84H47.500A36.500 36.500 0 0 0 47.500 -11H109", t.ink, 22);
  const place = detail ? "translate(83 -42.500) rotate(-6) scale(0.46)" : "translate(80 -41.500) scale(0.52)";
    const face = detail ? stroke("M-31 2Q-21.500 12 -12 2M12 2Q21.500 12 31 2", "#000", 7) + NOSE : "";
  return (
    post + top + den +
    `<mask id="${id}b" maskUnits="userSpaceOnUse" x="20" y="-90" width="110" height="90"><rect x="20" y="-90" width="110" height="90" fill="#fff"/>` +
    `<g transform="${place}"><path d="${HEAD}" fill="#000" stroke="#000" stroke-width="14.8" stroke-linejoin="round"/></g></mask>` +
    (detail ? `<path d="M38 -18C31 -42 41 -61 57 -61C68 -61 74 -50 78 -18Z" fill="${t.ink}" mask="url(#${id}b)"/>` : "") +
    `<mask id="${id}h" maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120"><rect x="-60" y="-60" width="120" height="120" fill="#fff"/>${face}</mask>` +
    `<g transform="${place}"><path d="${HEAD}" fill="${t.ink}" mask="url(#${id}h)"/></g>`
  );
}
function elm(t) {
  const [w, end] = word("lm", 139, t.ink, 18);
  return { body: treeE(t) + w, box: [0, -160, end, 160] };
}

/* ----------------------------------------------------------------- curl */
/** Cat head, front on and symmetrical around (0, 0). Tilted when placed. */
const HEAD =
  "M-47 5C-47 -10 -45 -30 -43 -43Q-42 -50 -36 -46L-18 -33Q0 -37 18 -33L36 -46Q42 -50 43 -43C45 -30 47 -10 47 5C47 27 26 37 0 37C-26 37 -47 27 -47 5Z";
const NOSE =
  '<path d="M-5 11H5Q8 11 6.200 13.800L2 18.200Q0 20 -2 18.200L-6.200 13.800Q-8 11 -5 11Z" fill="#000"/>';
const PLACE = "translate(66 101) rotate(-13) scale(0.96)";

/** A cat asleep on a 200 grid: round body, the head resting on it, tail below. */
function sleeper(c, { detail = true } = {}) {
  const id = `cut${uid++}`;
  const gap = detail ? 16 : 24;
  const eyes = detail ? "M-31 2Q-21.500 12 -12 2M12 2Q21.500 12 31 2" : "M-31 3Q-21.500 13 -12 3M12 3Q21.500 13 31 3";
  const nose = detail
    ? NOSE
    : "";
  return (
    `<mask id="${id}b" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200"><rect width="200" height="200" fill="#fff"/>` +
    `<g transform="${PLACE}"><path d="${HEAD}" fill="#000" stroke="#000" stroke-width="${gap}" stroke-linejoin="round"/></g>` +
    (detail ? stroke("M192 104C176 146 144 164 108 163C95 162.500 84 160 75 156", "#000", 7.5) : "") +
    `</mask><mask id="${id}h" maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120"><rect x="-60" y="-60" width="120" height="120" fill="#fff"/>` +
    stroke(eyes, "#000", detail ? 5.5 : 8.5) +
    nose +
    `</mask><circle cx="102" cy="102" r="76" fill="${c}" mask="url(#${id}b)"/>` +
    `<g transform="${PLACE}"><path d="${HEAD}" fill="${c}" mask="url(#${id}h)"/></g>`
  );
}
function curl(t) {
  const [w, end] = word("curl", 206, t.ink, 17);
  return { body: `<g transform="translate(-17 -189.2) scale(1.07)">${sleeper(t.ink)}</g>` + w, box: [0, -162, end, 164] };
}

/* ---------------------------------------------------------------- output */
const svg = (g, attrs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${g.box.map((n) => +n.toFixed(2)).join(" ")}"${attrs}>${g.body}</svg>\n`;
const save = (name, g) => fs.writeFileSync(`${OUT}/${name}.svg`, svg(g));

/** App tile: the mark centred on a rounded square. */
const tile = (t, mark, w, h, x, y, k) => ({
  body: `<rect width="512" height="512" rx="116" fill="${t.bg}"/><g transform="translate(${256 - (x + w / 2) * k} ${256 - (y + h / 2) * k}) scale(${k})">${mark}</g>`,
  box: [0, 0, 512, 512],
});
const icons = {
  "elm-icon": tile(DARK, treeE(DARK), 120, 160, 0, -160, 2.1),
  "elm-favicon": tile(DARK, treeE(DARK, { detail: false }), 120, 160, 0, -160, 2.45),
  "curl-icon": tile(DARK, sleeper(DARK.ink), 162, 152, 16, 26, 2.15),
  "curl-favicon": tile(DARK, sleeper(DARK.ink, { detail: false }), 162, 152, 16, 26, 2.6),
};
for (const [name, fn] of Object.entries({ elm, curl })) {
  save(name, fn(LIGHT));
  save(`${name}-dark`, fn(DARK));
  save(`${name}-mono`, fn(MONO));
}
for (const [name, g] of Object.entries(icons)) save(name, g);
for (const n of ["elm", "curl"]) await sharp(Buffer.from(svg(icons[`${n}-icon`], ' width="1024" height="1024"'))).png().toFile(`${OUT}/${n}-icon.png`);

/* Overview: each logo on light and dark, with its icon at real sizes. */
const place = (g, x, y, k) => `<g transform="translate(${x - g.box[0] * k} ${y - g.box[1] * k}) scale(${k})">${g.body}</g>`;
const centre = (g, x, y, w, h, gw) => {
  const k = gw / g.box[2];
  return place(g, x + (w - gw) / 2, y + (h - g.box[3] * k) / 2, k);
};
let s = "";
[["elm", elm], ["curl", curl]].forEach(([name, fn], i) => {
  const y = i * 520;
  const gw = i ? 470 : 430;
  s += `<rect x="0" y="${y}" width="700" height="520" fill="${LIGHT.bg}"/><rect x="700" y="${y}" width="700" height="520" fill="${DARK.bg}"/><rect x="1400" y="${y}" width="400" height="520" fill="#d3ccc2"/>`;
  s += centre(fn(LIGHT), 0, y, 700, 520, gw) + centre(fn(DARK), 700, y, 700, 520, gw);
  s += place(icons[`${name}-icon`], 1490, y + 90, 220 / 512);
  let x = 1490;
  for (const px of [64, 32, 16]) {
    s += place(icons[`${name}-favicon`], x, y + 350 + (64 - px), px / 512);
    x += px + 28;
  }
});
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1040">${s}</svg>`)).png().toFile(`${OUT}/overview.png`);

/* ------------------------------------------------- the site's own copies */
// The site uses whichever brand PRODUCT_NAME names in src/data/product.ts. Never
// edit these copies by hand: change the name or the drawing, then run this again.
const site = fs.readFileSync("src/data/product.ts", "utf8").match(/PRODUCT_NAME = "(\w+)"/)[1].toLowerCase();
if (!icons[`${site}-icon`]) throw new Error(`No logo drawn for "${site}"`);
fs.mkdirSync("src/images/brand", { recursive: true });
fs.copyFileSync(`${OUT}/${site}-dark.svg`, "src/images/brand/logo.svg");
fs.copyFileSync(`${OUT}/${site}-favicon.svg`, "src/app/icon.svg");

// iOS rounds the corners itself, so its icon is a full square.
const square = svg(icons[`${site}-icon`], ' width="180" height="180"').replace('rx="116"', 'rx="0"');
await sharp(Buffer.from(square)).png().toFile("src/app/apple-icon.png");

// favicon.ico for anything that ignores the SVG: PNGs in an ICO container.
const sizes = [16, 32, 48];
const pngs = await Promise.all(
  sizes.map((n) => sharp(Buffer.from(svg(icons[`${site}-favicon`], ` width="${n}" height="${n}"`))).png().toBuffer()),
);
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let at = head.length;
sizes.forEach((n, i) => {
  const e = 6 + 16 * i;
  head[e] = n;
  head[e + 1] = n;
  head.writeUInt16LE(1, e + 4);
  head.writeUInt16LE(32, e + 6);
  head.writeUInt32LE(pngs[i].length, e + 8);
  head.writeUInt32LE(at, e + 12);
  at += pngs[i].length;
});
fs.writeFileSync("src/app/favicon.ico", Buffer.concat([head, ...pngs]));
