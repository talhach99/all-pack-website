/* Design Studio engine: the design model, text layout, colour adjustments and drawing a side to a picture.
   All positions and sizes are in inches; the editor draws with 100 units per inch. The SVG editor and the
   canvas renderer below follow the same maths so proofs match the screen exactly. */
import type { StudioProduct, StudioSide } from '@/data/studio';
import { apparelHex } from '@/data/studio';

export const U = 100; // SVG units per inch

export type Finish = 'none' | 'gold' | 'silver' | 'rosegold' | 'spotuv' | 'emboss';
export type Mask = 'none' | 'circle' | 'rounded' | 'hexagon' | 'star' | 'heart';
export type Adjust = { brightness: number; contrast: number; saturation: number; gray: boolean; tint: string };
export type ImageProps = { src: string; name: string; origW: number; origH: number; orig?: string; crop?: { x: number; y: number; w: number; h: number }; mask?: Mask; adjust?: Adjust; radius?: number };
export type TextProps = {
  text: string; font: string; size: number; color: string; bold: boolean; italic: boolean; align: 'left' | 'center' | 'right'; spacing: number; curve: number;
  underline?: boolean; upper?: boolean; lineH?: number; stroke?: { color: string; w: number }; shadow?: { color: string; blur: number; x: number; y: number };
};
export type ShapeKind = 'rect' | 'rounded' | 'circle' | 'triangle' | 'star' | 'line';
export type ShapeProps = { shape: ShapeKind; fill: string; stroke: string; strokeW: number };
/** Icons, QR codes, badges: one or more SVG paths drawn in a vb×vb box, filled or stroked in one colour. */
export type PathProps = { name: string; paths: string[]; vbW: number; vbH: number; mode: 'fill' | 'stroke'; color: string; sw: number; qr?: string; bg?: string };
type Base = { id: string; x: number; y: number; w: number; h: number; rot: number; opacity: number; hidden?: boolean; locked?: boolean; flipX?: boolean; flipY?: boolean; group?: string; finish?: Finish };
export type ImageLayer = Base & { kind: 'image'; image: ImageProps };
export type TextLayer = Base & { kind: 'text'; text: TextProps };
export type ShapeLayer = Base & { kind: 'shape'; shape: ShapeProps };
export type PathLayer = Base & { kind: 'path'; path: PathProps };
export type Layer = ImageLayer | TextLayer | ShapeLayer | PathLayer;
export type Pattern = { kind: 'none' | 'dots' | 'stripes' | 'grid' | 'diagonal' | 'chevron' | 'checks' | 'kraft' | 'linen'; color: string; scale: number; opacity: number };
export type SideDesign = { bg: string; layers: Layer[]; pattern?: Pattern };
export type Design = Record<string, SideDesign>;
export type Options = { size: string; material: string; method: string; qty: string; custom?: { l: string; w: string; h: string }; /** apparel: quantity per size */ sizeQty?: Record<string, string>; /** how the customer is supplying artwork */ start?: 'online' | 'file' | 'later'; /** chosen 'design later' option */ later?: 'upload' | 'designers' | 'plain' };

export const uid = () => Math.random().toString(36).slice(2, 10);
export const num = (v: string | number, d = 1) => { const n = parseFloat(String(v)); return Number.isFinite(n) && n > 0 ? n : d; };
export const sideDims = (s: StudioSide) => ({ w: num(s.w, 4), h: num(s.h, 4) });
export const safeInset = (w: number, h: number) => Math.min(0.25, Math.min(w, h) * 0.06);
export const emptyDesign = (sides: StudioSide[]): Design => Object.fromEntries(sides.map(s => [s.name, { bg: '', layers: [] }]));

