'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  UploadCloud, Smartphone, Loader2, Type, Square, Circle, Triangle, Star, Minus, RectangleHorizontal, Eye, EyeOff, Lock, Unlock, ChevronUp, ChevronDown,
  LayoutTemplate, Shapes, PaintBucket, Layers, Search, QrCode, Group, Package, Wand2,
} from 'lucide-react';
import type { StudioProduct, StudioSide } from '@/data/studio';
import { fitText, uid, isPrinted, stockOf, sideDims, type Layer, type SideDesign, type ShapeKind, type TextProps, type Pattern, type Design } from './engine';
import type { Uploaded } from './upload';
import { GRAPHICS, graphicLayer, loadIcons, iconLayer, qrLayer, type IconData, type QrKind, type QrFields } from './graphics';
import { templatesFor, applyTemplate, type Brand, type Template } from './templates';
import { SideView, LayerShape } from './Canvas';
import { Label, IconBtn, Swatches, cx, Slider } from './ui';

export type AlignHow = 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom';
export type EditorApi = {
  product: StudioProduct; sides: StudioSide[]; design: Design; w: number; h: number; side: string; sd: SideDesign; stock?: string; sel: Layer[]; uploads: Uploaded[]; brandColors: string[];
  brand: Brand; setBrand: (b: Brand) => void; copy: Record<string, string>; session: string; uploading: number;
  add: (l: Layer | Layer[]) => void; update: (l: Layer, mode?: 'now' | 'later') => void; updateMany: (ls: Layer[], mode?: 'now' | 'later') => void;
  remove: (ids: string[]) => void; duplicate: (ids: string[]) => void; arrange: (ids: string[], to: 'front' | 'back' | 'up' | 'down') => void;
  group: (ids: string[]) => void; ungroup: (ids: string[]) => void; align: (ids: string[], how: AlignHow) => void; distribute: (ids: string[], axis: 'h' | 'v') => void;
  select: (ids: string[]) => void; setBg: (c: string) => void; setPattern: (p: Pattern | undefined) => void; setDesign: (d: Design) => void;
  onFiles: (files: FileList | File[]) => void; addImage: (u: Uploaded) => void; commit: () => void; armPhone: () => void;
  openBg: (l: Layer) => void; openCrop: (l: Layer) => void; editText: (id: string) => void; fonts: { name: string; url: string }[]; addFont: (f: File) => void;
  copyToSides: (ids: string[]) => void;
};

/** Left rail, in the order shown: setup (Product, Layers), then the tools that add things. */
export const TABS = [
  { id: 'product', label: 'Product', icon: Package },
  { id: 'layers', label: 'Layers', icon: Layers },
  { id: 'starter', label: 'Quick start', icon: Wand2 },
  { id: 'upload', label: 'Uploads', icon: UploadCloud },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'graphics', label: 'Clipart', icon: Shapes },
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'background', label: 'Background', icon: PaintBucket },
] as const;
/** Tabs shown for a product: clothing has no Background fill (it would print a solid block on the shirt). */
export const tabsFor = (p: Pick<StudioProduct, 'style'>) => TABS.filter(t => !(t.id === 'background' && p.style === 'apparel'));
/** Where the rail draws a thin divider (after these tabs). */
export const TAB_BREAKS: string[] = ['layers'];
export type TabId = (typeof TABS)[number]['id'];

