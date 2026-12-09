'use client';
import { useLayoutEffect, useRef, useState } from 'react';
import { U, layoutText, shapePath, safeInset, type Layer, type SideDesign } from './engine';

/** Draws one layer in SVG units (100 per inch), centred on the layer position. */
export function LayerShape({ l }: { l: Layer }) {
  const W = l.w * U, H = l.h * U;
  const tf = `translate(${l.x * U} ${l.y * U}) rotate(${l.rot})${l.flipX ? ' scale(-1 1)' : ''}`;
  if (l.kind === 'image') return <g transform={tf} opacity={l.opacity}><image href={l.image.src} x={-W / 2} y={-H / 2} width={W} height={H} preserveAspectRatio="none" /></g>;
  if (l.kind === 'shape') {
    const s = l.shape, common = { fill: s.fill, stroke: s.strokeW > 0 ? s.stroke : 'none', strokeWidth: s.strokeW * U };
    let el: React.ReactNode;
    if (s.shape === 'circle') el = <ellipse cx={0} cy={0} rx={W / 2} ry={H / 2} {...common} />;
    else if (s.shape === 'rect' || s.shape === 'rounded') el = <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={s.shape === 'rounded' ? Math.min(W, H) * 0.18 : 0} {...common} />;
    else if (s.shape === 'line') el = <line x1={-W / 2} y1={0} x2={W / 2} y2={0} stroke={s.stroke} strokeWidth={Math.max(s.strokeW, 0.02) * U} strokeLinecap="round" />;
    else el = <path d={shapePath(s.shape, W, H)} {...common} />;
    return <g transform={tf} opacity={l.opacity}>{el}</g>;
  }
  const t = l.text, lay = layoutText(t), font = { fontFamily: `"${t.font}", sans-serif`, fontWeight: t.bold ? 700 : 400, fontStyle: t.italic ? 'italic' : 'normal' };
  return (
    <g transform={tf} opacity={l.opacity} fill={t.color} style={font} fontSize={t.size * U}>
      {lay.curved
        ? lay.chars.map((c, i) => <text key={i} x={0} y={0} textAnchor="middle" transform={`translate(${c.x * U} ${c.y * U}) rotate(${c.rot})`} style={{ whiteSpace: 'pre' }}>{c.ch}</text>)
        : lay.lines.map((ln, i) => {
          const y = -lay.h / 2 + i * lay.lineH + (lay.lineH - t.size) / 2 + lay.ascent;
          const x = t.align === 'left' ? -lay.w / 2 : t.align === 'right' ? lay.w / 2 - ln.width : -ln.width / 2;
          return <text key={i} x={x * U} y={y * U} letterSpacing={(t.spacing / 100) * t.size * U} style={{ whiteSpace: 'pre' }}>{ln.text}</text>;
        })}
    </g>
  );
}

/** A finished side, for thumbnails and the preview step. */
export function SideView({ w, h, sd, className, style }: { w: number; h: number; sd: SideDesign; className?: string; style?: React.CSSProperties }) {
  const id = useRef(`c${Math.random().toString(36).slice(2, 8)}`).current;
  return (
    <svg viewBox={`0 0 ${w * U} ${h * U}`} className={className} style={style} preserveAspectRatio="xMidYMid meet">
      <defs><clipPath id={id}><rect width={w * U} height={h * U} /></clipPath></defs>
      <g clipPath={`url(#${id})`}><rect width={w * U} height={h * U} fill={sd.bg} />{sd.layers.filter(l => !l.hidden).map(l => <LayerShape key={l.id} l={l} />)}</g>
    </svg>
  );
}

type Drag =
  | { mode: 'move'; id: string; start: { x: number; y: number }; orig: Layer; moved: boolean }
  | { mode: 'resize'; id: string; handle: string; orig: Layer }
  | { mode: 'rotate'; id: string; orig: Layer };

const HANDLES: [string, number, number][] = [['nw', -1, -1], ['ne', 1, -1], ['sw', -1, 1], ['se', 1, 1], ['n', 0, -1], ['s', 0, 1], ['e', 1, 0], ['w', -1, 0]];