/** The unprinted board or fabric for a material: shown wherever the design has no background colour. */
export function stockOf(material = ''): { color: string; grain: Pattern | null; rough: number; metal?: number } {
  const m = material.toLowerCase();
  const ah = apparelHex(material); // apparel colours from the swatch grid
  if (ah) { const n = parseInt(ah.slice(1), 16), lum = ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000; return { color: ah, grain: { kind: 'linen', color: lum < 110 ? '#FFFFFF' : '#6B7280', scale: 40, opacity: lum < 110 ? 0.05 : 0.08 }, rough: 0.98 }; }
  if (m.includes('white kraft') || m.includes('bleached')) return { color: '#F6F3EC', grain: { kind: 'kraft', color: '#B9AE98', scale: 60, opacity: 0.18 }, rough: 0.9 };
  if (m.includes('kraft') || m.includes('brown')) return { color: '#C9A574', grain: { kind: 'kraft', color: '#5A3B1A', scale: 60, opacity: 0.45 }, rough: 0.92 };
  if (m.includes('navy')) return { color: '#1F2A48', grain: null, rough: 0.9 };
  if (m.includes('black')) return { color: '#1C1C1E', grain: null, rough: 0.8 };
  if (m.includes('heather') || (m.includes('grey') && !m.includes('greyboard'))) return { color: '#B9BCC2', grain: { kind: 'linen', color: '#6B7280', scale: 40, opacity: 0.18 }, rough: 0.98 };
  if (m.includes('textured')) return { color: '#FBFAF7', grain: { kind: 'linen', color: '#B8B2A6', scale: 40, opacity: 0.12 }, rough: 0.95 };
  if (m.includes('natural') || m.includes('canvas')) return { color: '#EFE7D6', grain: { kind: 'linen', color: '#8A7A5A', scale: 40, opacity: 0.22 }, rough: 0.98 };
  if (m.includes('metallic')) return { color: '#D8DCE2', grain: null, rough: 0.35, metal: 0.6 };
  if (m.includes('clear')) return { color: '#F3F6F9', grain: null, rough: 0.2 };
  if (m.includes('gloss') || m.includes('laminated') || m.includes('vinyl')) return { color: '#FFFFFF', grain: null, rough: 0.28 };
  if (m.includes('soft-touch') || m.includes('matte')) return { color: '#FFFFFF', grain: null, rough: 0.85 };
  if (m.includes('cotton')) return { color: '#FAFAFA', grain: { kind: 'linen', color: '#9CA3AF', scale: 40, opacity: 0.08 }, rough: 0.98 };
  return { color: '#FFFFFF', grain: null, rough: 0.62 };
}
export const isPrinted = (bg?: string) => !!bg && bg !== 'none' && bg !== 'transparent';
export const visibleProducts = (list: StudioProduct[]) => list.filter(p => !p.hidden && p.sides?.length);
export const DEFAULT_ADJUST: Adjust = { brightness: 0, contrast: 0, saturation: 0, gray: false, tint: '' };

/* ---------- colour matrix (shared by the SVG filter and the canvas renderer) ---------- */
type M = number[]; // 4×5 row-major
const I: M = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0];
function mul(a: M, b: M): M { // a after b
  const o: M = new Array(20).fill(0);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) for (let k = 0; k < 4; k++) o[r * 5 + c] += a[r * 5 + k] * b[k * 5 + c];
    o[r * 5 + 4] = a[r * 5 + 4] + [0, 1, 2, 3].reduce((s, k) => s + a[r * 5 + k] * b[k * 5 + 4], 0);
  }
  return o;
}
const hexRgb = (h: string) => { const m = /^#?([0-9a-f]{6})$/i.exec(h); const n = m ? parseInt(m[1], 16) : 0; return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
export function adjustMatrix(a?: Adjust): M | null {
  if (!a || (!a.brightness && !a.contrast && !a.saturation && !a.gray && !a.tint)) return null;
  let m = I;
  const b = 1 + a.brightness / 100; m = mul([b, 0, 0, 0, 0, 0, b, 0, 0, 0, 0, 0, b, 0, 0, 0, 0, 0, 1, 0], m);
  const c = 1 + a.contrast / 100, o = 0.5 * (1 - c); m = mul([c, 0, 0, 0, o, 0, c, 0, 0, o, 0, 0, c, 0, o, 0, 0, 0, 1, 0], m);
  const s = a.gray ? 0 : 1 + a.saturation / 100, lr = 0.2126, lg = 0.7152, lb = 0.0722;
  m = mul([lr * (1 - s) + s, lg * (1 - s), lb * (1 - s), 0, 0, lr * (1 - s), lg * (1 - s) + s, lb * (1 - s), 0, 0, lr * (1 - s), lg * (1 - s), lb * (1 - s) + s, 0, 0, 0, 0, 0, 1, 0], m);
  if (a.tint) { // one-colour: dark parts become the colour, light parts become transparent
    const [r, g, bb] = hexRgb(a.tint);
    m = mul([0, 0, 0, 0, r, 0, 0, 0, 0, g, 0, 0, 0, 0, bb, -lr, -lg, -lb, 1, 0], m);
  }
  return m;
}
export const matrixValues = (m: M) => m.map(v => +v.toFixed(4)).join(' ');
function applyMatrix(d: Uint8ClampedArray, m: M) {
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, a = d[i + 3] / 255;
    const o = [0, 1, 2, 3].map(k => m[k * 5] * r + m[k * 5 + 1] * g + m[k * 5 + 2] * b + m[k * 5 + 3] * a + m[k * 5 + 4]);
    d[i] = o[0] * 255; d[i + 1] = o[1] * 255; d[i + 2] = o[2] * 255; d[i + 3] = o[3] * 255;
  }
}

