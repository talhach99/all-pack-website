'use client';
/* AI design box under the canvas (owner pick C, Dec 2026): the customer types a change in plain words; the server
   (/api/studio/ai) answers with a short list of edits, applied here as one undo step. */
import { useRef, useState } from 'react';
import { ArrowUp, Loader2, Sparkles, X } from 'lucide-react';
import { STUDIO_FONTS, type StudioProduct, type StudioSide } from '@/data/studio';
import { boxOf, fitText, safeInset, sideDims, uid, type Design, type Layer, type SideDesign, type Finish } from './engine';
import { textLayer } from './Panels';
import { templatesFor, applyTemplate, type Brand } from './templates';
import { cx } from './ui';

type Op = Record<string, unknown> & { op: string };
const r2 = (v: number) => Math.round(v * 100) / 100;

/** A short, model-friendly description of the design (positions as fractions of each side). */
export function aiContext(product: StudioProduct, sides: StudioSide[], design: Design, side: string, brand: Brand, custom: { name: string }[]) {
  return {
    product: { name: product.name, style: product.style },
    side,
    sides: sides.map(s => {
      const d = sideDims(s), sd = design[s.name];
      return {
        name: s.name, w_in: r2(d.w), h_in: r2(d.h), background: sd?.bg || 'none (plain material)',
        items: (sd?.layers ?? []).filter(l => !l.hidden).slice(0, 25).map(l => ({
          id: l.id, kind: l.kind, x: r2(l.x / d.w), y: r2(l.y / d.h), w: r2(l.w / d.w), rot: l.rot, finish: l.finish ?? 'none',
          ...(l.kind === 'text' ? { text: l.text.text.slice(0, 120), font: l.text.font, color: l.text.color, size_pt: Math.round(l.text.size * 72), bold: l.text.bold } : {}),
          ...(l.kind === 'image' ? { name: l.image.name } : {}),
          ...(l.kind === 'shape' ? { shape: l.shape.shape, fill: l.shape.fill } : {}),
          ...(l.kind === 'path' ? { name: l.path.name, color: l.path.color } : {}),
        })),
      };
    }),
    brand: { name: brand.name, tagline: brand.tagline, website: brand.website, c1: brand.c1, c2: brand.c2, has_logo: !!brand.logo },
    fonts: [...STUDIO_FONTS.map(f => f.name), ...custom.map(f => f.name)],
    templates: templatesFor(product).map(t => t.name),
  };
}