/** The editable panel: click to select, drag to move, corners to resize, top knob to rotate. */
export function Canvas({ w, h, sd, sel, zoom, guides, onSelect, onChange, onCommit, onEdit }: {
  w: number; h: number; sd: SideDesign; sel: string | null; zoom: number; guides: boolean; onEdit?: (id: string) => void;
  onSelect: (id: string | null) => void; onChange: (id: string, l: Layer) => void; onCommit: () => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null), boxRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [snap, setSnap] = useState<{ v: boolean; h: boolean }>({ v: false, h: false });
  const [fit, setFit] = useState({ cw: 600, ch: 450 });
  const m = Math.max(w, h) * 0.07 * U; // margin around the panel for handles
  const vb = { x: -m, y: -m, w: w * U + 2 * m, h: h * U + 2 * m };

  useLayoutEffect(() => {
    const el = boxRef.current; if (!el) return;
    const ro = new ResizeObserver(() => setFit({ cw: el.clientWidth, ch: el.clientHeight }));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const base = Math.min(fit.cw / vb.w, fit.ch / vb.h) * 0.96, scale = base * zoom;
  const dispW = vb.w * scale, dispH = vb.h * scale;
  const px = 1 / scale; // svg units per screen pixel

  const toSvg = (e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current!, pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: p.x / U, y: p.y / U };
  };
  const layer = (id: string) => sd.layers.find(l => l.id === id);

  const startMove = (e: React.PointerEvent, l: Layer) => {
    e.stopPropagation();
    onSelect(l.id);
    if (l.locked) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDrag({ mode: 'move', id: l.id, start: toSvg(e), orig: l, moved: false });
  };
  const startHandle = (e: React.PointerEvent, mode: 'resize' | 'rotate', handle = '') => {
    e.stopPropagation();
    const l = sel ? layer(sel) : null; if (!l || l.locked) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDrag(mode === 'rotate' ? { mode, id: l.id, orig: l } : { mode, id: l.id, handle, orig: l });
  };

  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const p = toSvg(e), o = drag.orig;
    if (drag.mode === 'move') {
      let x = o.x + p.x - drag.start.x, y = o.y + p.y - drag.start.y;
      const tol = 6 * px / U, sv = Math.abs(x - w / 2) < tol, sh = Math.abs(y - h / 2) < tol;
      if (sv) x = w / 2; if (sh) y = h / 2;
      setSnap({ v: sv, h: sh });
      if (!drag.moved) setDrag({ ...drag, moved: true });
      onChange(o.id, { ...o, x, y });
    } else if (drag.mode === 'rotate') {
      let a = (Math.atan2(p.y - o.y, p.x - o.x) * 180) / Math.PI + 90;
      a = ((a % 360) + 360) % 360;
      const near = Math.round(a / 45) * 45; if (e.shiftKey || Math.abs(a - near) < 4) a = near % 360;
      onChange(o.id, { ...o, rot: Math.round(a) });
    } else {
      const [, sx, sy] = HANDLES.find(hh => hh[0] === drag.handle)!;
      const r = (o.rot * Math.PI) / 180, cos = Math.cos(r), sin = Math.sin(r);
      const dx = p.x - o.x, dy = p.y - o.y, lx = dx * cos + dy * sin, ly = -dx * sin + dy * cos; // pointer in layer frame
      const ax = -sx * o.w / 2, ay = -sy * o.h / 2; // fixed opposite point
      let nw = sx ? Math.max(0.1, Math.abs(lx - ax)) : o.w, nh = sy ? Math.max(0.1, Math.abs(ly - ay)) : o.h;
      const keep = o.kind !== 'shape' || (sx && sy && e.shiftKey);
      if (keep) {
        const k = sx && sy ? Math.max(nw / o.w, nh / o.h) : sx ? nw / o.w : nh / o.h;
        nw = o.w * k; nh = o.h * k;
      }
      const cxL = sx ? ax + (sx * nw) / 2 : 0, cyL = sy ? ay + (sy * nh) / 2 : 0;
      const nx = o.x + cxL * cos - cyL * sin, ny = o.y + cxL * sin + cyL * cos;
      let nl: Layer = { ...o, x: nx, y: ny, w: nw, h: nh };
      if (o.kind === 'text') nl = { ...nl, kind: 'text', text: { ...o.text, size: o.text.size * (nw / o.w) } } as Layer;
      onChange(o.id, nl);
    }
  };
  const onUp = () => {
    if (drag && (drag.mode !== 'move' || drag.moved)) onCommit();
    setDrag(null); setSnap({ v: false, h: false });
  };

  const s = sel ? layer(sel) : null, hs = 9 * px, inset = safeInset(w, h) * U;
  return (
    <div ref={boxRef} className="relative h-full w-full overflow-auto" onPointerDown={() => onSelect(null)}>
      <div className="flex min-h-full min-w-full items-center justify-center" style={{ width: dispW > fit.cw ? dispW : undefined, height: dispH > fit.ch ? dispH : undefined }}>
        <svg ref={svgRef} viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} width={dispW} height={dispH} className="touch-none select-none" onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          <defs>
            <clipPath id="panel"><rect width={w * U} height={h * U} /></clipPath>
            <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy={3 * px} stdDeviation={10 * px} floodColor="#0B1A5C" floodOpacity=".12" /></filter>
          </defs>
          <rect width={w * U} height={h * U} fill={sd.bg} filter="url(#shadow)" />
          <g clipPath="url(#panel)">
            {sd.layers.map(l => (l.hidden ? null : (
              <g key={l.id} onPointerDown={e => startMove(e, l)} onDoubleClick={() => l.kind === 'text' && onEdit?.(l.id)} style={{ cursor: l.locked ? 'default' : 'move' }}><LayerShape l={l} /></g>
            )))}
          </g>
          {/* faint outline of anything hanging over the edge */}
          {s && !s.hidden && <g transform={`translate(${s.x * U} ${s.y * U}) rotate(${s.rot})`} pointerEvents="none"><rect x={-s.w * U / 2} y={-s.h * U / 2} width={s.w * U} height={s.h * U} fill="none" stroke="#2B43F0" strokeOpacity=".25" strokeWidth={px} /></g>}
          {guides && <>
            <rect width={w * U} height={h * U} fill="none" stroke="#E5484D" strokeWidth={1.25 * px} strokeDasharray={`${6 * px} ${5 * px}`} pointerEvents="none" />
            <rect x={inset} y={inset} width={w * U - 2 * inset} height={h * U - 2 * inset} fill="none" stroke="#2B43F0" strokeWidth={1.25 * px} strokeDasharray={`${6 * px} ${5 * px}`} pointerEvents="none" />
          </>}
          {snap.v && <line x1={(w * U) / 2} y1={0} x2={(w * U) / 2} y2={h * U} stroke="#DB2777" strokeWidth={px} pointerEvents="none" />}
          {snap.h && <line x1={0} y1={(h * U) / 2} x2={w * U} y2={(h * U) / 2} stroke="#DB2777" strokeWidth={px} pointerEvents="none" />}
          {s && !s.hidden && (
            <g transform={`translate(${s.x * U} ${s.y * U}) rotate(${s.rot})`}>
              <rect x={-s.w * U / 2} y={-s.h * U / 2} width={s.w * U} height={s.h * U} fill="none" stroke="#2B43F0" strokeWidth={1.5 * px} pointerEvents="none" />
              {!s.locked && <>
                <line x1={0} y1={-s.h * U / 2} x2={0} y2={-s.h * U / 2 - 22 * px} stroke="#2B43F0" strokeWidth={1.5 * px} pointerEvents="none" />
                <circle cx={0} cy={-s.h * U / 2 - 26 * px} r={hs * 0.8} fill="#fff" stroke="#2B43F0" strokeWidth={1.5 * px} style={{ cursor: 'grab' }} onPointerDown={e => startHandle(e, 'rotate')} />
                {HANDLES.filter(([, x, y]) => (x && y) || s.kind === 'shape').map(([k, x, y]) => (
                  <rect key={k} x={(x * s.w * U) / 2 - hs / 2} y={(y * s.h * U) / 2 - hs / 2} width={hs} height={hs} rx={2 * px} fill="#fff" stroke="#2B43F0" strokeWidth={1.5 * px}
                    style={{ cursor: `${k}-resize` }} onPointerDown={e => startHandle(e, 'resize', k)} />
                ))}
              </>}
            </g>
          )}
        </svg>
      </div>
      {s && drag && (
        <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-md bg-[#0A208C] px-2.5 py-1 text-[12px] font-semibold text-white tabular-nums">
          {drag.mode === 'rotate' ? `${s.rot}°` : `${s.w.toFixed(2)} × ${s.h.toFixed(2)} in`}
        </div>
      )}
    </div>
  );
}
