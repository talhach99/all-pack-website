'use client';
/* eslint-disable @next/next/no-img-element */
import '@fontsource/montserrat/400.css'; import '@fontsource/montserrat/700.css';
import '@fontsource/oswald/400.css'; import '@fontsource/oswald/700.css';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/playfair-display/400.css'; import '@fontsource/playfair-display/700.css'; import '@fontsource/playfair-display/400-italic.css'; import '@fontsource/playfair-display/700-italic.css';
import '@fontsource/roboto-slab/400.css'; import '@fontsource/roboto-slab/700.css';
import '@fontsource/space-mono/400.css'; import '@fontsource/space-mono/700.css';
import '@fontsource/dancing-script/400.css'; import '@fontsource/dancing-script/700.css';
import '@fontsource/pacifico/400.css';
import './fonts';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Undo2, Redo2, ZoomIn, ZoomOut, Scan, X, Pencil, HelpCircle, Ruler, Grid3x3, ChevronLeft, Eraser, Crop, Copy, Trash2, Lock, Unlock, BringToFront, SendToBack, Group, Ungroup, AlignCenterVertical, AlignCenterHorizontal, Link2, Loader2, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { resolveSides, type StudioProduct, type StudioSide } from '@/data/studio';
import { emptyDesign, sideDims, uid, checkDesign, fitText, ensureFonts, loadImage, visibleProducts, boxOf, unionBox, type Design, type Layer, type Options, type SideDesign, type Check as PCheck, type ImageLayer } from './engine';
import { uploadFile, sendBlob, type Uploaded } from './upload';
import { Canvas } from './Canvas';
import { LeftPanel, TABS, textLayer, type TabId, type EditorApi, type AlignHow } from './Panels';
import { Properties, ProductOptions } from './Props';
import { BgRemover, Cropper, ContextMenu, type MenuItem } from './Modals';
import { garmentFor, garmentKind } from './garments';
import { Catalog, ProductPage, SendStep, Mockup3D, ShirtMockup, payload } from './Steps';
import { SideView } from './Canvas';
import { DEFAULT_BRAND, type Brand } from './templates';
import { IconBtn, cx } from './ui';

type Font = { name: string; url: string };
type Draft = { productId: string; designs: Record<string, Design>; opts: Record<string, Options>; uploads: Uploaded[]; session: string; brand?: Brand; fonts?: Font[] };
const KEY = 'ap-studio-draft-v1';
const hex = () => Array.from(crypto.getRandomValues(new Uint8Array(8))).map(b => b.toString(16).padStart(2, '0')).join('');
const defOpts = (p: StudioProduct): Options => ({ size: p.sizes[0] ?? '', material: p.materials[0] ?? '', method: p.methods[0] ?? '', qty: '' });

export type StudioLinks = { whatsapp: string; email: string; logo: string };

/** Moves and resizes a side's design when the product size changes, so nothing ends up off the edge. */
function rescale(d: Design, from: StudioSide[], to: StudioSide[]): Design {
  const out: Design = { ...d };
  for (const t of to) {
    const f = from.find(s => s.name === t.name), sd = d[t.name];
    if (!f || !sd) continue;
    const a = sideDims(f), b = sideDims(t), kx = b.w / a.w, ky = b.h / a.h, k = Math.min(kx, ky);
    if (Math.abs(kx - 1) < 1e-6 && Math.abs(ky - 1) < 1e-6) continue;
    out[t.name] = { ...sd, layers: sd.layers.map(l => {
      const full = l.w >= a.w * 0.98 && (l.kind === 'shape' || l.kind === 'image'); // full-width bands stay full width
      const nl = { ...l, x: l.x * kx, y: l.y * ky, w: full ? l.w * kx : l.w * k, h: full ? l.h * ky : l.h * k } as Layer;
      return l.kind === 'text' ? fitText({ ...nl, text: { ...l.text, size: l.text.size * k } } as Layer) : nl;
    }) };
  }
  return out;
}
const registerFont = async (f: Font) => { try { const ff = new FontFace(f.name, `url(${f.url})`); await ff.load(); document.fonts.add(ff); } catch { /* skip broken font */ } };

type View = 'catalog' | 'product' | 'editor' | 'send';

