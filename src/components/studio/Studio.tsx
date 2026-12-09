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
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Undo2, Redo2, ZoomIn, ZoomOut, Scan, CircleCheck, X, Pencil, HelpCircle } from 'lucide-react';
import type { StudioProduct } from '@/data/studio';
import { emptyDesign, sideDims, uid, checkDesign, fitText, ensureFonts, loadImage, visibleProducts, type Design, type Layer, type Options, type SideDesign, type Check as PCheck } from './engine';
import { uploadFile, type Uploaded } from './upload';
import { Canvas } from './Canvas';
import { LeftPanel, Properties, TABS, type TabId, type EditorApi } from './Panels';
import { ProductStep, PreviewStep, SendStep } from './Steps';
import { IconBtn, cx } from './ui';

type Draft = { productId: string; designs: Record<string, Design>; opts: Record<string, Options>; uploads: Uploaded[]; session: string; brand: string[] };
const KEY = 'ap-studio-draft-v1';
const hex = () => Array.from(crypto.getRandomValues(new Uint8Array(8))).map(b => b.toString(16).padStart(2, '0')).join('');
const defOpts = (p: StudioProduct): Options => ({ size: p.sizes[0] ?? '', material: p.materials[0] ?? '', method: p.methods[0] ?? '', qty: '' });

export type StudioLinks = { whatsapp: string; email: string; logo: string };

