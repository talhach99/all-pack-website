'use client';
/* "Flat (all sides)": the whole product laid out as its cut-and-fold sheet, every side showing its design.
   Click a side to edit it. Uses the same dieline layouts as the print-ready PDF. */
import { useMemo } from 'react';
import type { StudioProduct, StudioSide } from '@/data/studio';
import { dielineFor } from './dielines';
import { SideView } from './Canvas';
import { GARMENT_BOUNDS, fabricColor, garmentFor, garmentKind, isDark, shapeStyle } from './garments';
import { cx } from './ui';
import { U, sideDims, stockOf, isPrinted, type Design, type Options } from './engine';

export function FlatView({ product, sides, design, opts, current, onPick }: {
  product: StudioProduct; sides: StudioSide[]; design: Design; opts: Options; current: string; onPick: (side: string) => void;
}) {
  const dl = useMemo(() => dielineFor(product, opts.size, opts.custom, sides), [product, opts.size, opts.custom, sides]);
  if (product.style === 'apparel' || product.style === 'flat') return <SidesGrid product={product} sides={sides} design={design} opts={opts} current={current} onPick={onPick} />;
  const stock = opts.material, base = stockOf(stock).color;
  const pad = Math.max(dl.width, dl.height) * 0.04 * U;
  const vw = dl.width * U + 2 * pad, vh = dl.height * U + 2 * pad;
  const px = Math.max(dl.width, dl.height) * U / 700; // about one screen pixel
  const dark = (() => { const n = parseInt(base.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140; })();
  const ink = dark ? '#FFFFFF' : '#0B0D12';
  return (
    <div className="grid h-full w-full place-items-center overflow-auto bg-[#F7F7F5] px-4 pb-4 pt-14">
      <svg viewBox={`${-pad} ${-pad} ${vw} ${vh}`} className="h-full max-h-full w-full max-w-full" role="img" aria-label={`${product.name} laid out flat with every side`}>
        {dl.panels.map((p, i) => {
          const s = p.side ? sides.find(x => x.name === p.side) : undefined;
          const X = p.x * U, Y = p.y * U, W = p.w * U, H = p.h * U;
          const on = !!s && s.name === current;
          let art: React.ReactNode = null;
          if (s) {
            const d = sideDims(s), rot = p.rot ?? 0, sideways = rot === 90 || rot === 270;
            const aw = sideways ? H : W, ah = sideways ? W : H; // the panel in the design's own orientation
            const fullH = p.half ? ah * 2 : ah, cy = p.half === 'bottom' ? -ah / 2 : p.half === 'top' ? ah / 2 : 0;
            art = (
              <g clipPath={`url(#fp${i})`}>
                <g transform={`translate(${X + W / 2} ${Y + H / 2}) rotate(${rot})`}>
                  <SideView w={d.w} h={d.h} sd={design[s.name] ?? { bg: '#FFFFFF', layers: [] }} stock={stock} x={-aw / 2} y={cy - fullH / 2} width={aw} height={fullH} stretch />
                </g>
              </g>
            );
          }
          return (
            <g key={i} onClick={s ? () => onPick(s.name) : undefined} style={{ cursor: s ? 'pointer' : 'default' }}>
              <title>{s ? `Edit ${s.name}` : p.label}</title>
              <defs><clipPath id={`fp${i}`}><rect x={X} y={Y} width={W} height={H} /></clipPath></defs>
              <rect x={X} y={Y} width={W} height={H} fill={base} />
              {!s && <rect x={X} y={Y} width={W} height={H} fill="#000" fillOpacity=".06" />}
              {art}
              {p.label && <text x={X + 6 * px} y={Y + 15 * px} fontSize={11 * px} fontWeight={700} fill={ink} fillOpacity=".55" style={{ fontFamily: 'ui-sans-serif, system-ui', letterSpacing: '.04em', textTransform: 'uppercase' }} pointerEvents="none">{p.label}</text>}
              {s && <rect x={X} y={Y} width={W} height={H} fill="none" stroke="#2B43F0" strokeWidth={(on ? 3 : 0) * px} pointerEvents="none" />}
              {s && !on && <rect x={X} y={Y} width={W} height={H} fill="#2B43F0" fillOpacity="0" className="transition-[fill-opacity] hover:[fill-opacity:.06]" />}
            </g>
          );
        })}
        {dl.cuts.map((c, i) => <line key={`c${i}`} x1={c.x1 * U} y1={c.y1 * U} x2={c.x2 * U} y2={c.y2 * U} stroke="#0B0D12" strokeOpacity=".55" strokeWidth={1.2 * px} pointerEvents="none" />)}
        {dl.folds.map((c, i) => <line key={`f${i}`} x1={c.x1 * U} y1={c.y1 * U} x2={c.x2 * U} y2={c.y2 * U} stroke="#E5484D" strokeWidth={1.2 * px} strokeDasharray={`${6 * px} ${5 * px}`} pointerEvents="none" />)}
      </svg>
    </div>
  );
}

/** Shirts, cards, labels: every side as its own card (the garment drawn around apparel prints). Click one to edit it. */
function SidesGrid({ product, sides, design, opts, current, onPick }: { product: StudioProduct; sides: StudioSide[]; design: Design; opts: Options; current: string; onPick: (side: string) => void }) {
  const apparel = product.style === 'apparel', kind = garmentKind(product), fabric = fabricColor(opts.material), dark = isDark(fabric);
  const stock = stockOf(opts.material).color;
  const cols = sides.length <= 2 ? 'grid-cols-2' : sides.length === 3 ? 'grid-cols-3' : 'grid-cols-2 lg:grid-cols-4';
  return (
    <div className="h-full w-full overflow-auto p-4 sm:p-6">
      <div className={cx('mx-auto grid h-full max-w-[1100px] content-center gap-3 sm:gap-4', cols)}>
        {sides.map(s => {
          const d = sideDims(s), on = s.name === current, sd = design[s.name] ?? { bg: '', layers: [] }, used = sd.layers.some(l => !l.hidden) || isPrinted(sd.bg);
          let art: React.ReactNode;
          if (apparel) {
            const g = garmentFor(kind, s.name), k = g.box.w / d.w;
            art = (
              <svg viewBox={`0 0 ${GARMENT_BOUNDS.w} ${GARMENT_BOUNDS.h}`} className="h-full max-h-full w-full drop-shadow-[0_10px_14px_rgba(31,26,16,.12)]">
                {g.shapes.map((sh, i) => <path key={i} d={sh.d} {...shapeStyle(sh.as, fabric, dark)} />)}
                <SideView w={d.w} h={d.h} sd={{ ...sd, bg: isPrinted(sd.bg) ? sd.bg : 'transparent' }} x={g.box.x} y={g.box.y} width={d.w * k} height={d.h * k} stretch />
                {on && <rect x={g.box.x} y={g.box.y} width={d.w * k} height={d.h * k} fill="none" stroke={dark ? '#FFFFFF' : '#0A208C'} strokeOpacity=".5" strokeDasharray="4 4" strokeWidth="1" />}
              </svg>
            );
          } else {
            art = <SideView w={d.w} h={d.h} sd={sd} stock={opts.material} className="max-h-full max-w-full shadow-[0_8px_20px_-8px_rgba(31,26,16,.35)]" style={{ background: stock }} />;
          }
          return (
            <button key={s.name} type="button" onClick={() => onPick(s.name)} title={`Edit ${s.name}`}
              className={cx('group flex min-h-0 flex-col rounded-2xl bg-[#F7F7F5] p-3 text-left transition sm:p-4', on ? 'ring-2 ring-[#0A208C]' : 'ring-1 ring-[#ECE9E3] hover:ring-[#0B0D12]/30')}>
              <div className="grid min-h-[120px] flex-1 place-items-center">{art}</div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className={cx('truncate text-[13px] font-bold', on ? 'text-[#0A208C]' : 'text-[#0B0D12]')}>{s.name}</span>
                <span className={cx('shrink-0 text-[11.5px] font-semibold', used ? 'text-[#1E6B3E]' : 'text-[#8A8578]')}>{used ? 'Designed' : 'Blank'}<span className="hidden text-[#2B43F0] group-hover:inline"> · Edit</span></span>
              </div>
              <div className="text-[11.5px] text-[#8A8578]">Print area {+d.w.toFixed(2)} × {+d.h.toFixed(2)} in</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