export function Studio({ products: all, copy, links, initialProduct, initialDesign }: { products: StudioProduct[]; copy: Record<string, string>; links: StudioLinks; initialProduct?: string; initialDesign?: string }) {
  const products = useMemo(() => visibleProducts(all), [all]);
  const [view, setViewState] = useState<View>('catalog');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toast, setToast] = useState('');
  const [sent, setSent] = useState<string | null>(null);
  const setView = (v: View, pid?: string) => {
    setViewState(v);
    const id = pid ?? draft?.productId;
    history.replaceState(null, '', v === 'catalog' ? '/studio' : `/studio?product=${id}${v === 'editor' ? '&design=1' : ''}`);
  };

  useEffect(() => {
    let d: Draft | null = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { d = null; }
    if (!d || typeof d !== 'object' || !d.designs) d = { productId: '', designs: {}, opts: {}, uploads: [], session: hex() };
    if (!/^[a-f0-9]{16}$/.test(d.session)) d.session = hex();
    d.fonts?.forEach(registerFont);
    const want = products.find(p => p.id === initialProduct);
    if (want) { d.productId = want.id; setViewState(new URLSearchParams(location.search).get('design') ? 'editor' : 'product'); }
    if (initialDesign) { // a shared link: load that design
      const base = d;
      fetch(`/api/studio/design?id=${initialDesign}`).then(r => (r.ok ? r.json() : null)).then((j: { product?: StudioProduct; opts?: Options; design?: Design; fonts?: Font[] } | null) => {
        const p = j?.product && products.find(x => x.id === j.product!.id);
        if (!j || !p || !j.design) { setDraft(base); setToast('That design link could not be opened.'); return; }
        j.fonts?.forEach(registerFont);
        setDraft({ ...base, productId: p.id, designs: { ...base.designs, [p.id]: j.design }, opts: { ...base.opts, [p.id]: j.opts ?? defOpts(p) }, fonts: [...(base.fonts ?? []), ...(j.fonts ?? [])] });
        setViewState('editor'); history.replaceState(null, '', `/studio?product=${p.id}&design=1`);
      }).catch(() => setDraft(base));
      return;
    }
    setDraft(d);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [saved, setSaved] = useState(true);
  useEffect(() => {
    if (!draft) return;
    setSaved(false);
    const t = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(draft)); setSaved(true); } catch { /* storage full or blocked */ } }, 500);
    return () => clearTimeout(t);
  }, [draft]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3400); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { window.scrollTo(0, 0); }, [view]);

  const product = draft ? products.find(p => p.id === draft.productId) : undefined;
  const opts = product && draft ? { ...defOpts(product), ...(draft.opts[product.id] ?? {}) } : undefined;
  const sizeKey = opts ? `${opts.size}|${opts.custom?.l}|${opts.custom?.w}|${opts.custom?.h}` : '';
  const sides = useMemo(() => (product && opts ? resolveSides(product, opts.size, opts.custom) : []), [product, sizeKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const design: Design | undefined = product && draft ? { ...emptyDesign(sides), ...(draft.designs[product.id] ?? {}) } : undefined;
  const hasDraft = (id?: string) => !!id && !!draft && Object.values(draft.designs[id] ?? {}).some(sd => sd.layers.length);
  const lastDraft = draft && hasDraft(draft.productId) ? draft.productId : '';

  const setDesign = useCallback((d: Design) => setDraft(x => (x && x.productId ? { ...x, designs: { ...x.designs, [x.productId]: d } } : x)), []);
  const setOpts = (o: Options) => setDraft(x => {
    if (!x || !product) return x;
    const prev = { ...defOpts(product), ...(x.opts[product.id] ?? {}) };
    const sizeChanged = prev.size !== o.size || JSON.stringify(prev.custom) !== JSON.stringify(o.custom);
    const designs = sizeChanged && x.designs[product.id] ? { ...x.designs, [product.id]: rescale(x.designs[product.id], resolveSides(product, prev.size, prev.custom), resolveSides(product, o.size, o.custom)) } : x.designs;
    return { ...x, designs, opts: { ...x.opts, [product.id]: o } };
  });
  const open = (p: StudioProduct) => { setDraft(x => (x ? { ...x, productId: p.id } : x)); setView('product', p.id); };
  const checks = product && design ? checkDesign(sides, design) : [];

  if (!draft) return <div className="grid min-h-[100dvh] place-items-center bg-[#F6F3EE]"><div className="h-8 w-8 animate-spin rounded-full border-2 border-[#DCD5C8] border-t-[#0B0D12]" /></div>;
  const editing = view === 'editor' && product && design && opts && !sent;

  return (
    <div className={cx('ap flex flex-col text-[#0B0D12]', editing ? 'h-[100dvh] overflow-hidden bg-[#F2F0EC]' : 'min-h-[100dvh] bg-[#FBFAF7]')}>
      {!editing && (
        <header className="sticky top-0 z-30 flex h-[64px] shrink-0 items-center gap-3 border-b border-[#E7E2D8] bg-white/95 px-4 backdrop-blur sm:px-6">
          <Link href="/" aria-label="ALL PACK home" className="shrink-0"><img src={links.logo} alt="ALL PACK" className="h-8 w-auto lg:h-9" /></Link>
          <span className="h-7 w-px bg-[#E7E2D8]" />
          <button type="button" onClick={() => { setSent(null); setView('catalog'); }} className="text-[14px] font-bold">Design Studio</button>
          <div className="ml-auto flex items-center gap-2">
            {view !== 'catalog' && !sent && <button type="button" onClick={() => setView('catalog')} className="hidden h-10 items-center rounded-full px-4 text-[13.5px] font-semibold hover:bg-[#F4F1EB] sm:flex">All products</button>}
            <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className="flex h-10 items-center gap-2 rounded-full border border-[#E7E2D8] px-4 text-[13.5px] font-semibold hover:bg-[#F4F1EB]"><HelpCircle size={16} />Help</a>
          </div>
        </header>
      )}

      {sent ? <Done copy={copy} refId={sent} links={links} onNew={() => { setDraft(x => x && product ? { ...x, designs: { ...x.designs, [product.id]: emptyDesign(sides) } } : x); setSent(null); setView('catalog'); }} />
        : view === 'catalog' || !product || !design || !opts ? <Catalog products={products} copy={copy} draftId={lastDraft} onOpen={open} onContinue={() => setView('editor')} />
        : view === 'product' ? <ProductPage product={product} opts={opts} setOpts={setOpts} copy={copy} hasDraft={hasDraft(product.id)} onBack={() => setView('catalog')} onDesign={() => setView('editor')} onQuote={() => setView('send')} />
        : view === 'editor' ? <Editor key={product.id} product={product} sides={sides} design={design} setDesign={setDesign} opts={opts} setOpts={setOpts} draft={draft} setDraft={setDraft} copy={copy} checks={checks} toast={setToast} saved={saved} logo={links.logo}
            onChangeProduct={() => setView('catalog')} onClose={() => setView('product')} onNext={() => setView('send')} />
        : <SendStep product={product} sides={sides} design={design} opts={opts} setOpts={setOpts} uploads={draft.uploads} copy={copy} links={links} onBack={() => setView(hasDraft(product.id) ? 'editor' : 'product')} onSent={setSent} />}

      {toast && <div role="status" className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#0B0D12] px-4 py-3 text-[13.5px] font-semibold text-white shadow-2xl lg:bottom-8">{toast}</div>}
    </div>
  );
}

/* ---------------- Step 2: the editor ---------------- */
function Editor({ product, sides, design, setDesign, opts, setOpts, draft, setDraft, copy, checks, toast, saved, logo, onChangeProduct, onClose, onNext }: {
  product: StudioProduct; sides: StudioSide[]; design: Design; setDesign: (d: Design) => void; opts: Options; setOpts: (o: Options) => void; draft: Draft; setDraft: React.Dispatch<React.SetStateAction<Draft | null>>;
  copy: Record<string, string>; checks: PCheck[]; toast: (s: string) => void; saved: boolean; logo: string; onChangeProduct: () => void; onClose: () => void; onNext: () => void;
}) {
  const [mode, setMode] = useState<'design' | 'mockups'>('design');
  const [panelOpen, setPanelOpen] = useState(true);
  const fileIn = useRef<HTMLInputElement>(null);
  const [side, setSide] = useState(sides[0].name);
  const [sel, setSel] = useState<string[]>([]);
  const [tab, setTab] = useState<TabId>('product');
  const [sheet, setSheet] = useState<'tools' | 'edit' | null>(null);
  const [zoom, setZoom] = useState(1);
  const [guides, setGuides] = useState(true), [rulers, setRulers] = useState(false), [grid, setGrid] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [phoneArmed, setPhoneArmed] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [bgFor, setBgFor] = useState<ImageLayer | null>(null), [cropFor, setCropFor] = useState<ImageLayer | null>(null);
  const [, force] = useState(0);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const clip = useRef<Layer[]>([]);
  const sideDef = sides.find(s => s.name === side) ?? sides[0];
  const { w, h } = sideDims(sideDef);
  const sd: SideDesign = design[sideDef.name] ?? { bg: '#FFFFFF', layers: [] };

  // Undo / redo: `base` is the last committed design; live edits (dragging, typing) commit when they finish.
  const cur = useRef(design); cur.current = design;
  const hist = useRef<{ past: Design[]; future: Design[]; base: Design }>({ past: [], future: [], base: design });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const commit = useCallback((next?: Design) => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    const n = next ?? cur.current, H = hist.current;
    if (n === H.base) return;
    H.past.push(H.base); if (H.past.length > 100) H.past.shift();
    H.base = n; H.future = []; force(x => x + 1);
  }, []);
  const apply = useCallback((next: Design, mode: 'now' | 'later' | 'live' = 'now') => {
    cur.current = next; setDesign(next);
    if (mode === 'now') commit(next);
    else if (mode === 'later') { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => commit(), 600); }
  }, [commit, setDesign]);
  const undo = () => { const H = hist.current; commit(); const prev = H.past.pop(); if (!prev) return; H.future.push(H.base); H.base = prev; cur.current = prev; setDesign(prev); setSel([]); force(x => x + 1); };
  const redo = () => { const H = hist.current; const nx = H.future.pop(); if (!nx) return; H.past.push(H.base); H.base = nx; cur.current = nx; setDesign(nx); setSel([]); force(x => x + 1); };

  const curSd = () => cur.current[sideDef.name] ?? { bg: '#FFFFFF', layers: [] };
  const setSideDesign = (s: SideDesign, mode: 'now' | 'later' | 'live' = 'now') => apply({ ...cur.current, [sideDef.name]: s }, mode);
  const updateMany = (ls: Layer[], mode: 'now' | 'later' | 'live' = 'now') => { const s = curSd(), m = new Map(ls.map(l => [l.id, l])); setSideDesign({ ...s, layers: s.layers.map(x => m.get(x.id) ?? x) }, mode); };
  const expand = (ids: string[]) => { const ls = curSd().layers, groups = new Set(ls.filter(l => ids.includes(l.id) && l.group).map(l => l.group)); return ls.filter(l => ids.includes(l.id) || (l.group && groups.has(l.group))).map(l => l.id); };
  const select = (ids: string[]) => { setSel(expand(ids)); setEditing(null); };
  const add = (l: Layer | Layer[]) => {
    let arr = Array.isArray(l) ? l : [l]; const s = curSd();
    // A single new item that would land on top of something: place it in the free space below instead.
    if (arr.length === 1 && Math.abs(arr[0].x - w / 2) < 1e-6 && Math.abs(arr[0].y - h / 2) < 1e-6) {
      const n = arr[0], hit = s.layers.filter(x => !x.hidden && (() => { const b = boxOf(x); return b.l < n.x + n.w / 2 && b.r > n.x - n.w / 2 && b.t < n.y + n.h / 2 && b.b > n.y - n.h / 2; })());
      if (hit.length) { const bottom = Math.max(...hit.map(x => boxOf(x).b)), y = bottom + n.h / 2 + Math.min(w, h) * 0.04; if (y + n.h / 2 < h - Math.min(0.25, Math.min(w, h) * 0.06)) arr = [{ ...n, y }]; }
    }
    setSideDesign({ ...s, layers: [...s.layers, ...arr] }); setSel(arr.map(x => x.id)); setSheet(null);
  };
  const remove = (ids: string[]) => { const s = curSd(); setSideDesign({ ...s, layers: s.layers.filter(x => !ids.includes(x.id)) }); setSel([]); };
  const duplicate = (ids: string[]) => {
    const s = curSd(), g = new Map<string, string>();
    const gid = (k?: string) => { if (!k) return undefined; if (!g.has(k)) g.set(k, uid()); return g.get(k); };
    const copies = s.layers.filter(l => ids.includes(l.id)).map(l => ({ ...l, id: uid(), x: l.x + 0.15, y: l.y + 0.15, locked: false, group: gid(l.group) } as Layer));
    setSideDesign({ ...s, layers: [...s.layers, ...copies] }); setSel(copies.map(c => c.id));
  };
  const arrange = (ids: string[], to: 'front' | 'back' | 'up' | 'down') => {
    const s = curSd(); let ls = [...s.layers];
    const picked = ls.filter(l => ids.includes(l.id)), rest = ls.filter(l => !ids.includes(l.id));
    if (to === 'front') ls = [...rest, ...picked]; else if (to === 'back') ls = [...picked, ...rest];
    else for (const id of to === 'up' ? [...ids].reverse() : ids) { const i = ls.findIndex(l => l.id === id), j = i + (to === 'up' ? 1 : -1); if (i >= 0 && j >= 0 && j < ls.length) [ls[i], ls[j]] = [ls[j], ls[i]]; }
    setSideDesign({ ...s, layers: ls });
  };
  const group = (ids: string[]) => { const g = uid(), s = curSd(); setSideDesign({ ...s, layers: s.layers.map(l => (ids.includes(l.id) ? { ...l, group: g } : l)) }); };
  const ungroup = (ids: string[]) => { const s = curSd(); setSideDesign({ ...s, layers: s.layers.map(l => (ids.includes(l.id) ? { ...l, group: undefined } : l)) }); };
  const align = (ids: string[], how: AlignHow) => {
    const ls = curSd().layers.filter(l => ids.includes(l.id) && !l.locked); if (!ls.length) return;
    const toPage = ls.length === 1 || ls.every(l => l.group && l.group === ls[0].group);
    const B = toPage ? { l: 0, t: 0, r: w, b: h } : unionBox(ls), gb = unionBox(ls);
    updateMany(ls.map(l => {
      const b = toPage && ls.length > 1 ? gb : boxOf(l), dx = how === 'left' ? B.l - b.l : how === 'right' ? B.r - b.r : how === 'hcenter' ? (B.l + B.r) / 2 - (b.l + b.r) / 2 : 0;
      const dy = how === 'top' ? B.t - b.t : how === 'bottom' ? B.b - b.b : how === 'vcenter' ? (B.t + B.b) / 2 - (b.t + b.b) / 2 : 0;
      return { ...l, x: l.x + dx, y: l.y + dy };
    }));
  };
  const distribute = (ids: string[], axis: 'h' | 'v') => {
    const ls = curSd().layers.filter(l => ids.includes(l.id) && !l.locked).sort((a, b) => (axis === 'h' ? a.x - b.x : a.y - b.y)); if (ls.length < 3) return;
    const first = ls[0], last = ls[ls.length - 1], st = (axis === 'h' ? last.x - first.x : last.y - first.y) / (ls.length - 1);
    updateMany(ls.map((l, i) => (axis === 'h' ? { ...l, x: first.x + st * i } : { ...l, y: first.y + st * i })));
  };
  const copyToSides = (ids: string[]) => {
    const src = curSd().layers.filter(l => ids.includes(l.id)), d = { ...cur.current };
    for (const s of sides) {
      if (s.name === sideDef.name) continue;
      const t = sideDims(s), k = Math.min(t.w / w, t.h / h), sdx = d[s.name] ?? { bg: '#FFFFFF', layers: [] };
      d[s.name] = { ...sdx, layers: [...sdx.layers, ...src.map(l => { const nl = { ...l, id: uid(), x: (l.x / w) * t.w, y: (l.y / h) * t.h, w: l.w * k, h: l.h * k } as Layer; return l.kind === 'text' ? fitText({ ...nl, text: { ...l.text, size: l.text.size * k } } as Layer) : nl; })] };
    }
    apply(d); toast('Copied to every side');
  };
  const brandColors = useMemo(() => [...new Set([draft.brand?.c1, draft.brand?.c2, ...Object.values(design).flatMap(s => [s.bg, ...s.layers.flatMap(l => (l.kind === 'text' ? [l.text.color] : l.kind === 'shape' ? [l.shape.fill, l.shape.stroke] : l.kind === 'path' ? [l.path.color] : []))])].filter((c): c is string => !!c && c !== 'none' && c.toUpperCase() !== '#FFFFFF'))].slice(0, 8), [design, draft.brand]);

  const addImage = (u: Uploaded) => {
    const r = u.origW / u.origH || 1, lw = Math.min(w * 0.6, h * 0.6 * r);
    add({ id: uid(), kind: 'image', x: w / 2, y: h / 2, w: lw, h: lw / r, rot: 0, opacity: 1, image: { src: u.url, name: u.name, origW: u.origW, origH: u.origH } });
  };
  const remember = (u: Uploaded) => setDraft(x => (x ? { ...x, uploads: [u, ...x.uploads.filter(y => y.url !== u.url)].slice(0, 30) } : x));
  const onFiles = async (files: FileList | File[]) => {
    const list = [...files].slice(0, 10);
    setUploading(n => n + list.length);
    for (const f of list) {
      try { const u = await uploadFile(f); remember(u); addImage(u); }
      catch (e) { toast((e as Error).message); }
      finally { setUploading(n => n - 1); }
    }
  };
  const addFont = async (f: File) => {
    const ext = (f.name.split('.').pop() || '').toLowerCase(), mime = ({ ttf: 'font/ttf', otf: 'font/otf', woff: 'font/woff', woff2: 'font/woff2' } as Record<string, string>)[ext];
    if (!mime) { toast('Please choose a TTF, OTF or WOFF font file.'); return; }
    if (f.size > 1_400_000) { toast('This font file is too large (limit 1.4 MB).'); return; }
    try {
      const url = await sendBlob(new Blob([await f.arrayBuffer()], { type: mime }), f.name);
      const font = { name: f.name.replace(/\.[a-z0-9]+$/i, '').replace(/[^\w -]/g, '').slice(0, 40) || 'Custom font', url };
      await registerFont(font);
      setDraft(x => (x ? { ...x, fonts: [...(x.fonts ?? []).filter(y => y.name !== font.name), font] } : x));
      toast(`Font “${font.name}” added — pick it in the font list`);
    } catch (e) { toast((e as Error).message); }
  };

  // Pictures sent from the customer's phone (after the QR code has been shown).
  const lastDrop = useRef(0);
  useEffect(() => {
    if (!phoneArmed) return;
    let stop = false;
    const tick = async () => {
      try {
        const r = await fetch(`/api/studio/drop?s=${draft.session}&after=${lastDrop.current}`, { cache: 'no-store' });
        const j = await r.json() as { items: { id: number; url: string; name: string }[] };
        for (const it of j.items ?? []) {
          lastDrop.current = Math.max(lastDrop.current, it.id);
          if (draft.uploads.some(u => u.url === it.url)) continue;
          const img = await loadImage(it.url);
          const u = { url: it.url, name: it.name, origW: img.naturalWidth, origH: img.naturalHeight };
          remember(u); addImage(u); toast('Picture received from your phone');
        }
      } catch { /* try again next time */ }
      if (!stop) setTimeout(tick, 3000);
    };
    tick();
    return () => { stop = true; };
  }, [phoneArmed, side]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fonts load after the page: measure text again once they are ready.
  useEffect(() => {
    ensureFonts(design).then(() => {
      const d = cur.current;
      apply(Object.fromEntries(Object.entries(d).map(([k, s]) => [k, { ...s, layers: s.layers.map(l => (l.kind === 'text' ? fitText(l) : l)) }])), 'live');
      hist.current.base = cur.current;
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const selected = sd.layers.filter(l => sel.includes(l.id));
  const editText = (id: string) => { setSel([id]); if (window.innerWidth < 1024) { setSheet('edit'); setTimeout(() => { textRef.current?.focus(); textRef.current?.select(); }, 80); } else setEditing(id); };

  // Keyboard shortcuts.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable]') || bgFor || cropFor) return;
      const mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
      if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (mod && k === 'y') { e.preventDefault(); redo(); return; }
      if (mod && k === 'a') { e.preventDefault(); setSel(sd.layers.filter(l => !l.locked && !l.hidden).map(l => l.id)); return; }
      if (mod && k === 'v' && clip.current.length) { e.preventDefault(); add(clip.current.map(l => ({ ...l, id: uid(), x: Math.min(w, l.x + 0.15), y: Math.min(h, l.y + 0.15) }))); return; }
      if (!selected.length) return;
      const ids = selected.map(l => l.id);
      if (mod && (k === 'c' || k === 'x')) { e.preventDefault(); clip.current = selected; if (k === 'x') remove(ids); return; }
      if (mod && k === 'g') { e.preventDefault(); if (e.shiftKey) ungroup(ids); else group(ids); return; }
      if (mod && k === 'd') { e.preventDefault(); duplicate(ids); return; }
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(ids); }
      else if (e.key === 'Escape') setSel([]);
      else if (e.key === 'Enter' && selected.length === 1 && selected[0].kind === 'text') { e.preventDefault(); editText(selected[0].id); }
      else if (e.key.startsWith('Arrow')) {
        e.preventDefault(); const st = e.shiftKey ? 0.25 : 0.03;
        updateMany(selected.filter(l => !l.locked).map(l => ({ ...l, x: l.x + (e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0), y: l.y + (e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0) })), 'later');
      }
    };
    window.addEventListener('keydown', on); return () => window.removeEventListener('keydown', on);
  });

  const api: EditorApi = {
    product, sides, design, w, h, side: sideDef.name, sd, stock: opts.material, sel: selected, uploads: draft.uploads, brandColors, brand: draft.brand ?? DEFAULT_BRAND,
    setBrand: b => setDraft(x => (x ? { ...x, brand: b } : x)), copy, session: draft.session, uploading,
    add, update: (l, mode = 'now') => updateMany([l], mode), updateMany: (ls, mode = 'now') => updateMany(ls, mode), remove, duplicate, arrange, group, ungroup, align, distribute,
    select, setBg: c => setSideDesign({ ...curSd(), bg: c }), setPattern: p => setSideDesign({ ...curSd(), pattern: p }, 'later'), setDesign: d => { apply({ ...cur.current, ...d }); setSel([]); setSheet(null); },
    onFiles, addImage, commit: () => commit(), armPhone: () => setPhoneArmed(true),
    openBg: l => { if (l.kind === 'image') setBgFor(l); }, openCrop: l => { if (l.kind === 'image') setCropFor(l); }, editText, fonts: draft.fonts ?? [], addFont, copyToSides,
  };
  const textLayerFor = () => textLayer({ w, h, sd, stock: opts.material }, { text: 'Your text', bold: true }, 0.12);
  const fix = (c: PCheck) => { if (c.side) setSide(c.side); if (c.layer) setSel([c.layer]); };
  const H = hist.current, used = (n: string) => (design[n]?.layers.length ?? 0) > 0;
  const SEP: MenuItem = { sep: true, label: '', onClick: () => {} };

  const menuItems = (): MenuItem[] => {
    const ids = selected.map(l => l.id), one = selected.length === 1 ? selected[0] : null, grouped = selected.length > 1 && selected.every(l => l.group && l.group === selected[0].group);
    if (!ids.length) return [
      { label: 'Paste', hint: 'Ctrl+V', disabled: !clip.current.length, onClick: () => add(clip.current.map(l => ({ ...l, id: uid(), x: l.x + 0.15, y: l.y + 0.15 }))) },
      { label: 'Select all', hint: 'Ctrl+A', onClick: () => setSel(sd.layers.filter(l => !l.locked).map(l => l.id)) },
      SEP,
      { label: rulers ? 'Hide rulers' : 'Show rulers', onClick: () => setRulers(v => !v) },
      { label: grid ? 'Hide grid' : 'Show grid', onClick: () => setGrid(v => !v) },
    ];
    return [
      ...(one?.kind === 'text' ? [{ label: 'Edit text', hint: 'Enter', onClick: () => editText(one.id) }] : []),
      ...(one?.kind === 'image' ? [{ label: 'Remove background', onClick: () => setBgFor(one) }, { label: 'Crop', onClick: () => setCropFor(one) }] : []),
      { label: 'Copy', hint: 'Ctrl+C', onClick: () => { clip.current = selected; } },
      { label: 'Duplicate', hint: 'Ctrl+D', onClick: () => duplicate(ids) },
      SEP,
      { label: 'Bring to front', onClick: () => arrange(ids, 'front') },
      { label: 'Send to back', onClick: () => arrange(ids, 'back') },
      ...(ids.length > 1 ? [{ label: grouped ? 'Ungroup' : 'Group', hint: 'Ctrl+G', onClick: () => (grouped ? ungroup(ids) : group(ids)) }] : []),
      { label: selected.every(l => l.locked) ? 'Unlock' : 'Lock', onClick: () => updateMany(selected.map(l => ({ ...l, locked: !selected.every(x => x.locked) }))) },
      ...(sides.length > 1 ? [{ label: 'Copy to every side', onClick: () => copyToSides(ids) }] : []),
      SEP,
      { label: 'Delete', hint: 'Del', danger: true, onClick: () => remove(ids) },
    ];
  };

  const one = selected.length === 1 ? selected[0] : null, ids = selected.map(l => l.id);
  const grouped = selected.length > 1 && selected.every(l => l.group && l.group === selected[0].group);
  const stock = opts.material;
  const garment = useMemo(() => (product.style === 'apparel' ? garmentFor(garmentKind(product), sideDef.name) : null), [product, sideDef.name]);
  const props = <Properties api={api} product={product} opts={opts} setOpts={setOpts} checks={checks} onFix={fix} textRef={textRef} />;
  const productPanel = <ProductOptions api={api} product={product} opts={opts} setOpts={setOpts} checks={checks} onFix={fix} />;
  const TB = ({ icon: I, label, onClick, active, danger }: { icon: typeof Copy; label: string; onClick: () => void; active?: boolean; danger?: boolean }) => (
    <button type="button" onClick={onClick} title={label} className={cx('flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-[12.5px] font-semibold transition hover:bg-[#F1EFEA]', active && 'bg-[#EEF1FF] text-[#0A208C]', danger && 'hover:!bg-[#FEF2F2] hover:text-[#B91C1C]')}><I size={16} /><span className="hidden md:inline">{label}</span></button>
  );
  const [sharing, setSharing] = useState<'' | 'busy' | 'done'>('');
  const share = async () => {
    setSharing('busy');
    try {
      const r = await fetch('/api/studio/save', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload(product, sides, cur.current, opts)) });
      const j = await r.json(); if (!r.ok || !j.id) throw new Error();
      const url = `${location.origin}/studio?d=${j.id}`; try { await navigator.clipboard.writeText(url); } catch { /* clipboard blocked */ }
      setSharing('done'); toast('Link copied — send it to anyone to view or keep editing'); setTimeout(() => setSharing(''), 4000);
    } catch { setSharing(''); toast('Could not save the link. Please try again.'); }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Top bar */}
      <header className="flex h-[58px] shrink-0 items-center gap-2 border-b border-[#E7E2D8] bg-white px-2 sm:px-4">
        <Link href="/" aria-label="ALL PACK home" className="hidden shrink-0 sm:block"><img src={logo} alt="ALL PACK" className="h-7 w-auto" /></Link>
        <span className="mx-1 hidden h-6 w-px bg-[#E7E2D8] sm:block" />
        <span className="hidden max-w-[200px] truncate text-[14px] font-semibold text-[#6B6860] md:block">{product.name}</span>
        <button type="button" onClick={onChangeProduct} className="whitespace-nowrap rounded-lg px-2 py-1.5 text-[13.5px] font-semibold text-[#2B43F0] hover:bg-[#F4F1EB]">Change product</button>
        <div className="ml-auto flex items-center gap-1">
          <span className={cx('mr-2 hidden text-[12px] font-semibold xl:block', saved ? 'text-[#8A8578]' : 'text-[#B9B2A3]')}>{saved ? 'Saved' : 'Saving…'}</span>
          <IconBtn title="Undo (Ctrl+Z)" disabled={!H.past.length && H.base === design} onClick={undo}><Undo2 size={18} /></IconBtn>
          <IconBtn title="Redo (Ctrl+Shift+Z)" disabled={!H.future.length} onClick={redo}><Redo2 size={18} /></IconBtn>
          <div className="mx-1 grid grid-cols-2 rounded-lg bg-[#F1EFEA] p-1" role="tablist" aria-label="View">
            {(['design', 'mockups'] as const).map(m => <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setSel([]); setEditing(null); }} className={cx('h-8 rounded-md px-3 text-[13px] font-semibold capitalize transition sm:px-4', mode === m ? 'bg-white shadow-[0_1px_2px_rgba(0,0,0,.08)]' : 'text-[#6B6860]')}>{m}</button>)}
          </div>
          <IconBtn title="Close the studio" onClick={onClose} className="hidden sm:grid"><X size={19} /></IconBtn>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Left: icon rail + panel */}
        {mode === 'design' && <>
          <nav aria-label="Tools" className="hidden w-[78px] shrink-0 flex-col items-center gap-1 overflow-y-auto border-r border-[#E7E2D8] bg-white py-3 lg:flex">
            {TABS.map(t => {
              const on = tab === t.id && !selected.length && panelOpen;
              return (
                <button key={t.id} type="button" onClick={() => { setSel([]); setEditing(null); setTab(t.id); setPanelOpen(true); }} aria-pressed={on}
                  className={cx('flex w-[66px] flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-center text-[10.5px] font-semibold leading-tight transition', on ? 'bg-[#2B2B2B] text-white' : 'text-[#3A3934] hover:bg-[#F4F1EB]')}>
                  <t.icon size={20} strokeWidth={1.8} />{t.label}
                </button>
              );
            })}
          </nav>
          {panelOpen && (
            <aside className="relative hidden w-[330px] shrink-0 flex-col border-r border-[#E7E2D8] bg-white lg:flex">
              {selected.length > 0 && (
                <button type="button" onClick={() => { setSel([]); setEditing(null); }} className="flex items-center gap-1 border-b border-[#EFEBE3] px-5 py-3 text-left text-[13px] font-semibold text-[#2B43F0] hover:bg-[#FBFAF7]"><ChevronLeft size={16} />Back to {TABS.find(t => t.id === tab)?.label.toLowerCase()}</button>
              )}
              <div className="min-h-0 flex-1 overflow-y-auto p-5">{selected.length ? props : <LeftPanel tab={tab} api={api} product={productPanel} />}</div>
              <button type="button" onClick={() => setPanelOpen(false)} title="Hide panel" className="absolute -right-3.5 top-1/2 z-10 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full border border-[#E7E2D8] bg-white text-[#6B6860] shadow-sm hover:text-[#0B0D12]"><PanelLeftClose size={14} /></button>
            </aside>
          )}
          {!panelOpen && <button type="button" onClick={() => setPanelOpen(true)} title="Show panel" className="absolute left-[86px] top-[74px] z-10 hidden h-8 w-8 place-items-center rounded-full border border-[#E7E2D8] bg-white shadow-sm lg:grid"><PanelLeftOpen size={15} /></button>}
        </>}

        {/* Centre */}
        <section className="relative flex min-w-0 flex-1 flex-col">
          {mode === 'design' ? <>
            <div className="flex items-center gap-1 px-3 pt-3 sm:px-5">
              <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none]">
                {sides.map(s => (
                  <button key={s.name} type="button" onClick={() => { setSide(s.name); setSel([]); setEditing(null); }}
                    className={cx('relative h-9 shrink-0 rounded-full px-4 text-[13.5px] font-semibold transition', side === s.name ? 'bg-[#DCE4FB] text-[#0A208C]' : 'text-[#3A3934] hover:bg-white')}>
                    {s.name}{used(s.name) && side !== s.name && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#2B43F0]" />}
                  </button>
                ))}
              </div>
            </div>
            {/* Context toolbar (only when something is selected), like Printful */}
            <div className={cx('mx-3 mt-2 flex h-11 items-center gap-0.5 overflow-x-auto rounded-xl border border-[#E7E2D8] bg-white px-1.5 shadow-[0_1px_2px_rgba(0,0,0,.04)] transition [scrollbar-width:none] sm:mx-5', selected.length ? 'opacity-100' : 'pointer-events-none opacity-0')} aria-hidden={!selected.length}>
              {one?.kind === 'text' && <TB icon={Pencil} label="Edit text" onClick={() => editText(one.id)} />}
              {one?.kind === 'image' && <><TB icon={Eraser} label="Remove background" onClick={() => setBgFor(one)} /><TB icon={Crop} label="Crop" onClick={() => setCropFor(one)} /></>}
              <TB icon={AlignCenterVertical} label="Centre" onClick={() => align(ids, 'hcenter')} />
              <TB icon={AlignCenterHorizontal} label="Middle" onClick={() => align(ids, 'vcenter')} />
              <TB icon={BringToFront} label="Forward" onClick={() => arrange(ids, 'front')} />
              <TB icon={SendToBack} label="Backward" onClick={() => arrange(ids, 'back')} />
              {selected.length > 1 && <TB icon={grouped ? Ungroup : Group} label={grouped ? 'Ungroup' : 'Group'} onClick={() => (grouped ? ungroup(ids) : group(ids))} />}
              <TB icon={Copy} label="Duplicate" onClick={() => duplicate(ids)} />
              <TB icon={selected.every(l => l.locked) ? Unlock : Lock} label={selected.every(l => l.locked) ? 'Unlock' : 'Lock'} onClick={() => updateMany(selected.map(l => ({ ...l, locked: !selected.every(x => x.locked) })))} />
              <div className="flex-1" />
              <TB icon={Trash2} label="Delete" danger onClick={() => remove(ids)} />
            </div>
            <div className="relative mx-3 mb-3 mt-2 min-h-[320px] flex-1 overflow-hidden rounded-2xl sm:mx-5">
              <Canvas w={w} h={h} sd={sd} sel={sel} zoom={zoom} setZoom={setZoom} guides={guides} grid={grid} rulers={rulers} editing={editing} stock={stock} garment={garment}
                onUploadClick={() => fileIn.current?.click()} onDropFiles={f => onFiles(f)}
                emptyHint={<div className="grid w-full grid-cols-2 gap-2 text-[13px] font-semibold">
                  <button type="button" onClick={() => { setTab('templates'); setPanelOpen(true); setSheet('tools'); }} className="h-10 rounded-lg border border-[#E6E3DC] bg-white hover:border-[#0B0D12]">Quick design</button>
                  <button type="button" onClick={() => api.add(textLayerFor())} className="h-10 rounded-lg border border-[#E6E3DC] bg-white hover:border-[#0B0D12]">Add text</button>
                </div>}
                onSelect={ids2 => { select(ids2); if (ids2.length && window.innerWidth < 1024) setSheet(null); }} onChange={ls => updateMany(ls, 'live')} onCommit={() => commit()}
                onEdit={editText} onEditText={(id, text) => { const l = curSd().layers.find(x => x.id === id); if (l?.kind === 'text') updateMany([fitText({ ...l, text: { ...l.text, text } })], 'live'); }}
                onEditDone={() => { setEditing(null); commit(); }} onContext={(x, y) => setMenu({ x, y })} />
              <input ref={fileIn} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif" multiple hidden onChange={e => { if (e.target.files?.length) onFiles(e.target.files); e.target.value = ''; }} />
              <div className="absolute bottom-3 left-3 hidden items-center gap-4 rounded-lg bg-white/90 px-3 py-1.5 text-[11.5px] font-semibold text-[#6B6860] backdrop-blur md:flex">
                <span className="flex items-center gap-1.5"><i className="w-4 border-t-2 border-dashed border-[#2B43F0]" />Safe area</span>
                <span className="flex items-center gap-1.5"><i className="w-4 border-t-2 border-dashed border-[#E5484D]" />Trim</span>
                <span>{+w.toFixed(2)} × {+h.toFixed(2)} in</span>
              </div>
              <div className="absolute bottom-3 right-3 flex items-center rounded-xl border border-[#E7E2D8] bg-white p-0.5 shadow-sm">
                <IconBtn title="Trim and safe-area guides" active={guides} onClick={() => setGuides(g => !g)}><Scan size={16} /></IconBtn>
                <IconBtn title="Rulers" active={rulers} onClick={() => setRulers(g => !g)} className="hidden sm:grid"><Ruler size={16} /></IconBtn>
                <IconBtn title="Grid" active={grid} onClick={() => setGrid(g => !g)} className="hidden sm:grid"><Grid3x3 size={16} /></IconBtn>
                <IconBtn title="Zoom out" disabled={zoom <= 0.4} onClick={() => setZoom(z => Math.max(0.4, +(z - 0.25).toFixed(2)))}><ZoomOut size={16} /></IconBtn>
                <button type="button" onClick={() => setZoom(1)} className="w-12 text-center text-[12px] font-bold tabular-nums text-[#3A3934]" title="Fit to screen">{Math.round(zoom * 100)}%</button>
                <IconBtn title="Zoom in" disabled={zoom >= 4} onClick={() => setZoom(z => Math.min(4, +(z + 0.25).toFixed(2)))}><ZoomIn size={16} /></IconBtn>
              </div>
            </div>
          </> : (
            <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-3 sm:p-5 lg:grid-cols-[1fr_260px]">
              <div className="overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_35%,#fff_0,#ECE8E1_78%)]">
                {product.style === 'apparel' ? <ShirtMockup product={product} sides={sides} design={design} material={opts.material} /> : <Mockup3D product={product} sides={sides} design={design} material={opts.material} height={typeof window !== 'undefined' && window.innerWidth < 640 ? 380 : Math.max(420, (typeof window !== 'undefined' ? window.innerHeight : 800) - 230)} />}
              </div>
              <div className="grid content-start gap-3">
                <div className="text-[12px] font-bold uppercase tracking-[.08em] text-[#8A8578]">Every side</div>
                <div className="grid grid-cols-3 gap-2.5 lg:grid-cols-2">
                  {sides.map(s => { const d = sideDims(s); return (
                    <button key={s.name} type="button" onClick={() => { setSide(s.name); setMode('design'); }} className="text-center">
                      <div className="grid aspect-square place-items-center rounded-xl bg-white p-2 ring-[#2B43F0] transition hover:ring-2"><SideView w={d.w} h={d.h} sd={design[s.name]} stock={stock} className="max-h-full max-w-full shadow-sm" /></div>
                      <div className="mt-1 truncate text-[11.5px] font-semibold text-[#6B6860]">{s.name}</div>
                    </button>
                  ); })}
                </div>
                <ul className="grid gap-1.5">{checks.map((c, i) => <li key={i} className={cx('rounded-xl px-3 py-2 text-[12.5px] font-semibold leading-[1.45]', c.level === 'ok' ? 'bg-[#F0FDF4] text-[#166534]' : c.level === 'info' ? 'bg-[#F4F2EE] font-medium text-[#55534D]' : 'bg-[#FFFBEB] text-[#92400E]')}>{c.text}</li>)}</ul>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Bottom bar */}
      <footer className="z-20 shrink-0 border-t border-[#E7E2D8] bg-white">
        <div className="flex items-center gap-3 px-3 py-2.5 sm:px-5">
          <button type="button" onClick={() => { setSel([]); setTab('product'); setPanelOpen(true); setMode('design'); if (window.innerWidth < 1024) setSheet('tools'); }} className="flex min-w-0 items-center gap-3 text-left" title="Product options">
            <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#F4F1EB]"><img src={product.image} alt="" className="h-full w-full object-cover" /></span>
            <span className="hidden min-w-0 sm:block"><span className="block truncate text-[14px] font-bold">{product.name}</span><span className="block truncate text-[12.5px] text-[#6B6860]">{[/custom/i.test(opts.size) ? `Custom ${[opts.custom?.l, opts.custom?.w, opts.custom?.h].filter(Boolean).join(' × ')} in` : opts.size, opts.material, opts.method].filter(Boolean).join(' · ')}</span></span>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={share} disabled={sharing === 'busy'} className="ap-sbtn hidden h-11 rounded-full px-4 sm:flex">{sharing === 'busy' ? <Loader2 size={16} className="animate-spin" /> : sharing === 'done' ? <Check size={16} /> : <Link2 size={16} />}{sharing === 'done' ? 'Link copied' : 'Save and share'}</button>
            <button type="button" onClick={() => setSheet('edit')} className={cx('h-11 items-center rounded-full border border-[#E7E2D8] px-4 text-[13.5px] font-semibold lg:hidden', selected.length ? 'flex' : 'hidden')}>Edit</button>
            <button type="button" onClick={() => { commit(); onNext(); }} className="ap-sbtn ap-sbtn-black h-11 rounded-full px-5 text-[14px]">Request a quote<ArrowRight size={17} /></button>
          </div>
        </div>
        {mode === 'design' && <div className="grid grid-cols-7 border-t border-[#EFEBE3] lg:hidden">
          {TABS.map(t => (
            <button key={t.id} type="button" onClick={() => { setSel([]); setTab(t.id); setSheet('tools'); }} className={cx('flex flex-col items-center gap-1 py-2 text-[10px] font-semibold leading-tight', sheet === 'tools' && tab === t.id ? 'text-[#0A208C]' : 'text-[#4B4A45]')}>
              <t.icon size={19} strokeWidth={1.8} /><span className="max-w-[54px] truncate">{t.id === 'templates' ? 'Designs' : t.label}</span>
            </button>
          ))}
        </div>}
      </footer>

      {sheet && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <button type="button" aria-label="Close" className="absolute inset-0 bg-[#0B0D12]/30" onClick={() => setSheet(null)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[74dvh] overflow-y-auto rounded-t-3xl bg-white p-5 pb-8 shadow-2xl">
            <div className="mb-3 flex justify-between">
              <span className="mx-auto h-1.5 w-10 rounded-full bg-[#E7E2D8]" />
              <IconBtn title="Close" onClick={() => setSheet(null)} className="absolute right-3 top-3"><X size={18} /></IconBtn>
            </div>
            {sheet === 'tools' && !selected.length ? <LeftPanel tab={tab} api={api} product={productPanel} /> : props}
          </div>
        </div>
      )}
      {menu && <ContextMenu x={menu.x} y={menu.y} items={menuItems()} onClose={() => setMenu(null)} />}
      {bgFor && <BgRemover layer={bgFor} onClose={() => setBgFor(null)} onApply={url => {
        const l = curSd().layers.find(x => x.id === bgFor.id); setBgFor(null);
        if (l?.kind === 'image') { updateMany([{ ...l, image: { ...l.image, src: url, orig: l.image.orig ?? l.image.src } }]); remember({ url, name: l.image.name.replace(/\.[a-z0-9]+$/i, '') + ' (cut out)', origW: l.image.origW, origH: l.image.origH }); toast('Background removed'); }
      }} />}
      {cropFor && <Cropper layer={cropFor} onClose={() => setCropFor(null)} onApply={c => {
        const l = curSd().layers.find(x => x.id === cropFor.id); setCropFor(null);
        if (l?.kind === 'image') { const old = l.image.crop ?? { x: 0, y: 0, w: 1, h: 1 }, r = (l.image.origW * c.w) / (l.image.origH * c.h), nw = l.w * (c.w / old.w); updateMany([{ ...l, w: nw, h: nw / r, image: { ...l.image, crop: c } }]); }
      }} />}
    </div>
  );
}