/* ---------- masks ---------- */
export function maskPath(m: Mask, w: number, h: number): string {
  const x = -w / 2, y = -h / 2;
  if (m === 'circle') return `M0 ${y} A${w / 2} ${h / 2} 0 1 1 0 ${-y} A${w / 2} ${h / 2} 0 1 1 0 ${y} Z`;
  if (m === 'rounded') { const r = Math.min(w, h) * 0.16; return `M${x + r} ${y} H${-x - r} Q${-x} ${y} ${-x} ${y + r} V${-y - r} Q${-x} ${-y} ${-x - r} ${-y} H${x + r} Q${x} ${-y} ${x} ${-y - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`; }
  if (m === 'hexagon') return `M${x * 0.5} ${y} L${-x * 0.5} ${y} L${-x} 0 L${-x * 0.5} ${-y} L${x * 0.5} ${-y} L${x} 0 Z`;
  if (m === 'star') return shapePath('star', w, h);
  if (m === 'heart') return `M0 ${h * 0.38} C${-w * 0.6} ${-h * 0.05} ${-w * 0.42} ${-h * 0.55} 0 ${-h * 0.22} C${w * 0.42} ${-h * 0.55} ${w * 0.6} ${-h * 0.05} 0 ${h * 0.38} Z`;
  return '';
}

/* ---------- text ---------- */
let mctx: CanvasRenderingContext2D | null = null;
const ctx2d = () => (mctx ??= typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null);
export const cssFont = (t: TextProps, px: number) => `${t.italic ? 'italic ' : ''}${t.bold ? 700 : 400} ${px}px "${t.font}", sans-serif`;
const MPX = 200; // measure at 200px, then scale
export const shownText = (t: TextProps) => (t.upper ? t.text.toUpperCase() : t.text) || ' ';

export type CharPos = { ch: string; x: number; y: number; rot: number };
export type TextLayout =
  | { curved: false; lines: { text: string; width: number; x: number; y: number }[]; lineH: number; w: number; h: number }
  | { curved: true; chars: CharPos[]; w: number; h: number };

/** Lays text out in inches around the layer centre. Straight text: lines; curved text: one glyph at a time on an arc. */
export function layoutText(t: TextProps): TextLayout {
  const c = ctx2d(), size = t.size, k = size / MPX, sp = (t.spacing / 100) * size;
  const measure = (s: string) => {
    if (!c) return s.length * size * 0.55;
    c.font = cssFont(t, MPX);
    return c.measureText(s).width * k + Math.max(0, [...s].length - 1) * sp;
  };
  const raw = shownText(t), pad = (t.stroke?.w ?? 0);
  if (!t.curve) {
    const lineH = size * (t.lineH ?? 1.2);
    const ls = raw.split('\n').map(text => ({ text, width: measure(text) }));
    const w = Math.max(size * 0.5, ...ls.map(l => l.width)) + pad, h = lineH * ls.length + pad;
    const lines = ls.map((l, i) => ({ ...l, x: t.align === 'left' ? -w / 2 + pad / 2 : t.align === 'right' ? w / 2 - pad / 2 - l.width : -l.width / 2, y: -h / 2 + pad / 2 + i * lineH + (lineH - size) / 2 + size * 0.8 }));
    return { curved: false, lines, lineH, w, h };
  }
  const one = raw.replace(/\n+/g, ' ');
  const widths = [...one].map(ch => measure(ch) + sp);
  const L = widths.reduce((a, b) => a + b, 0) - sp;
  const a = (Math.min(100, Math.abs(t.curve)) / 100) * Math.PI * 1.25, r = L / a, up = t.curve > 0;
  const sag = r * (1 - Math.cos(Math.min(a, Math.PI * 1.999) / 2)), glyph = size * 0.75;
  const ym = up ? -(sag + glyph) / 2 + glyph : (sag + glyph) / 2, cy = up ? ym + r : ym - r;
  let acc = 0;
  const chars = [...one].map((ch, i) => {
    const th = -a / 2 + (acc + (widths[i] - sp) / 2) / r; acc += widths[i];
    return up ? { ch, x: r * Math.sin(th), y: cy - r * Math.cos(th), rot: (th * 180) / Math.PI } : { ch, x: r * Math.sin(th), y: cy + r * Math.cos(th), rot: (-th * 180) / Math.PI };
  });
  const w = a >= Math.PI ? 2 * r + glyph : 2 * r * Math.sin(a / 2) + glyph;
  return { curved: true, chars, w: w + pad, h: sag + glyph * 1.4 + pad };
}

