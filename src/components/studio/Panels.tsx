'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  UploadCloud, Smartphone, Loader2, Type, Square, Circle, Triangle, Star, Minus, RectangleHorizontal, Eye, EyeOff, Lock, Unlock, ChevronUp, ChevronDown, Trash2,
  Copy, AlignCenterHorizontal, AlignCenterVertical, FlipHorizontal2, Bold, Italic, AlignLeft, AlignCenter, AlignRight, ImageIcon, CheckCircle2, AlertTriangle, Replace, Lightbulb,
} from 'lucide-react';
import { STUDIO_FONTS, fontLabel, type StudioProduct } from '@/data/studio';
import { dpiOf, fitText, uid, type Layer, type SideDesign, type ShapeKind, type TextProps, type Check, type Options } from './engine';
import type { Uploaded } from './upload';
import { Label, IconBtn, NumField, Slider, Swatches, Seg, Select, cx } from './ui';

export type EditorApi = {
  w: number; h: number; side: string; sd: SideDesign; sel: Layer | null; uploads: Uploaded[]; brand: string[];
  copy: Record<string, string>; session: string; uploading: number;
  add: (l: Layer) => void; update: (l: Layer, mode?: 'now' | 'later') => void; remove: (id: string) => void; duplicate: (id: string) => void;
  move: (id: string, dir: 1 | -1) => void; select: (id: string | null) => void; setBg: (c: string) => void; replaceLayers: (ls: Layer[]) => void;
  onFiles: (files: FileList | File[]) => void; addImage: (u: Uploaded) => void; commit: () => void; armPhone: () => void;
};

export const TABS = [
  { id: 'upload', label: 'Upload', icon: UploadCloud },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'shapes', label: 'Shapes', icon: Square },
  { id: 'ideas', label: 'Layouts', icon: Lightbulb },
  { id: 'layers', label: 'Layers', icon: ImageIcon },
] as const;
export type TabId = (typeof TABS)[number]['id'];

const H = ({ children }: { children: React.ReactNode }) => <h2 className="text-[17px] font-extrabold tracking-[-.02em] text-[#0B0D12]">{children}</h2>;