const H = ({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) => (
  <div><h2 className="text-[17px] font-extrabold tracking-[-.02em] text-[#0B0D12]">{children}</h2>{sub && <p className="mt-1 text-[12.5px] leading-[1.5] text-[#6B7280]">{sub}</p>}</div>
);
const Tile = ({ onClick, title, children, className }: { onClick: () => void; title: string; children: React.ReactNode; className?: string }) => (
  <button type="button" title={title} aria-label={title} onClick={onClick} className={cx('grid place-items-center rounded-xl border border-[#E6E8EF] bg-white transition hover:border-[#2B43F0] hover:bg-[#F7F8FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B43F0]', className)}>{children}</button>
);

/* ---------------- Upload ---------------- */
function UploadPanel({ api }: { api: EditorApi }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [qr, setQr] = useState('');
  useEffect(() => {
    QRCode.toDataURL(`${location.origin}/studio/phone?s=${api.session}`, { margin: 1, width: 240 }).then(setQr).catch(() => setQr(''));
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
          <Label>Your files · tap to add</Label>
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
      <p className="rounded-xl bg-[#F6F7FB] p-3.5 text-[12.5px] leading-[1.55] text-[#4B5563]">After adding a picture, select it and use <b>Remove background</b> in the toolbar above your design to cut out your logo or photo, and <b>Crop</b> to trim it.</p>
      <p className="rounded-xl bg-[#F6F7FB] p-3.5 text-[12.5px] leading-[1.55] text-[#4B5563]">{api.copy['studio.upload.noArt']}</p>
    </div>
  );
}

/* ---------------- Quick start: brand + what to show + style → three starter designs ---------------- */
const STYLES: [string, string[]][] = [
  ['Minimal', ['gallery', 'clinical', 'minimal', 'pill', 'swiss', 'monogram', 'skincare', 'corporate']],
  ['Luxury', ['frame', 'burgundy', 'jewel', 'midnight', 'navy', 'luxury', 'spine', 'charcoal', 'brass']],
  ['Festive', ['eid', 'festive', 'ramadan', 'arch', 'plum', 'sweets', 'wedding', 'seal']],
  ['Natural', ['forest', 'organic', 'kraft', 'teal', 'honey', 'eco', 'tea', 'candle', 'sand', 'leaf']],
  ['Bold', ['tech', 'stripes', 'signal', 'cobalt', 'slate', 'orange', 'pizza', 'fashion', 'launch', 'varsity', 'snack']],
  ['Playful', ['kids', 'pet', 'bakery', 'fastfood', 'thanks-script', 'script', 'event']],
];
const SHOW: [keyof Brand, string][] = [['tagline', 'Tagline'], ['website', 'Website'], ['phone', 'Phone'], ['email', 'Email'], ['address', 'Address']];
const isLight = (c: string) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 200; };
/** Swaps a template's main and accent colours for the brand's (most used strong colour → main, next → accent). */
function recolour(d: Design, c1: string, c2: string): Design {
  const strong = (c: string) => { const n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, bl = n & 255; return Math.max(r, g, bl) - Math.min(r, g, bl) > 28 && !isLight(c); };
  const count = new Map<string, number>(), bump = (c?: string) => { if (c && /^#[0-9a-f]{6}$/i.test(c) && strong(c)) count.set(c.toUpperCase(), (count.get(c.toUpperCase()) ?? 0) + 1); };
  for (const sd of Object.values(d)) { bump(sd.bg); bump(sd.bg); for (const l of sd.layers) { if (l.kind === 'text') bump(l.text.color); if (l.kind === 'shape') bump(l.shape.fill); if (l.kind === 'path') bump(l.path.color); } }
  const [a, b] = [...count.entries()].sort((x, y) => y[1] - x[1]).map(x => x[0]);
  const map = (c?: string) => (c && a && c.toUpperCase() === a ? c1 : c && b && c.toUpperCase() === b ? c2 : c);
  return Object.fromEntries(Object.entries(d).map(([k, sd]) => [k, { ...sd, bg: map(sd.bg) ?? sd.bg, layers: sd.layers.map(l => l.kind === 'text' ? { ...l, text: { ...l.text, color: map(l.text.color)! } } : l.kind === 'shape' ? { ...l, shape: { ...l.shape, fill: map(l.shape.fill)!, stroke: map(l.shape.stroke)! } } : l.kind === 'path' ? { ...l, path: { ...l.path, color: map(l.path.color)! } } : l) }]));
}
/** Drops text that only held a field the customer chose not to show. */
const tidy = (d: Design, hide: string[]): Design => Object.fromEntries(Object.entries(d).map(([k, sd]) => [k, { ...sd, layers: sd.layers.filter(l => !(l.kind === 'text' && (!l.text.text.trim() || hide.some(h => h && l.text.text.trim() === h)))) }]));

function StarterPanel({ api }: { api: EditorApi }) {
  const all = useMemo(() => templatesFor(api.product), [api.product]);
  const b = api.brand, logo = api.uploads[0];
  const [style, setStyle] = useState('Luxury'), [hide, setHide] = useState<string[]>(['phone', 'email', 'address']), [mine, setMine] = useState(false), [page, setPage] = useState(0);
  const set = (k: keyof Brand) => (e: React.ChangeEvent<HTMLInputElement>) => api.setBrand({ ...b, [k]: e.target.value });
  const matches = useMemo(() => { const keys = STYLES.find(s => s[0] === style)?.[1] ?? [], m = all.filter(t => keys.some(k => (t.id + ' ' + t.name).toLowerCase().includes(k))); return m.length >= 3 ? m : [...m, ...all.filter(t => !m.includes(t))]; }, [all, style]);
  const picks = matches.length ? [0, 1, 2].map(i => matches[(page * 3 + i) % matches.length]).filter((t, i, a) => a.indexOf(t) === i) : [];
  const brand: Brand = { ...b, ...Object.fromEntries(hide.map(h => [h, ''])), logo: b.logo ?? (logo ? { url: logo.url, name: logo.name, origW: logo.origW, origH: logo.origH } : undefined) };
  const build = (t: Template, sides = api.sides) => { let d = tidy(applyTemplate(t, sides, brand), []); if (mine) d = recolour(d, b.c1, b.c2); return d; };
  const first = api.sides[0], fd = sideDims(first);
  const inp = 'h-9 w-full rounded-lg border border-[#E3E6EE] px-2.5 text-[13px] outline-none focus:border-[#2B43F0]';
  const chip = (on: boolean) => cx('rounded-full border px-3 py-1.5 text-[12.5px] font-semibold transition', on ? 'border-[#0A1433] bg-[#0A1433] text-white' : 'border-[#E0DDD6] bg-white hover:border-[#B9B2A3]');
  return (
    <div className="grid gap-5">
      <H sub="Tell us about your brand, pick a style and choose one of three starter designs. Everything stays editable.">Quick start</H>
      <div>
        <Label>1 · Your brand</Label>
        <div className="grid gap-2">
          <input className={inp} placeholder="Brand name" value={b.name} onChange={set('name')} aria-label="Brand name" />
          <input className={inp} placeholder="Tagline" value={b.tagline} onChange={set('tagline')} aria-label="Tagline" />
          <input className={inp} placeholder="Website or Instagram" value={b.website} onChange={set('website')} aria-label="Website" />
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-[12.5px] font-semibold"><input type="color" value={b.c1} onChange={set('c1')} className="h-8 w-10 cursor-pointer rounded border border-[#E3E6EE]" />Main</label>
            <label className="flex items-center gap-2 text-[12.5px] font-semibold"><input type="color" value={b.c2} onChange={set('c2')} className="h-8 w-10 cursor-pointer rounded border border-[#E3E6EE]" />Accent</label>
          </div>
          <p className="text-[11.5px] text-[#6B7280]">{logo ? 'Your latest upload is used as the logo.' : <>Have a logo? <button type="button" className="font-semibold text-[#2B43F0]" onClick={() => document.getElementById('studio-file-in')?.click()}>Upload it</button> and it is placed for you.</>}</p>
        </div>
      </div>
      <div>
        <Label>2 · What to show</Label>
        <div className="flex flex-wrap gap-1.5">{SHOW.map(([k, t]) => { const on = !hide.includes(k); return <button key={k} type="button" aria-pressed={on} onClick={() => setHide(h => (on ? [...h, k] : h.filter(x => x !== k)))} className={chip(on)}>{on ? '✓ ' : ''}{t}</button>; })}</div>
      </div>
      <div>
        <Label>3 · Style</Label>
        <div className="flex flex-wrap gap-1.5">{STYLES.map(([n]) => <button key={n} type="button" aria-pressed={style === n} onClick={() => { setStyle(n); setPage(0); }} className={chip(style === n)}>{n}</button>)}</div>
        <label className="mt-3 flex cursor-pointer items-center gap-2 text-[13px] font-semibold"><input type="checkbox" checked={mine} onChange={e => setMine(e.target.checked)} className="h-4 w-4 accent-[#0A1433]" />Use my brand colours</label>
      </div>
      <div>
        <Label right={matches.length > 3 ? <button type="button" onClick={() => setPage(p => p + 1)} className="normal-case tracking-normal text-[#2B43F0]">Show 3 more</button> : undefined}>Your starter designs</Label>
        {!picks.length ? <p className="text-[13px] text-[#6B7280]">No starter designs for this product yet. Try Templates or ask our designers.</p> : (
          <div className="grid gap-3">
            {picks.map(t => (
              <button key={t.id} type="button" onClick={() => { api.setDesign(build(t)); api.select([]); }} className="group text-left">
                <div className="grid aspect-[16/10] place-items-center overflow-hidden rounded-xl border border-[#E6E8EF] bg-[#F6F7FB] p-3 transition group-hover:border-[#0A1433]">
                  <SideView w={fd.w} h={fd.h} sd={build(t, [first])[first.name]} stock={api.stock} className="max-h-full max-w-full shadow-[0_2px_8px_rgba(11,26,92,.12)]" />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[12.5px] font-semibold"><span>{t.name}</span><span className="text-[#2B43F0]">Use this design →</span></div>
              </button>
            ))}
          </div>
        )}
        <p className="mt-2 text-[12px] text-[#9CA3AF]">Using a design replaces what is on every side. Undo takes you back.</p>
      </div>
    </div>
  );
}

/* ---------------- Templates and brand kit ---------------- */
function TemplatesPanel({ api }: { api: EditorApi }) {
  const list = useMemo(() => templatesFor(api.product), [api.product]);
  const [open, setOpen] = useState(api.brand.name === 'Your Brand');
  const b = api.brand, logo = api.uploads[0];
  const brand: Brand = { ...b, logo: b.logo ?? (logo ? { url: logo.url, name: logo.name, origW: logo.origW, origH: logo.origH } : undefined) };
  const set = (k: keyof Brand) => (e: React.ChangeEvent<HTMLInputElement>) => api.setBrand({ ...b, [k]: e.target.value });
  const first = api.sides[0], fd = sideDims(first);
  const use = (t: Template) => { api.setDesign(applyTemplate(t, api.sides, brand)); api.select([]); };
  const inp = 'h-9 w-full rounded-lg border border-[#E3E6EE] px-2.5 text-[13px] outline-none focus:border-[#2B43F0]';
  return (
    <div className="grid gap-5">
      <H sub="Ready-made designs for every side of your product, filled with your details. Everything stays editable.">Templates</H>
      <div className="rounded-2xl border border-[#E6E8EF]">
        <button type="button" onClick={() => setOpen(o => !o)} className="flex w-full items-center justify-between px-4 py-3 text-left" aria-expanded={open}>
          <span><span className="block text-[14px] font-bold">Your brand details</span><span className="block text-[12px] text-[#6B7280]">{b.name === 'Your Brand' ? 'Add once — every template uses them' : `${b.name} · ${b.website}`}</span></span>
          <ChevronDown size={18} className={cx('transition', open && 'rotate-180')} />
        </button>
        {open && (
          <div className="grid gap-2 border-t border-[#EEF0F4] p-4">
            <input className={inp} placeholder="Brand name" value={b.name} onChange={set('name')} aria-label="Brand name" />
            <input className={inp} placeholder="Tagline" value={b.tagline} onChange={set('tagline')} aria-label="Tagline" />
            <div className="grid grid-cols-2 gap-2"><input className={inp} placeholder="Phone" value={b.phone} onChange={set('phone')} aria-label="Phone" /><input className={inp} placeholder="Website" value={b.website} onChange={set('website')} aria-label="Website" /></div>
            <input className={inp} placeholder="Email" value={b.email} onChange={set('email')} aria-label="Email" />
            <input className={inp} placeholder="Address" value={b.address} onChange={set('address')} aria-label="Address" />
            <div className="mt-1 grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2 text-[12.5px] font-semibold"><input type="color" value={b.c1} onChange={set('c1')} className="h-8 w-10 cursor-pointer rounded border border-[#E3E6EE]" />Main colour</label>
              <label className="flex items-center gap-2 text-[12.5px] font-semibold"><input type="color" value={b.c2} onChange={set('c2')} className="h-8 w-10 cursor-pointer rounded border border-[#E3E6EE]" />Accent</label>
            </div>
            <p className="text-[11.5px] text-[#6B7280]">{logo ? 'Your latest upload is used as the logo.' : 'Upload your logo in the Upload tab and it is placed for you.'}</p>
          </div>
        )}
      </div>
      {!list.length && <p className="text-[13px] text-[#6B7280]">No templates for this product yet — start from a blank design or ask our designers.</p>}
      {[...new Set(list.map(t => t.group))].map(g => (
        <div key={g}>
          <Label>{g}</Label>
          <div className="grid grid-cols-2 gap-2.5">
            {list.filter(t => t.group === g).map(t => (
              <button key={t.id} type="button" onClick={() => use(t)} className="group text-left">
                <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl border border-[#E6E8EF] bg-[#F6F7FB] p-2 transition group-hover:border-[#2B43F0]">
                  <SideView w={fd.w} h={fd.h} sd={applyTemplate(t, [first], brand)[first.name]} stock={api.stock} className="max-h-full max-w-full shadow-[0_2px_8px_rgba(11,26,92,.12)]" />
                </div>
                <div className="mt-1.5 text-[12px] font-semibold text-[#374151]">{t.name}</div>
              </button>
            ))}
          </div>
        </div>
      ))}
      <p className="text-[12px] text-[#9CA3AF]">A template replaces the design on all sides. Use undo to go back.</p>
    </div>
  );
}

/* ---------------- Text ---------------- */
export const textLayer = (api: Pick<EditorApi, 'w' | 'h' | 'sd'> & { stock?: string }, t: Partial<TextProps>, sizeK: number): Layer => {
  const under = isPrinted(api.sd.bg) && /^#[0-9a-f]{6}$/i.test(api.sd.bg) ? api.sd.bg : stockOf(api.stock).color;
  const n = parseInt(under.slice(1), 16), dark = ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 128;
  const size = Math.max(0.1, Math.min(3, Math.min(api.w, api.h) * sizeK));
  const text: TextProps = { text: 'Your text', font: 'Plus Jakarta Sans Variable', size, color: dark ? '#FFFFFF' : '#0B0D12', bold: false, italic: false, align: 'center', spacing: 0, curve: 0, ...t };
  let l = fitText({ id: uid(), kind: 'text', x: api.w / 2, y: api.h / 2, w: 1, h: 1, rot: 0, opacity: 1, text } as Layer);
  const room = (api.w - 2 * Math.min(0.25, Math.min(api.w, api.h) * 0.06)) * 0.92;
  if (l.w > room && l.kind === 'text') l = fitText({ ...l, text: { ...l.text, size: l.text.size * (room / l.w) } });
  return l;
};
const COMBOS: { label: string; t: Partial<TextProps>; k: number; style: React.CSSProperties }[] = [
  { label: 'BRAND', t: { text: 'BRAND', bold: true, spacing: 4 }, k: 0.14, style: { fontFamily: 'Plus Jakarta Sans Variable', fontWeight: 800, letterSpacing: '.04em' } },
  { label: 'Classic', t: { text: 'Classic', font: 'Playfair Display', bold: true, italic: true }, k: 0.14, style: { fontFamily: 'Playfair Display', fontWeight: 700, fontStyle: 'italic' } },
  { label: 'BOLD', t: { text: 'BOLD', font: 'Anton', spacing: 2 }, k: 0.18, style: { fontFamily: 'Anton', fontSize: 24 } },
  { label: 'Handmade', t: { text: 'Handmade', font: 'Dancing Script', bold: true }, k: 0.15, style: { fontFamily: 'Dancing Script', fontWeight: 700, fontSize: 22 } },
  { label: 'MODERN', t: { text: 'MODERN', font: 'Montserrat', spacing: 30 }, k: 0.09, style: { fontFamily: 'Montserrat', letterSpacing: '.3em', fontSize: 13 } },
  { label: 'Curved', t: { text: 'CURVED TEXT', font: 'Oswald', bold: true, curve: 45, spacing: 6 }, k: 0.1, style: { fontFamily: 'Oswald', fontWeight: 700 } },
  { label: 'OUTLINE', t: { text: 'OUTLINE', font: 'Archivo Black', color: '#FFFFFF', stroke: { color: '#0A208C', w: 0.02 } }, k: 0.12, style: { fontFamily: 'Archivo Black', color: '#fff', WebkitTextStroke: '1.5px #0A208C' } },
  { label: 'LUXURY', t: { text: 'LUXURY', font: 'Cinzel', bold: true, spacing: 20, color: '#B08D45' }, k: 0.1, style: { fontFamily: 'Cinzel', fontWeight: 700, letterSpacing: '.2em', color: '#B08D45' } },
  { label: 'اردو', t: { text: 'آپ کا برانڈ', font: 'Noto Nastaliq Urdu' }, k: 0.1, style: { fontFamily: 'Noto Nastaliq Urdu', fontSize: 18 } },
  { label: 'SHADOW', t: { text: 'SHADOW', font: 'Poppins', bold: true, shadow: { color: '#00000059', blur: 0.03, x: 0.02, y: 0.02 } }, k: 0.11, style: { fontFamily: 'Poppins', fontWeight: 700, textShadow: '2px 2px 3px rgba(0,0,0,.3)' } },
];
/** Wording that packaging often needs, ready to place and edit. */
const PACK_TEXT: { label: React.ReactNode; title: string; t: Partial<TextProps>; k: number }[] = [
  { label: <span className="text-[11px] font-semibold leading-[1.35]">Batch No.<br />Mfg. / Exp.</span>, title: 'Batch, manufacture and expiry lines', t: { text: 'Batch No.\nMfg. Date\nExp. Date', align: 'left', lineH: 1.35 }, k: 0.04 },
  { label: <span className="text-[13px] font-bold">Net Wt. 250 g</span>, title: 'Net weight', t: { text: 'Net Wt. 250 g', bold: true }, k: 0.05 },
  { label: <span className="text-[11px] font-bold tracking-[.12em]">HANDLE WITH CARE</span>, title: 'Handle with care', t: { text: 'HANDLE WITH CARE', bold: true, spacing: 12 }, k: 0.045 },
  { label: <span className="text-[12px] font-semibold">www.yourbrand.com</span>, title: 'Website', t: { text: 'www.yourbrand.com' }, k: 0.045 },
  { label: <span className="text-[16px]" style={{ fontFamily: 'Playfair Display' }}>Est. 2024</span>, title: 'Established year', t: { text: 'Est. 2024', font: 'Playfair Display' }, k: 0.06 },
  { label: <span className="text-[11px] font-semibold leading-[1.35]">Store in a cool,<br />dry place</span>, title: 'Storage line', t: { text: 'Store in a cool, dry place', }, k: 0.04 },
];
/** Ready headings (Packhelp-style): two or three lines in matching fonts, added as one group. */
type Line = { t: Partial<TextProps>; k: number };
const HEADLINES: { title: string; pack?: boolean; lines: Line[]; preview: React.ReactNode }[] = [
  { title: 'Thank you for your order', pack: true, lines: [{ t: { text: 'THANK YOU', font: 'Cormorant Garamond', bold: true, spacing: 6 }, k: 0.14 }, { t: { text: 'FOR YOUR ORDER', font: 'Montserrat', spacing: 30 }, k: 0.04 }], preview: <span className="leading-tight"><span className="block text-[17px]" style={{ fontFamily: 'Cormorant Garamond', fontWeight: 700, letterSpacing: '.06em' }}>THANK YOU</span><span className="block text-[8px] tracking-[.3em]" style={{ fontFamily: 'Montserrat' }}>FOR YOUR ORDER</span></span> },
  { title: 'Eid Mubarak', lines: [{ t: { text: 'Eid Mubarak', font: 'Great Vibes' }, k: 0.17 }, { t: { text: 'WITH LOVE AND BEST WISHES', font: 'Montserrat', spacing: 25 }, k: 0.035 }], preview: <span className="leading-tight"><span className="block text-[22px]" style={{ fontFamily: 'Great Vibes' }}>Eid Mubarak</span><span className="block text-[7px] tracking-[.25em]" style={{ fontFamily: 'Montserrat' }}>WITH LOVE AND BEST WISHES</span></span> },
  { title: 'Fresh baked daily', pack: true, lines: [{ t: { text: 'FRESH', font: 'Anton', spacing: 4 }, k: 0.18 }, { t: { text: 'BAKED DAILY', font: 'Montserrat', bold: true, spacing: 35 }, k: 0.045 }], preview: <span className="leading-none"><span className="block text-[22px]" style={{ fontFamily: 'Anton' }}>FRESH</span><span className="block text-[8px] font-bold tracking-[.35em]" style={{ fontFamily: 'Montserrat' }}>BAKED DAILY</span></span> },
  { title: 'Handmade with love', lines: [{ t: { text: 'Handmade', font: 'Dancing Script', bold: true }, k: 0.15 }, { t: { text: 'WITH LOVE', font: 'Montserrat', spacing: 30 }, k: 0.04 }], preview: <span className="leading-tight"><span className="block text-[20px] font-bold" style={{ fontFamily: 'Dancing Script' }}>Handmade</span><span className="block text-[8px] tracking-[.3em]" style={{ fontFamily: 'Montserrat' }}>WITH LOVE</span></span> },
  { title: 'Brand and established year', lines: [{ t: { text: 'YOUR BRAND', font: 'Cinzel', bold: true, spacing: 12 }, k: 0.1 }, { t: { text: 'EST. 2026', font: 'Montserrat', spacing: 40 }, k: 0.035 }], preview: <span className="leading-tight"><span className="block text-[14px] font-bold tracking-[.12em]" style={{ fontFamily: 'Cinzel' }}>YOUR BRAND</span><span className="block text-[8px] tracking-[.4em]" style={{ fontFamily: 'Montserrat' }}>EST. 2026</span></span> },
  { title: 'Follow us', lines: [{ t: { text: 'Share your unboxing', font: 'Playfair Display', italic: true }, k: 0.07 }, { t: { text: '@yourbrand', font: 'Montserrat', bold: true }, k: 0.06 }], preview: <span className="leading-tight"><span className="block text-[13px] italic" style={{ fontFamily: 'Playfair Display' }}>Share your unboxing</span><span className="block text-[11px] font-bold" style={{ fontFamily: 'Montserrat' }}>@yourbrand</span></span> },
  { title: 'Ramadan Kareem', lines: [{ t: { text: 'RAMADAN', font: 'Cinzel', bold: true, spacing: 20 }, k: 0.1 }, { t: { text: 'Kareem', font: 'Great Vibes' }, k: 0.12 }], preview: <span className="leading-tight"><span className="block text-[13px] font-bold tracking-[.2em]" style={{ fontFamily: 'Cinzel' }}>RAMADAN</span><span className="block text-[18px]" style={{ fontFamily: 'Great Vibes' }}>Kareem</span></span> },
  { title: 'Product and weight', pack: true, lines: [{ t: { text: 'Product Name', font: 'Playfair Display', bold: true }, k: 0.09 }, { t: { text: 'NET WT. 250 g', font: 'Montserrat', spacing: 20 }, k: 0.04 }], preview: <span className="leading-tight"><span className="block text-[15px] font-bold" style={{ fontFamily: 'Playfair Display' }}>Product Name</span><span className="block text-[8px] tracking-[.2em]" style={{ fontFamily: 'Montserrat' }}>NET WT. 250 g</span></span> },
];
/** Ready lines for T-shirts, hoodies and polos (shown instead of the packaging text). */
const APPAREL_LINES: { title: string; lines: Line[]; preview: React.ReactNode }[] = [
  { title: 'Player name and number', lines: [{ t: { text: 'PLAYER', font: 'Montserrat', bold: true, spacing: 30 }, k: 0.06 }, { t: { text: '10', font: 'Anton' }, k: 0.42 }], preview: <span className="leading-none"><span className="block text-[8px] font-bold tracking-[.3em]" style={{ fontFamily: 'Montserrat' }}>PLAYER</span><span className="block text-[24px]" style={{ fontFamily: 'Anton' }}>10</span></span> },
  { title: 'Staff', lines: [{ t: { text: 'STAFF', font: 'Archivo Black', spacing: 8 }, k: 0.16 }], preview: <span className="text-[17px] tracking-[.08em]" style={{ fontFamily: 'Archivo Black' }}>STAFF</span> },
  { title: 'Event crew', lines: [{ t: { text: 'EVENT CREW', font: 'Montserrat', bold: true, spacing: 10 }, k: 0.1 }, { t: { text: '2026', font: 'Montserrat', spacing: 40 }, k: 0.045 }], preview: <span className="leading-tight"><span className="block text-[12px] font-bold tracking-[.1em]" style={{ fontFamily: 'Montserrat' }}>EVENT CREW</span><span className="block text-[8px] tracking-[.4em]" style={{ fontFamily: 'Montserrat' }}>2026</span></span> },
  { title: 'Team name, curved', lines: [{ t: { text: 'TEAM NAME', font: 'Oswald', bold: true, curve: 40, spacing: 8 }, k: 0.12 }], preview: <span className="text-[14px] font-bold tracking-[.08em]" style={{ fontFamily: 'Oswald' }}>TEAM NAME</span> },
  { title: 'Small chest logo text', lines: [{ t: { text: 'YOUR BRAND', font: 'Montserrat', bold: true, spacing: 20 }, k: 0.06 }], preview: <span className="text-[10px] font-bold tracking-[.2em]" style={{ fontFamily: 'Montserrat' }}>YOUR BRAND</span> },
  { title: 'Script word', lines: [{ t: { text: 'Signature', font: 'Great Vibes' }, k: 0.2 }], preview: <span className="text-[22px]" style={{ fontFamily: 'Great Vibes' }}>Signature</span> },
];
const headline = (api: EditorApi, lines: Line[]): Layer[] => {
  const ls = lines.map(x => textLayer(api, x.t, x.k)), gap = Math.min(api.w, api.h) * 0.025, total = ls.reduce((a, l) => a + l.h, 0) + gap * (ls.length - 1), g = uid();
  let y = api.h / 2 - total / 2;
  return ls.map(l => { const out = { ...l, y: y + l.h / 2, group: g }; y += l.h + gap; return out; });
};

function TextPanel({ api }: { api: EditorApi }) {
  const fontIn = useRef<HTMLInputElement>(null);
  const wear = api.product.style === 'apparel';
  return (
    <div className="grid gap-5">
      <H sub={wear ? `Text styles that suit your ${api.product.name}` : undefined}>Text</H>
      <div className="grid gap-2">
        <button type="button" className="ap-sbtn ap-sbtn-pri h-11 justify-center" onClick={() => api.add(textLayer(api, { text: 'Add a heading', bold: true }, 0.12))}><Type size={16} />Add a heading</button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="ap-sbtn justify-center" onClick={() => api.add(textLayer(api, { text: 'Subheading', bold: true }, 0.07))}>Subheading</button>
          <button type="button" className="ap-sbtn justify-center" onClick={() => api.add(textLayer(api, { text: 'Small text' }, 0.045))}>Small text</button>
        </div>
      </div>
      {wear && (
        <div>
          <Label>{api.product.name} text</Label>
          <div className="grid grid-cols-2 gap-2.5">
            {APPAREL_LINES.map(c => <Tile key={c.title} title={`Add ${c.title}`} onClick={() => api.add(headline(api, c.lines))} className="h-[68px] px-1.5 text-center text-[#0B0D12]">{c.preview}</Tile>)}
          </div>
        </div>
      )}
      <div>
        <Label>Ready headings</Label>
        <div className="grid grid-cols-2 gap-2.5">
          {HEADLINES.filter(c => !(wear && c.pack)).map(c => <Tile key={c.title} title={`Add ${c.title}`} onClick={() => api.add(headline(api, c.lines))} className="h-[76px] px-1.5 text-center text-[#0B0D12]">{c.preview}</Tile>)}
        </div>
      </div>
      <div>
        <Label>Text styles</Label>
        <div className="grid grid-cols-2 gap-2.5">
          {COMBOS.map(c => <Tile key={c.label} title={`Add ${c.label} text`} onClick={() => api.add(textLayer(api, c.t, c.k))} className="h-[68px] text-[18px] text-[#0B0D12]"><span style={c.style}>{c.label}</span></Tile>)}
        </div>
      </div>
      {!wear && (
        <div>
          <Label>Packaging text</Label>
          <div className="grid grid-cols-3 gap-2">
            {PACK_TEXT.map((c, i) => <Tile key={i} title={`Add ${c.title}`} onClick={() => api.add(textLayer(api, c.t, c.k))} className="h-[64px] px-1.5 text-center text-[#0B0D12]">{c.label}</Tile>)}
          </div>
        </div>
      )}
      <div>
        <Label>Your own font</Label>
        <button type="button" className="ap-sbtn w-full justify-center" onClick={() => fontIn.current?.click()}>Upload a font file (TTF, OTF, WOFF)</button>
        <input ref={fontIn} type="file" accept=".ttf,.otf,.woff,.woff2" hidden onChange={e => { const f = e.target.files?.[0]; if (f) api.addFont(f); e.target.value = ''; }} />
        {api.fonts.length > 0 && <p className="mt-2 text-[12px] text-[#6B7280]">Added: {api.fonts.map(f => f.name).join(', ')}</p>}
      </div>
      <p className="text-[12.5px] leading-[1.55] text-[#6B7280]">Tip: double-click any text on your design to type on it directly.</p>
    </div>
  );
}

/* ---------------- Graphics: shapes, badges, icons, QR ---------------- */
const SHAPES: [ShapeKind, React.ReactNode, string][] = [
  ['rect', <Square key="r" size={22} />, 'Square'], ['rounded', <RectangleHorizontal key="rr" size={22} />, 'Rounded rectangle'], ['circle', <Circle key="c" size={22} />, 'Circle'],
  ['triangle', <Triangle key="t" size={22} />, 'Triangle'], ['star', <Star key="s" size={22} />, 'Star'], ['line', <Minus key="l" size={22} />, 'Line'],
];
const PACK_ICONS: [string, string][] = [['wine', 'Fragile'], ['arrow-big-up', 'This way up'], ['umbrella', 'Keep dry'], ['snowflake', 'Keep frozen'], ['thermometer', 'Keep cool'], ['recycle', 'Recyclable'], ['leaf', 'Eco-friendly'], ['sprout', 'Compostable'], ['utensils', 'Food safe'], ['badge-check', 'Quality checked'], ['hand-heart', 'Handle with care'], ['truck', 'Fast delivery']];
function GraphicsPanel({ api }: { api: EditorApi }) {
  const [q, setQ] = useState('');
  const [icons, setIcons] = useState<IconData[]>([]);
  const [qrOpen, setQrOpen] = useState(false);
  useEffect(() => { loadIcons().then(setIcons); }, []);
  const k = Math.min(api.w, api.h), color = api.brand.c1;
  const shown = useMemo(() => { const s = q.trim().toLowerCase(); return (s ? icons.filter(i => i.n.includes(s) || i.t.includes(s)) : icons).slice(0, s ? 120 : 60); }, [icons, q]);
  const addShape = (shape: ShapeKind) => {
    const kk = k * 0.32, w = shape === 'line' ? Math.min(api.w * 0.5, kk * 1.6) : shape === 'rounded' ? kk * 1.5 : kk;
    api.add({ id: uid(), kind: 'shape', x: api.w / 2, y: api.h / 2, w, h: shape === 'line' ? Math.max(0.15, kk * 0.12) : kk, rot: 0, opacity: 1, shape: { shape, fill: shape === 'line' ? 'none' : color, stroke: color, strokeW: shape === 'line' ? Math.max(0.03, kk * 0.04) : 0 } });
  };
  return (
    <div className="grid gap-5">
      <H sub="Shapes, badges, frames, icons and QR codes. Everything takes your brand colour and stays editable.">Clipart</H>
      <div>
        <Label>QR code</Label>
        <button type="button" className="ap-sbtn w-full justify-center" onClick={() => setQrOpen(o => !o)} aria-expanded={qrOpen}><QrCode size={16} />Add a QR code</button>
        {qrOpen && <QrForm api={api} onDone={() => setQrOpen(false)} />}
      </div>
      {api.product.style !== 'apparel' && <div>
        <Label>Packaging icons</Label>
        <div className="grid grid-cols-4 gap-2">
          {PACK_ICONS.map(([n, label]) => { const ic = icons.find(i => i.n === n); return ic ? (
            <Tile key={n} title={`Add ${label}`} onClick={() => { const icl = iconLayer(ic, api.w / 2, api.h * 0.42, k * 0.22, color), tl = textLayer(api, { text: label.toUpperCase(), bold: true, spacing: 10, color }, 0.035), g = uid(); api.add([{ ...icl, group: g }, { ...tl, y: icl.y + icl.h / 2 + tl.h * 0.9, group: g }]); }} className="h-[70px] flex-col gap-1 p-1.5 text-[#1F2937]">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{ic.p.map((d, i) => <path key={i} d={d} />)}</svg>
              <span className="text-[10px] font-semibold leading-tight">{label}</span>
            </Tile>) : null; })}
        </div>
      </div>}
      <div>
        <Label>Shapes</Label>
        <div className="grid grid-cols-6 gap-2">{SHAPES.map(([s, icon, label]) => <Tile key={s} title={`Add ${label}`} onClick={() => addShape(s)} className="aspect-square text-[#0A208C]">{icon}</Tile>)}</div>
      </div>
      <div>
        <Label>Badges, frames and decorations</Label>
        <div className="grid grid-cols-4 gap-2">
          {GRAPHICS.map(g => (
            <Tile key={g.name} title={`Add ${g.name}`} onClick={() => api.add(graphicLayer(g, api.w / 2, api.h / 2, k * 0.4, color))} className="aspect-square p-2">
              <svg viewBox={`0 0 ${g.vbW ?? 100} ${g.vbH ?? 100}`} className="h-full w-full">{g.paths.map((d, i) => <path key={i} d={d} fill="#0A208C" fillRule="evenodd" />)}</svg>
            </Tile>
          ))}
        </div>
      </div>
      <div>
        <Label right={<span className="normal-case tracking-normal text-[#9CA3AF]">{icons.length ? `${icons.length.toLocaleString()} icons` : ''}</span>}>Icons</Label>
        <label className="mb-2.5 flex h-10 items-center gap-2 rounded-lg border border-[#E3E6EE] px-3 focus-within:border-[#2B43F0]"><Search size={16} className="text-[#9CA3AF]" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search: leaf, phone, star, food…" className="w-full bg-transparent text-[13.5px] outline-none" aria-label="Search icons" /></label>
        {!icons.length ? <div className="grid h-24 place-items-center"><Loader2 className="animate-spin text-[#9CA3AF]" size={20} /></div> : (
          <div className="grid grid-cols-6 gap-1.5">
            {shown.map(ic => (
              <Tile key={ic.n} title={ic.n.replace(/-/g, ' ')} onClick={() => api.add(iconLayer(ic, api.w / 2, api.h / 2, k * 0.25, color))} className="aspect-square p-2 text-[#1F2937]">
                <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{ic.p.map((d, i) => <path key={i} d={d} />)}</svg>
              </Tile>
            ))}
          </div>
        )}
        {q && icons.length > 0 && !shown.length && <p className="text-[12.5px] text-[#6B7280]">No icons match “{q}”.</p>}
      </div>
    </div>
  );
}

export function QrForm({ api, onDone, edit }: { api: EditorApi; onDone: () => void; edit?: Layer }) {
  const init: QrFields = edit?.kind === 'path' && edit.path.qr ? JSON.parse(edit.path.qr) : { kind: 'url', url: api.brand.website, phone: api.brand.phone, email: api.brand.email, name: api.brand.name };
  const [f, setF] = useState<QrFields>(init);
  const kinds: [QrKind, string][] = [['url', 'Website'], ['whatsapp', 'WhatsApp'], ['vcard', 'Contact card'], ['phone', 'Phone'], ['email', 'Email'], ['text', 'Text']];
  const inp = 'h-9 w-full rounded-lg border border-[#E3E6EE] px-2.5 text-[13px] outline-none focus:border-[#2B43F0]';
  const set = (k: keyof QrFields) => (e: React.ChangeEvent<HTMLInputElement>) => setF(x => ({ ...x, [k]: e.target.value }));
  const go = () => {
    const size = Math.max(0.8, Math.min(api.w, api.h) * 0.3);
    const l = qrLayer(f, edit?.x ?? api.w / 2, edit?.y ?? api.h / 2, edit?.w ?? size, edit?.kind === 'path' ? edit.path.color : '#0B0D12');
    if (edit) api.update({ ...l, id: edit.id, rot: edit.rot, h: edit.w }); else api.add(l);
    onDone();
  };
  return (
    <div className="mt-2.5 grid gap-2 rounded-xl border border-[#E6E8EF] p-3">
      <div className="flex flex-wrap gap-1.5">{kinds.map(([k, l]) => <button key={k} type="button" onClick={() => setF(x => ({ ...x, kind: k }))} className={cx('h-8 rounded-full border px-3 text-[12px] font-semibold', f.kind === k ? 'border-[#0A208C] bg-[#0A208C] text-white' : 'border-[#E3E6EE]')}>{l}</button>)}</div>
      {f.kind === 'url' && <input className={inp} placeholder="yourbrand.com" value={f.url ?? ''} onChange={set('url')} aria-label="Website" />}
      {(f.kind === 'whatsapp' || f.kind === 'phone') && <input className={inp} placeholder="Number with country code" value={f.phone ?? ''} onChange={set('phone')} aria-label="Phone number" />}
      {f.kind === 'email' && <input className={inp} placeholder="hello@yourbrand.com" value={f.email ?? ''} onChange={set('email')} aria-label="Email" />}
      {f.kind === 'text' && <input className={inp} placeholder="Any text" value={f.text ?? ''} onChange={set('text')} aria-label="Text" />}
      {f.kind === 'vcard' && <>
        <input className={inp} placeholder="Full name" value={f.name ?? ''} onChange={set('name')} aria-label="Full name" />
        <input className={inp} placeholder="Company" value={f.company ?? ''} onChange={set('company')} aria-label="Company" />
        <input className={inp} placeholder="Phone" value={f.phone ?? ''} onChange={set('phone')} aria-label="Phone" />
        <input className={inp} placeholder="Email" value={f.email ?? ''} onChange={set('email')} aria-label="Email" />
        <input className={inp} placeholder="Website" value={f.url ?? ''} onChange={set('url')} aria-label="Website" />
      </>}
      <button type="button" className="ap-sbtn ap-sbtn-pri justify-center" onClick={go}>{edit ? 'Update QR code' : 'Add to design'}</button>
    </div>
  );
}

/* ---------------- Background ---------------- */
const PATTERNS: Pattern['kind'][] = ['none', 'dots', 'stripes', 'diagonal', 'grid', 'checks', 'chevron', 'kraft', 'linen'];
function BackgroundPanel({ api }: { api: EditorApi }) {
  const p: Pattern = api.sd.pattern ?? { kind: 'none', color: '#0B0D12', scale: 30, opacity: 0.15 };
  const everywhere = () => api.setDesign(Object.fromEntries(api.sides.map(s => [s.name, { ...(api.design[s.name] ?? { layers: [] }), bg: api.sd.bg, pattern: api.sd.pattern }])));
  return (
    <div className="grid gap-5">
      <H sub={`Background of the ${api.side.toLowerCase()}. Leave it empty to show the plain material.`}>Fill</H>
      <div><Label right={api.sd.bg ? <button type="button" className="normal-case tracking-normal text-[#2B43F0]" onClick={() => api.setBg('')}>Show plain material</button> : undefined}>Colour</Label><Swatches value={api.sd.bg || 'none'} extra={api.brandColors} onChange={c => api.setBg(c === 'none' ? '' : c)} allowNone /></div>
      <div>
        <Label>Pattern or texture</Label>
        <div className="grid grid-cols-3 gap-2">
          {PATTERNS.map(k => (
            <Tile key={k} title={k === 'none' ? 'No pattern' : k} onClick={() => api.setPattern(k === 'none' ? undefined : { ...p, kind: k, opacity: k === 'kraft' || k === 'linen' ? 0.5 : p.kind === 'none' ? 0.15 : p.opacity })} className={cx('aspect-[4/3] overflow-hidden !p-0', (p.kind === k || (k === 'none' && !api.sd.pattern)) && '!border-[#2B43F0] ring-1 ring-[#2B43F0]')}>
              {k === 'none' ? <span className="text-[12px] font-semibold text-[#6B7280]">None</span> : <SideView w={1.2} h={0.9} sd={{ bg: api.sd.bg, layers: [], pattern: { ...p, kind: k, opacity: Math.max(p.opacity, 0.35) } }} className="h-full w-full" />}
            </Tile>
          ))}
        </div>
      </div>
      {api.sd.pattern && <>
        <div><Label>Pattern colour</Label><Swatches value={p.color} extra={api.brandColors} onChange={c => api.setPattern({ ...p, color: c })} /></div>
        <Slider label="Pattern size" value={p.scale} min={0} max={100} onChange={v => api.setPattern({ ...p, scale: v })} onDone={api.commit} />
        <Slider label="Pattern strength" value={Math.round(p.opacity * 100)} min={5} max={100} unit="%" onChange={v => api.setPattern({ ...p, opacity: v / 100 })} onDone={api.commit} />
      </>}
      {api.sides.length > 1 && <button type="button" className="ap-sbtn justify-center" onClick={everywhere}>Use this background on every side</button>}
    </div>
  );
}

/* ---------------- Layers ---------------- */
export const layerName = (l: Layer) => (l.kind === 'text' ? l.text.text.split('\n')[0].slice(0, 28) || 'Text' : l.kind === 'image' ? l.image.name.replace(/\.[a-z0-9]+$/i, '').slice(0, 28) || 'Image' : l.kind === 'path' ? l.path.name : ({ rect: 'Square', rounded: 'Rectangle', circle: 'Circle', triangle: 'Triangle', star: 'Star', line: 'Line' } as const)[l.shape.shape]);
function LayersPanel({ api }: { api: EditorApi }) {
  const list = [...api.sd.layers].reverse(), ids = api.sel.map(l => l.id);
  return (
    <div className="grid gap-4">
      <H sub="Top of the list is in front. Shift-click to select several.">Layers</H>
      {!list.length && <p className="text-[13px] text-[#6B7280]">Nothing on the {api.side.toLowerCase()} yet.</p>}
      <ul className="grid gap-1">
        {list.map((l, i) => (
          <li key={l.id}>
            <div className={cx('flex items-center gap-1.5 rounded-lg px-2 py-1.5', ids.includes(l.id) ? 'bg-[#EEF1FF]' : 'hover:bg-[#F6F7FB]')}>
              <button type="button" onClick={e => api.select(e.shiftKey || e.metaKey ? (ids.includes(l.id) ? ids.filter(x => x !== l.id) : [...ids, l.id]) : [l.id])} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
                <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-md border border-[#E6E8EF] bg-white">
                  <svg viewBox={`${(l.x - l.w / 2 - 0.05) * 100} ${(l.y - l.h / 2 - 0.05) * 100} ${(l.w + 0.1) * 100} ${(l.h + 0.1) * 100}`} className="h-7 w-7"><LayerShape l={{ ...l, rot: 0, opacity: 1, finish: undefined }} /></svg>
                </span>
                <span className={cx('truncate text-[13px] font-semibold', ids.includes(l.id) ? 'text-[#0A208C]' : 'text-[#1F2937]', l.hidden && 'opacity-50')}>{layerName(l)}</span>
                {l.group && <Group size={13} className="shrink-0 text-[#9CA3AF]" aria-label="Grouped" />}
              </button>
              <IconBtn title="Move forward" disabled={i === 0} onClick={() => api.arrange([l.id], 'up')} className="!h-7 !w-7"><ChevronUp size={15} /></IconBtn>
              <IconBtn title="Move backward" disabled={i === list.length - 1} onClick={() => api.arrange([l.id], 'down')} className="!h-7 !w-7"><ChevronDown size={15} /></IconBtn>
              <IconBtn title={l.hidden ? 'Show' : 'Hide'} onClick={() => api.update({ ...l, hidden: !l.hidden })} className="!h-7 !w-7">{l.hidden ? <EyeOff size={15} /> : <Eye size={15} />}</IconBtn>
              <IconBtn title={l.locked ? 'Unlock' : 'Lock'} onClick={() => api.update({ ...l, locked: !l.locked })} className="!h-7 !w-7">{l.locked ? <Lock size={15} /> : <Unlock size={15} />}</IconBtn>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LeftPanel({ tab, api, product }: { tab: TabId; api: EditorApi; product?: React.ReactNode }) {
  if (tab === 'product') return <>{product}</>;
  if (tab === 'upload') return <UploadPanel api={api} />;
  if (tab === 'templates') return <TemplatesPanel api={api} />;
  if (tab === 'starter') return <StarterPanel api={api} />;
  if (tab === 'text') return <TextPanel api={api} />;
  if (tab === 'graphics') return <GraphicsPanel api={api} />;
  if (tab === 'background') return <BackgroundPanel api={api} />;
  return <LayersPanel api={api} />;
}

/* ---------------- Help ---------------- */
const KEYS: [string, string][] = [
  ['Undo / redo', 'Ctrl+Z / Ctrl+Shift+Z'], ['Duplicate', 'Ctrl+D'], ['Copy / paste', 'Ctrl+C / Ctrl+V'], ['Select all', 'Ctrl+A'],
  ['Select several', 'Shift + click'], ['Group / ungroup', 'Ctrl+G / Ctrl+Shift+G'], ['Nudge', 'Arrow keys (Shift for more)'],
  ['Edit text', 'Double-click or Enter'], ['Delete', 'Delete'], ['Zoom', 'Ctrl + mouse wheel'],
];
export function HelpPanel({ whatsapp, email, onDesigners }: { whatsapp: string; email: string; onDesigners: () => void }) {
  return (
    <div className="grid gap-5">
      <H sub="Four steps to a print-ready design.">Help</H>
      <ol className="grid gap-2.5">
        {['Pick the size and material under Product.', 'Upload your logo or add text on each side.', 'Check every side in 3D preview or Flat (all sides).', 'Request a quote. Our team checks the file and sends a free proof.'].map((t, i) => (
          <li key={i} className="flex gap-3 text-[13px] leading-[1.5] text-[#3A3934]"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#0A1433] text-[11.5px] font-bold text-white">{i + 1}</span>{t}</li>
        ))}
      </ol>
      <div>
        <Label>Keyboard shortcuts</Label>
        <dl className="grid gap-1.5 text-[12.5px]">
          {KEYS.map(([a, b]) => <div key={a} className="flex items-center justify-between gap-3"><dt className="text-[#3A3934]">{a}</dt><dd className="rounded-md bg-[#F4F2EE] px-2 py-0.5 font-semibold text-[#55534D]">{b}</dd></div>)}
        </dl>
      </div>
      <div className="grid gap-2 rounded-2xl border border-[#E7E2D8] p-4">
        <p className="text-[13.5px] font-bold">Prefer that we design it?</p>
        <p className="text-[12.5px] leading-[1.5] text-[#6B6860]">Send your logo and ideas. Our designers prepare the artwork and a free proof.</p>
        <button type="button" onClick={onDesigners} className="ap-sbtn ap-sbtn-black mt-1 h-10 justify-center">Ask our designers</button>
        <div className="flex justify-center gap-4 pt-1 text-[12.5px] font-semibold text-[#2B43F0]"><a href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a><a href={`mailto:${email}`}>Email</a></div>
      </div>
    </div>
  );
}