/** Recomputes a text layer's box after its words, font or size changed. */
export function fitText<T extends Layer>(l: T): T {
  if (l.kind !== 'text') return l;
  const lay = layoutText(l.text);
  return { ...l, w: lay.w, h: lay.h };
}

/* ---------- shapes ---------- */
export function shapePath(s: ShapeKind, w: number, h: number): string {
  const x = -w / 2, y = -h / 2;
  if (s === 'triangle') return `M0 ${y} L${-x} ${-y} L${x} ${-y} Z`;
  if (s === 'star') {
    const pts: string[] = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 0.45 : 1; pts.push(`${(Math.cos(a) * rr * w) / 2} ${(Math.sin(a) * rr * h) / 2 + h * 0.05}`); }
    return `M${pts.join(' L')} Z`;
  }
  return '';
}

/* ---------- geometry helpers ---------- */
export type Box = { l: number; t: number; r: number; b: number };
export function boxOf(l: Layer): Box {
  const rad = (l.rot * Math.PI) / 180, bw = Math.abs(l.w * Math.cos(rad)) + Math.abs(l.h * Math.sin(rad)), bh = Math.abs(l.w * Math.sin(rad)) + Math.abs(l.h * Math.cos(rad));
  return { l: l.x - bw / 2, t: l.y - bh / 2, r: l.x + bw / 2, b: l.y + bh / 2 };
}
export const unionBox = (ls: Layer[]): Box => ls.map(boxOf).reduce((a, b) => ({ l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b) }));

/* ---------- print checks ---------- */
export type Check = { level: 'ok' | 'warn' | 'info'; text: string; side?: string; layer?: string };
export const dpiOf = (l: Layer) => {
  if (l.kind !== 'image') return 0;
  const c = l.image.crop ?? { x: 0, y: 0, w: 1, h: 1 };
  return Math.round(Math.min((l.image.origW * c.w) / l.w, (l.image.origH * c.h) / l.h));
};

export function checkDesign(sides: StudioSide[], d: Design): Check[] {
  const out: Check[] = [];
  let any = false;
  for (const s of sides) {
    const sd = d[s.name]; if (!sd) continue;
    const { w, h } = sideDims(s), m = safeInset(w, h);
    for (const l of sd.layers) {
      if (l.hidden) continue;
      any = true;
      const name = l.kind === 'text' ? `“${l.text.text.slice(0, 18)}”` : l.kind === 'image' ? 'An image' : l.kind === 'path' ? (l.path.qr ? 'The QR code' : 'An icon') : 'A shape';
      if (l.kind === 'image') { const dpi = dpiOf(l); if (dpi < 150) out.push({ level: 'warn', side: s.name, layer: l.id, text: `${s.name}: image may print blurry (${dpi} DPI). Use a larger file or make it smaller.` }); }
      if (l.kind === 'path' && l.path.qr && Math.min(l.w, l.h) < 0.75) out.push({ level: 'warn', side: s.name, layer: l.id, text: `${s.name}: the QR code is small. Make it at least 0.75 in so phones can scan it.` });
      if (l.kind === 'text' && l.text.size * 72 < 6) out.push({ level: 'warn', side: s.name, layer: l.id, text: `${s.name}: ${name} is very small (under 6 pt) and may be hard to read.` });
      const bx = boxOf(l);
      const background = (l.kind === 'shape' || l.kind === 'image') && (bx.l <= 0 || bx.r >= w || bx.t <= 0 || bx.b >= h) && (bx.r - bx.l) >= w * 0.9;
      if (!background && (bx.l < m - 0.01 || bx.t < m - 0.01 || bx.r > w - m + 0.01 || bx.b > h - m + 0.01))
        out.push({ level: 'warn', side: s.name, layer: l.id, text: `${s.name}: ${name} is outside the safe area and may be trimmed.` });
    }
  }
  if (!any) out.push({ level: 'info', text: 'Nothing added yet. Add your logo, text or a quick design, or send a request and our designers will help.' });
  else if (!out.length) out.push({ level: 'ok', text: 'Print-ready: no issues found.' });
  return out;
}

