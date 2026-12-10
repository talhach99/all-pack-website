/* Flat cut-and-fold layouts (dielines) for each construction, in inches. Panels that carry artwork name the
   design side they show and how it is turned. Cut and fold lines are worked out from where panels touch. */
import type { StudioProduct, StudioSide, Dims } from '@/data/studio';
import { sizeDims } from '@/data/studio';
import { sideDims } from './engine';

export type Panel = { x: number; y: number; w: number; h: number; side?: string; rot?: 0 | 90 | 180 | 270; half?: 'top' | 'bottom'; label?: string };
export type Seg = { x1: number; y1: number; x2: number; y2: number };
export type Dieline = { panels: Panel[]; cuts: Seg[]; folds: Seg[]; width: number; height: number; note: string };

const P = (x: number, y: number, w: number, h: number, o: Partial<Panel> = {}): Panel => ({ x, y, w, h, ...o });

function byFace(sides: StudioSide[], f: string, re?: RegExp) { return (sides.find(s => s.face === f) ?? (re ? sides.find(s => re.test(s.name)) : undefined))?.name; }

/** Panel layout for one construction. */
function layout(style: string, d: Dims, sides: StudioSide[]): { panels: Panel[]; note: string } {
  const { l: L, w: W, h: H } = d;
  const top = byFace(sides, 'top'), front = byFace(sides, 'front'), back = byFace(sides, 'back'), left = byFace(sides, 'left'), right = byFace(sides, 'right');
  if (style === 'tuck') { // reverse tuck end carton
    const g = Math.min(0.6, W * 0.4), tf = W, df = W * 0.55;
    const x0 = g, y0 = tf + 0.5;
    return { note: 'Reverse tuck end carton. Glue flap on the left.', panels: [
      P(0, y0 + H * 0.06, g, H * 0.88, { label: 'Glue' }),
      P(x0, y0, L, H, { side: back, label: 'Back' }), P(x0 + L, y0, W, H, { side: left, label: 'Left' }), P(x0 + L + W, y0, L, H, { side: front, label: 'Front' }), P(x0 + 2 * L + W, y0, W, H, { side: right, label: 'Right' }),
      P(x0 + L + W, y0 - W, L, W, { side: top, label: 'Top' }), P(x0 + L + W, y0 - W - 0.5, L, 0.5, { label: 'Tuck' }),
      P(x0 + L, y0 - df, W, df, { label: 'Dust flap' }), P(x0 + 2 * L + W, y0 - df, W, df, { label: 'Dust flap' }),
      P(x0, y0 + H, L, W, { label: 'Bottom' }), P(x0, y0 + H + W, L, 0.5, { label: 'Tuck' }),
      P(x0 + L, y0 + H, W, df, { label: 'Dust flap' }), P(x0 + 2 * L + W, y0 + H, W, df, { label: 'Dust flap' }),
    ] };
  }
  if (style === 'rsc') { // regular slotted carton
    const g = Math.min(1.25, H * 0.3), f = W / 2;
    return { note: 'Regular slotted carton. Glue/tape flap on the right. The top design is split across the top flaps.', panels: [
      P(0, f, L, H, { side: front, label: 'Front' }), P(L, f, W, H, { side: right, label: 'Right' }), P(L + W, f, L, H, { side: back, label: 'Back' }), P(2 * L + W, f, W, H, { side: left, label: 'Left' }), P(2 * L + 2 * W, f + H * 0.05, g, H * 0.9, { label: 'Glue' }),
      P(0, 0, L, f, { side: top, half: 'bottom', label: 'Top flap' }), P(L, 0, W, f, { label: 'Flap' }), P(L + W, 0, L, f, { side: top, half: 'top', rot: 180, label: 'Top flap' }), P(2 * L + W, 0, W, f, { label: 'Flap' }),
      P(0, f + H, L, f, { label: 'Bottom flap' }), P(L, f + H, W, f, { label: 'Flap' }), P(L + W, f + H, L, f, { label: 'Bottom flap' }), P(2 * L + W, f + H, W, f, { label: 'Flap' }),
    ] };
  }
  if (style === 'rigid') { // wrap for the lid (top in the middle, walls around, turn-in margin)
    const t = 0.6;
    return { note: 'Wrap for the rigid box lid: top panel in the centre, walls around it, 0.6 in turn-in on every edge.', panels: [
      P(H + t, H + t, L, W, { side: top, label: 'Lid top' }),
      P(H + t, t, L, H, { side: back, rot: 180, label: 'Back wall' }), P(H + t, H + t + W, L, H, { side: front, label: 'Front wall' }),
      P(t, H + t, H, W, { side: left, rot: 90, label: 'Left wall' }), P(H + t + L, H + t, H, W, { side: right, rot: 270, label: 'Right wall' }),
      P(H + t, 0, L, t, { label: 'Turn-in' }), P(H + t, 2 * H + t + W, L, t, { label: 'Turn-in' }), P(0, H + t, t, W, { label: 'Turn-in' }), P(2 * H + t + L, H + t, t, W, { label: 'Turn-in' }),
    ] };
  }
  if (style === 'bag') {
    const g = 0.75, band = 1.5, bot = W * 0.6 + 0.5;
    const fr = byFace(sides, 'front', /front/i), bk = byFace(sides, 'back', /back/i), lg = byFace(sides, 'left', /left|gusset/i), rg = byFace(sides, 'right', /right/i) ?? lg;
    return { note: 'Paper bag: front, gusset, back, gusset and glue strip; 1.5 in turn-over at the top and a folded bottom.', panels: [
      P(0, band, L, H, { side: fr, label: 'Front' }), P(L, band, W, H, { side: rg, label: 'Gusset' }), P(L + W, band, L, H, { side: bk, label: 'Back' }), P(2 * L + W, band, W, H, { side: lg, label: 'Gusset' }), P(2 * L + 2 * W, band, g, H + bot, { label: 'Glue' }),
      P(0, 0, L, band, { label: 'Turn-over' }), P(L, 0, W, band, { label: 'Turn-over' }), P(L + W, 0, L, band, { label: 'Turn-over' }), P(2 * L + W, 0, W, band, { label: 'Turn-over' }),
      P(0, band + H, L, bot, { label: 'Bottom' }), P(L, band + H, W, bot, { label: 'Bottom' }), P(L + W, band + H, L, bot, { label: 'Bottom' }), P(2 * L + W, band + H, W, bot, { label: 'Bottom' }),
    ] };
  }
  // mailer / tray: base in the middle, walls around, lid and front tuck above the back wall
  const tk = H * 0.9, df = H * 0.85;
  const bx = W + 0.1, by = tk + W + H; // base position (lid and tuck above)
  return { note: 'Roll-end mailer: base in the centre, lid hinged on the back wall, tuck flap at the front. Inside print is on the second page.', panels: [
    P(bx, by, L, W, { label: 'Base (inside)' }),
    P(bx, by + W, L, H, { side: front, rot: 180, label: 'Front' }),
    P(bx, by - H, L, H, { side: back, label: 'Back' }),
    P(bx, by - H - W, L, W, { side: top, rot: 180, label: 'Lid' }),
    P(bx, 0, L, tk, { label: 'Front tuck' }),
    // The sheet is printed face up, so the panel left of the base is the box's right side (and vice versa).
    P(bx - H, by, H, W, { side: right, rot: 270, label: 'Right' }), P(bx + L, by, H, W, { side: left, rot: 90, label: 'Left' }),
    P(bx - df, by - H - W, df, W, { label: 'Lid flap' }), P(bx + L, by - H - W, df, W, { label: 'Lid flap' }),
  ] };
}