/** Applies the edits to a copy of the design. Unknown ids, sides and fonts are skipped. */
export function applyAiOps(ops: Op[], ctx: { product: StudioProduct; sides: StudioSide[]; design: Design; side: string; stock?: string; brand: Brand; fonts: { name: string }[] }) {
  const d: Design = { ...ctx.design };
  let brand = ctx.brand, changed = 0;
  const sideOf = (name?: unknown) => ctx.sides.find(s => s.name === name) ?? ctx.sides.find(s => s.name === ctx.side) ?? ctx.sides[0];
  const sdOf = (s: StudioSide): SideDesign => d[s.name] ?? { bg: '', layers: [] };
  const fontOk = (f: unknown) => typeof f === 'string' && (STUDIO_FONTS.some(x => x.name === f) || ctx.fonts.some(x => x.name === f)) ? f : undefined;
  const find = (id: unknown) => { for (const s of ctx.sides) { const l = sdOf(s).layers.find(x => x.id === id); if (l) return { s, l }; } return null; };
  const put = (s: StudioSide, l: Layer) => { const sd = sdOf(s); d[s.name] = { ...sd, layers: sd.layers.map(x => (x.id === l.id ? l : x)) }; changed++; };

  for (const o of ops) {
    if (o.op === 'add_text' && typeof o.text === 'string') {
      const s = sideOf(o.side), { w, h } = sideDims(s), sd = sdOf(s);
      let l = textLayer({ w, h, sd, stock: ctx.stock }, { text: o.text, ...(typeof o.color === 'string' && o.color !== 'none' ? { color: o.color } : {}), ...(fontOk(o.font) ? { font: fontOk(o.font) } : {}), ...(typeof o.bold === 'boolean' ? { bold: o.bold } : {}) }, 0.07);
      if (typeof o.size_pt === 'number' && l.kind === 'text') l = fitText({ ...l, text: { ...l.text, size: o.size_pt / 72 } });
      l = { ...l, x: (typeof o.x === 'number' ? o.x : 0.5) * w, y: (typeof o.y === 'number' ? o.y : 0.5) * h };
      d[s.name] = { ...sd, layers: [...sd.layers, l] }; changed++;
    } else if (o.op === 'update') {
      const f = find(o.id), set = (o.set ?? {}) as Record<string, unknown>; if (!f) continue;
      const { w, h } = sideDims(f.s); let l = f.l;
      if (typeof set.x === 'number') l = { ...l, x: set.x * w };
      if (typeof set.y === 'number') l = { ...l, y: set.y * h };
      if (typeof set.rot === 'number') l = { ...l, rot: ((set.rot % 360) + 360) % 360 };
      if (typeof set.opacity === 'number') l = { ...l, opacity: set.opacity };
      if (typeof set.finish === 'string') l = { ...l, finish: set.finish === 'none' ? undefined : set.finish as Finish };
      if (typeof set.w === 'number' && l.w > 0) {
        const k = (set.w * w) / l.w;
        l = l.kind === 'text' ? fitText({ ...l, text: { ...l.text, size: l.text.size * k } }) : { ...l, w: l.w * k, h: l.h * k };
      }
      if (l.kind === 'text') {
        const t = { ...l.text };
        if (typeof set.text === 'string') t.text = set.text;
        if (typeof set.color === 'string' && set.color !== 'none') t.color = set.color;
        if (fontOk(set.font)) t.font = fontOk(set.font)!;
        if (typeof set.size_pt === 'number') t.size = set.size_pt / 72;
        if (typeof set.bold === 'boolean') t.bold = set.bold;
        l = fitText({ ...l, text: t });
      } else if (typeof set.color === 'string') {
        if (l.kind === 'shape') l = { ...l, shape: { ...l.shape, fill: set.color } };
        else if (l.kind === 'path') l = { ...l, path: { ...l.path, color: set.color === 'none' ? l.path.color : set.color } };
        else if (l.kind === 'image' && set.color !== 'none') l = { ...l, image: { ...l.image, adjust: { brightness: 0, contrast: 0, saturation: 0, gray: false, ...l.image.adjust, tint: set.color } } };
      }
      put(f.s, l);
    } else if (o.op === 'delete') {
      const f = find(o.id); if (!f) continue;
      const sd = sdOf(f.s); d[f.s.name] = { ...sd, layers: sd.layers.filter(x => x.id !== f.l.id) }; changed++;
    } else if (o.op === 'align') {
      const f = find(o.id); if (!f) continue;
      const { w, h } = sideDims(f.s), m = safeInset(w, h), b = boxOf(f.l), how = o.how;
      const dx = how === 'left' ? m - b.l : how === 'right' ? w - m - b.r : how === 'hcenter' ? w / 2 - (b.l + b.r) / 2 : 0;
      const dy = how === 'top' ? m - b.t : how === 'bottom' ? h - m - b.b : how === 'vcenter' ? h / 2 - (b.t + b.b) / 2 : 0;
      put(f.s, { ...f.l, x: f.l.x + dx, y: f.l.y + dy });
    } else if (o.op === 'background' && typeof o.color === 'string') {
      const s = sideOf(o.side), sd = sdOf(s); d[s.name] = { ...sd, bg: o.color === 'none' ? '' : o.color }; changed++;
    } else if (o.op === 'copy_to_sides') {
      const f = find(o.id); if (!f) continue;
      const src = sideDims(f.s);
      for (const s of ctx.sides) {
        if (s.name === f.s.name) continue;
        const t = sideDims(s), k = Math.min(t.w / src.w, t.h / src.h), sd = sdOf(s);
        let l = { ...f.l, id: uid(), x: (f.l.x / src.w) * t.w, y: (f.l.y / src.h) * t.h, w: f.l.w * k, h: f.l.h * k } as Layer;
        if (l.kind === 'text') l = fitText({ ...l, text: { ...l.text, size: l.text.size * k } });
        d[s.name] = { ...sd, layers: [...sd.layers, l] };
      }
      changed++;
    } else if (o.op === 'brand') {
      const pick = (k: keyof Brand) => (typeof o[k] === 'string' && o[k] !== 'none' ? { [k]: o[k] } : {});
      brand = { ...brand, ...pick('name'), ...pick('tagline'), ...pick('website'), ...pick('phone'), ...pick('email'), ...pick('c1'), ...pick('c2') }; changed++;
    } else if (o.op === 'template' && typeof o.name === 'string') {
      const want = o.name.toLowerCase(), list = templatesFor(ctx.product);
      const t = list.find(x => x.name.toLowerCase() === want) ?? list.find(x => x.name.toLowerCase().includes(want) || want.includes(x.name.toLowerCase()));
      if (t) { Object.assign(d, applyTemplate(t, ctx.sides, brand)); changed++; }
    }
  }
  return { design: d, brand, changed };
}

