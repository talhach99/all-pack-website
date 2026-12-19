'use client';
/* eslint-disable @next/next/no-img-element */
import { planText, planShort } from './Start';
import dynamic from 'next/dynamic';
import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Loader2, FileText, ShoppingBag, MessageCircle, Send, Link2, Copy, CheckCircle2 } from 'lucide-react';
import { METHOD_NOTES, isBoxStyle, type StudioProduct, type StudioSide } from '@/data/studio';
import { SizePicker, MaterialPicker, SizeQuantities, apparelSizeText, pickedSizes, CustomSize, customReady, customText } from './Options';
import { isPrinted, sideDims, ensureFonts, renderSide, canvasBlob, type Design, type Options } from './engine';
import { sendBlob, type Uploaded } from './upload';
import { SideView } from './Canvas';
import { GARMENT_BOUNDS, fabricColor, garmentFor, garmentKind, isDark, shapeStyle } from './garments';
import { cx, Label } from './ui';
import type { StudioLinks } from './Studio';

export const Mockup3D = dynamic(() => import('./Mockup3D').then(m => m.Mockup3D), { ssr: false, loading: () => <div className="grid h-[460px] place-items-center text-[13.5px] font-semibold text-[#6B7280]"><Loader2 size={18} className="animate-spin" /></div> });

/* ---------------- Catalog ---------------- */
/** Forgiving product search: ignores case, spaces and hyphens, and knows common words (tee, shirt, sticker…). */
const SEARCH_WORDS: Record<string, string> = { tee: 'tshirt', tees: 'tshirt', shirt: 'tshirt', shirts: 'tshirt', sticker: 'labels', stickers: 'labels', label: 'labels', carton: 'box', cartons: 'box', boxes: 'box', bags: 'bag', pouches: 'pouch', card: 'cards', hoody: 'hoodie', hoodies: 'hoodie', tag: 'tags', mailer: 'mailer', pizza: 'food' };
const flat = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]+/g, '');
function matchesSearch(text: string, q: string) {
  const words = flat(q).split(/\s+/).filter(Boolean); if (!words.length) return true;
  const hay = flat(text), joined = hay.replace(/\s+/g, '');
  return words.every(w => { const v = SEARCH_WORDS[w] ?? w; return hay.includes(v) || joined.includes(v) || hay.includes(w) || (w.endsWith('s') && hay.includes(w.slice(0, -1))); });
}