/* ---------- patterns ---------- */
/** Draws one tile of a background pattern (s = tile size in px) — used for both the editor and proofs. */
export function patternTile(p: Pattern, s: number): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = cv.height = Math.max(4, Math.round(s));
  const c = cv.getContext('2d')!, S = cv.width;
  c.globalAlpha = p.opacity; c.fillStyle = c.strokeStyle = p.color; c.lineWidth = S * 0.08;
  if (p.kind === 'dots') { c.beginPath(); c.arc(S / 2, S / 2, S * 0.14, 0, 7); c.fill(); }
  else if (p.kind === 'stripes') c.fillRect(0, 0, S * 0.4, S);
  else if (p.kind === 'grid') { c.strokeRect(0, 0, S, S); }
  else if (p.kind === 'diagonal') { c.beginPath(); c.moveTo(-S * 0.1, S * 1.1); c.lineTo(S * 1.1, -S * 0.1); c.moveTo(-S * 0.6, S * 0.6); c.lineTo(S * 0.6, -S * 0.6); c.moveTo(S * 0.4, S * 1.6); c.lineTo(S * 1.6, S * 0.4); c.stroke(); }
  else if (p.kind === 'chevron') { c.beginPath(); c.moveTo(0, S * 0.7); c.lineTo(S / 2, S * 0.3); c.lineTo(S, S * 0.7); c.stroke(); }
  else if (p.kind === 'checks') { c.fillRect(0, 0, S / 2, S / 2); c.fillRect(S / 2, S / 2, S / 2, S / 2); }
  else if (p.kind === 'kraft' || p.kind === 'linen') {
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < S * S * 0.08; i++) { c.globalAlpha = p.opacity * rnd() * 0.5; c.fillRect(rnd() * S, rnd() * S, p.kind === 'linen' ? S * 0.3 : 1.2, 1.2); }
  }
  return cv;
}
export const patternSize = (p: Pattern) => 0.12 + (p.scale / 100) * 0.9; // inches per tile

/* ---------- drawing a side to a picture ---------- */
const imgCache = new Map<string, Promise<HTMLImageElement>>();
export function loadImage(src: string): Promise<HTMLImageElement> {
  if (!imgCache.has(src)) imgCache.set(src, new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => { imgCache.delete(src); rej(new Error('image')); }; i.src = src; }));
  return imgCache.get(src)!;
}

export async function ensureFonts(d: Design) {
  if (typeof document === 'undefined' || !document.fonts) return;
  const want = new Set<string>();
  for (const sd of Object.values(d)) for (const l of sd.layers) if (l.kind === 'text') want.add(cssFont(l.text, 40));
  await Promise.all([...want].map(f => document.fonts.load(f).catch(() => null)));
}

/** The picture of an image layer after crop and colour adjustments, at `pxW` pixels wide. */
async function processedImage(l: ImageLayer, pxW: number): Promise<CanvasImageSource | null> {
  let img: HTMLImageElement;
  try { img = await loadImage(l.image.src); } catch { return null; }
  const c = l.image.crop ?? { x: 0, y: 0, w: 1, h: 1 }, m = adjustMatrix(l.image.adjust);
  if (!m && c.w === 1 && c.h === 1) return img;
  const sw = img.naturalWidth * c.w, sh = img.naturalHeight * c.h, k = Math.min(1, Math.max(pxW, 64) / sw);
  const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(sw * k)); cv.height = Math.max(1, Math.round(sh * k));
  const cx = cv.getContext('2d', { willReadFrequently: !!m })!;
  cx.drawImage(img, img.naturalWidth * c.x, img.naturalHeight * c.y, sw, sh, 0, 0, cv.width, cv.height);
  if (m) { const id = cx.getImageData(0, 0, cv.width, cv.height); applyMatrix(id.data, m); cx.putImageData(id, 0, 0); }
  return cv;
}

