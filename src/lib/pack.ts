/**
 * Flat (cut-and-fold) drawings for the Enterprise page specification builder, in millimeters (30 Dec 2026).
 * The same drawing feeds the screen (SVG) and the saved PDF. It is a guide: the final dieline is confirmed with the proof.
 * `fills` are the board, `cuts` the outer lines, `folds` the creases. Nothing overlaps, so the board area is the sum of the fills.
 */
export type Pt = [number, number];
export type Line = [number, number, number, number];
export type PackId = 'carton' | 'mailer' | 'rigid' | 'shipping' | 'bag';
export type Size = { l: number; w: number; h: number };
export type Flat = { fills: Pt[][]; cuts: Pt[][]; folds: Line[]; labels: { x: number; y: number; t: string }[]; dims: { a: Pt; b: Pt; v: number }[]; w: number; h: number; area: number };

export const PACKS: Record<PackId, { name: string; full: string; product: string; def: Size; min: Size; max: Size; qty: string }> = {
  carton: { name: 'Folding carton', full: 'Folding carton, reverse tuck', product: 'folding-carton', def: { l: 120, w: 60, h: 180 }, min: { l: 20, w: 12, h: 30 }, max: { l: 400, w: 250, h: 500 }, qty: '25000' },
  mailer: { name: 'Mailer', full: 'Mailer box, roll-end tuck front', product: 'mailer-box', def: { l: 300, w: 220, h: 90 }, min: { l: 80, w: 60, h: 20 }, max: { l: 700, w: 600, h: 250 }, qty: '5000' },
  rigid: { name: 'Rigid', full: 'Rigid box, lift-off lid', product: 'rigid-box', def: { l: 220, w: 220, h: 80 }, min: { l: 40, w: 40, h: 20 }, max: { l: 600, w: 500, h: 300 }, qty: '2000' },
  shipping: { name: 'Shipping', full: 'Shipping box, regular slotted', product: 'shipping-box', def: { l: 400, w: 300, h: 250 }, min: { l: 80, w: 60, h: 40 }, max: { l: 1200, w: 800, h: 800 }, qty: '5000' },
  bag: { name: 'Bag', full: 'Paper bag, gusseted', product: 'paper-bag', def: { l: 250, w: 120, h: 330 }, min: { l: 80, w: 40, h: 100 }, max: { l: 600, w: 250, h: 650 }, qty: '10000' },
};
export const PACK_IDS = Object.keys(PACKS) as PackId[];

const areaOf = (p: Pt[]) => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2;

/** Corner with radius r between two directions, as short straight pieces. */
function round(x: number, y: number, r: number, from: number, to: number): Pt[] {
  return Array.from({ length: 6 }, (_, i) => { const a = from + (to - from) * i / 5; return [x + r * Math.cos(a), y + r * Math.sin(a)] as Pt; });
}
const PI = Math.PI;