/* ---------------- Upload ---------------- */
function UploadPanel({ api }: { api: EditorApi }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [qr, setQr] = useState('');
  useEffect(() => {
    const url = `${location.origin}/studio/phone?s=${api.session}`;
    QRCode.toDataURL(url, { margin: 1, width: 240, color: { dark: '#0B0D12', light: '#FFFFFF' } }).then(setQr).catch(() => setQr(''));
    api.armPhone();
  }, [api.session]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="grid gap-5">
      <H>{api.copy['studio.upload.title']}</H>
      <button type="button" onClick={() => input.current?.click()}
        onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={e => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) api.onFiles(e.dataTransfer.files); }}
        className={cx('grid place-items-center gap-1.5 rounded-2xl border-[1.5px] border-dashed px-4 py-7 text-center transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B43F0]', over ? 'border-[#2B43F0] bg-[#EEF1FF]' : 'border-[#C9D0F5] bg-[#F7F8FF] hover:border-[#2B43F0]')}>
        {api.uploading ? <Loader2 className="animate-spin text-[#2B43F0]" size={26} /> : <UploadCloud className="text-[#2B43F0]" size={28} />}
        <span className="text-[15px] font-bold text-[#0A208C]">{api.uploading ? `Uploading ${api.uploading} file${api.uploading > 1 ? 's' : ''}…` : 'Drop files or browse'}</span>
        <span className="text-[12px] text-[#6B7280]">{api.copy['studio.upload.hint']}</span>
      </button>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif" multiple hidden onChange={e => { if (e.target.files?.length) api.onFiles(e.target.files); e.target.value = ''; }} />
      <div className="hidden items-center gap-4 rounded-2xl border border-[#E6E8EF] p-4 lg:flex">
        <div className="grid h-[84px] w-[84px] shrink-0 place-items-center rounded-lg border border-[#E6E8EF] bg-white p-1">{qr ? <img src={qr} alt="QR code to upload from your phone" className="h-full w-full" /> : <Loader2 className="animate-spin text-[#9CA3AF]" size={18} />}</div>
        <div>
          <div className="flex items-center gap-1.5 text-[14px] font-bold"><Smartphone size={15} className="text-[#2B43F0]" />{api.copy['studio.upload.phone']}</div>
          <p className="mt-1 text-[12px] leading-[1.5] text-[#6B7280]">{api.copy['studio.upload.phoneText']}</p>
        </div>
      </div>
      {api.uploads.length > 0 && (
        <div>
          <Label>Your files</Label>
          <div className="grid grid-cols-2 gap-2.5">
            {api.uploads.map(u => (
              <button key={u.url} type="button" onClick={() => api.addImage(u)} title={`Add ${u.name}`} className="group relative grid aspect-square place-items-center overflow-hidden rounded-xl border border-[#E6E8EF] bg-[repeating-conic-gradient(#F3F4F6_0_25%,#fff_0_50%)] bg-[length:16px_16px] p-3 transition hover:border-[#2B43F0]">
                <img src={u.url} alt={u.name} className="max-h-full max-w-full object-contain" />
                <span className="absolute inset-x-0 bottom-0 truncate bg-white/90 px-2 py-1 text-left text-[11px] font-semibold text-[#374151]">{u.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <p className="rounded-xl bg-[#F6F7FB] p-3.5 text-[12.5px] leading-[1.55] text-[#4B5563]">{api.copy['studio.upload.noArt']}</p>
    </div>
  );
}

/* ---------------- Text ---------------- */
const textLayer = (api: EditorApi, t: Partial<TextProps>, sizeK: number): Layer => {
  const dark = api.sd.bg && ['#0B0D12', '#0A208C', '#2B43F0', '#0F766E', '#15803D', '#7C3AED', '#78350F', '#DC2626', '#DB2777'].includes(api.sd.bg.toUpperCase());
  const size = Math.max(0.12, Math.min(3, Math.min(api.w, api.h) * sizeK));
  const text: TextProps = { text: 'Your text', font: 'Plus Jakarta Sans Variable', size, color: dark ? '#FFFFFF' : '#0B0D12', bold: false, italic: false, align: 'center', spacing: 0, curve: 0, ...t };
  let l = fitText({ id: uid(), kind: 'text', x: api.w / 2, y: api.h / 2, w: 1, h: 1, rot: 0, opacity: 1, text }) as Extract<Layer, { kind: 'text' }>;
  const room = (api.w - 2 * Math.min(0.25, Math.min(api.w, api.h) * 0.06)) * 0.92;
  if (l.w > room) l = fitText({ ...l, text: { ...l.text, size: l.text.size * (room / l.w) } });
  return l;
};
const COMBOS: { label: string; t: Partial<TextProps>; k: number; style: React.CSSProperties }[] = [
  { label: 'BRAND', t: { text: 'BRAND', font: 'Plus Jakarta Sans Variable', bold: true, spacing: 4 }, k: 0.14, style: { fontFamily: 'Plus Jakarta Sans Variable', fontWeight: 800, letterSpacing: '.04em' } },
  { label: 'Classic', t: { text: 'Classic', font: 'Playfair Display', bold: true, italic: true }, k: 0.14, style: { fontFamily: 'Playfair Display', fontWeight: 700, fontStyle: 'italic' } },
  { label: 'BOLD', t: { text: 'BOLD', font: 'Bebas Neue', spacing: 2 }, k: 0.18, style: { fontFamily: 'Bebas Neue', fontSize: 26, letterSpacing: '.02em' } },
  { label: 'Handmade', t: { text: 'Handmade', font: 'Dancing Script', bold: true }, k: 0.15, style: { fontFamily: 'Dancing Script', fontWeight: 700, fontSize: 22 } },
  { label: 'MODERN', t: { text: 'MODERN', font: 'Montserrat', bold: false, spacing: 30 }, k: 0.09, style: { fontFamily: 'Montserrat', letterSpacing: '.3em', fontSize: 13 } },
  { label: 'Curved', t: { text: 'CURVED TEXT', font: 'Oswald', bold: true, curve: 45, spacing: 6 }, k: 0.1, style: { fontFamily: 'Oswald', fontWeight: 700 } },
];
function TextPanel({ api }: { api: EditorApi }) {
  return (
    <div className="grid gap-5">
      <H>Text</H>
      <div className="grid gap-2">
        <button type="button" className="ap-sbtn ap-sbtn-pri h-11 justify-center" onClick={() => api.add(textLayer(api, { text: 'Add a heading', bold: true }, 0.12))}><Type size={16} />Add a heading</button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="ap-sbtn justify-center" onClick={() => api.add(textLayer(api, { text: 'Subheading', bold: true }, 0.07))}>Subheading</button>
          <button type="button" className="ap-sbtn justify-center" onClick={() => api.add(textLayer(api, { text: 'Small text' }, 0.045))}>Small text</button>
        </div>
      </div>
      <div>
        <Label>Text styles</Label>
        <div className="grid grid-cols-2 gap-2.5">
          {COMBOS.map(c => (
            <button key={c.label} type="button" onClick={() => api.add(textLayer(api, c.t, c.k))} className="grid h-[76px] place-items-center rounded-xl border border-[#E6E8EF] bg-white text-[18px] text-[#0B0D12] transition hover:border-[#2B43F0] hover:bg-[#F7F8FF]" style={c.style}>{c.label}</button>
          ))}
        </div>
      </div>
      <p className="text-[12.5px] leading-[1.55] text-[#6B7280]">Tip: double-click any text on your design (or tap Edit text on a phone) to change the words.</p>
    </div>
  );
}

/* ---------------- Shapes and background ---------------- */
const SHAPES: [ShapeKind, React.ReactNode, string][] = [
  ['rect', <Square key="r" size={22} />, 'Square'], ['rounded', <RectangleHorizontal key="rr" size={22} />, 'Rounded rectangle'], ['circle', <Circle key="c" size={22} />, 'Circle'],
  ['triangle', <Triangle key="t" size={22} />, 'Triangle'], ['star', <Star key="s" size={22} />, 'Star'], ['line', <Minus key="l" size={22} />, 'Line'],
];
function ShapesPanel({ api }: { api: EditorApi }) {
  const addShape = (shape: ShapeKind) => {
    const k = Math.min(api.w, api.h) * 0.32, w = shape === 'line' ? Math.min(api.w * 0.5, k * 1.6) : shape === 'rounded' ? k * 1.5 : k;
    api.add({ id: uid(), kind: 'shape', x: api.w / 2, y: api.h / 2, w, h: shape === 'line' ? Math.max(0.15, k * 0.12) : k, rot: 0, opacity: 1, shape: { shape, fill: shape === 'line' ? 'none' : '#0A208C', stroke: '#0A208C', strokeW: shape === 'line' ? Math.max(0.03, k * 0.04) : 0 } });
  };
  const band = () => api.add({ id: uid(), kind: 'shape', x: api.w / 2, y: api.h / 2, w: api.w, h: api.h * 0.28, rot: 0, opacity: 1, shape: { shape: 'rect', fill: '#0A208C', stroke: '#0A208C', strokeW: 0 } });
  return (
    <div className="grid gap-5">
      <H>Shapes and color</H>
      <div className="grid grid-cols-3 gap-2.5">
        {SHAPES.map(([k, icon, label]) => (
          <button key={k} type="button" title={label} aria-label={`Add ${label}`} onClick={() => addShape(k)} className="grid aspect-square place-items-center rounded-xl border border-[#E6E8EF] bg-white text-[#0A208C] transition hover:border-[#2B43F0] hover:bg-[#F7F8FF]">{icon}</button>
        ))}
      </div>
      <button type="button" className="ap-sbtn justify-center" onClick={band}>Add a full-width color band</button>
      <div>
        <Label>Background color of this side</Label>
        <Swatches value={api.sd.bg} extra={api.brand} onChange={c => api.setBg(c)} />
      </div>
    </div>
  );
}

/* ---------------- Ready-made layouts ---------------- */
function IdeasPanel({ api }: { api: EditorApi }) {
  const { w, h } = api, m = Math.min(w, h);
  const logo = api.uploads[0];
  const img = (cx0: number, cy0: number, maxW: number, maxH: number): Layer => {
    if (!logo) return fitText({ id: uid(), kind: 'text', x: cx0, y: cy0, w: 1, h: 1, rot: 0, opacity: 1, text: { text: 'YOUR LOGO', font: 'Plus Jakarta Sans Variable', size: Math.min(maxH * 0.4, maxW * 0.16), color: '#0A208C', bold: true, italic: false, align: 'center', spacing: 4, curve: 0 } });
    const r = logo.origW / logo.origH, lw = Math.min(maxW, maxH * r);
    return { id: uid(), kind: 'image', x: cx0, y: cy0, w: lw, h: lw / r, rot: 0, opacity: 1, image: { src: logo.url, name: logo.name, origW: logo.origW, origH: logo.origH } };
  };
  const txt = (s: string, x: number, y: number, size: number, o: Partial<TextProps> = {}): Layer => fitText({ id: uid(), kind: 'text', x, y, w: 1, h: 1, rot: 0, opacity: 1, text: { text: s, font: 'Plus Jakarta Sans Variable', size, color: '#0B0D12', bold: true, italic: false, align: 'center', spacing: 0, curve: 0, ...o } });
  const ideas: { name: string; make: () => { bg?: string; layers: Layer[] }; thumb: React.ReactNode }[] = [
    { name: 'Logo in the centre', make: () => ({ layers: [img(w / 2, h / 2, w * 0.55, h * 0.55)] }), thumb: <div className="h-7 w-7 rounded-full bg-[#0A208C]" /> },
    { name: 'Logo with brand name', make: () => ({ layers: [img(w / 2, h * 0.4, w * 0.45, h * 0.38), txt('Your Brand', w / 2, h * 0.72, m * 0.11), txt('YOUR TAGLINE HERE', w / 2, h * 0.84, m * 0.04, { bold: false, spacing: 30, color: '#4B5563' })] }), thumb: <div className="grid justify-items-center gap-1"><div className="h-5 w-5 rounded-full bg-[#0A208C]" /><div className="h-1.5 w-12 rounded bg-[#0B0D12]" /><div className="h-1 w-8 rounded bg-[#9CA3AF]" /></div> },
    { name: 'Color band', make: () => ({ layers: [{ id: uid(), kind: 'shape', x: w / 2, y: h / 2, w, h: h * 0.3, rot: 0, opacity: 1, shape: { shape: 'rect', fill: '#0A208C', stroke: '#0A208C', strokeW: 0 } }, txt('YOUR BRAND', w / 2, h / 2, Math.min(h * 0.14, w * 0.09), { color: '#FFFFFF', spacing: 8 })] }), thumb: <div className="grid h-4 w-full place-items-center bg-[#0A208C]"><div className="h-1 w-10 rounded bg-white" /></div> },
    { name: 'Bold color', make: () => ({ bg: '#0A208C', layers: [img(w / 2, h * 0.42, w * 0.4, h * 0.34), txt('Your Brand', w / 2, h * 0.74, m * 0.11, { color: '#FFFFFF' })] }), thumb: <div className="grid h-full w-full place-items-center bg-[#0A208C]"><div className="h-1.5 w-10 rounded bg-white" /></div> },
    { name: 'Corner logo and website', make: () => ({ layers: [img(m * 0.22 + safeOf(w, h), m * 0.16 + safeOf(w, h), m * 0.36, m * 0.24), txt('yourbrand.com', w - safeOf(w, h) - m * 0.28, h - safeOf(w, h) - m * 0.06, m * 0.05, { bold: false, align: 'right' })] }), thumb: <div className="relative h-full w-full"><div className="absolute left-2 top-2 h-3 w-3 rounded-full bg-[#0A208C]" /><div className="absolute bottom-2 right-2 h-1 w-8 rounded bg-[#6B7280]" /></div> },
    { name: 'Pattern of logos', make: () => {
      const cols = Math.max(2, Math.round(w / (m * 0.3))), rows = Math.max(2, Math.round(h / (m * 0.3))), cell = Math.min(w / cols, h / rows) * 0.55;
      const ls: Layer[] = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) ls.push(img(((c + 0.5 + (r % 2) * 0.5) * w) / cols - (r % 2 ? w / cols / 2 : 0), ((r + 0.5) * h) / rows, cell, cell));
      return { layers: ls };
    }, thumb: <div className="grid grid-cols-4 gap-1.5 p-2">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-2 w-2 rounded-full bg-[#0A208C]" />)}</div> },
  ];
  return (
    <div className="grid gap-5">
      <H>Ready-made layouts</H>
      <p className="-mt-2 text-[12.5px] leading-[1.55] text-[#6B7280]">{logo ? 'Uses your latest upload. Everything stays editable.' : 'Upload your logo first and it will be placed for you. Everything stays editable.'}</p>
      <div className="grid grid-cols-2 gap-2.5">
        {ideas.map(i => (
          <button key={i.name} type="button" onClick={() => { const r = i.make(); if (r.bg) api.setBg(r.bg); api.replaceLayers(r.layers); }} className="group text-left">
            <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl border border-[#E6E8EF] bg-white transition group-hover:border-[#2B43F0]">{i.thumb}</div>
            <div className="mt-1.5 text-[12px] font-semibold text-[#374151]">{i.name}</div>
          </button>
        ))}
      </div>
      <p className="text-[12px] text-[#9CA3AF]">A layout replaces what is on this side. Use undo to go back.</p>
    </div>
  );
}
const safeOf = (w: number, h: number) => Math.min(0.25, Math.min(w, h) * 0.06);

/* ---------------- Layers ---------------- */
export const layerName = (l: Layer) => (l.kind === 'text' ? l.text.text.split('\n')[0].slice(0, 28) || 'Text' : l.kind === 'image' ? l.image.name.replace(/\.[a-z0-9]+$/i, '').slice(0, 28) || 'Image' : ({ rect: 'Square', rounded: 'Rectangle', circle: 'Circle', triangle: 'Triangle', star: 'Star', line: 'Line' } as const)[l.shape.shape]);
function LayersPanel({ api }: { api: EditorApi }) {
  const list = [...api.sd.layers].reverse();
  return (
    <div className="grid gap-4">
      <H>Layers</H>
      {!list.length && <p className="text-[13px] text-[#6B7280]">Nothing on the {api.side.toLowerCase()} yet. Add a logo, text or shape.</p>}
      <ul className="grid gap-1">
        {list.map((l, i) => (
          <li key={l.id}>
            <div className={cx('flex items-center gap-2 rounded-lg px-2 py-1.5', api.sel?.id === l.id ? 'bg-[#EEF1FF]' : 'hover:bg-[#F6F7FB]')}>
              <button type="button" onClick={() => api.select(l.id)} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-md border border-[#E6E8EF] bg-white text-[#6B7280]">
                  {l.kind === 'image' ? <img src={l.image.src} alt="" className="max-h-full max-w-full" /> : l.kind === 'text' ? <Type size={14} /> : <Square size={14} />}
                </span>
                <span className={cx('truncate text-[13px] font-semibold', api.sel?.id === l.id ? 'text-[#0A208C]' : 'text-[#1F2937]', l.hidden && 'opacity-50')}>{layerName(l)}</span>
              </button>
              <IconBtn title="Move up" disabled={i === 0} onClick={() => api.move(l.id, 1)} className="!h-7 !w-7"><ChevronUp size={15} /></IconBtn>
              <IconBtn title="Move down" disabled={i === list.length - 1} onClick={() => api.move(l.id, -1)} className="!h-7 !w-7"><ChevronDown size={15} /></IconBtn>
              <IconBtn title={l.hidden ? 'Show' : 'Hide'} onClick={() => api.update({ ...l, hidden: !l.hidden })} className="!h-7 !w-7">{l.hidden ? <EyeOff size={15} /> : <Eye size={15} />}</IconBtn>
              <IconBtn title={l.locked ? 'Unlock' : 'Lock'} onClick={() => api.update({ ...l, locked: !l.locked })} className="!h-7 !w-7">{l.locked ? <Lock size={15} /> : <Unlock size={15} />}</IconBtn>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LeftPanel({ tab, api }: { tab: TabId; api: EditorApi }) {
  if (tab === 'upload') return <UploadPanel api={api} />;
  if (tab === 'text') return <TextPanel api={api} />;
  if (tab === 'shapes') return <ShapesPanel api={api} />;
  if (tab === 'ideas') return <IdeasPanel api={api} />;
  return <LayersPanel api={api} />;
}

/* ---------------- Right panel: the selected item, or the product and checks ---------------- */
export function Properties({ api, product, opts, setOpts, checks, onFix, textRef }: {
  api: EditorApi; product: StudioProduct; opts: Options; setOpts: (o: Options) => void; checks: Check[]; onFix: (c: Check) => void; textRef: React.RefObject<HTMLTextAreaElement | null>;
}) {
  const l = api.sel;
  if (!l) {
    return (
      <div className="grid gap-5">
        <div>
          <div className="text-[17px] font-extrabold tracking-[-.02em]">{product.name}</div>
          <div className="mt-0.5 text-[12.5px] text-[#6B7280]">{api.side} · print area {+api.w.toFixed(2)} × {+api.h.toFixed(2)} in</div>
        </div>
        <Select label="Size" value={opts.size} options={product.sizes} onChange={v => setOpts({ ...opts, size: v })} />
        <Select label="Material" value={opts.material} options={product.materials} onChange={v => setOpts({ ...opts, material: v })} />
        <div>
          <Label>Printing</Label>
          <div className="grid gap-2">
            {product.methods.map(m => (
              <button key={m} type="button" onClick={() => setOpts({ ...opts, method: m })} className={cx('flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-[13.5px] font-semibold transition', opts.method === m ? 'border-[#2B43F0] bg-[#F7F8FF] text-[#0A208C] ring-1 ring-[#2B43F0]' : 'border-[#E3E6EE] hover:border-[#C3C9DA]')}>
                <span>{m}<span className="block text-[11.5px] font-medium text-[#6B7280]">{METHOD_NOTE[m] ?? 'Our team will confirm the best option.'}</span></span>
                {opts.method === m && <CheckCircle2 size={17} className="shrink-0 text-[#2B43F0]" />}
              </button>
            ))}
          </div>
        </div>
        <div>
          <Label>Background color</Label>
          <Swatches value={api.sd.bg} extra={api.brand} onChange={c => api.setBg(c)} />
        </div>
        <div>
          <Label>Print check</Label>
          <ul className="grid gap-1.5">
            {checks.map((c, i) => (
              <li key={i}>
                <button type="button" disabled={!c.layer} onClick={() => onFix(c)} className={cx('flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-semibold leading-[1.45]', c.level === 'ok' ? 'bg-[#F0FDF4] text-[#166534]' : 'bg-[#FFFBEB] text-[#92400E]', c.layer && 'hover:brightness-[.98]')}>
                  {c.level === 'ok' ? <CheckCircle2 size={15} className="mt-px shrink-0" /> : <AlertTriangle size={15} className="mt-px shrink-0" />}{c.text}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  const set = (patch: Partial<Layer>, mode: 'now' | 'later' = 'later') => api.update({ ...l, ...patch } as Layer, mode);
  const setText = (patch: Partial<TextProps>, mode: 'now' | 'later' = 'later') => { if (l.kind === 'text') api.update(fitText({ ...l, text: { ...l.text, ...patch } }), mode); };
  const centerH = () => set({ x: api.w / 2 }, 'now'), centerV = () => set({ y: api.h / 2 }, 'now');
  return (
    <div className="grid gap-5">
      <div className="flex items-center justify-between">
        <div className="min-w-0 truncate text-[17px] font-extrabold tracking-[-.02em]">{layerName(l)}</div>
        <div className="flex">
          <IconBtn title="Duplicate (Ctrl+D)" onClick={() => api.duplicate(l.id)}><Copy size={16} /></IconBtn>
          <IconBtn title={l.locked ? 'Unlock' : 'Lock'} onClick={() => set({ locked: !l.locked }, 'now')}>{l.locked ? <Lock size={16} /> : <Unlock size={16} />}</IconBtn>
          <IconBtn title="Delete (Del)" onClick={() => api.remove(l.id)} className="hover:!bg-[#FEF2F2] hover:!text-[#B91C1C]"><Trash2 size={16} /></IconBtn>
        </div>
      </div>

      {l.kind === 'text' && <>
        <textarea ref={textRef} rows={Math.min(4, l.text.text.split('\n').length + 1)} value={l.text.text} onChange={e => setText({ text: e.target.value })} onBlur={api.commit} aria-label="Text"
          className="w-full resize-none rounded-lg border border-[#E3E6EE] px-3 py-2.5 text-[15px] font-medium outline-none focus:border-[#2B43F0] focus:ring-2 focus:ring-[#2B43F0]/15" />
        <label className="block">
          <Label>Font</Label>
          <select value={l.text.font} onChange={e => { const f = STUDIO_FONTS.find(x => x.name === e.target.value); setText({ font: e.target.value, bold: f?.bold ? l.text.bold : false }, 'now'); document.fonts?.load(`700 40px "${e.target.value}"`).then(() => api.update(fitText({ ...l, text: { ...l.text, font: e.target.value, bold: f?.bold ? l.text.bold : false } }), 'later')); }}
            className="h-10 w-full rounded-lg border border-[#E3E6EE] bg-white px-3 text-[15px] outline-none focus:border-[#2B43F0]" style={{ fontFamily: `"${l.text.font}"` }}>
            {STUDIO_FONTS.map(f => <option key={f.name} value={f.name} style={{ fontFamily: `"${f.name}"` }}>{fontLabel(f.name)}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <NumField value={l.text.size * 72} decimals={0} suffix="pt" step={1} min={4} max={2000} onChange={v => setText({ size: v / 72 })} />
          <div className="flex rounded-lg bg-[#F1F3F9] p-1">
            <IconBtn title="Bold" active={l.text.bold} disabled={!STUDIO_FONTS.find(f => f.name === l.text.font)?.bold} onClick={() => setText({ bold: !l.text.bold }, 'now')} className="!h-8 !w-8"><Bold size={15} /></IconBtn>
            <IconBtn title="Italic" active={l.text.italic} onClick={() => setText({ italic: !l.text.italic }, 'now')} className="!h-8 !w-8"><Italic size={15} /></IconBtn>
          </div>
        </div>
        {!l.text.curve && l.text.text.includes('\n') && <Seg value={l.text.align} onChange={v => setText({ align: v }, 'now')} options={[['left', <AlignLeft key="l" size={15} />, 'Align left'], ['center', <AlignCenter key="c" size={15} />, 'Align centre'], ['right', <AlignRight key="r" size={15} />, 'Align right']]} />}
        <div><Label>Text color</Label><Swatches value={l.text.color} extra={api.brand} onChange={c => setText({ color: c }, 'now')} /></div>
        <Slider label="Curve" value={l.text.curve} min={-100} max={100} onChange={v => setText({ curve: v })} onDone={api.commit} />
        <Slider label="Letter spacing" value={l.text.spacing} min={-10} max={60} onChange={v => setText({ spacing: v })} onDone={api.commit} />
      </>}

      {l.kind === 'image' && (
        <div className={cx('flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-[12.5px] font-semibold leading-[1.45]', dpiOf(l) >= 300 ? 'bg-[#F0FDF4] text-[#166534]' : dpiOf(l) >= 150 ? 'bg-[#F0F9FF] text-[#075985]' : 'bg-[#FFFBEB] text-[#92400E]')}>
          {dpiOf(l) >= 150 ? <CheckCircle2 size={16} className="mt-px shrink-0" /> : <AlertTriangle size={16} className="mt-px shrink-0" />}
          <span>{dpiOf(l) >= 300 ? 'Excellent print quality' : dpiOf(l) >= 150 ? 'Good print quality' : 'May print blurry — use a larger file or make it smaller'}<span className="block font-medium opacity-80">{dpiOf(l)} DPI at this size</span></span>
        </div>
      )}

      {l.kind === 'shape' && <>
        {l.shape.shape !== 'line' && <div><Label>Fill</Label><Swatches value={l.shape.fill} extra={api.brand} allowNone onChange={c => set({ shape: { ...l.shape, fill: c } } as Partial<Layer>, 'now')} /></div>}
        <div><Label>{l.shape.shape === 'line' ? 'Line color' : 'Outline'}</Label><Swatches value={l.shape.stroke} extra={api.brand} onChange={c => set({ shape: { ...l.shape, stroke: c, strokeW: l.shape.strokeW || 0.04 } } as Partial<Layer>, 'now')} /></div>
        <Slider label={l.shape.shape === 'line' ? 'Line thickness' : 'Outline thickness'} value={Math.round(l.shape.strokeW * 72)} min={0} max={36} unit=" pt" onChange={v => set({ shape: { ...l.shape, strokeW: v / 72 } } as Partial<Layer>)} onDone={api.commit} />
      </>}

      <div>
        <Label>Size and position</Label>
        <div className="grid grid-cols-2 gap-2">
          <NumField value={l.w} suffix="W in" onChange={v => { if (l.kind === 'text') setText({ size: l.text.size * (v / l.w) }); else set(l.kind === 'image' ? { w: v, h: (v / l.w) * l.h } : { w: v }); }} />
          <NumField value={l.h} suffix="H in" onChange={v => { if (l.kind === 'text') setText({ size: l.text.size * (v / l.h) }); else set(l.kind === 'image' ? { h: v, w: (v / l.h) * l.w } : { h: v }); }} />
          <NumField value={l.rot} decimals={0} suffix="° turn" step={1} min={0} max={360} onChange={v => set({ rot: v % 360 })} />
          <NumField value={Math.round((l.opacity ?? 1) * 100)} suffix="% visible" step={5} min={5} max={100} onChange={v => set({ opacity: v / 100 })} />
        </div>
        <div className="mt-2 flex gap-1">
          <IconBtn title="Centre left to right" onClick={centerH}><AlignCenterVertical size={16} /></IconBtn>
          <IconBtn title="Centre top to bottom" onClick={centerV}><AlignCenterHorizontal size={16} /></IconBtn>
          {l.kind === 'image' && <IconBtn title="Mirror" active={!!l.flipX} onClick={() => set({ flipX: !l.flipX }, 'now')}><FlipHorizontal2 size={16} /></IconBtn>}
          {l.kind === 'image' && api.uploads.length > 1 && <ReplaceMenu api={api} l={l} />}
        </div>
      </div>
      <button type="button" className="ap-sbtn justify-center" onClick={() => api.select(null)}>Done</button>
    </div>
  );
}

function ReplaceMenu({ api, l }: { api: EditorApi; l: Extract<Layer, { kind: 'image' }> }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <IconBtn title="Replace image" active={open} onClick={() => setOpen(v => !v)}><Replace size={16} /></IconBtn>
      {open && (
        <div className="absolute right-0 top-10 z-20 grid w-56 grid-cols-3 gap-2 rounded-xl border border-[#E6E8EF] bg-white p-2.5 shadow-xl">
          {api.uploads.map(u => (
            <button key={u.url} type="button" title={u.name} onClick={() => { const r = u.origW / u.origH; api.update({ ...l, h: l.w / r, image: { src: u.url, name: u.name, origW: u.origW, origH: u.origH } }, 'now'); setOpen(false); }} className="grid aspect-square place-items-center rounded-lg border border-[#E6E8EF] p-1 hover:border-[#2B43F0]">
              <img src={u.url} alt={u.name} className="max-h-full max-w-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const METHOD_NOTE: Record<string, string> = {
  'Offset printing': 'Sharpest color, best for larger runs',
  'Digital printing': 'Fast turnaround, smaller quantities',
  'Screen printing': 'Bold, solid spot colors',
  'DTF printing': 'Full color on fabric and apparel',
};