/** Works out cut lines (outer edges) and fold lines (shared edges) from the panels. */
function edges(panels: Panel[]): { cuts: Seg[]; folds: Seg[] } {
  const cuts: Seg[] = [], folds: Seg[] = [];
  const key = (v: number) => Math.round(v * 1000) / 1000;
  const run = (horizontal: boolean) => {
    const lines = new Map<number, [number, number][]>();
    for (const p of panels) {
      const a = horizontal ? [p.y, p.y + p.h] : [p.x, p.x + p.w], s = horizontal ? [p.x, p.x + p.w] : [p.y, p.y + p.h];
      for (const c of a) { const k = key(c); if (!lines.has(k)) lines.set(k, []); lines.get(k)!.push([s[0], s[1]]); }
    }
    for (const [c, iv] of lines) {
      const pts = [...new Set(iv.flat().map(key))].sort((x, y) => x - y);
      for (let i = 0; i < pts.length - 1; i++) {
        const m = (pts[i] + pts[i + 1]) / 2, n = iv.filter(([a, b]) => a <= m && b >= m).length;
        if (!n) continue;
        const seg = horizontal ? { x1: pts[i], y1: c, x2: pts[i + 1], y2: c } : { x1: c, y1: pts[i], x2: c, y2: pts[i + 1] };
        (n >= 2 ? folds : cuts).push(seg);
      }
    }
  };
  run(true); run(false);
  return { cuts, folds };
}

export function dielineFor(p: StudioProduct, size: string, custom: { l: string; w: string; h: string } | undefined, sides: StudioSide[]): Dieline {
  const st = p.style || 'flat';
  const d = sizeDims(p, size, custom);
  if (st === 'flat' || st === 'apparel' || !d) {
    let x = 0; const gap = 0.75, panels: Panel[] = [];
    for (const s of sides) { const { w, h } = sideDims(s); panels.push(P(x, 0, w, h, { side: s.name, label: s.name })); x += w + gap; }
    const all = panels.flatMap(pp => edges([pp]).cuts);
    return { panels, cuts: all, folds: [], width: x - gap, height: Math.max(...panels.map(pp => pp.h)), note: st === 'apparel' ? 'Print areas for apparel transfers, shown at actual size.' : 'Each side at its trimmed size with bleed.' };
  }
  const { panels, note } = layout(st, d, sides);
  const { cuts, folds } = edges(panels);
  return { panels, cuts, folds, width: Math.max(...panels.map(q => q.x + q.w)), height: Math.max(...panels.map(q => q.y + q.h)), note };
}
