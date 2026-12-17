'use client';
import { GARMENT_BOUNDS, isDark, shapeStyle, type Garment } from './garments';
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

/** Prefix for SVG ids so several pictures of the same design on one page never share ids. */
const NS = createContext('e');
import { U, layoutText, shapePath, maskPath, safeInset, adjustMatrix, matrixValues, boxOf, unionBox, patternTile, patternSize, shownText, stockOf, isPrinted, type Layer, type SideDesign, type Pattern, type Box } from './engine';

const FOIL: Record<string, [string, string, string]> = { gold: ['#8C6B1F', '#F3D98B', '#A27C2A'], silver: ['#7D8590', '#F4F6F8', '#9AA1AB'], rosegold: ['#9C5B4E', '#F6C9B9', '#B47566'] };

/** Shared <defs> for metallic finishes. */
export function FinishDefs() {
  return (
    <defs>
      {Object.entries(FOIL).map(([k, [a, b, c]]) => (
        <linearGradient key={k} id={`foil-${k}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset=".45" stopColor={b} /><stop offset=".6" stopColor={c} /><stop offset="1" stopColor={b} /></linearGradient>
      ))}
      <linearGradient id="foil-spotuv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <filter id="to-white" colorInterpolationFilters="sRGB"><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0" /></filter>
      <filter id="emboss" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="-1.5" dy="-1.5" stdDeviation=".6" floodColor="#fff" floodOpacity=".9" /><feDropShadow dx="1.8" dy="1.8" stdDeviation="1" floodColor="#000" floodOpacity=".28" /></filter>
    </defs>
  );
}

function Body({ l }: { l: Layer }) {
  const ns = useContext(NS);
  const W = l.w * U, H = l.h * U;
  if (l.kind === 'image') {
    const im = l.image, c = im.crop ?? { x: 0, y: 0, w: 1, h: 1 }, m = adjustMatrix(im.adjust);
    const fw = W / c.w, fh = H / c.h; // full picture size so the crop window shows the right part
    const mk = im.mask && im.mask !== 'none' ? maskPath(im.mask, W, H) : '';
    return (
      <>
        {(m || mk) && <defs>
          {m && <filter id={`f-${ns}${l.id}`} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={matrixValues(m)} /></filter>}
          {mk && <clipPath id={`m-${ns}${l.id}`}><path d={mk} /></clipPath>}
        </defs>}
        <g clipPath={mk ? `url(#m-${ns}${l.id})` : undefined}>
          <svg x={-W / 2} y={-H / 2} width={W} height={H} viewBox={`${c.x * fw} ${c.y * fh} ${W} ${H}`} preserveAspectRatio="none" overflow="hidden">
            <image href={im.src} width={fw} height={fh} preserveAspectRatio="none" filter={m ? `url(#f-${ns}${l.id})` : undefined} />
          </svg>
        </g>
      </>
    );
  }
  if (l.kind === 'path') {
    const p = l.path;
    return (
      <g transform={`translate(${-W / 2} ${-H / 2}) scale(${W / p.vbW} ${H / p.vbH})`}>
        {p.bg && <rect width={p.vbW} height={p.vbH} fill={p.bg} />}
        {p.paths.map((d, i) => p.mode === 'fill' ? <path key={i} d={d} fill={p.color} fillRule="evenodd" /> : <path key={i} d={d} fill="none" stroke={p.color} strokeWidth={p.sw} strokeLinecap="round" strokeLinejoin="round" />)}
      </g>
    );
  }
  if (l.kind === 'shape') {
    const s = l.shape, common = { fill: s.fill, stroke: s.strokeW > 0 ? s.stroke : 'none', strokeWidth: s.strokeW * U };
    if (s.shape === 'circle') return <ellipse cx={0} cy={0} rx={W / 2} ry={H / 2} {...common} />;
    if (s.shape === 'rect' || s.shape === 'rounded') return <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={s.shape === 'rounded' ? Math.min(W, H) * 0.18 : 0} {...common} />;
    if (s.shape === 'line') return <line x1={-W / 2} y1={0} x2={W / 2} y2={0} stroke={s.stroke} strokeWidth={Math.max(s.strokeW, 0.02) * U} strokeLinecap="round" />;
    return <path d={shapePath(s.shape, W, H)} {...common} />;
  }
  const t = l.text, lay = layoutText(t);
  const font = { fontFamily: `"${t.font}", sans-serif`, fontWeight: t.bold ? 700 : 400, fontStyle: t.italic ? 'italic' : 'normal', whiteSpace: 'pre' as const };
  const stroke = t.stroke && t.stroke.w > 0 ? { stroke: t.stroke.color, strokeWidth: t.stroke.w * 2 * U, strokeLinejoin: 'round' as const, paintOrder: 'stroke' } : {};
  return (
    <>
      {t.shadow && <defs><filter id={`s-${ns}${l.id}`} x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx={t.shadow.x * U} dy={t.shadow.y * U} stdDeviation={t.shadow.blur * U / 2} floodColor={t.shadow.color} /></filter></defs>}
      <g fill={t.color} style={font} fontSize={t.size * U} filter={t.shadow ? `url(#s-${ns}${l.id})` : undefined} {...stroke}>
        {lay.curved
          ? lay.chars.map((c, i) => <text key={i} x={0} y={0} textAnchor="middle" transform={`translate(${c.x * U} ${c.y * U}) rotate(${c.rot})`}>{c.ch}</text>)
          : lay.lines.map((ln, i) => (
            <g key={i}>
              <text x={ln.x * U} y={ln.y * U} letterSpacing={(t.spacing / 100) * t.size * U}>{ln.text}</text>
              {t.underline && <rect x={ln.x * U} y={(ln.y + t.size * 0.1) * U} width={ln.width * U} height={t.size * 0.06 * U} stroke="none" />}
            </g>
          ))}
      </g>
    </>
  );
}

/** Draws one layer in SVG units (100 per inch), centred on the layer position, with its finish effect. */
export function LayerShape({ l, ghost }: { l: Layer; ghost?: boolean }) {
  const ns = useContext(NS);
  const tf = `translate(${l.x * U} ${l.y * U}) rotate(${l.rot})${l.flipX || l.flipY ? ` scale(${l.flipX ? -1 : 1} ${l.flipY ? -1 : 1})` : ''}`;
  const f = l.finish && l.finish !== 'none' ? l.finish : null;
  const W = l.w * U, H = l.h * U;
  return (
    <g transform={tf} opacity={ghost ? 0 : l.opacity} filter={f === 'emboss' ? 'url(#emboss)' : undefined}>
      {f && f !== 'emboss' ? (
        <>
          {f === 'spotuv' && <Body l={l} />}
          <defs><mask id={`fm-${ns}${l.id}`} maskUnits="userSpaceOnUse" x={-W} y={-H} width={W * 2} height={H * 2}><g filter="url(#to-white)"><Body l={l} /></g></mask></defs>
          <rect x={-W / 2} y={-H / 2} width={W} height={H} fill={`url(#foil-${f})`} mask={`url(#fm-${ns}${l.id})`} />
        </>
      ) : <Body l={l} />}
    </g>
  );
}

function usePattern(p?: Pattern) {
  return useMemo(() => (p && p.kind !== 'none' && typeof document !== 'undefined' ? patternTile(p, 160).toDataURL() : ''), [p]);
}
function Background({ w, h, sd, id, stock }: { w: number; h: number; sd: SideDesign; id: string; stock?: string }) {
  const tile = usePattern(sd.pattern), ts = sd.pattern ? patternSize(sd.pattern) * U : 0;
  const st = stockOf(stock), printed = isPrinted(sd.bg), grain = usePattern(!printed && sd.bg !== 'transparent' ? st.grain ?? undefined : undefined), gs = st.grain ? patternSize(st.grain) * U : 0;
  return (
    <>
      {sd.bg !== 'transparent' && <rect width={w * U} height={h * U} fill={printed ? sd.bg : st.color} />}
      {grain && <><defs><pattern id={`g-${id}`} width={gs} height={gs} patternUnits="userSpaceOnUse"><image href={grain} width={gs} height={gs} /></pattern></defs><rect width={w * U} height={h * U} fill={`url(#g-${id})`} pointerEvents="none" /></>}
      {tile && <><defs><pattern id={`p-${id}`} width={ts} height={ts} patternUnits="userSpaceOnUse"><image href={tile} width={ts} height={ts} /></pattern></defs><rect width={w * U} height={h * U} fill={`url(#p-${id})`} pointerEvents="none" /></>}
    </>
  );
}

/** A finished side, for thumbnails and the preview step. */
export function SideView({ w, h, sd, className, style, stock, x, y, width, height, stretch }: { w: number; h: number; sd: SideDesign; className?: string; style?: React.CSSProperties; stock?: string; x?: number; y?: number; width?: number; height?: number; stretch?: boolean }) {
  const id = useRef(`c${Math.random().toString(36).slice(2, 8)}`).current;
  return (
    <NS.Provider value={id}>
      <svg viewBox={`0 0 ${w * U} ${h * U}`} className={className} style={style} x={x} y={y} width={width} height={height} preserveAspectRatio={stretch ? 'none' : 'xMidYMid meet'}>
        <FinishDefs />
        <defs><clipPath id={id}><rect width={w * U} height={h * U} /></clipPath></defs>
        <g clipPath={`url(#${id})`}><Background w={w} h={h} sd={sd} id={id} stock={stock} />{sd.layers.filter(l => !l.hidden).map(l => <LayerShape key={l.id} l={l} />)}</g>
      </svg>
    </NS.Provider>
  );
}

type Drag =
  | { mode: 'move'; start: { x: number; y: number }; orig: Layer[]; moved: boolean }
  | { mode: 'resize'; handle: string; orig: Layer[]; box: Box }
  | { mode: 'rotate'; orig: Layer }
  | { mode: 'marquee'; start: { x: number; y: number }; cur: { x: number; y: number }; additive: boolean };

const HANDLES: [string, number, number][] = [['nw', -1, -1], ['ne', 1, -1], ['sw', -1, 1], ['se', 1, 1], ['n', 0, -1], ['s', 0, 1], ['e', 1, 0], ['w', -1, 0]];

export type CanvasProps = {
  /** Box styles show the panel as the face of a box, with its edge below. */
  depth?: boolean;
  stock?: string; garment?: Garment | null; onUploadClick?: () => void; onDropFiles?: (f: FileList) => void; emptyHint?: React.ReactNode;
  w: number; h: number; sd: SideDesign; sel: string[]; zoom: number; setZoom: (z: number) => void; guides: boolean; grid: boolean; rulers: boolean; editing: string | null;
  onSelect: (ids: string[]) => void; onChange: (ls: Layer[]) => void; onCommit: () => void;
  onEdit: (id: string) => void; onEditText: (id: string, text: string) => void; onEditDone: () => void; onContext: (x: number, y: number, id: string | null) => void;
};

/** The editable panel: click to select (Shift for more), drag to move, corners to resize, top knob to rotate, drag on empty space to select an area. */
const dim = (v: number) => `${+v.toFixed(2)} in · ${+(v * 2.54).toFixed(1)} cm`;

export function Canvas({ depth, stock, garment, onUploadClick, onDropFiles, emptyHint, w, h, sd, sel, zoom, setZoom, guides, grid, rulers, editing, onSelect, onChange, onCommit, onEdit, onEditText, onEditDone, onContext }: CanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null), boxRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [snaps, setSnaps] = useState<{ v: number[]; h: number[] }>({ v: [], h: [] });
  const [fit, setFit] = useState({ cw: 600, ch: 450 });
  const m = Math.max(w, h) * 0.09 * U; // margin around the panel for handles and rulers
  // Apparel: the garment is drawn around the print area, scaled so the print area keeps its real size.
  const gs = garment ? (w * U) / garment.box.w : 0, gx = garment ? -garment.box.x * gs : 0, gy = garment ? -garment.box.y * gs : 0;
  const vb = garment
    ? (() => { const pad = 8 * gs, x0 = Math.min(-m, gx - pad), y0 = Math.min(-m, gy - pad), x1 = Math.max(w * U + m, gx + GARMENT_BOUNDS.w * gs + pad), y1 = Math.max(h * U + m, gy + GARMENT_BOUNDS.h * gs + pad); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; })()
    : { x: -m, y: -m, w: w * U + 2 * m, h: h * U + 2 * m };
  const fabric = stockOf(stock).color, dark = isDark(fabric);
  // The face's visible edge: a darker strip of the same material under the panel, like the box seen straight on.
  const dep = depth ? Math.min(Math.min(w, h) * 0.055, 0.45) * U : 0;
  const edge = (() => { const base = isPrinted(sd.bg) && /^#[0-9a-f]{6}$/i.test(sd.bg) ? sd.bg : fabric, n = parseInt(base.slice(1), 16), k = isDark(base) ? 0.7 : 0.86; return `rgb(${Math.round((n >> 16) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round((n & 255) * k)})`; })();

  useLayoutEffect(() => {
    const el = boxRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setFit({ cw: el.clientWidth, ch: el.clientHeight }));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const base = Math.min(fit.cw / vb.w, fit.ch / vb.h) * 0.97, scale = base * zoom, px = 1 / scale;
  const dispW = vb.w * scale, dispH = vb.h * scale;
  const tolIn = (7 * px) / U; // snapping distance in inches

  // Ctrl/⌘ + wheel and two-finger pinch zoom.
  const zoomRef = useRef(zoom); zoomRef.current = zoom;
  useEffect(() => {
    const el = boxRef.current; if (!el) return;
    const wheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); setZoom(Math.min(4, Math.max(0.4, zoomRef.current * (e.deltaY < 0 ? 1.1 : 0.9)))); };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [setZoom]);
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const lastDown = useRef<{ id: string; t: number }>({ id: '', t: 0 }); // double-click/tap detection (pointer capture swallows dblclick)
  const pinch = useRef<{ d: number; z: number } | null>(null);

  const toSvg = (e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current!, pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: p.x / U, y: p.y / U };
  };
  const selected = sd.layers.filter(l => sel.includes(l.id) && !l.hidden);
  const single = selected.length === 1 ? selected[0] : null;

  const trackTouch = (e: React.PointerEvent) => {
    if (e.pointerType !== 'touch') return false;
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.current.size === 2) { const [a, b] = [...touches.current.values()]; pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: zoomRef.current }; setDrag(null); return true; }
    return false;
  };
  const startMove = (e: React.PointerEvent, l: Layer) => {
    if (e.button === 2) return;
    e.stopPropagation();
    if (trackTouch(e)) return;
    const now = Date.now(), dbl = lastDown.current.id === l.id && now - lastDown.current.t < 380;
    lastDown.current = { id: l.id, t: now };
    if (dbl && l.kind === 'text' && !l.locked) { e.preventDefault(); onSelect([l.id]); onEdit(l.id); return; } // preventDefault keeps focus in the text box
    const additive = e.shiftKey || e.metaKey || e.ctrlKey;
    const ids = additive ? (sel.includes(l.id) ? sel.filter(i => i !== l.id) : [...sel, l.id]) : sel.includes(l.id) ? sel : [l.id];
    onSelect(ids);
    const moving = sd.layers.filter(x => ids.includes(x.id) && !x.locked);
    if (!moving.length || additive) return;
    svgRef.current?.setPointerCapture?.(e.pointerId);
    setDrag({ mode: 'move', start: toSvg(e), orig: moving, moved: false });
  };
  const startHandle = (e: React.PointerEvent, mode: 'resize' | 'rotate', handle = '') => {
    e.stopPropagation();
    const ls = selected.filter(l => !l.locked); if (!ls.length) return;
    svgRef.current?.setPointerCapture?.(e.pointerId);
    setDrag(mode === 'rotate' ? { mode, orig: ls[0] } : { mode, handle, orig: ls, box: unionBox(ls) });
  };
  const onBgDown = (e: React.PointerEvent) => {
    if (e.button === 2) return;
    if (trackTouch(e)) return;
    if (editing) onEditDone();
    const p = toSvg(e);
    svgRef.current?.setPointerCapture?.(e.pointerId);
    setDrag({ mode: 'marquee', start: p, cur: p, additive: e.shiftKey });
  };

  // Snap lines: panel edges, centre, safe area and the other items.
  const targets = useMemo(() => {
    const s = safeInset(w, h), others = sd.layers.filter(l => !sel.includes(l.id) && !l.hidden).map(boxOf);
    return { v: [0, s, w / 2, w - s, w, ...others.flatMap(b => [b.l, (b.l + b.r) / 2, b.r])], h: [0, s, h / 2, h - s, h, ...others.flatMap(b => [b.t, (b.t + b.b) / 2, b.b])] };
  }, [sd.layers, sel, w, h]);

  const resizeRotated = (o: Layer, sx: number, sy: number, p: { x: number; y: number }, shift: boolean) => {
    const r = (o.rot * Math.PI) / 180, cos = Math.cos(r), sin = Math.sin(r);
    const dx = p.x - o.x, dy = p.y - o.y, lx = dx * cos + dy * sin, ly = -dx * sin + dy * cos;
    const ax = -sx * o.w / 2, ay = -sy * o.h / 2;
    let nw = sx ? Math.max(0.05, Math.abs(lx - ax)) : o.w, nh = sy ? Math.max(0.05, Math.abs(ly - ay)) : o.h;
    if (o.kind !== 'shape' || (sx && sy && shift)) { const k = sx && sy ? Math.max(nw / o.w, nh / o.h) : sx ? nw / o.w : nh / o.h; nw = o.w * k; nh = o.h * k; }
    const cxL = sx ? ax + (sx * nw) / 2 : 0, cyL = sy ? ay + (sy * nh) / 2 : 0;
    let nl: Layer = { ...o, x: o.x + cxL * cos - cyL * sin, y: o.y + cxL * sin + cyL * cos, w: nw, h: nh };
    if (o.kind === 'text') nl = { ...nl, kind: 'text', text: { ...o.text, size: o.text.size * (nw / o.w), stroke: o.text.stroke && { ...o.text.stroke, w: o.text.stroke.w * (nw / o.w) } } } as Layer;
    onChange([nl]);
  };

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch' && touches.current.has(e.pointerId)) {
      touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch.current && touches.current.size === 2) { const [a, b] = [...touches.current.values()]; setZoom(Math.min(4, Math.max(0.4, pinch.current.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.d))); return; }
    }
    if (!drag) return;
    const p = toSvg(e);
    if (drag.mode === 'marquee') { setDrag({ ...drag, cur: p }); return; }
    if (drag.mode === 'move') {
      let dx = p.x - drag.start.x, dy = p.y - drag.start.y;
      const b = unionBox(drag.orig);
      const mv = [b.l + dx, (b.l + b.r) / 2 + dx, b.r + dx], mh = [b.t + dy, (b.t + b.b) / 2 + dy, b.b + dy];
      let bestV: [number, number] | null = null, bestH: [number, number] | null = null;
      if (!e.altKey) {
        for (const x of mv) for (const t of targets.v) { const dd = t - x; if (Math.abs(dd) < tolIn && (!bestV || Math.abs(dd) < Math.abs(bestV[0]))) bestV = [dd, t]; }
        for (const y of mh) for (const t of targets.h) { const dd = t - y; if (Math.abs(dd) < tolIn && (!bestH || Math.abs(dd) < Math.abs(bestH[0]))) bestH = [dd, t]; }
      }
      if (bestV) dx += bestV[0];
      if (bestH) dy += bestH[0];
      setSnaps({ v: bestV ? [bestV[1]] : [], h: bestH ? [bestH[1]] : [] });
      if (!drag.moved) setDrag({ ...drag, moved: true });
      onChange(drag.orig.map(o => ({ ...o, x: o.x + dx, y: o.y + dy })));
    } else if (drag.mode === 'rotate') {
      const o = drag.orig;
      let a = (Math.atan2(p.y - o.y, p.x - o.x) * 180) / Math.PI + 90;
      a = ((a % 360) + 360) % 360;
      const near = Math.round(a / 45) * 45; if (e.shiftKey || Math.abs(a - near) < 4) a = near % 360;
      onChange([{ ...o, rot: Math.round(a) }]);
    } else {
      const [, sx, sy] = HANDLES.find(hh => hh[0] === drag.handle)!;
      if (drag.orig.length === 1 && drag.orig[0].rot) { resizeRotated(drag.orig[0], sx, sy, p, e.shiftKey); return; }
      const b = drag.box, bw = b.r - b.l, bh = b.b - b.t;
      const ax = sx > 0 ? b.l : sx < 0 ? b.r : (b.l + b.r) / 2, ay = sy > 0 ? b.t : sy < 0 ? b.b : (b.t + b.b) / 2;
      let kx = sx ? Math.max(0.02, (sx > 0 ? p.x - ax : ax - p.x) / bw) : 1, ky = sy ? Math.max(0.02, (sy > 0 ? p.y - ay : ay - p.y) / bh) : 1;
      const one = drag.orig.length === 1 ? drag.orig[0] : null;
      const freeShape = one?.kind === 'shape' && !(sx && sy && e.shiftKey);
      if (!freeShape) { const k = sx && sy ? Math.max(kx, ky) : sx ? kx : ky; kx = ky = k; }
      onChange(drag.orig.map(o => {
        const nl = { ...o, x: ax + (o.x - ax) * kx, y: ay + (o.y - ay) * ky, w: o.w * kx, h: o.h * ky } as Layer;
        if (o.kind === 'text') { const k = Math.min(kx, ky); return { ...nl, w: o.w * k, h: o.h * k, text: { ...o.text, size: o.text.size * k, stroke: o.text.stroke && { ...o.text.stroke, w: o.text.stroke.w * k } } } as Layer; }
        return nl;
      }));
    }
  };
  const onUp = (e: React.PointerEvent) => {
    touches.current.delete(e.pointerId); if (touches.current.size < 2) pinch.current = null;
    if (drag?.mode === 'marquee') {
      const l = Math.min(drag.start.x, drag.cur.x), r = Math.max(drag.start.x, drag.cur.x), t = Math.min(drag.start.y, drag.cur.y), b = Math.max(drag.start.y, drag.cur.y);
      if (r - l < 3 * px / U && b - t < 3 * px / U) { if (!drag.additive) onSelect([]); }
      else {
        const hit = sd.layers.filter(x => !x.hidden && !x.locked).filter(x => { const bx = boxOf(x); return bx.r > l && bx.l < r && bx.b > t && bx.t < b; }).map(x => x.id);
        onSelect(drag.additive ? [...new Set([...sel, ...hit])] : hit);
      }
    } else if (drag && (drag.mode !== 'move' || drag.moved)) onCommit();
    setDrag(null); setSnaps({ v: [], h: [] });
  };

  const hs = 9 * px, inset = safeInset(w, h) * U;
  const ub = selected.length > 1 ? unionBox(selected) : null;
  const ed = editing ? sd.layers.find(l => l.id === editing && l.kind === 'text') : undefined;

  // Inline text editor position (pixels inside the scroll box).
  const [edPos, setEdPos] = useState<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    if (!ed || !svgRef.current || !boxRef.current) { setEdPos(null); return; }
    const ctm = svgRef.current.getScreenCTM(); if (!ctm) return;
    const pt = svgRef.current.createSVGPoint(); pt.x = ed.x * U; pt.y = ed.y * U;
    const s = pt.matrixTransform(ctm), br = boxRef.current.getBoundingClientRect();
    setEdPos({ x: s.x - br.left + boxRef.current.scrollLeft, y: s.y - br.top + boxRef.current.scrollTop });
  }, [ed, scale, fit]);

  const ticks = (len: number) => { const out: number[] = []; const step = len > 14 ? 1 : len > 5 ? 0.5 : 0.25; for (let v = 0; v <= len + 1e-6; v += step) out.push(+v.toFixed(2)); return out; };

  return (
    <div ref={boxRef} className="relative h-full w-full overflow-auto overscroll-contain" onContextMenu={e => { e.preventDefault(); onContext(e.clientX, e.clientY, null); }}
      onDragOver={e => { if (onDropFiles && e.dataTransfer.types.includes('Files')) e.preventDefault(); }} onDrop={e => { if (onDropFiles && e.dataTransfer.files.length) { e.preventDefault(); onDropFiles(e.dataTransfer.files); } }}>
      <div className="flex min-h-full min-w-full items-center justify-center" style={{ width: dispW > fit.cw ? dispW : undefined, height: dispH > fit.ch ? dispH : undefined }}>
        <svg ref={svgRef} viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} width={dispW} height={dispH} className="touch-none select-none" onPointerDown={onBgDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <FinishDefs />
          <defs>
            <clipPath id="panel"><rect width={w * U} height={h * U} /></clipPath>
            <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy={4 * px} stdDeviation={14 * px} floodColor="#1F1A10" floodOpacity=".16" /></filter>
            <filter id="shirtShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#1F1A10" floodOpacity=".14" /></filter>
            <linearGradient id="light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".10" /><stop offset=".55" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".06" /></linearGradient>
          </defs>
          {garment ? (
            <g pointerEvents="none" transform={`translate(${gx} ${gy}) scale(${gs})`} filter="url(#shirtShadow)">
              {garment.shapes.map((g, i) => <path key={i} d={g.d} {...shapeStyle(g.as, fabric, dark)} vectorEffect="non-scaling-stroke" />)}
            </g>
          ) : <g pointerEvents="none">
            <rect width={w * U} height={h * U + dep} fill={dep ? edge : '#fff'} filter="url(#shadow)" />
            {dep > 0 && <line x1={0} y1={h * U + 0.5 * px} x2={w * U} y2={h * U + 0.5 * px} stroke="#000" strokeOpacity=".12" strokeWidth={px} />}
          </g>}
          <g clipPath="url(#panel)">
            {garment && !isPrinted(sd.bg) ? null : <Background w={w} h={h} sd={sd} id="ed" stock={stock} />}
            {sd.layers.map(l => (l.hidden ? null : (
              <g key={l.id} onPointerDown={e => startMove(e, l)}
                onContextMenu={e => { e.preventDefault(); e.stopPropagation(); if (!sel.includes(l.id)) onSelect([l.id]); onContext(e.clientX, e.clientY, l.id); }}
                style={{ cursor: l.locked ? 'default' : 'move' }}><LayerShape l={l} ghost={l.id === editing} /></g>
            )))}
          </g>
          {!garment && <rect width={w * U} height={h * U} fill="url(#light)" pointerEvents="none" />}
          {grid && <g pointerEvents="none" stroke="#2B43F0" strokeWidth={px}>
            {Array.from({ length: Math.floor(w / 0.25) + 1 }, (_, i) => <line key={`gx${i}`} x1={i * 25} y1={0} x2={i * 25} y2={h * U} strokeOpacity={i % 4 ? 0.08 : 0.2} />)}
            {Array.from({ length: Math.floor(h / 0.25) + 1 }, (_, i) => <line key={`gy${i}`} x1={0} y1={i * 25} x2={w * U} y2={i * 25} strokeOpacity={i % 4 ? 0.08 : 0.2} />)}
          </g>}
          {guides && <>
            <rect width={w * U} height={h * U} fill="none" stroke="#0B0D12" strokeOpacity=".22" strokeWidth={px} pointerEvents="none" />
            <rect x={inset} y={inset} width={w * U - 2 * inset} height={h * U - 2 * inset} fill="none" stroke={dark ? '#FFFFFF' : '#0A208C'} strokeOpacity=".55" strokeWidth={1.25 * px} strokeDasharray={`${5 * px} ${5 * px}`} pointerEvents="none" />
          </>}
          {rulers && <g pointerEvents="none" fill="#6B7280" fontSize={10 * px} fontFamily="ui-sans-serif, system-ui" fontWeight={600}>
            {ticks(w).map(v => <g key={`rx${v}`}><line x1={v * U} y1={-m * 0.5} x2={v * U} y2={-m * (Number.isInteger(v) ? 0.75 : 0.62)} stroke="#9CA3AF" strokeWidth={px} />{Number.isInteger(v) && <text x={v * U + 3 * px} y={-m * 0.66}>{v}</text>}</g>)}
            {ticks(h).map(v => <g key={`ry${v}`}><line x1={-m * 0.5} y1={v * U} x2={-m * (Number.isInteger(v) ? 0.75 : 0.62)} y2={v * U} stroke="#9CA3AF" strokeWidth={px} />{Number.isInteger(v) && <text x={-m * 0.95} y={v * U + 10 * px}>{v}</text>}</g>)}
            <text x={w * U} y={-m * 0.66} textAnchor="end" fill="#9CA3AF">in</text>
          </g>}
          {!rulers && !garment && <g pointerEvents="none" fill="#8A8578" stroke="#B9B2A3" fontSize={11 * px} fontFamily="ui-sans-serif, system-ui" fontWeight={600}>
            {/* Real size on the edges (inches and cm), like a dieline */}
            <line x1={0} y1={-m * 0.42} x2={w * U} y2={-m * 0.42} strokeWidth={px} /><line x1={0} y1={-m * 0.55} x2={0} y2={-m * 0.29} strokeWidth={px} /><line x1={w * U} y1={-m * 0.55} x2={w * U} y2={-m * 0.29} strokeWidth={px} />
            <rect x={w * U / 2 - 62 * px} y={-m * 0.42 - 8 * px} width={124 * px} height={16 * px} fill="#fff" stroke="none" />
            <text x={w * U / 2} y={-m * 0.42 + 4 * px} textAnchor="middle" stroke="none">{dim(w)}</text>
            <line x1={-m * 0.42} y1={0} x2={-m * 0.42} y2={h * U} strokeWidth={px} /><line x1={-m * 0.55} y1={0} x2={-m * 0.29} y2={0} strokeWidth={px} /><line x1={-m * 0.55} y1={h * U} x2={-m * 0.29} y2={h * U} strokeWidth={px} />
            <g transform={`translate(${-m * 0.42} ${h * U / 2}) rotate(-90)`}><rect x={-62 * px} y={-8 * px} width={124 * px} height={16 * px} fill="#fff" stroke="none" /><text y={4 * px} textAnchor="middle" stroke="none">{dim(h)}</text></g>
          </g>}
          {snaps.v.map(v => <line key={`sv${v}`} x1={v * U} y1={-m * 0.3} x2={v * U} y2={h * U + m * 0.3} stroke="#DB2777" strokeWidth={px} pointerEvents="none" />)}
          {snaps.h.map(v => <line key={`sh${v}`} x1={-m * 0.3} y1={v * U} x2={w * U + m * 0.3} y2={v * U} stroke="#DB2777" strokeWidth={px} pointerEvents="none" />)}
          {selected.length > 1 && selected.map(s => <g key={`o${s.id}`} transform={`translate(${s.x * U} ${s.y * U}) rotate(${s.rot})`} pointerEvents="none"><rect x={-s.w * U / 2} y={-s.h * U / 2} width={s.w * U} height={s.h * U} fill="none" stroke="#2B43F0" strokeOpacity=".6" strokeWidth={px} /></g>)}
          {single && !editing && (
            <g transform={`translate(${single.x * U} ${single.y * U}) rotate(${single.rot})`}>
              <rect x={-single.w * U / 2} y={-single.h * U / 2} width={single.w * U} height={single.h * U} fill="none" stroke="#2B43F0" strokeWidth={1.5 * px} pointerEvents="none" />
              {!single.locked && <>
                <line x1={0} y1={-single.h * U / 2} x2={0} y2={-single.h * U / 2 - 22 * px} stroke="#2B43F0" strokeWidth={1.5 * px} pointerEvents="none" />
                <circle cx={0} cy={-single.h * U / 2 - 26 * px} r={hs * 0.85} fill="#fff" stroke="#2B43F0" strokeWidth={1.5 * px} style={{ cursor: 'grab' }} onPointerDown={e => startHandle(e, 'rotate')} />
                {HANDLES.filter(([, x, y]) => (x && y) || single.kind === 'shape').map(([k, x, y]) => (
                  <rect key={k} x={(x * single.w * U) / 2 - hs / 2} y={(y * single.h * U) / 2 - hs / 2} width={hs} height={hs} rx={2 * px} fill="#fff" stroke="#2B43F0" strokeWidth={1.5 * px}
                    style={{ cursor: `${k}-resize` }} onPointerDown={e => startHandle(e, 'resize', k)} />
                ))}
              </>}
            </g>
          )}
          {ub && (
            <g>
              <rect x={ub.l * U} y={ub.t * U} width={(ub.r - ub.l) * U} height={(ub.b - ub.t) * U} fill="none" stroke="#2B43F0" strokeWidth={1.5 * px} strokeDasharray={`${5 * px} ${4 * px}`} pointerEvents="none" />
              {HANDLES.slice(0, 4).map(([k, x, y]) => (
                <rect key={k} x={(x > 0 ? ub.r : ub.l) * U - hs / 2} y={(y > 0 ? ub.b : ub.t) * U - hs / 2} width={hs} height={hs} rx={2 * px} fill="#fff" stroke="#2B43F0" strokeWidth={1.5 * px} style={{ cursor: `${k}-resize` }} onPointerDown={e => startHandle(e, 'resize', k)} />
              ))}
            </g>
          )}
          {drag?.mode === 'marquee' && (
            <rect x={Math.min(drag.start.x, drag.cur.x) * U} y={Math.min(drag.start.y, drag.cur.y) * U} width={Math.abs(drag.cur.x - drag.start.x) * U} height={Math.abs(drag.cur.y - drag.start.y) * U} fill="#2B43F0" fillOpacity=".06" stroke="#2B43F0" strokeWidth={px} pointerEvents="none" />
          )}
        </svg>
      </div>
      {ed && ed.kind === 'text' && edPos && (
        <textarea ref={el => { if (el && document.activeElement !== el) setTimeout(() => { el.focus(); el.select(); }, 0); }} value={ed.text.text} onChange={e => onEditText(ed.id, e.target.value)} onBlur={onEditDone}
          onKeyDown={e => { if (e.key === 'Escape' || (e.key === 'Enter' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); onEditDone(); } e.stopPropagation(); }}
          spellCheck={false} aria-label="Edit text"
          className="absolute resize-none overflow-hidden rounded-[3px] bg-white/90 outline outline-2 outline-[#2B43F0]"
          style={{
            left: edPos.x, top: edPos.y, width: Math.max(ed.w * U * scale, 90) + 14,
            height: (ed.text.curve ? ed.text.size * 1.3 * shownText(ed.text).split('\n').length : ed.h) * U * scale + 10,
            transform: `translate(-50%, -50%) rotate(${ed.text.curve ? 0 : ed.rot}deg)`, fontFamily: `"${ed.text.font}", sans-serif`, fontWeight: ed.text.bold ? 700 : 400, fontStyle: ed.text.italic ? 'italic' : 'normal',
            fontSize: ed.text.size * U * scale, lineHeight: ed.text.lineH ?? 1.2, letterSpacing: (ed.text.spacing / 100) * ed.text.size * U * scale, color: ed.text.color.toUpperCase() === '#FFFFFF' ? '#0B0D12' : ed.text.color,
            textAlign: ed.text.align, textTransform: ed.text.upper ? 'uppercase' : 'none', padding: '4px 6px',
          }} />
      )}
      {!sd.layers.length && onUploadClick && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="pointer-events-auto grid w-[min(300px,80%)] justify-items-center gap-2.5 rounded-2xl border border-[#E6E3DC] bg-white/95 px-4 py-4 text-center sm:gap-3 sm:px-5 sm:py-6 shadow-[0_18px_50px_-20px_rgba(11,13,18,.35)] backdrop-blur">
            <button type="button" onClick={onUploadClick} className="group grid justify-items-center gap-3 focus-visible:outline-none">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0B0D12] sm:h-12 sm:w-12 text-white transition group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-[#2B43F0] group-focus-visible:ring-offset-2"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 20h16" /></svg></span>
              <span className="grid gap-1"><span className="text-[15.5px] font-bold text-[#0B0D12]">Upload your logo or artwork</span><span className="hidden text-[12.5px] leading-snug text-[#6B6860] sm:block">Drag a file here or click to browse. PNG, JPG, SVG or WebP.</span></span>
            </button>
            <div className="hidden w-full items-center gap-2 text-[11px] font-semibold uppercase tracking-[.08em] text-[#A29D92] sm:flex"><span className="h-px flex-1 bg-[#ECE9E2]" />or<span className="h-px flex-1 bg-[#ECE9E2]" /></div>
            {emptyHint}
          </div>
        </div>
      )}
      {(drag?.mode === 'resize' || drag?.mode === 'rotate') && single && (
        <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-md bg-[#0A208C] px-2.5 py-1 text-[12px] font-semibold text-white tabular-nums">
          {drag.mode === 'rotate' ? `${single.rot}°` : `${single.w.toFixed(2)} × ${single.h.toFixed(2)} in`}
        </div>
      )}
    </div>
  );
}
