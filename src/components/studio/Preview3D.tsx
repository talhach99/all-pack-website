'use client';
import { useRef, useState } from 'react';
import type { StudioProduct, StudioFace } from '@/data/studio';
import { sideDims, type Design } from './engine';
import { SideView } from './Canvas';

/** True when the product has enough mapped faces for a 3D box. */
export const has3D = (p: StudioProduct) => p.sides.filter(s => s.face && s.face !== 'none').length >= 3;

/** A box built from the designed sides; drag to turn it. */
export function Preview3D({ product, design, size = 340 }: { product: StudioProduct; design: Design; size?: number }) {
  const [rot, setRot] = useState({ x: -22, y: -34 });
  const drag = useRef<{ x: number; y: number; r: { x: number; y: number } } | null>(null);
  const face = (f: StudioFace) => product.sides.find(s => s.face === f);
  const front = face('front') ?? face('back'), top = face('top') ?? face('bottom'), left = face('left') ?? face('right');
  const W = front ? sideDims(front).w : top ? sideDims(top).w : 6;
  const H = front ? sideDims(front).h : left ? sideDims(left).h : 3;
  const D = left ? sideDims(left).w : top ? sideDims(top).h : 4;
  const k = size / Math.max(W, H, D) / 1.35, w = W * k, h = H * k, d = D * k;

  const panel = (f: StudioFace, pw: number, ph: number, transform: string) => {
    const s = face(f), sd = s ? design[s.name] : undefined;
    return (
      <div key={f} className="absolute left-1/2 top-1/2 overflow-hidden" style={{ width: pw, height: ph, marginLeft: -pw / 2, marginTop: -ph / 2, transform, backfaceVisibility: 'hidden', background: sd?.bg ?? '#F1EEE7', boxShadow: 'inset 0 0 0 1px rgba(11,26,92,.08)' }}>
        {s && sd && <SideView w={sideDims(s).w} h={sideDims(s).h} sd={sd} style={{ width: '100%', height: '100%', display: 'block' }} />}
        <div className="pointer-events-none absolute inset-0" style={{ background: f === 'top' ? 'rgba(255,255,255,0)' : f === 'left' || f === 'right' ? 'rgba(11,26,92,.10)' : 'rgba(11,26,92,.04)' }} />
      </div>
    );
  };

  return (
    <div className="relative grid place-items-center select-none touch-none" style={{ width: size * 1.3, height: size * 1.15, perspective: 1400, cursor: 'grab' }}
      onPointerDown={e => { (e.target as Element).setPointerCapture?.(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, r: rot }; }}
      onPointerMove={e => { const g = drag.current; if (!g) return; setRot({ x: Math.max(-80, Math.min(10, g.r.x - (e.clientY - g.y) * 0.4)), y: g.r.y + (e.clientX - g.x) * 0.5 }); }}
      onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
      <div className="absolute bottom-[8%] left-1/2 h-6 -translate-x-1/2 rounded-[50%] bg-[#0B1A5C] opacity-[.08] blur-md" style={{ width: size * 0.9 }} />
      <div className="relative" style={{ width: 1, height: 1, transformStyle: 'preserve-3d', transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}>
        {panel('front', w, h, `translateZ(${d / 2}px)`)}
        {panel('back', w, h, `rotateY(180deg) translateZ(${d / 2}px)`)}
        {panel('right', d, h, `rotateY(90deg) translateZ(${w / 2}px)`)}
        {panel('left', d, h, `rotateY(-90deg) translateZ(${w / 2}px)`)}
        {panel('top', w, d, `rotateX(90deg) translateZ(${h / 2}px)`)}
        {panel('bottom', w, d, `rotateX(-90deg) translateZ(${h / 2}px)`)}
      </div>
    </div>
  );
}
