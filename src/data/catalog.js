/* Shared by the website, the admin panel and the API server. */
export const CATEGORIES = [
  ['boxes', 'Signature Boxes'],
  ['dryfruit', 'Dry Fruit Bars'],
  ['kunafa', 'Kunafa'],
  ['shapes', 'Shapes & Fun'],
  ['gifts', 'Gifts & Hampers']
];

/* Designs the SVG renderer (src/lib/art.js) can draw when a product has no photo */
export const ART_TYPES = [
  ['bars', 'Box of bars'],
  ['slab', 'Single slab'],
  ['hearts', 'Heart box'],
  ['balls', 'Balls / truffles'],
  ['lolli', 'Lollipops'],
  ['letters', 'Letters / name'],
  ['bouquet', 'Bouquet'],
  ['hamper', 'Gift hamper'],
  ['jar', 'Jar'],
  ['photo', 'Photo print']
];

export const COLORS = [
  ['dark', 'Dark'], ['milk', 'Milk'], ['white', 'White'], ['pink', 'Strawberry'], ['ruby', 'Ruby'],
  ['caramel', 'Caramel'], ['mango', 'Mango'], ['pista', 'Pistachio'], ['orange', 'Orange'], ['gold', 'Gold']
];

export const TOPPINGS = [
  ['almond', 'Badaam'], ['pista', 'Pista'], ['cashew', 'Kaju'], ['hazel', 'Hazelnut'], ['cran', 'Cranberry'],
  ['raisin', 'Raisin'], ['rose', 'Rose'], ['kesar', 'Kesar'], ['kunafa', 'Kunafa'], ['gold', 'Gold flakes'],
  ['cookie', 'Biscoff'], ['oreo', 'Cookies'], ['coffee', 'Coffee'], ['orange', 'Orange peel'], ['mango', 'Mango bits'],
  ['coconut', 'Coconut'], ['chip', 'Choco chips'], ['sprinkle', 'Sprinkles'], ['straw', 'Strawberry']
];

export const BALL_STYLES = [['truffle', 'Truffle'], ['rocher', 'Rocher (gold cup)'], ['bomb', 'Cocoa bomb'], ['emoji', 'Smiley']];

const keys = (list) => list.map(([k]) => k);
const pick = (v, list) => (keys(list).includes(v) ? v : undefined);
const pickMany = (arr, list, max) => (Array.isArray(arr) ? arr.filter((v) => keys(list).includes(v)).slice(0, max) : []);
const int = (v, min, max, def) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };
const safeText = (v, max) => String(v ?? '').replace(/[^\p{L}\p{N} '!.,-]/gu, '').trim().slice(0, max);

/** Whitelists an art spec so only known shapes, colours and toppings are stored. */
export function cleanArt(a) {
  if (!a || typeof a !== 'object') return { type: 'slab', color: 'dark', tops: ['almond'] };
  const type = pick(a.type, ART_TYPES) || 'slab';
  const out = { type };
  const colors = pickMany(a.colors, COLORS, 16);
  const tops = pickMany(a.tops, TOPPINGS, 6);
  if (colors.length) out.colors = colors;
  if (tops.length) out.tops = tops;
  const lightTops = pickMany(a.lightTops, TOPPINGS, 6);
  if (lightTops.length) out.lightTops = lightTops;
  if (pick(a.color, COLORS)) out.color = a.color;
  if (a.rows != null) out.rows = int(a.rows, 1, 3, 1);
  if (a.n != null) out.n = int(a.n, 1, 16, 6);
  if (a.count != null) out.count = int(a.count, 5, 80, 30);
  if (a.cut != null && a.cut !== -1) out.cut = int(a.cut, 0, 15, 0);
  if (a.tray === 'blue') out.tray = 'blue';
  if (a.noTray) out.noTray = true;
  if (pick(a.style, BALL_STYLES)) out.style = a.style;
  if (a.text) out.text = safeText(a.text, 6);
  if (a.label) out.label = safeText(a.label, 18);
  return out;
}