export function flatFor(id: PackId, { l, w, h }: Size): Flat {
  const fills: Pt[][] = [], cuts: Pt[][] = [], folds: Line[] = [], labels: Flat['labels'] = [], dims: Flat['dims'] = [];
  const box = (x1: number, y1: number, x2: number, y2: number) => { fills.push([[x1, y1], [x2, y1], [x2, y2], [x1, y2]]); };
  /** A flap: open outline that starts and ends on a crease. */
  const flap = (p: Pt[]) => { fills.push(p); cuts.push(p); };
  const fold = (...v: Line) => { folds.push(v); };
  const say = (x: number, y: number, t: string) => { labels.push({ x, y, t }); };
  /** Tuck panel on a horizontal edge: closure `d` deep plus a rounded tongue `t`. dir -1 = upwards. */
  const tuck = (x1: number, x2: number, y: number, d: number, t: number, dir: 1 | -1) => {
    const e = y + dir * d, r = Math.min(t * .7, (x2 - x1) / 5), s = Math.min(3, (x2 - x1) * .03);
    const left = dir < 0 ? round(x1 + s + r, e - t + r, r, PI, 1.5 * PI) : round(x1 + s + r, e + t - r, r, PI, .5 * PI);
    const right = dir < 0 ? round(x2 - s - r, e - t + r, r, 1.5 * PI, 2 * PI) : round(x2 - s - r, e + t - r, r, .5 * PI, 0);
    flap([[x1, y], [x1, e], [x1 + s, e], ...left, ...right, [x2 - s, e], [x2, e], [x2, y]]);
    fold(x1, y, x2, y); fold(x1 + s, e, x2 - s, e);
  };
  let W = 0, H = 0;

  if (id === 'carton') {
    const g = Math.min(15, w * .4), t = Math.min(15, Math.max(8, w * .3)), d = w * .62, y0 = w + t;
    const c = [g, g + l, g + l + w, g + 2 * l + w, g + 2 * l + 2 * w];
    W = c[4]; H = 2 * (w + t) + h;
    box(g, y0, W, y0 + h);
    const k = Math.min(9, h * .15);
    flap([[g, y0], [0, y0 + k], [0, y0 + h - k], [g, y0 + h]]);
    tuck(c[2], c[3], y0, w, t, -1); tuck(c[0], c[1], y0 + h, w, t, 1);
    for (const a of [c[1], c[3]]) for (const [y, s] of [[y0, -1], [y0 + h, 1]] as const) {
      const b = a + w;
      flap([[a, y], [a + w * .035, y + s * d * .2], [a + w * .035, y + s * d * .82], [a + w * .14, y + s * d], [b - w * .22, y + s * d], [b - w * .08, y + s * d * .26], [b, y]]);
      fold(a, y, b, y);
    }
    cuts.push([[c[0], y0], [c[1], y0]], [[c[2], y0 + h], [c[3], y0 + h]], [[W, y0], [W, y0 + h]]);
    for (const x of c.slice(0, 4)) fold(x, y0, x, y0 + h);
    say((c[0] + c[1]) / 2, y0 + h / 2, 'Back'); say((c[1] + c[2]) / 2, y0 + h / 2, 'Side'); say((c[2] + c[3]) / 2, y0 + h / 2, 'Front'); say((c[3] + c[4]) / 2, y0 + h / 2, 'Side');
    dims.push({ a: [c[2], H - t * .5], b: [c[3], H - t * .5], v: l }, { a: [c[3], H - t * .5], b: [c[4], H - t * .5], v: w });
  }

  if (id === 'shipping') {
    const g = 35, f = w / 2, s = Math.min(4, w * .02), c = [g, g + l, g + l + w, g + 2 * l + w, g + 2 * l + 2 * w];
    W = c[4]; H = h + 2 * f;
    box(g, f, W, f + h);
    flap([[g, f], [0, f + Math.min(18, h * .1)], [0, f + h - Math.min(18, h * .1)], [g, f + h]]);
    for (let i = 0; i < 4; i++) {
      const a = c[i], b = c[i + 1], a1 = i ? a + s : a, b1 = i < 3 ? b - s : b;
      for (const [y, e] of [[f, 0], [f + h, H]] as const) { flap([[a1, y], [a1, e], [b1, e], [b1, y]]); fold(a1, y, b1, y); }
      fold(a, f, a, f + h);
    }
    cuts.push([[W, f], [W, f + h]]);
    ['Front', 'Side', 'Back', 'Side'].forEach((t, i) => say((c[i] + c[i + 1]) / 2, f + h / 2, t));
    dims.push({ a: [c[2], H - f * .5], b: [c[3], H - f * .5], v: l }, { a: [c[3], H - f * .5], b: [c[4], H - f * .5], v: w });
  }

  if (id === 'mailer') {
    const t = Math.round(Math.max(14, h * .85)), q = h - 2, x0 = 2 * h, x1 = x0 + l, yL = t, yB = yL + w, yS = yB + h, yF = yS + w;
    W = l + 4 * h; H = yF + h;
    box(x0, yL, x1, yF + h);
    // Tongue that tucks behind the front wall
    const r = Math.min(t * .5, 26);
    flap([[x0, yL], [x0 + 4, yL - t * .2], ...round(x0 + 4 + r, r, r, PI, 1.5 * PI), ...round(x1 - 4 - r, r, r, 1.5 * PI, 2 * PI), [x1 - 4, yL - t * .2], [x1, yL]]);
    for (const s of [-1, 1] as const) {
      const x = s < 0 ? x0 : x1, X = (d: number) => x + s * d;
      // Lid ears, corner flaps of the back and front walls, double side walls with locking tabs
      flap([[x, yL + 2], [X(q * .92), yL + w * .06], [X(q), yL + w * .12], [X(q), yB - w * .1], [X(q * .92), yB - w * .04], [x, yB - 2]]);
      const n = Math.min(w * .46, q * 1.4);
      flap([[x, yB + 2], [X(n * .9), yB + 3], [X(n), yB + h * .16], [X(n), yS - h * .16], [X(n * .9), yS - 3], [x, yS - 2]]);
      flap([[x, yF + 2], [X(n * .9), yF + 3], [X(n), yF + h * .16], [X(n), yF + h * .84], [X(n * .9), yF + h - 3], [x, yF + h - 2]]);
      const e = 2 * h - 4, p = 4;
      flap([[x, yS + 1], [X(h), yS + 1], [X(h + 2), yS + 4], [X(e), yS + 5], [X(e), yS + w * .22], [X(e + p), yS + w * .22], [X(e + p), yS + w * .34], [X(e), yS + w * .34], [X(e), yS + w * .66], [X(e + p), yS + w * .66], [X(e + p), yS + w * .78], [X(e), yS + w * .78], [X(e), yF - 5], [X(h + 2), yF - 4], [X(h), yF - 1], [x, yF - 1]]);
      fold(X(h), yS + 1, X(h), yF - 1);
      fold(x, yL + 2, x, yB - 2); fold(x, yB + 2, x, yS - 2); fold(x, yS + 1, x, yF - 1); fold(x, yF + 2, x, yF + h - 2);
    }
    cuts.push([[x0, yF + h], [x1, yF + h]]);
    for (const y of [yL, yB, yS, yF]) fold(x0, y, x1, y);
    say(x0 + l / 2, yL + w / 2, 'Lid'); say(x0 + l / 2, yB + h / 2, 'Back'); say(x0 + l / 2, yS + w / 2, 'Base'); say(x0 + l / 2, yF + h / 2, 'Front');
    dims.push({ a: [x0, yS + w * .82], b: [x1, yS + w * .82], v: l }, { a: [x0 + l * .1, yS], b: [x0 + l * .1, yF], v: w });
  }

  if (id === 'rigid') {
    const lh = Math.round(Math.min(h, Math.max(20, h * .4))), gap = Math.round(Math.max(24, l * .12)), L2 = l + 4, W2 = w + 4;
    const cross = (x: number, y: number, a: number, b: number, z: number, t: string) => {
      box(x + z, y + z, x + z + a, y + z + b);
      flap([[x + z, y + z], [x + z, y], [x + z + a, y], [x + z + a, y + z]]); flap([[x + z, y + z + b], [x + z, y + 2 * z + b], [x + z + a, y + 2 * z + b], [x + z + a, y + z + b]]);
      flap([[x + z, y + z], [x, y + z], [x, y + z + b], [x + z, y + z + b]]); flap([[x + z + a, y + z], [x + 2 * z + a, y + z], [x + 2 * z + a, y + z + b], [x + z + a, y + z + b]]);
      fold(x + z, y + z, x + z + a, y + z); fold(x + z, y + z + b, x + z + a, y + z + b); fold(x + z, y + z, x + z, y + z + b); fold(x + z + a, y + z, x + z + a, y + z + b);
      say(x + z + a / 2, y + z + b / 2, t);
    };
    H = Math.max(w + 2 * h, W2 + 2 * lh); W = l + 2 * h + gap + L2 + 2 * lh;
    const yb = (H - w - 2 * h) / 2, xl = l + 2 * h + gap, yl = (H - W2 - 2 * lh) / 2;
    cross(0, yb, l, w, h, 'Base'); cross(xl, yl, L2, W2, lh, 'Lid');
    dims.push({ a: [h, yb + h + w * .84], b: [h + l, yb + h + w * .84], v: l }, { a: [h + l * .12, yb + h], b: [h + l * .12, yb + h + w], v: w });
  }

  if (id === 'bag') {
    const g = 20, top = 40, b = w / 2 + 20, y1 = top + h, c = [g, g + l, g + l + w, g + 2 * l + w, g + 2 * l + 2 * w];
    W = c[4]; H = y1 + b;
    box(g, 0, W, H);
    flap([[g, 0], [0, 8], [0, H - 8], [g, H]]);
    cuts.push([[g, 0], [W, 0], [W, H], [g, H]]);
    for (const x of c.slice(0, 4)) fold(x, 0, x, H);
    fold(g, top, W, top); fold(g, y1, W, y1);
    for (const x of [c[1], c[3]]) { const m = x + w / 2; fold(m, 0, m, y1); fold(m, y1 - w / 2, x, y1); fold(m, y1 - w / 2, x + w, y1); }
    ['Front', 'Gusset', 'Back', 'Gusset'].forEach((t, i) => { if (i % 2 === 0) say((c[i] + c[i + 1]) / 2, top + h * .46, t); });
    dims.push({ a: [c[2], y1 + b * .55], b: [c[3], y1 + b * .55], v: l }, { a: [c[3], y1 + b * .55], b: [c[4], y1 + b * .55], v: w });
  }
  return { fills, cuts, folds, labels, dims, w: W, h: H, area: fills.reduce((s, p) => s + areaOf(p), 0) };
}