/* ---------------- After sending ---------------- */
function Done({ copy, refId, links, onNew }: { copy: Record<string, string>; refId: string; links: StudioLinks; onNew: () => void }) {
  return (
    <main className="grid flex-1 place-items-center p-5">
      <div className="w-full max-w-[520px] rounded-3xl border border-[#E6E8EF] bg-white p-8 text-center sm:p-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#DCFCE7] text-[#16A34A]"><Check size={28} strokeWidth={2.5} /></span>
        <h1 className="mt-5 text-[26px] font-extrabold tracking-[-.03em]">{copy['studio.done.title']}</h1>
        <p className="mt-3 text-[15px] leading-[1.6] text-[#4B5563]">{copy['studio.done.text']}</p>
        <p className="mt-4 text-[13px] font-semibold text-[#6B7280]">Your reference: <span className="text-[#0B0D12]">{refId.toUpperCase()}</span></p>
        <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
          <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className="ap-sbtn ap-sbtn-pri h-12 justify-center">Message us on WhatsApp</a>
          <button type="button" onClick={onNew} className="ap-sbtn h-12 justify-center">Start a new design</button>
        </div>
        <Link href="/" className="mt-6 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#2B43F0]"><ArrowLeft size={15} />Back to the website</Link>
      </div>
    </main>
  );
}
