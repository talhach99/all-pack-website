/* Design Studio engine: the design model, text measuring and drawing a side to a picture (proofs).
   All positions and sizes are in inches; the editor draws with 100 units per inch. */
import type { StudioProduct, StudioSide } from '@/data/studio';

export const U = 100; // SVG units per inch

export type ImageProps = { src: string; name: string; origW: number; origH: number };
export type TextProps = { text: string; font: string; size: number; color: string; bold: boolean; italic: boolean; align: 'left' | 'center' | 'right'; spacing: number; curve: number };
export type ShapeKind = 'rect' | 'rounded' | 'circle' | 'triangle' | 'star' | 'line';
export type ShapeProps = { shape: ShapeKind; fill: string; stroke: string; strokeW: number };
type Base = { id: string; x: number; y: number; w: number; h: number; rot: number; opacity: number; hidden?: boolean; locked?: boolean; flipX?: boolean };
export type Layer = (Base & { kind: 'image'; image: ImageProps }) | (Base & { kind: 'text'; text: TextProps }) | (Base & { kind: 'shape'; shape: ShapeProps });
export type SideDesign = { bg: string; layers: Layer[] };
export type Design = Record<string, SideDesign>;
export type Options = { size: string; material: string; method: string; qty: string };

export const uid = () => Math.random().toString(36).slice(2, 10);
export const num = (v: string | number, d = 1) => { const n = parseFloat(String(v)); return Number.isFinite(n) && n > 0 ? n : d; };
export const sideDims = (s: StudioSide) => ({ w: num(s.w, 4), h: num(s.h, 4) });
export const safeInset = (w: number, h: number) => Math.min(0.25, Math.min(w, h) * 0.06);
export const emptyDesign = (p: StudioProduct): Design => Object.fromEntries(p.sides.map(s => [s.name, { bg: '#FFFFFF', layers: [] }]));
export const visibleProducts = (list: StudioProduct[]) => list.filter(p => !p.hidden && p.sides?.length);

/* ---------- text ---------- */
let mctx: CanvasRenderingContext2D | null = null;
const ctx2d = () => (mctx ??= typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null);
export const cssFont = (t: TextProps, px: number) => `${t.italic ? 'italic ' : ''}${t.bold ? 700 : 400} ${px}px "${t.font}", sans-serif`;
const MPX = 200; // measure at 200px, then scale

export type CharPos = { ch: string; x: number; y: number; rot: number };
export type TextLayout =
  | { curved: false; lines: { text: string; width: number }[]; lineH: number; w: number; h: number; ascent: number }
  | { curved: true; chars: CharPos[]; w: number; h: number };

/** Lays text out in inches around the layer centre. Straight text: lines; curved text: one glyph at a time on an arc. */
export function layoutText(t: TextProps): TextLayout {
  const c = ctx2d(), size = t.size, k = size / MPX, sp = (t.spacing / 100) * size;
  const measure = (s: string) => {
    if (!c) return s.length * size * 0.55;
    c.font = cssFont(t, MPX);
    return c.measureText(s).width * k + Math.max(0, s.length - 1) * sp;
  };
  const raw = t.text || ' ';
  if (!t.curve) {
    const lines = raw.split('\n').map(text => ({ text, width: measure(text) }));
    const lineH = size * 1.2;
    return { curved: false, lines, lineH, w: Math.max(size * 0.5, ...lines.map(l => l.width)), h: lineH * lines.length, ascent: size * 0.8 };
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
  return { curved: true, chars, w, h: sag + glyph * 1.4 };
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

/* ---------- print checks ---------- */
export type Check = { level: 'ok' | 'warn'; text: string; side?: string; layer?: string };
export const dpiOf = (l: Layer) => (l.kind === 'image' ? Math.round(Math.min(l.image.origW / l.w, l.image.origH / l.h)) : 0);

export function checkDesign(p: StudioProduct, d: Design): Check[] {
  const out: Check[] = [];
  let any = false;
  for (const s of p.sides) {
    const sd = d[s.name]; if (!sd) continue;
    const { w, h } = sideDims(s), m = safeInset(w, h);
    for (const l of sd.layers) {
      if (l.hidden) continue;
      any = true;
      const name = l.kind === 'text' ? `“${l.text.text.slice(0, 18)}”` : l.kind === 'image' ? 'An image' : 'A shape';
      if (l.kind === 'image') { const dpi = dpiOf(l); if (dpi < 150) out.push({ level: 'warn', side: s.name, layer: l.id, text: `${s.name}: image may print blurry (${dpi} DPI). Use a larger file or make it smaller.` }); }
      const rad = (l.rot * Math.PI) / 180, bw = Math.abs(l.w * Math.cos(rad)) + Math.abs(l.h * Math.sin(rad)), bh = Math.abs(l.w * Math.sin(rad)) + Math.abs(l.h * Math.cos(rad));
      const bleedOk = l.kind === 'shape' && (l.x - bw / 2 <= 0 || l.x + bw / 2 >= w); // backgrounds may run to the edge
      if (!bleedOk && (l.x - bw / 2 < m - 0.01 || l.y - bh / 2 < m - 0.01 || l.x + bw / 2 > w - m + 0.01 || l.y + bh / 2 > h - m + 0.01))
        out.push({ level: 'warn', side: s.name, layer: l.id, text: `${s.name}: ${name} is outside the safe area and may be trimmed.` });
    }
  }
  if (!any) out.push({ level: 'warn', text: 'Your design is empty. Add a logo, text or shape, or ask our designers to help.' });
  else if (!out.length) out.push({ level: 'ok', text: 'Print-ready: no issues found.' });
  return out;
}

/* ---------- drawing a side to a picture ---------- */
const imgCache = new Map<string, Promise<HTMLImageElement>>();
export function loadImage(src: string): Promise<HTMLImageElement> {
  if (!imgCache.has(src)) imgCache.set(src, new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }));
  return imgCache.get(src)!;
}