export function pathFor(l: PathLayer): Path2D[] {
  const kx = l.w / l.path.vbW, ky = l.h / l.path.vbH;
  return l.path.paths.map(d => { const p = new Path2D(); p.addPath(new Path2D(d), new DOMMatrix([kx, 0, 0, ky, -l.w / 2, -l.h / 2])); return p; });
}

type Ctx = CanvasRenderingContext2D;
async function drawLayer(c: Ctx, l: Layer, ppi: number, opts: { mono?: string } = {}) {
  c.save();
  c.globalAlpha = l.opacity ?? 1;
  c.translate(l.x, l.y); c.rotate((l.rot * Math.PI) / 180);
  if (l.flipX || l.flipY) c.scale(l.flipX ? -1 : 1, l.flipY ? -1 : 1);
  const mono = opts.mono;
  if (l.kind === 'image') {
    const src = await processedImage(l, l.w * ppi);
    const mk = l.image.mask && l.image.mask !== 'none' ? maskPath(l.image.mask, l.w, l.h) : '';
    if (mk) c.clip(new Path2D(mk));
    if (src) {
      if (mono) { // finish mask: the picture's shape, filled solid
        const t = document.createElement('canvas'); t.width = Math.max(1, Math.round(l.w * ppi)); t.height = Math.max(1, Math.round(l.h * ppi));
        const tc = t.getContext('2d')!; tc.drawImage(src, 0, 0, t.width, t.height); tc.globalCompositeOperation = 'source-in'; tc.fillStyle = mono; tc.fillRect(0, 0, t.width, t.height);
        c.drawImage(t, -l.w / 2, -l.h / 2, l.w, l.h);
      } else c.drawImage(src, -l.w / 2, -l.h / 2, l.w, l.h);
    }
  } else if (l.kind === 'path') {
    const p = l.path, ps = pathFor(l);
    if (p.bg && !mono) { c.fillStyle = p.bg; c.fillRect(-l.w / 2, -l.h / 2, l.w, l.h); }
    if (p.mode === 'fill') { c.fillStyle = mono ?? p.color; ps.forEach(x => c.fill(x, 'evenodd')); }
    else { c.strokeStyle = mono ?? p.color; c.lineWidth = p.sw * (l.w / p.vbW); c.lineCap = 'round'; c.lineJoin = 'round'; ps.forEach(x => c.stroke(x)); }
  } else if (l.kind === 'shape') {
    const s = l.shape;
    const fill = mono ?? s.fill, stroke = mono ?? s.stroke;
    let p: Path2D;
    if (s.shape === 'circle') { p = new Path2D(); p.ellipse(0, 0, l.w / 2, l.h / 2, 0, 0, Math.PI * 2); }
    else if (s.shape === 'rect') { p = new Path2D(); p.rect(-l.w / 2, -l.h / 2, l.w, l.h); }
    else if (s.shape === 'rounded') { p = new Path2D(); p.roundRect(-l.w / 2, -l.h / 2, l.w, l.h, Math.min(l.w, l.h) * 0.18); }
    else if (s.shape === 'line') { p = new Path2D(); p.moveTo(-l.w / 2, 0); p.lineTo(l.w / 2, 0); }
    else p = new Path2D(shapePath(s.shape, l.w, l.h));
    if (s.shape === 'line') { c.lineWidth = Math.max(s.strokeW, 0.02); c.strokeStyle = stroke; c.lineCap = 'round'; c.stroke(p); }
    else { if (s.fill !== 'none') { c.fillStyle = fill; c.fill(p); } if (s.strokeW > 0) { c.lineWidth = s.strokeW; c.strokeStyle = stroke; c.stroke(p); } }
  } else {
    const t = l.text, lay = layoutText(t), k = t.size / MPX;
    c.scale(k, k);
    c.font = cssFont(t, MPX);
    c.lineJoin = 'round';
    const spPx = ((t.spacing / 100) * t.size) / k;
    const setSp = (v: number) => { try { (c as unknown as { letterSpacing: string }).letterSpacing = `${v}px`; } catch { /* older browsers */ } };
    if (t.shadow && !mono) { c.shadowColor = t.shadow.color; c.shadowBlur = (t.shadow.blur * ppi) ; c.shadowOffsetX = t.shadow.x * ppi; c.shadowOffsetY = t.shadow.y * ppi; }
    const paint = (txt: string, x: number, y: number) => {
      if (t.stroke && t.stroke.w > 0) { c.strokeStyle = mono ?? t.stroke.color; c.lineWidth = (t.stroke.w * 2) / k; c.strokeText(txt, x, y); c.shadowColor = 'transparent'; }
      c.fillStyle = mono ?? t.color; c.fillText(txt, x, y);
    };
    if (lay.curved) {
      c.textAlign = 'center'; setSp(0);
      for (const ch of lay.chars) { c.save(); c.translate(ch.x / k, ch.y / k); c.rotate((ch.rot * Math.PI) / 180); paint(ch.ch, 0, 0); c.restore(); }
    } else {
      c.textAlign = 'left'; setSp(spPx);
      lay.lines.forEach(ln => {
        paint(ln.text, ln.x / k, ln.y / k);
        if (t.underline) { c.shadowColor = 'transparent'; c.fillStyle = mono ?? t.color; c.fillRect(ln.x / k, (ln.y + t.size * 0.1) / k, ln.width / k, (t.size * 0.06) / k); }
      });
    }
  }
  c.restore();
}