const CHIPS = ['Centre my logo', 'Add our website at the bottom', 'Use my brand colours', 'Make the logo gold foil', 'Suggest a starter design'];

/** The typing box. `ask` sends the request and applies the result; it returns the assistant's reply. */
export function AiBox({ ask, compact }: { ask: (message: string) => Promise<string>; compact?: boolean }) {
  const [v, setV] = useState(''), [busy, setBusy] = useState(false), [reply, setReply] = useState<{ text: string; err?: boolean } | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  const send = async (m: string) => {
    const msg = m.trim(); if (!msg || busy) return;
    setBusy(true); setReply(null);
    try { setReply({ text: await ask(msg) }); setV(''); }
    catch (e) { setReply({ text: (e as Error).message || 'Something went wrong. Please try again.', err: true }); }
    finally { setBusy(false); }
  };
  return (
    <div className="rounded-2xl border border-[#DAD6CE] bg-white px-2.5 py-2 shadow-[0_6px_20px_-12px_rgba(10,20,51,.18)]">
      <div className="flex items-baseline gap-2 px-1 pb-1 pt-0.5"><span className="text-[12.5px] font-bold text-[#0A1433]">AI design assistant</span><span className="hidden truncate text-[12px] text-[#8A8578] md:inline">Type what you want changed and it edits your design for you. Undo any time.</span></div>
      <form onSubmit={e => { e.preventDefault(); send(v); }} className="flex items-center gap-2">
        <Sparkles size={19} className="ml-1 shrink-0 text-[#0A208C]" />
        <input ref={ref} value={v} onChange={e => setV(e.target.value.slice(0, 600))} disabled={busy} aria-label="Describe a change to your design"
          placeholder={compact ? 'Describe a change…' : 'Describe a change, e.g. “make the logo gold foil and add our website on the front”'}
          className="h-10 min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-[#9A968D]" />
        <button type="submit" disabled={busy || !v.trim()} title="Apply" aria-label="Apply" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0A1433] text-white transition disabled:bg-[#C9CDD8]">
          {busy ? <Loader2 size={18} className="animate-spin" /> : <ArrowUp size={18} />}
        </button>
      </form>
      {reply ? (
        <div className={cx('mt-1.5 flex items-start gap-2 rounded-lg px-2.5 py-2 text-[12.5px] leading-[1.45]', reply.err ? 'bg-[#FFF6E5] text-[#7A4B00]' : 'bg-[#F4F2EE] text-[#3A3934]')}>
          <span className="flex-1">{reply.text}{!reply.err && <span className="text-[#8A8578]"> You can undo with Ctrl+Z.</span>}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setReply(null)} className="text-[#8A8578] hover:text-[#0B0D12]"><X size={14} /></button>
        </div>
      ) : !compact && (
        <div className="mt-1.5 flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
          {CHIPS.map(c => <button key={c} type="button" disabled={busy} onClick={() => send(c)} className="h-7 shrink-0 whitespace-nowrap rounded-full border border-[#ECEAE5] bg-[#F7F7F5] px-3 text-[12px] font-medium text-[#3A3934] hover:border-[#C9C4B9]">{c}</button>)}
        </div>
      )}
    </div>
  );
}