export async function ensureFonts(d: Design) {
  if (typeof document === 'undefined' || !document.fonts) return;
  const want = new Set<string>();
  for (const sd of Object.values(d)) for (const l of sd.layers) if (l.kind === 'text') want.add(cssFont(l.text, 40));
  await Promise.all([...want].map(f => document.fonts.load(f).catch(() => null)));
}

/** Draws one side (background + layers) onto a canvas at `ppi` pixels per inch. */
export async function renderSide(side: StudioSide, sd: SideDesign, ppi: number): Promise<HTMLCanvasElement> {
  const { w, h } = sideDims(side);
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * ppi); cv.height = Math.round(h * ppi);
  const c = cv.getContext('2d')!;
  c.scale(ppi, ppi);
  c.fillStyle = sd.bg || '#FFFFFF'; c.fillRect(0, 0, w, h);
  for (const l of sd.layers) {
    if (l.hidden) continue;
    c.save();
    c.globalAlpha = l.opacity ?? 1;
    c.translate(l.x, l.y); c.rotate((l.rot * Math.PI) / 180);
    if (l.flipX) c.scale(-1, 1);
    if (l.kind === 'image') {
      try { const img = await loadImage(l.image.src); c.drawImage(img, -l.w / 2, -l.h / 2, l.w, l.h); } catch { /* skip missing picture */ }
    } else if (l.kind === 'shape') {
      const s = l.shape;
      c.beginPath();
      if (s.shape === 'circle') c.ellipse(0, 0, l.w / 2, l.h / 2, 0, 0, Math.PI * 2);
      else if (s.shape === 'rect') c.rect(-l.w / 2, -l.h / 2, l.w, l.h);
      else if (s.shape === 'rounded') c.roundRect(-l.w / 2, -l.h / 2, l.w, l.h, Math.min(l.w, l.h) * 0.18);
      else if (s.shape === 'line') { c.moveTo(-l.w / 2, 0); c.lineTo(l.w / 2, 0); }
      else { const p = new Path2D(shapePath(s.shape, l.w, l.h)); if (s.fill !== 'none') { c.fillStyle = s.fill; c.fill(p); } if (s.strokeW > 0) { c.lineWidth = s.strokeW; c.strokeStyle = s.stroke; c.stroke(p); } c.restore(); continue; }
      if (s.shape === 'line') { c.lineWidth = Math.max(s.strokeW, 0.02); c.strokeStyle = s.stroke; c.lineCap = 'round'; c.stroke(); }
      else { if (s.fill !== 'none') { c.fillStyle = s.fill; c.fill(); } if (s.strokeW > 0) { c.lineWidth = s.strokeW; c.strokeStyle = s.stroke; c.stroke(); } }
    } else {
      const t = l.text, lay = layoutText(t), k = t.size / MPX;
      c.fillStyle = t.color;
      c.scale(k, k);
      c.font = cssFont(t, MPX);
      const spPx = ((t.spacing / 100) * t.size) / k;
      try { (c as unknown as { letterSpacing: string }).letterSpacing = `${spPx}px`; } catch { /* older browsers */ }
      if (lay.curved) {
        c.textAlign = 'center'; c.textBaseline = 'alphabetic';
        try { (c as unknown as { letterSpacing: string }).letterSpacing = '0px'; } catch { /* */ }
        for (const ch of lay.chars) { c.save(); c.translate(ch.x / k, ch.y / k); c.rotate((ch.rot * Math.PI) / 180); c.fillText(ch.ch, 0, 0); c.restore(); }
      } else {
        c.textBaseline = 'alphabetic';
        lay.lines.forEach((ln, i) => {
          const y = -lay.h / 2 + i * lay.lineH + (lay.lineH - t.size) / 2 + lay.ascent;
          const x = t.align === 'left' ? -lay.w / 2 : t.align === 'right' ? lay.w / 2 - ln.width : -ln.width / 2;
          c.textAlign = 'left';
          c.fillText(ln.text, x / k, y / k);
        });
      }
    }
    c.restore();
  }
  return cv;
}

export const canvasBlob = (cv: HTMLCanvasElement, type = 'image/png', q?: number) => new Promise<Blob>((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('Could not create the picture'))), type, q));