export function Catalog({ products, copy, draftId, onOpen, onContinue }: { products: StudioProduct[]; copy: Record<string, string>; draftId: string; onOpen: (p: StudioProduct) => void; onContinue: () => void }) {
  const cats = useMemo(() => [...new Set(products.map(p => p.category || 'Other'))], [products]);
  const [cat, setCat] = useState('All products'), [q, setQ] = useState('');
  const list = products.filter(p => (cat === 'All products' || (p.category || 'Other') === cat) && matchesSearch(`${p.name} ${p.desc} ${p.category} ${p.style}`, q));
  const draft = products.find(p => p.id === draftId);
  return (
    <main className="mx-auto grid w-full max-w-[1320px] flex-1 gap-8 px-4 pb-16 pt-6 sm:px-6 lg:grid-cols-[220px_1fr] lg:pt-10">
      <aside className="hidden lg:block">
        <div className="sticky top-24 grid gap-0.5">
          <div className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[.08em] text-[#8A8578]">Categories</div>
          {['All products', ...cats].map(c => (
            <button key={c} type="button" onClick={() => setCat(c)} className={cx('flex items-center justify-between rounded-lg px-3 py-2 text-left text-[14.5px] font-semibold transition', cat === c ? 'bg-[#EFEBE3] text-[#0B0D12]' : 'text-[#4B4A45] hover:bg-[#F6F3EE]')}>
              {c}<span className="text-[12px] font-medium text-[#8A8578]">{c === 'All products' ? products.length : products.filter(p => (p.category || 'Other') === c).length}</span>
            </button>
          ))}
        </div>
      </aside>
      <div className="min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-extrabold leading-[1.1] tracking-[-.035em] sm:text-[36px]">{copy['studio.pick.title']}</h1>
            <p className="mt-2 max-w-[620px] text-[15px] leading-[1.6] text-[#55534D]">{copy['studio.pick.text']}</p>
          </div>
          <label className="flex h-11 w-full items-center gap-2 rounded-full border border-[#E7E2D8] bg-white px-4 sm:w-[280px]"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8A8578" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search products" className="w-full bg-transparent text-[14px] outline-none" aria-label="Search products" /></label>
        </div>
        <ol className="mt-6 hidden gap-px overflow-hidden rounded-2xl border border-[#E7E2D8] bg-[#E7E2D8] sm:grid sm:grid-cols-3">
          {[['1', 'Choose a product', 'Pick a size and material.'], ['2', 'Design it online', 'Add your logo, text and colours. See it in 3D.'], ['3', 'Get a free proof', 'We check your files and reply with a quote.']].map(([n, t1, t2]) => (
            <li key={n} className="flex items-start gap-3 bg-white px-4 py-3.5"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#0B0D12] text-[12.5px] font-bold text-white">{n}</span><span><span className="block text-[14px] font-bold">{t1}</span><span className="block text-[12.5px] leading-snug text-[#6B6860]">{t2}</span></span></li>
          ))}
        </ol>
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:hidden">
          {['All products', ...cats].map(c => <button key={c} type="button" onClick={() => setCat(c)} className={cx('h-9 shrink-0 rounded-full border px-4 text-[13px] font-semibold', cat === c ? 'border-[#0B0D12] bg-[#0B0D12] text-white' : 'border-[#E7E2D8] bg-white')}>{c}</button>)}
        </div>
        {draft && (
          <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-[#E7E2D8] bg-white p-4">
            <img src={draft.image} alt="" className="h-14 w-14 rounded-xl object-cover" />
            <div className="min-w-0 flex-1"><div className="text-[15px] font-bold">Continue your {draft.name.toLowerCase()} design</div><div className="text-[13px] text-[#6B6860]">Saved on this device.</div></div>
            <button type="button" onClick={onContinue} className="ap-sbtn ap-sbtn-black h-11 rounded-full px-5">Continue designing<ArrowRight size={16} /></button>
          </div>
        )}
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4">
          {list.map(p => (
            <button key={p.id} type="button" onClick={() => onOpen(p)} className="group flex flex-col items-stretch justify-start text-left focus-visible:outline-none">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#F8F4EA] ring-[#0B0D12] transition group-focus-visible:ring-2">
                {p.image && <img src={p.image} alt={p.name} loading="lazy" className={cx('h-full w-full transition duration-500 group-hover:scale-[1.04]', p.image.startsWith('/renders/') ? 'object-contain p-4' : 'object-cover')} />}
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#0B0D12] px-3.5 py-1.5 text-[12px] font-semibold text-white opacity-0 shadow-sm transition group-hover:opacity-100">Start designing<ArrowRight size={13} /></span>
              </div>
              <div className="mt-3 text-[15.5px] font-bold leading-snug">{p.name}</div>
              <div className="mt-0.5 line-clamp-2 text-[13px] leading-[1.45] text-[#6B6860]">{p.desc}</div>
              <div className="mt-1.5 text-[12.5px] font-semibold text-[#55534D]">{p.methods.join(' · ')}</div>
              {p.minQty && <div className="text-[12.5px] text-[#8A8578]">Minimum {p.minQty} pcs</div>}
            </button>
          ))}
        </div>
        {!list.length && <p className="mt-10 text-center text-[14px] text-[#6B6860]">No products match “{q}”. <button type="button" onClick={() => { setQ(''); setCat('All products'); }} className="font-semibold text-[#2B43F0]">Show all products</button></p>}
      </div>
    </main>
  );
}

/* ---------------- Product page ---------------- */
export function ProductPage({ product, opts, setOpts, copy, hasDraft, onBack, onDesign, onQuote }: { product: StudioProduct; opts: Options; setOpts: (o: Options) => void; copy: Record<string, string>; hasDraft: boolean; onBack: () => void; onDesign: () => void; onQuote: () => void }) {
  const pics = [product.image, ...(product.gallery ?? [])].filter((x, i, a) => x && a.indexOf(x) === i);
  const [pic, setPic] = useState(0);
  const [open, setOpen] = useState<string>('details');
  const Chip = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => <button type="button" aria-pressed={on} onClick={onClick} className={cx('min-h-10 rounded-lg border px-3.5 py-2 text-[13.5px] font-semibold transition', on ? 'border-[#0B0D12] bg-white text-[#0B0D12] ring-1 ring-[#0B0D12]' : 'border-[#E7E2D8] bg-white text-[#3A3934] hover:border-[#B9B2A3]')}>{children}</button>;
  const sec = (id: string, title: string, body: React.ReactNode) => (
    <div className="border-t border-[#E7E2D8]">
      <button type="button" onClick={() => setOpen(o => (o === id ? '' : id))} aria-expanded={open === id} className="flex w-full items-center justify-between py-4 text-left text-[15px] font-bold">{title}<span className="text-[20px] font-light">{open === id ? '−' : '+'}</span></button>
      {open === id && <div className="pb-5 text-[14px] leading-[1.65] text-[#45433E]">{body}</div>}
    </div>
  );
  return (
    <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pb-16 pt-5 sm:px-6 sm:pt-8">
      {hasDraft && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8E6E1] bg-white px-4 py-3 sm:px-5">
          <span className="flex items-center gap-2 text-[14px] font-semibold"><CheckCircle2 size={18} className="text-[#1E6B3E]" />Your {product.name.toLowerCase()} design is saved on this device.</span>
          <button type="button" onClick={onDesign} className="ap-sbtn ap-sbtn-black h-10 rounded-full px-4 text-[13.5px]">Continue your design<ArrowRight size={16} /></button>
        </div>
      )}
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-[13px] font-semibold text-[#6B6860]">
        <button type="button" onClick={onBack} className="hover:text-[#0B0D12] hover:underline">Design Studio</button><span>/</span><span>{product.category}</span><span>/</span><span className="text-[#0B0D12]">{product.name}</span>
      </nav>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
        <div className="grid gap-3 self-start sm:grid-cols-[72px_1fr] lg:sticky lg:top-24">
          <div className="order-2 flex gap-2 sm:order-1 sm:flex-col">
            {pics.map((src, i) => <button key={src} type="button" onClick={() => setPic(i)} aria-label={`Picture ${i + 1}`} className={cx('h-16 w-16 overflow-hidden rounded-xl bg-[#F4F1EB] sm:h-[72px] sm:w-[72px]', i === pic ? 'ring-2 ring-[#0B0D12]' : 'opacity-80 hover:opacity-100')}><img src={src} alt="" className="h-full w-full object-cover" /></button>)}
          </div>
          <div className="order-1 aspect-[4/3] overflow-hidden rounded-3xl bg-[#F8F4EA] sm:order-2"><img src={pics[pic]} alt={product.name} className={cx('h-full w-full', pics[pic]?.startsWith('/renders/') ? 'object-contain p-6' : 'object-cover')} /></div>
        </div>
        <div>
          <h1 className="text-[30px] font-extrabold leading-[1.1] tracking-[-.035em] sm:text-[38px]">{product.name}</h1>
          <p className="mt-2 text-[15.5px] leading-[1.6] text-[#55534D]">{product.desc}</p>
          <div className="mt-6 grid gap-5">
            <div><div className="mb-2 text-[13px] font-bold">Printing</div><MethodCards product={product} opts={opts} setOpts={setOpts} /></div>
            <div><div className="mb-2 text-[13px] font-bold">{product.style === 'apparel' ? 'Sizes' : 'Size'}</div><SizePicker product={product} opts={opts} setOpts={setOpts} chip={(on, z, onClick) => <Chip key={z} on={on} onClick={onClick}>{z}</Chip>} />
              {/custom/i.test(opts.size) && <p className="mt-2 text-[12.5px] text-[#6B6860]">You can type your exact size in the studio.</p>}</div>
            <div><div className="mb-2 text-[13px] font-bold">{product.style === 'apparel' ? 'Colour' : 'Material'}</div><MaterialPicker product={product} opts={opts} setOpts={setOpts} chip={(on, z, onClick) => <Chip key={z} on={on} onClick={onClick}>{z}</Chip>} /></div>
            {product.minQty && <div className="text-[13.5px] text-[#45433E]"><b>Minimum order:</b> {product.minQty} pcs · Price confirmed in your free quote</div>}
          </div>
          <div className="mt-7 grid gap-2.5 sm:grid-cols-[1fr_auto]">
            <button type="button" onClick={onDesign} className="ap-sbtn ap-sbtn-black h-[52px] justify-center rounded-full text-[15px]">{hasDraft ? 'Continue designing' : 'Start designing'}<ArrowRight size={17} /></button>
            <button type="button" onClick={onQuote} className="ap-sbtn h-[52px] justify-center rounded-full px-6 text-[14.5px]">Get a quote without designing</button>
          </div>
          <div className="mt-5 grid gap-x-5 gap-y-2.5 rounded-2xl bg-[#F8F6F1] p-4 sm:grid-cols-2">
            {['Free design check by our team', 'Free digital proof before printing', '3D preview of every side', 'Background remover, fonts and templates', 'Print-ready files prepared for you', 'Save and share a link for approval'].map(x => <div key={x} className="flex items-start gap-2 text-[13px] font-medium text-[#3A3934]"><Check size={15} className="mt-0.5 shrink-0 text-[#16A34A]" />{x}</div>)}
          </div>
          <div className="mt-8">
            {sec('details', 'Details', <ul className="grid gap-1.5">{(product.details?.length ? product.details : [product.desc]).map(d => <li key={d} className="flex gap-2"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#0B0D12]" />{d}</li>)}</ul>)}
            {sec('areas', 'Print areas', <ul className="grid gap-1">{product.sides.map(sd => <li key={sd.name} className="flex justify-between gap-4"><span>{sd.name}</span><span className="font-semibold">{+Number(sd.w).toFixed(2)} × {+Number(sd.h).toFixed(2)} in</span></li>)}<li className="pt-1 text-[12.5px] text-[#6B6860]">Shown for the first size; areas follow the size you pick.</li></ul>)}
            {sec('files', 'File guidelines', <ul className="grid gap-1.5"><li>Upload PNG, JPG, SVG or WebP — or build everything in the studio.</li><li>Pictures of 150 DPI or more at printed size (300 DPI is best); the studio warns you if one is too small.</li><li>Keep text inside the safe area; backgrounds can run to the trim line (0.125 in bleed is added for you).</li><li>Need help? Tick “help with my design” when you send it and our designers will prepare it.</li></ul>)}
            {sec('process', 'How ordering works', <ol className="grid gap-1.5"><li>1. Design it here, or send us your idea.</li><li>2. We check your files and confirm the price.</li><li>3. You approve a free digital proof.</li><li>4. We print and deliver.</li></ol>)}
            <div className="border-t border-[#E7E2D8]" />
          </div>
          <p className="mt-4 text-[12.5px] text-[#8A8578]">{copy['studio.send.text']}</p>
        </div>
      </div>
    </main>
  );
}

function Footer({ onBack, backLabel, next }: { onBack: () => void; backLabel: string; next?: React.ReactNode }) {
  return (
    <footer className="sticky bottom-0 z-20 border-t border-[#E6E8EF] bg-white">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button type="button" onClick={onBack} className="ap-sbtn h-11"><ArrowLeft size={16} />{backLabel}</button>
        {next}
      </div>
    </footer>
  );
}
const sizeText = (o: Options, p?: StudioProduct) => (p?.style === 'apparel' ? apparelSizeText(p, o) : /custom/i.test(o.size) ? customText(o, isBoxStyle(p?.style || 'flat')) : o.size);
export const payload = (product: StudioProduct, sides: StudioSide[], design: Design, opts: Options) => {
  let fonts: { name: string; url: string }[] = [];
  try { fonts = JSON.parse(localStorage.getItem('ap-studio-draft-v1') || '{}').fonts ?? []; } catch { /* none */ }
  return { product, sides, design, opts, fonts };
};

/** Saves the design and returns a link anyone can open (for approval or to continue later). */
export function ShareLink({ product, sides, design, opts }: { product: StudioProduct; sides: StudioSide[]; design: Design; opts: Options }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'err'>('idle'), [url, setUrl] = useState(''), [copied, setCopied] = useState(false);
  const save = async () => {
    setState('busy');
    try {
      const r = await fetch('/api/studio/save', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload(product, sides, design, opts)) });
      const j = await r.json(); if (!r.ok || !j.id) throw new Error();
      setUrl(`${location.origin}/studio?d=${j.id}`); setState('done');
    } catch { setState('err'); }
  };
  if (state === 'done') return (
    <div className="rounded-2xl border border-[#E6E8EF] bg-white p-4">
      <Label>Your design link</Label>
      <div className="flex gap-2"><input readOnly value={url} className="h-10 min-w-0 flex-1 rounded-lg border border-[#E3E6EE] bg-[#F6F7FB] px-3 text-[13px]" onFocus={e => e.currentTarget.select()} aria-label="Design link" />
        <button type="button" className="ap-sbtn h-10" onClick={() => { navigator.clipboard?.writeText(url); setCopied(true); }}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Copied' : 'Copy'}</button></div>
      <p className="mt-2 text-[12px] text-[#6B7280]">Send it to a colleague for approval, or open it later on any device to keep editing.</p>
    </div>
  );
  return <button type="button" onClick={save} disabled={state === 'busy'} className="ap-sbtn h-11 justify-center">{state === 'busy' ? <Loader2 size={16} className="animate-spin" /> : <Link2 size={16} />}{state === 'err' ? 'Could not save — try again' : 'Save and share a link'}</button>;
}

/** Apparel preview: every printed side on its garment outline (front, back, sleeves) in the chosen colour. */
export function ShirtMockup({ product, sides, design, material }: { product: StudioProduct; sides: StudioSide[]; design: Design; material: string }) {
  const kind = garmentKind(product), fabric = fabricColor(material), dark = isDark(fabric);
  const view = (s: StudioSide) => {
    const g = garmentFor(kind, s.name), d = sideDims(s), k = g.box.w / d.w;
    const used = design[s.name]?.layers.some(l => !l.hidden);
    return (
      <figure key={s.name} className="text-center">
        <svg viewBox={`0 0 ${GARMENT_BOUNDS.w} ${GARMENT_BOUNDS.h}`} className={cx('mx-auto w-full drop-shadow-[0_18px_24px_rgba(31,26,16,.14)]', /sleeve/i.test(s.name) ? 'max-w-[170px]' : 'max-w-[300px]')}>
          {g.shapes.map((sh, i) => <path key={i} d={sh.d} {...shapeStyle(sh.as, fabric, dark)} />)}
          <foreignObject x={g.box.x} y={g.box.y} width={d.w * k} height={d.h * k}><SideView w={d.w} h={d.h} sd={{ ...design[s.name], bg: isPrinted(design[s.name]?.bg ?? '') ? design[s.name].bg : 'transparent' }} style={{ width: '100%', height: '100%' }} /></foreignObject>
        </svg>
        <figcaption className={cx('mt-2 text-[12.5px] font-semibold', used ? 'text-[#0B0D12]' : 'text-[#8A8578]')}>{s.name}{used ? '' : ' · blank'}</figcaption>
      </figure>
    );
  };
  const main = sides.filter(s => !/sleeve/i.test(s.name)), sleeves = sides.filter(s => /sleeve/i.test(s.name));
  return (
    <div className="grid h-full content-center gap-6 p-5 sm:grid-cols-2 sm:p-8 xl:grid-cols-[1fr_1fr_.6fr_.6fr] xl:items-end">
      {main.map(view)}{sleeves.map(view)}
    </div>
  );
}

/* ---------------- Step 4: send ---------------- */
const INTENTS = [
  { id: 'quote', title: 'Request a quote', text: 'Get a price for this design', icon: FileText },
  { id: 'order', title: 'Place an order', text: 'I’m ready to go ahead', icon: ShoppingBag },
  { id: 'question', title: 'Ask a question', text: 'Talk to our team first', icon: MessageCircle },
] as const;

export function SendStep({ product, sides, design, opts, setOpts, uploads, copy, links, onBack, onSent }: {
  product: StudioProduct; sides: StudioSide[]; design: Design; opts: Options; setOpts: (o: Options) => void; uploads: Uploaded[]; copy: Record<string, string>; links: StudioLinks; onBack: () => void; onSent: (ref: string) => void;
}) {
  const t0 = useRef(Date.now());
  const [intent, setIntent] = useState<(typeof INTENTS)[number]['id']>('quote');
  const [f, setF] = useState({ name: '', company: '', email: '', whatsapp: '', notes: '', website: '' });
  const [help, setHelp] = useState(opts.later === 'designers' && opts.start === 'later');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState<{ text: string; field?: string; fields?: string[] } | null>(null);
  /** Quantity typed in, or for clothing the total of the per-size quantities. */
  const totalQty = () => { const n = parseInt(String(opts.qty ?? '').replace(/[^\d]/g, ''), 10); if (n) return n; return Object.values(opts.sizeQty ?? {}).reduce((a: number, v) => a + (parseInt(String(v), 10) || 0), 0); };
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF(x => ({ ...x, [k]: e.target.value }));
  const designed = sides.filter(s => design[s.name]?.layers.some(l => !l.hidden));

  const missing = [
    product.methods.length > 1 && !opts.method ? 'printing method' : '',
    product.style === 'apparel' ? (!pickedSizes(product, opts).length ? 'sizes' : '') : (product.sizes.length > 1 && !opts.size) || (/custom/i.test(opts.size) && !customReady(opts, isBoxStyle(product.style || 'flat'))) ? 'size' : '',
    product.materials.length > 1 && !opts.material ? (product.style === 'apparel' ? 'colour' : 'material') : '',
  ].filter(Boolean);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null);
    if (missing.length) { setErr({ text: `Please choose your ${missing.join(', ').replace(/, ([^,]*)$/, ' and $1')} above.` }); document.getElementById('studio-choices')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    // Check the contact details and quantity here first, all at once, before any picture is uploaded.
    const probs: [string, string][] = [];
    if (f.name.trim().length < 2) probs.push(['name', 'your name']);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) probs.push(['email', 'a valid email address']);
    const digits = f.whatsapp.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15 || !/^[+\d\s()-]+$/.test(f.whatsapp.trim())) probs.push(['whatsapp', 'a valid WhatsApp number']);
    const qn = totalQty();
    const minQ = parseInt(String(product.minQty ?? '').replace(/[^\d]/g, ''), 10) || 0;
    if (intent !== 'question') {
      if (!qn) probs.push(['qty', 'the quantity']);
      else if (minQ && qn < minQ) probs.push(['qty', `a quantity of at least ${minQ} (minimum order)`]);
    }
    if (probs.length) { setErr({ text: `Please enter ${probs.map(p => p[1]).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`, fields: probs.map(p => p[0]) }); return; }
    try {
      setBusy('Preparing your design…');
      await ensureFonts(design);
      const proofs: { side: string; url: string }[] = [];
      for (const s of designed) {
        const d = sideDims(s), ppi = Math.min(150, 1600 / Math.max(d.w, d.h));
        const cv = await renderSide(s, design[s.name], ppi, { stock: opts.material });
        let blob = await canvasBlob(cv, 'image/png');
        if (blob.size > 1_400_000) blob = await canvasBlob(cv, 'image/jpeg', 0.92);
        setBusy(`Uploading ${s.name.toLowerCase()}…`);
        proofs.push({ side: s.name, url: await sendBlob(blob, `${product.name} – ${s.name}.png`) });
      }
      setBusy('Sending…');
      const used = new Set(Object.values(design).flatMap(sd => sd.layers.flatMap(l => (l.kind === 'image' ? [l.image.orig ?? l.image.src, l.image.src] : []))));
      const finishes = [...new Set(Object.values(design).flatMap(sd => sd.layers.flatMap(l => (l.finish && !l.hidden ? [l.finish] : []))))];
      const r = await fetch('/api/studio/send', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...f, notes: [planText(opts), f.notes].filter(Boolean).join('\n\n'), intent, designHelp: help, qty: opts.qty, product: product.name, size: sizeText(opts, product), material: opts.material, method: opts.method, finishes, proofs, files: [...used].filter(u => u.startsWith('/media/')), design: payload(product, sides, design, opts), elapsed: Date.now() - t0.current }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setErr({ text: j.error || 'Something went wrong. Please try again.', field: j.field }); setBusy(''); return; }
      onSent(j.ref || 'sent');
    } catch (x) { setErr({ text: (x as Error).message || 'Something went wrong. Please try again or message us on WhatsApp.' }); setBusy(''); }
  };
  void uploads;

  const input = 'h-12 w-full rounded-xl border border-[#E3E6EE] bg-white px-3.5 text-[15px] outline-none transition focus:border-[#2B43F0] focus:ring-2 focus:ring-[#2B43F0]/15';
  const field = (k: 'name' | 'company' | 'email' | 'whatsapp', label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="block"><span className="mb-1.5 block text-[13px] font-semibold text-[#374151]">{label}</span>
      <input className={cx(input, (err?.field === k || err?.fields?.includes(k)) && '!border-[#DC2626] ring-2 ring-[#DC2626]/15')} value={f[k]} onChange={set(k)} {...props} /></label>
  );
  return (
    <>
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 pb-10 pt-6 sm:px-6 sm:pt-10">
        <h1 className="text-[26px] font-extrabold tracking-[-.03em] sm:text-[32px]">{copy['studio.send.title']}</h1>
        <p className="mt-1.5 max-w-[640px] text-[14.5px] leading-[1.6] text-[#4B5563]">{copy['studio.send.text']}</p>
        <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_380px]">
          <form id="studio-send" onSubmit={submit} className="grid content-start gap-6 rounded-3xl border border-[#E6E8EF] bg-white p-5 sm:p-7" noValidate>
            <fieldset>
              <legend className="mb-3 text-[15px] font-bold">What would you like to do?</legend>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {INTENTS.map(i => (
                  <button key={i.id} type="button" aria-pressed={intent === i.id} onClick={() => setIntent(i.id)} className={cx('rounded-2xl border p-4 text-left transition', intent === i.id ? 'border-[#2B43F0] bg-[#F7F8FF] ring-1 ring-[#2B43F0]' : 'border-[#E3E6EE] hover:border-[#C3C9DA]')}>
                    <i.icon size={20} className={intent === i.id ? 'text-[#2B43F0]' : 'text-[#6B7280]'} />
                    <div className="mt-2.5 text-[14px] font-bold">{i.title}</div>
                    <div className="mt-0.5 text-[12.5px] text-[#6B7280]">{i.text}</div>
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset id="studio-choices" className="grid scroll-mt-24 gap-4 rounded-2xl border border-[#E6E8EF] p-4 sm:p-5">
              <legend className="px-1 text-[15px] font-bold">Your options</legend>
              <div><div className="mb-2 text-[13px] font-semibold text-[#374151]">Printing</div><MethodCards product={product} opts={opts} setOpts={setOpts} /></div>
              {product.sizes.length > 0 && <div><div className="mb-2 text-[13px] font-semibold text-[#374151]">{product.style === 'apparel' ? 'Sizes' : 'Size'}</div><SizePicker product={product} opts={opts} setOpts={setOpts} chip={(on, z, onClick) => <button key={z} type="button" aria-pressed={on} onClick={onClick} className={cx('min-h-10 rounded-lg border px-3.5 py-2 text-[13.5px] font-semibold transition', on ? 'border-[#0B0D12] ring-1 ring-[#0B0D12]' : 'border-[#E3E6EE] hover:border-[#B9B2A3]')}>{z}</button>} />{/custom/i.test(opts.size) && product.style !== 'apparel' && <div className="mt-2.5 max-w-[420px]"><CustomSize box={isBoxStyle(product.style || 'flat')} opts={opts} setOpts={setOpts} /></div>}</div>}
              {product.materials.length > 0 && <div><div className="mb-2 text-[13px] font-semibold text-[#374151]">{product.style === 'apparel' ? 'Colour' : 'Material'}</div><MaterialPicker product={product} opts={opts} setOpts={setOpts} chip={(on, z, onClick) => <button key={z} type="button" aria-pressed={on} onClick={onClick} className={cx('min-h-10 rounded-lg border px-3.5 py-2 text-[13.5px] font-semibold transition', on ? 'border-[#0B0D12] ring-1 ring-[#0B0D12]' : 'border-[#E3E6EE] hover:border-[#B9B2A3]')}>{z}</button>} /></div>}
            </fieldset>
            <div className="grid gap-4 sm:grid-cols-2">
              {field('name', 'Your name', { autoComplete: 'name', required: true })}
              {field('company', 'Company (optional)', { autoComplete: 'organization' })}
              {field('email', 'Email', { type: 'email', autoComplete: 'email', required: true })}
              {field('whatsapp', 'WhatsApp number', { type: 'tel', autoComplete: 'tel', placeholder: 'Number with country code', required: true })}
            </div>
            {product.style === 'apparel' && <div><span className="mb-1.5 block text-[13px] font-semibold text-[#374151]">How many of each size?</span><SizeQuantities product={product} opts={opts} setOpts={setOpts} inputCls={input} /></div>}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-[13px] font-semibold text-[#374151]">{product.style === 'apparel' ? 'Total quantity' : 'Quantity'}</span>
                <input className={cx(input, err?.fields?.includes('qty') && '!border-[#DC2626] ring-2 ring-[#DC2626]/15')} inputMode="numeric" placeholder={product.minQty ? `Minimum ${product.minQty}` : 'For example 500'} value={opts.qty} onChange={e => setOpts({ ...opts, qty: e.target.value.replace(/[^\d,]/g, '').slice(0, 9) })} />
                {product.minQty ? <span className="mt-1 block text-[12px] text-[#6B7280]">Minimum order: {product.minQty} pieces</span> : null}</label>

            </div>
            <label className="block"><span className="mb-1.5 block text-[13px] font-semibold text-[#374151]">Anything else we should know? (optional)</span>
              <textarea className={cx(input, 'h-28 resize-none py-3')} value={f.notes} onChange={set('notes')} placeholder="Delivery city, deadline, finishes such as foil or matte lamination…" maxLength={3000} /></label>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-[#F6F7FB] p-4">
              <input type="checkbox" checked={help} onChange={e => setHelp(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[#2B43F0]" />
              <span className="text-[14px] leading-[1.5]"><b>I’d like help with my design.</b> <span className="text-[#4B5563]">Our designers will tidy it up or create it from your notes.</span></span>
            </label>
            <input tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" value={f.website} onChange={set('website')} />
            {err && <p role="alert" className="rounded-xl bg-[#FEF2F2] px-4 py-3 text-[14px] font-semibold text-[#B91C1C]">{err.text}</p>}
            <button type="submit" disabled={!!busy} className="ap-sbtn ap-sbtn-pri h-[52px] justify-center rounded-full text-[15px] disabled:opacity-70 lg:hidden">{busy ? <><Loader2 size={18} className="animate-spin" />{busy}</> : <><Send size={17} />Send to ALL PACK</>}</button>
          </form>

          <aside className="grid content-start gap-4">
            <div className="rounded-3xl border border-[#E6E8EF] bg-white p-5">
              <div className="flex items-center gap-3">
                <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F6F7FB]"><img src={product.image} alt="" className="h-full w-full object-cover" /></span>
                <div><div className="text-[15px] font-bold">{product.name}</div><div className="text-[12.5px] text-[#6B7280]">{[sizeText(opts, product), opts.material, opts.method].filter(Boolean).join(' · ') || 'Choose your options'}</div></div>
              </div>
              {designed.length > 0 ? (
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {designed.map(s => { const d = sideDims(s); return <div key={s.name} className="text-center"><div className="grid aspect-square place-items-center rounded-lg bg-[#F6F7FB] p-1.5"><SideView w={d.w} h={d.h} sd={design[s.name]} stock={opts.material} className="max-h-full max-w-full shadow-sm" /></div><div className="mt-1 truncate text-[11px] font-semibold text-[#6B7280]">{s.name}</div></div>; })}
                </div>
              ) : planShort(opts) ? <p className="mt-4 rounded-xl bg-[#F3FBF5] p-3 text-[12.5px] font-semibold text-[#1E6B3E]">{planShort(opts)}</p> : <p className="mt-4 rounded-xl bg-[#FFFBEB] p-3 text-[12.5px] font-semibold text-[#92400E]">No design yet — that’s fine. Tick “help with my design” and describe what you need.</p>}
            </div>
            <div className="rounded-3xl border border-[#E6E8EF] bg-white p-5">
              <Label>What happens next</Label>
              <ol className="grid gap-3.5">
                {['We check your files and confirm the price.', 'You receive a free digital proof to approve.', 'We print and deliver to your door.'].map((s, i) => (
                  <li key={s} className="flex gap-3 text-[13.5px] leading-[1.5]"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#EEF1FF] text-[12px] font-bold text-[#0A208C]">{i + 1}</span>{s}</li>
                ))}
              </ol>
              <p className="mt-4 flex items-center gap-1.5 text-[12.5px] text-[#6B7280]"><Check size={14} className="text-[#16A34A]" />Nothing prints until you approve the proof.</p>
            </div>
            <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className="text-center text-[13px] font-semibold text-[#2B43F0]">Prefer WhatsApp? Message us directly</a>
          </aside>
        </div>
      </main>
      <Footer onBack={onBack} backLabel="Back" next={
        <button type="submit" form="studio-send" disabled={!!busy} className="ap-sbtn ap-sbtn-pri hidden h-11 rounded-full px-6 text-[14px] disabled:opacity-70 lg:flex">{busy ? <><Loader2 size={17} className="animate-spin" />{busy}</> : <><Send size={16} />Send to ALL PACK</>}</button>
      } />
    </>
  );
}

/** Printing methods as cards with a one-line explanation (like Printful's printing type cards). */
export function MethodCards({ product, opts, setOpts }: { product: StudioProduct; opts: Options; setOpts: (o: Options) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {product.methods.map(m => {
        const on = opts.method === m;
        return (
          <button key={m} type="button" aria-pressed={on} onClick={() => setOpts({ ...opts, method: m })}
            className={cx('flex items-start gap-3 rounded-xl border bg-white px-3.5 py-3 text-left transition', on ? 'border-[#0B0D12] ring-1 ring-[#0B0D12]' : 'border-[#E7E2D8] hover:border-[#B9B2A3]')}>
            <span className={cx('mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border-2', on ? 'border-[#0B0D12]' : 'border-[#C9C4B9]')}>{on && <span className="h-2 w-2 rounded-full bg-[#0B0D12]" />}</span>
            <span><span className="block text-[14px] font-bold text-[#0B0D12]">{m}</span><span className="mt-0.5 block text-[12.5px] leading-[1.45] text-[#6B6860]">{METHOD_NOTES[m] ?? 'Our team will confirm the best option for your design.'}</span></span>
          </button>
        );
      })}
    </div>
  );
}