export function Studio({ products: all, copy, links, initialProduct }: { products: StudioProduct[]; copy: Record<string, string>; links: StudioLinks; initialProduct?: string }) {
  const products = useMemo(() => visibleProducts(all), [all]);
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [toast, setToast] = useState('');
  const [sent, setSent] = useState<string | null>(null);

  // Restore the saved draft (or start fresh) once in the browser.
  useEffect(() => {
    let d: Draft | null = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { d = null; }
    if (!d || typeof d !== 'object' || !d.designs) d = { productId: '', designs: {}, opts: {}, uploads: [], session: hex(), brand: [] };
    if (!/^[a-f0-9]{16}$/.test(d.session)) d.session = hex();
    const want = products.find(p => p.id === initialProduct);
    if (want) { d.productId = want.id; setStep(2); }
    else if (d.productId && products.some(p => p.id === d!.productId) && Object.values(d.designs[d.productId] ?? {}).some(s => s.layers.length)) setStep(2);
    setDraft(d);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [saved, setSaved] = useState(true);
  useEffect(() => {
    if (!draft) return;
    setSaved(false);
    const t = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(draft)); setSaved(true); } catch { /* storage full or blocked */ } }, 500);
    return () => clearTimeout(t);
  }, [draft]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 3200); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { window.scrollTo(0, 0); }, [step]);

  const product = draft ? products.find(p => p.id === draft.productId) : undefined;
  const design: Design | undefined = product && draft ? { ...emptyDesign(product), ...(draft.designs[product.id] ?? {}) } : undefined;
  const opts = product && draft ? { ...defOpts(product), ...(draft.opts[product.id] ?? {}) } : undefined;

  const setDesign = useCallback((d: Design) => setDraft(x => (x && x.productId ? { ...x, designs: { ...x.designs, [x.productId]: d } } : x)), []);
  const setOpts = (o: Options) => setDraft(x => (x && x.productId ? { ...x, opts: { ...x.opts, [x.productId]: o } } : x));

  const choose = (p: StudioProduct) => { setDraft(x => (x ? { ...x, productId: p.id } : x)); setStep(2); history.replaceState(null, '', `/studio?product=${p.id}`); };
  const steps = [copy['studio.step1'], copy['studio.step2'], copy['studio.step3'], copy['studio.step4']];
  const canGo = (n: number) => n === 1 || !!product;
  const checks = product && design ? checkDesign(product, design) : [];

  if (!draft) return <div className="grid min-h-[100dvh] place-items-center bg-[#F6F7FB]"><div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C9D0F5] border-t-[#2B43F0]" /></div>;

  return (
    <div className={cx('ap flex flex-col bg-[#F6F7FB] text-[#0B0D12]', step === 2 && product && !sent ? 'h-[100dvh] overflow-hidden' : 'min-h-[100dvh]')}>
      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-[60px] shrink-0 items-center gap-3 border-b border-[#E6E8EF] bg-white px-3 sm:px-5 lg:h-16">
        <Link href="/" aria-label="ALL PACK home" className="shrink-0"><img src={links.logo} alt="ALL PACK" className="h-8 w-auto lg:h-9" /></Link>
        <span className="hidden h-7 w-px bg-[#E6E8EF] md:block" />
        <span className="hidden text-[13px] font-bold uppercase tracking-[.08em] text-[#6B7280] md:block">Design Studio</span>
        <nav aria-label="Steps" className="mx-auto flex items-center gap-1 sm:gap-2">
          {steps.map((s, i) => {
            const n = i + 1, done = step > n || (sent && n === 4), on = step === n;
            return (
              <div key={s} className="flex items-center gap-1 sm:gap-2">
                {i > 0 && <span className={cx('h-[1.5px] w-4 sm:w-8 lg:w-10', step > i ? 'bg-[#86EFAC]' : 'bg-[#D6DAE3]')} />}
                <button type="button" disabled={!canGo(n) || !!sent} onClick={() => setStep(n)} className={cx('flex items-center gap-2 rounded-full py-1 pr-1 text-[13px] font-semibold disabled:cursor-default sm:pr-2', on ? 'text-[#0A208C]' : done ? 'text-[#374151]' : 'text-[#9CA3AF]')}>
                  <span className={cx('grid h-6 w-6 place-items-center rounded-full border-[1.5px] text-[12px] font-bold', on ? 'border-[#0A208C] bg-[#0A208C] text-white' : done ? 'border-[#86EFAC] bg-[#DCFCE7] text-[#166534]' : 'border-[#D6DAE3]')}>{done && !on ? <Check size={13} strokeWidth={3} /> : n}</span>
                  <span className={cx(on ? 'inline' : 'hidden md:inline')}>{s}</span>
                </button>
              </div>
            );
          })}
        </nav>
        <span className={cx('hidden items-center gap-1.5 text-[12px] font-semibold text-[#6B7280] xl:flex', !product && 'invisible')}><CircleCheck size={16} className={saved ? 'text-[#16A34A]' : 'text-[#9CA3AF]'} />{saved ? 'Saved on this device' : 'Saving…'}</span>
        <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className="hidden h-10 items-center gap-2 rounded-lg border border-[#E3E6EE] px-3.5 text-[13px] font-semibold hover:bg-[#F6F7FB] sm:flex"><HelpCircle size={16} />Help</a>
      </header>

      {sent ? <Done copy={copy} refId={sent} links={links} onNew={() => { setDraft(x => x && product ? { ...x, designs: { ...x.designs, [product.id]: emptyDesign(product) } } : x); setSent(null); setStep(1); }} />
        : step === 1 || !product || !design || !opts ? <ProductStep products={products} copy={copy} current={draft.productId} onChoose={choose} />
        : step === 2 ? <Editor key={product.id} product={product} design={design} setDesign={setDesign} opts={opts} setOpts={setOpts} draft={draft} setDraft={setDraft} copy={copy} checks={checks} toast={setToast}
            onBack={() => setStep(1)} onNext={() => setStep(3)} />
        : step === 3 ? <PreviewStep product={product} design={design} opts={opts} copy={copy} checks={checks} onBack={() => setStep(2)} onNext={() => setStep(4)} onEdit={() => setStep(2)} />
        : <SendStep product={product} design={design} opts={opts} setOpts={setOpts} uploads={draft.uploads} copy={copy} links={links} onBack={() => setStep(3)} onSent={setSent} />}

      {toast && <div role="status" className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-[#0B0D12] px-4 py-3 text-[13.5px] font-semibold text-white shadow-2xl lg:bottom-8">{toast}</div>}
    </div>
  );
}

/* ---------------- Step 2: the editor ---------------- */
function Editor({ product, design, setDesign, opts, setOpts, draft, setDraft, copy, checks, toast, onBack, onNext }: {
  product: StudioProduct; design: Design; setDesign: (d: Design) => void; opts: Options; setOpts: (o: Options) => void; draft: Draft; setDraft: React.Dispatch<React.SetStateAction<Draft | null>>;
  copy: Record<string, string>; checks: PCheck[]; toast: (s: string) => void; onBack: () => void; onNext: () => void;
}) {
  const [side, setSide] = useState(product.sides[0].name);
  const [sel, setSel] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>('upload');
  const [sheet, setSheet] = useState<'tools' | 'edit' | null>(null);
  const [zoom, setZoom] = useState(1);
  const [guides, setGuides] = useState(true);
  const [uploading, setUploading] = useState(0);
  const [phoneArmed, setPhoneArmed] = useState(false);
  const [, force] = useState(0);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const sideDef = product.sides.find(s => s.name === side) ?? product.sides[0];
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
    H.past.push(H.base); if (H.past.length > 80) H.past.shift();
    H.base = n; H.future = []; force(x => x + 1);
  }, []);
  const apply = useCallback((next: Design, mode: 'now' | 'later' | 'live' = 'now') => {
    cur.current = next; setDesign(next);
    if (mode === 'now') commit(next);
    else if (mode === 'later') { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => commit(), 600); }
  }, [commit, setDesign]);
  const undo = () => { const H = hist.current; commit(); const prev = H.past.pop(); if (!prev) return; H.future.push(H.base); H.base = prev; cur.current = prev; setDesign(prev); setSel(null); force(x => x + 1); };
  const redo = () => { const H = hist.current; const nx = H.future.pop(); if (!nx) return; H.past.push(H.base); H.base = nx; cur.current = nx; setDesign(nx); setSel(null); force(x => x + 1); };

  const setSideDesign = (s: SideDesign, mode: 'now' | 'later' | 'live' = 'now') => apply({ ...cur.current, [sideDef.name]: s }, mode);
  const curSd = () => cur.current[sideDef.name] ?? { bg: '#FFFFFF', layers: [] };
  const updateLayer = (l: Layer, mode: 'now' | 'later' | 'live' = 'now') => { const s = curSd(); setSideDesign({ ...s, layers: s.layers.map(x => (x.id === l.id ? l : x)) }, mode); };
  const add = (l: Layer) => { const s = curSd(); setSideDesign({ ...s, layers: [...s.layers, l] }); setSel(l.id); setSheet(null); };
  const remove = (id: string) => { const s = curSd(); setSideDesign({ ...s, layers: s.layers.filter(x => x.id !== id) }); setSel(null); };
  const duplicate = (id: string) => { const s = curSd(), l = s.layers.find(x => x.id === id); if (!l) return; const c = { ...l, id: uid(), x: Math.min(w, l.x + 0.15), y: Math.min(h, l.y + 0.15), locked: false } as Layer; setSideDesign({ ...s, layers: [...s.layers, c] }); setSel(c.id); };
  const move = (id: string, dir: 1 | -1) => { const s = curSd(), ls = [...s.layers], i = ls.findIndex(x => x.id === id), j = i + dir; if (i < 0 || j < 0 || j >= ls.length) return; [ls[i], ls[j]] = [ls[j], ls[i]]; setSideDesign({ ...s, layers: ls }); };
  const brand = useMemo(() => [...new Set(Object.values(design).flatMap(s => [s.bg, ...s.layers.flatMap(l => (l.kind === 'text' ? [l.text.color] : l.kind === 'shape' ? [l.shape.fill, l.shape.stroke] : []))]).filter(c => c && c !== 'none' && c !== '#FFFFFF'))].slice(0, 6), [design]);

  const addImage = (u: Uploaded) => {
    const r = u.origW / u.origH || 1, maxW = w * 0.6, maxH = h * 0.6, lw = Math.min(maxW, maxH * r);
    add({ id: uid(), kind: 'image', x: w / 2, y: h / 2, w: lw, h: lw / r, rot: 0, opacity: 1, image: { src: u.url, name: u.name, origW: u.origW, origH: u.origH } });
  };
  const remember = (u: Uploaded) => setDraft(x => (x ? { ...x, uploads: [u, ...x.uploads.filter(y => y.url !== u.url)].slice(0, 24) } : x));
  const onFiles = async (files: FileList | File[]) => {
    const list = [...files].slice(0, 10);
    setUploading(n => n + list.length);
    for (const f of list) {
      try { const u = await uploadFile(f); remember(u); addImage(u); }
      catch (e) { toast((e as Error).message); }
      finally { setUploading(n => n - 1); }
    }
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

  // Keyboard shortcuts.
  const selected = sd.layers.find(l => l.id === sel) ?? null;
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable]')) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
      if (!selected) return;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(selected.id); }
      else if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicate(selected.id); }
      else if (e.key === 'Escape') setSel(null);
      else if (e.key.startsWith('Arrow') && !selected.locked) {
        e.preventDefault(); const st = e.shiftKey ? 0.25 : 0.05;
        updateLayer({ ...selected, x: selected.x + (e.key === 'ArrowLeft' ? -st : e.key === 'ArrowRight' ? st : 0), y: selected.y + (e.key === 'ArrowUp' ? -st : e.key === 'ArrowDown' ? st : 0) }, 'later');
      }
    };
    window.addEventListener('keydown', on); return () => window.removeEventListener('keydown', on);
  });

  const api: EditorApi = {
    w, h, side: sideDef.name, sd, sel: selected, uploads: draft.uploads, brand, copy, session: draft.session, uploading,
    add, update: (l, mode = 'now') => updateLayer(l, mode), remove, duplicate, move, select: id => { setSel(id); },
    setBg: c => setSideDesign({ ...curSd(), bg: c }), replaceLayers: ls => { setSideDesign({ ...curSd(), layers: ls }); setSel(null); setSheet(null); },
    onFiles, addImage, commit: () => commit(), armPhone: () => setPhoneArmed(true),
  };
  const fix = (c: PCheck) => { if (c.side) setSide(c.side); if (c.layer) setSel(c.layer); };
  const H = hist.current, used = (n: string) => (design[n]?.layers.length ?? 0) > 0;
  const editText = () => { if (window.innerWidth < 1280) setSheet('edit'); setTimeout(() => { textRef.current?.focus(); textRef.current?.select(); }, 80); };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 gap-4 p-3 sm:p-4">
        {/* Left: tools */}
        <aside className="hidden w-[340px] shrink-0 flex-col overflow-hidden rounded-2xl border border-[#E6E8EF] bg-white lg:flex">
          <div role="tablist" className="grid grid-cols-5 border-b border-[#EEF0F4]">
            {TABS.map(t => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} type="button" onClick={() => setTab(t.id)}
                className={cx('flex flex-col items-center gap-1 border-b-2 pb-2.5 pt-3 text-[11.5px] font-semibold transition', tab === t.id ? 'border-[#0A208C] text-[#0A208C]' : 'border-transparent text-[#4B5563] hover:text-[#0B0D12]')}>
                <t.icon size={19} strokeWidth={1.8} />{t.label}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-5"><LeftPanel tab={tab} api={api} /></div>
        </aside>

        {/* Centre: the canvas */}
        <section className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
              {product.sides.map(s => (
                <button key={s.name} type="button" onClick={() => { setSide(s.name); setSel(null); }}
                  className={cx('relative h-9 shrink-0 rounded-full border px-4 text-[13px] font-semibold transition', side === s.name ? 'border-[#C7CFFC] bg-[#EEF1FF] text-[#0A208C]' : 'border-[#E3E6EE] bg-white text-[#374151] hover:border-[#C3C9DA]')}>
                  {s.name}{used(s.name) && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#2B43F0]" />}
                </button>
              ))}
            </div>
            <div className="flex shrink-0 items-center rounded-xl border border-[#E6E8EF] bg-white p-0.5">
              <IconBtn title="Undo (Ctrl+Z)" disabled={!H.past.length && H.base === design} onClick={undo}><Undo2 size={17} /></IconBtn>
              <IconBtn title="Redo" disabled={!H.future.length} onClick={redo}><Redo2 size={17} /></IconBtn>
            </div>
          </div>
          <div className="relative min-h-[360px] flex-1 overflow-hidden rounded-2xl border border-[#E6E8EF] bg-white">
            <Canvas w={w} h={h} sd={sd} sel={sel} zoom={zoom} guides={guides} onSelect={id => { setSel(id); }}
              onChange={(_, l) => updateLayer(l, 'live')} onCommit={() => commit()} onEdit={id => { setSel(id); editText(); }} />
            {selected?.kind === 'text' && <button type="button" onClick={editText} className="absolute left-3 top-3 flex h-9 items-center gap-1.5 rounded-lg bg-[#0B0D12] px-3 text-[12.5px] font-semibold text-white shadow-lg lg:hidden"><Pencil size={14} />Edit text</button>}
            <div className="absolute bottom-3 left-3 hidden items-center gap-4 text-[11.5px] font-semibold text-[#6B7280] sm:flex">
              <span className="flex items-center gap-1.5"><i className="w-4 border-t-2 border-dashed border-[#2B43F0]" />Safe area</span>
              <span className="flex items-center gap-1.5"><i className="w-4 border-t-2 border-dashed border-[#E5484D]" />Trim line</span>
            </div>
            <div className="absolute bottom-3 right-3 flex items-center rounded-xl border border-[#E6E8EF] bg-white p-0.5 shadow-sm">
              <IconBtn title="Show or hide guides" active={guides} onClick={() => setGuides(g => !g)}><Scan size={16} /></IconBtn>
              <IconBtn title="Zoom out" disabled={zoom <= 0.5} onClick={() => setZoom(z => Math.max(0.5, +(z - 0.25).toFixed(2)))}><ZoomOut size={16} /></IconBtn>
              <button type="button" onClick={() => setZoom(1)} className="w-12 text-center text-[12px] font-bold tabular-nums text-[#374151]" title="Fit to screen">{Math.round(zoom * 100)}%</button>
              <IconBtn title="Zoom in" disabled={zoom >= 3} onClick={() => setZoom(z => Math.min(3, +(z + 0.25).toFixed(2)))}><ZoomIn size={16} /></IconBtn>
            </div>
          </div>
        </section>

        {/* Right: properties */}
        <aside className="hidden w-[310px] shrink-0 overflow-y-auto rounded-2xl border border-[#E6E8EF] bg-white p-5 xl:block">
          <Properties api={api} product={product} opts={opts} setOpts={setOpts} checks={checks} onFix={fix} textRef={textRef} />
        </aside>
      </div>

      {/* Bottom bar */}
      <footer className="sticky bottom-0 z-20 border-t border-[#E6E8EF] bg-white">
        <div className="flex items-center gap-3 px-3 py-2.5 sm:px-5 sm:py-3">
          <button type="button" onClick={onBack} className="flex min-w-0 items-center gap-3 text-left">
            <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#F6F7FB]"><img src={product.image} alt="" className="h-full w-full object-cover" /></span>
            <span className="hidden min-w-0 sm:block"><span className="block truncate text-[14px] font-bold">{product.name}</span><span className="block truncate text-[12px] text-[#6B7280]">{[opts.size, opts.method].filter(Boolean).join(' · ')} · <u>Change product</u></span></span>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={() => setSheet('edit')} className="flex h-11 items-center gap-2 rounded-xl border border-[#E3E6EE] px-3.5 text-[13.5px] font-semibold xl:hidden">{selected ? 'Edit' : 'Options'}</button>
            <button type="button" onClick={() => { commit(); onNext(); }} className="ap-sbtn ap-sbtn-dark h-11 px-5 text-[14px]">Preview<ArrowRight size={17} /></button>
          </div>
        </div>
        {/* Phone and tablet tool bar */}
        <div className="grid grid-cols-5 border-t border-[#EEF0F4] lg:hidden">
          {TABS.map(t => (
            <button key={t.id} type="button" onClick={() => { setTab(t.id); setSheet('tools'); }} className={cx('flex flex-col items-center gap-1 py-2 text-[11px] font-semibold', sheet === 'tools' && tab === t.id ? 'text-[#0A208C]' : 'text-[#4B5563]')}>
              <t.icon size={20} strokeWidth={1.8} />{t.label}
            </button>
          ))}
        </div>
      </footer>

      {sheet && (
        <div className="fixed inset-0 z-40 xl:hidden" role="dialog" aria-modal="true">
          <button type="button" aria-label="Close" className="absolute inset-0 bg-[#0B0D12]/30" onClick={() => setSheet(null)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[72dvh] overflow-y-auto rounded-t-3xl bg-white p-5 pb-8 shadow-2xl lg:inset-y-0 lg:left-auto lg:right-0 lg:max-h-none lg:w-[360px] lg:rounded-none">
            <div className="mb-3 flex justify-between">
              <span className="mx-auto h-1.5 w-10 rounded-full bg-[#E3E6EE] lg:hidden" />
              <IconBtn title="Close" onClick={() => setSheet(null)} className="absolute right-3 top-3"><X size={18} /></IconBtn>
            </div>
            {sheet === 'tools' ? <LeftPanel tab={tab} api={api} /> : <Properties api={api} product={product} opts={opts} setOpts={setOpts} checks={checks} onFix={c => { fix(c); }} textRef={textRef} />}
          </div>
        </div>
      )}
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