/* ---------- units and text ---------- */
export type Unit = 'mm' | 'in';
export const show = (mm: number, u: Unit) => u === 'mm' ? String(Math.round(mm * 10) / 10) : String(Math.round(mm / 25.4 * 100) / 100);
export const toMm = (v: string, u: Unit) => { const n = parseFloat(v.replace(',', '.')); return Number.isFinite(n) ? (u === 'mm' ? n : n * 25.4) : NaN; };
export const sizeText = (s: Size, u: Unit) => `${show(s.l, u)} × ${show(s.w, u)} × ${show(s.h, u)} ${u}`;
export const areaText = (mm2: number, u: Unit) => u === 'mm' ? `${(mm2 / 1e6).toFixed(3)} m²` : `${(mm2 / 92903.04).toFixed(2)} ft²`;
export const pieces = (v: string | number) => Number(String(v).replace(/\D/g, '') || 0);
export const comma = (n: number) => n.toLocaleString('en-US');

/* ---------- business days (Monday to Friday) for the launch-date planner ---------- */
const DAY = 86400000;
export const dayOf = (iso: string) => new Date(`${iso}T00:00:00Z`);
export const isoOf = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
export function backDays(d: Date, n: number): Date { let x = d; while (n > 0) { x = addDays(x, -1); if (x.getUTCDay() % 6) n--; } return x; }
export function foreDays(d: Date, n: number): Date { let x = d; while (n > 0) { x = addDays(x, 1); if (x.getUTCDay() % 6) n--; } return x; }
/** The five dates, worked back from the delivery date with our longest standard times: 1 day to quote, 2 for the proof, 15 for production. */
export function planBack(need: Date, transit: number) {
  let leave = addDays(need, -transit); while (leave.getUTCDay() % 6 === 0) leave = addDays(leave, -1);
  const start = backDays(leave, 15), proof = backDays(start, 2), ask = backDays(proof, 1);
  return [ask, proof, start, leave, need];
}
/** The first delivery date that standard times allow when the request is sent today. */
export function soonest(today: Date, transit: number) {
  let t = today; while (t.getUTCDay() % 6 === 0) t = addDays(t, 1);
  return addDays(foreDays(foreDays(foreDays(t, 1), 2), 15), transit);
}