/** Draws one side (background, pattern, layers) onto a canvas at `ppi` pixels per inch. `bleed` adds extra inches around. */
export async function renderSide(side: StudioSide, sd: SideDesign, ppi: number, opts: { bleed?: number; transparent?: boolean; stock?: string } = {}): Promise<HTMLCanvasElement> {
  const { w, h } = sideDims(side), b = opts.bleed ?? 0;
  const cv = document.createElement('canvas');
  cv.width = Math.round((w + 2 * b) * ppi); cv.height = Math.round((h + 2 * b) * ppi);
  const c = cv.getContext('2d')!;
  c.scale(ppi, ppi); c.translate(b, b);
  if (!opts.transparent) {
    const st = stockOf(opts.stock);
    c.fillStyle = isPrinted(sd.bg) ? sd.bg : st.color; c.fillRect(-b, -b, w + 2 * b, h + 2 * b);
    if (!isPrinted(sd.bg) && st.grain && opts.stock) { const pt = c.createPattern(patternTile(st.grain, patternSize(st.grain) * ppi), 'repeat'); if (pt) { pt.setTransform(new DOMMatrix().scale(1 / ppi)); c.fillStyle = pt; c.fillRect(-b, -b, w + 2 * b, h + 2 * b); } }
  }
  if (sd.pattern && sd.pattern.kind !== 'none' && !opts.transparent) {
    const tile = patternTile(sd.pattern, patternSize(sd.pattern) * ppi), pat = c.createPattern(tile, 'repeat');
    if (pat) { pat.setTransform(new DOMMatrix().scale(1 / ppi)); c.fillStyle = pat; c.fillRect(-b, -b, w + 2 * b, h + 2 * b); }
  }
  for (const l of sd.layers) if (!l.hidden) await drawLayer(c, l, ppi);
  return cv;
}

/** A black-and-white mask of the layers that carry `finish` on this side (for 3D foil/UV and production files). */
export async function renderFinishMask(side: StudioSide, sd: SideDesign, ppi: number, finish: Finish | Finish[]): Promise<HTMLCanvasElement | null> {
  const want = Array.isArray(finish) ? finish : [finish];
  const ls = sd.layers.filter(l => !l.hidden && l.finish && want.includes(l.finish));
  if (!ls.length) return null;
  const { w, h } = sideDims(side), cv = document.createElement('canvas');
  cv.width = Math.round(w * ppi); cv.height = Math.round(h * ppi);
  const c = cv.getContext('2d')!; c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height); c.scale(ppi, ppi);
  for (const l of ls) await drawLayer(c, { ...l, opacity: 1 }, ppi, { mono: '#FFFFFF' });
  return cv;
}

export const canvasBlob = (cv: HTMLCanvasElement, type = 'image/png', q?: number) => new Promise<Blob>((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('Could not create the picture'))), type, q));
