'use client';
/* eslint-disable @next/next/no-img-element */
import dynamic from 'next/dynamic';
import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, AlertTriangle, Loader2, Pencil, FileText, ShoppingBag, MessageCircle, Send, Link2, Copy } from 'lucide-react';
import type { StudioProduct, StudioSide } from '@/data/studio';
import { sideDims, ensureFonts, renderSide, canvasBlob, type Design, type Options, type Check as PCheck } from './engine';
import { sendBlob, type Uploaded } from './upload';
import { SideView } from './Canvas';
import { cx, Label } from './ui';
import type { StudioLinks } from './Studio';

const Mockup3D = dynamic(() => import('./Mockup3D').then(m => m.Mockup3D), { ssr: false, loading: () => <div className="grid h-[460px] place-items-center text-[13.5px] font-semibold text-[#6B7280]"><Loader2 size={18} className="animate-spin" /></div> });

/* ---------------- Step 1: choose a product ---------------- */
export function ProductStep({ products, copy, current, onChoose }: { products: StudioProduct[]; copy: Record<string, string>; current: string; onChoose: (p: StudioProduct) => void }) {
  const cats = useMemo(() => ['All', ...new Set(products.map(p => p.category || 'Other'))], [products]);
  const [cat, setCat] = useState('All');
  const list = products.filter(p => cat === 'All' || (p.category || 'Other') === cat);
  return (
    <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      <div className="mx-auto max-w-[640px] text-center">
        <h1 className="text-[30px] font-extrabold leading-[1.1] tracking-[-.035em] sm:text-[40px]">{copy['studio.pick.title']}</h1>
        <p className="mt-3 text-[15.5px] leading-[1.6] text-[#4B5563]">{copy['studio.pick.text']}</p>
      </div>
      <div className="mt-8 flex justify-start gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:justify-center">
        {cats.map(c => (
          <button key={c} type="button" onClick={() => setCat(c)} className={cx('h-10 shrink-0 rounded-full border px-4 text-[13.5px] font-semibold transition', cat === c ? 'border-[#0A208C] bg-[#0A208C] text-white' : 'border-[#E3E6EE] bg-white text-[#374151] hover:border-[#C3C9DA]')}>{c}</button>
        ))}
      </div>
      <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {list.map(p => (
          <button key={p.id} type="button" onClick={() => onChoose(p)} className="group overflow-hidden rounded-2xl border border-[#E6E8EF] bg-white text-left transition hover:-translate-y-0.5 hover:border-[#C7CFFC] hover:shadow-[0_14px_34px_-16px_rgba(10,32,140,.25)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B43F0]">
            <div className="relative aspect-[4/3] overflow-hidden bg-[#F4F5F8]">
              {p.image && <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />}
              {current === p.id && <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-1 text-[11px] font-bold text-[#0A208C]">Your draft</span>}
            </div>
            <div className="p-3.5 sm:p-4">
              <div className="text-[15px] font-bold leading-tight sm:text-[16px]">{p.name}</div>
              <p className="mt-1 line-clamp-2 text-[12.5px] leading-[1.5] text-[#6B7280]">{p.desc}</p>
              <div className="mt-3 flex items-center justify-between text-[12px] font-semibold">
                <span className="text-[#6B7280]">{p.sides.length} side{p.sides.length > 1 ? 's' : ''}{p.minQty ? ` · from ${p.minQty} pcs` : ''}</span>
                <span className="hidden items-center gap-1 text-[#2B43F0] sm:flex">Design<ArrowRight size={14} /></span>
              </div>
            </div>
          </button>
        ))}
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
const sizeText = (o: Options) => (/custom/i.test(o.size) && o.custom ? `Custom ${[o.custom.l, o.custom.w, o.custom.h].filter(Boolean).join(' × ')} in` : o.size);
export const payload = (product: StudioProduct, sides: StudioSide[], design: Design, opts: Options) => {
  let fonts: { name: string; url: string }[] = [];
  try { fonts = JSON.parse(localStorage.getItem('ap-studio-draft-v1') || '{}').fonts ?? []; } catch { /* none */ }
  return { product, sides, design, opts, fonts };
};

/** Saves the design and returns a link anyone can open (for approval or to continue later). */
function ShareLink({ product, sides, design, opts }: { product: StudioProduct; sides: StudioSide[]; design: Design; opts: Options }) {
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

/* ---------------- Step 3: preview ---------------- */
export function PreviewStep({ product, sides, design, opts, copy, checks, onBack, onNext, onEdit }: { product: StudioProduct; sides: StudioSide[]; design: Design; opts: Options; copy: Record<string, string>; checks: PCheck[]; onBack: () => void; onNext: () => void; onEdit: () => void }) {
  const apparel = product.style === 'apparel';
  return (
    <>
      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pb-10 pt-6 sm:px-6 sm:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-extrabold tracking-[-.03em] sm:text-[32px]">{copy['studio.preview.title']}</h1>
            <p className="mt-1.5 max-w-[620px] text-[14.5px] leading-[1.6] text-[#4B5563]">{copy['studio.preview.text']}</p>
          </div>
          <button type="button" onClick={onEdit} className="ap-sbtn h-10"><Pencil size={15} />Edit design</button>
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="overflow-hidden rounded-3xl border border-[#E6E8EF] bg-[radial-gradient(circle_at_50%_35%,#fff_0,#EEF0F5_75%)]">
            {apparel ? <ShirtMockup sides={sides} design={design} material={opts.material} /> : <Mockup3D product={product} sides={sides} design={design} material={opts.material} height={typeof window !== 'undefined' && window.innerWidth < 640 ? 360 : 500} />}
          </div>
          <div className="grid content-start gap-4">
            <div className="rounded-2xl border border-[#E6E8EF] bg-white p-5">
              <div className="text-[16px] font-bold">{product.name}</div>
              <dl className="mt-3 grid gap-1.5 text-[13.5px]">
                {[['Size', sizeText(opts)], ['Material', opts.material], ['Printing', opts.method]].map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-[#6B7280]">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}
              </dl>
            </div>
            <div className="rounded-2xl border border-[#E6E8EF] bg-white p-5">
              <Label>Every side</Label>
              <div className="grid grid-cols-3 gap-2.5">
                {sides.map(s => { const d = sideDims(s); return (
                  <div key={s.name} className="text-center"><div className="grid aspect-square place-items-center rounded-lg bg-[#F6F7FB] p-1.5"><SideView w={d.w} h={d.h} sd={design[s.name]} className="max-h-full max-w-full shadow-sm" /></div><div className="mt-1 truncate text-[11px] font-semibold text-[#6B7280]">{s.name}</div></div>
                ); })}
              </div>
            </div>
            <ul className="grid gap-1.5">
              {checks.map((c, i) => <li key={i} className={cx('flex items-start gap-2 rounded-xl px-3 py-2.5 text-[12.5px] font-semibold leading-[1.45]', c.level === 'ok' ? 'bg-[#F0FDF4] text-[#166534]' : 'bg-[#FFFBEB] text-[#92400E]')}>{c.level === 'ok' ? <CheckCircle2 size={15} className="mt-px shrink-0" /> : <AlertTriangle size={15} className="mt-px shrink-0" />}{c.text}</li>)}
            </ul>
            <ShareLink product={product} sides={sides} design={design} opts={opts} />
          </div>
        </div>
      </main>
      <Footer onBack={onBack} backLabel="Back to design" next={<button type="button" onClick={onNext} className="ap-sbtn ap-sbtn-dark h-11 px-5 text-[14px]">Continue<ArrowRight size={17} /></button>} />
    </>
  );
}

/** T-shirt preview: the front and back designs on a shirt outline in the chosen colour. */
function ShirtMockup({ sides, design, material }: { sides: StudioSide[]; design: Design; material: string }) {
  const m = material.toLowerCase(), fill = m.includes('black') ? '#1C1C1E' : m.includes('grey') || m.includes('heather') ? '#B9BCC2' : m.includes('natural') ? '#EFE7D6' : '#FAFAFA';
  const shirt = 'M60 20 L100 8 Q130 30 160 8 L200 20 L250 70 L220 100 L200 85 L200 300 L60 300 L60 85 L40 100 L10 70 Z';
  const view = (name: string, label: string) => {
    const s = sides.find(x => x.name === name); if (!s) return null;
    const d = sideDims(s), k = 110 / Math.max(d.w, d.h * 0.85);
    return (
      <figure className="text-center">
        <svg viewBox="0 0 260 310" className="mx-auto w-full max-w-[300px] drop-shadow-[0_18px_24px_rgba(11,26,92,.14)]">
          <path d={shirt} fill={fill} stroke="#00000014" strokeWidth="1.5" />
          <path d="M100 8 Q130 30 160 8" fill="none" stroke="#00000022" strokeWidth="3" />
          <foreignObject x={130 - (d.w * k) / 2} y={48} width={d.w * k} height={d.h * k}><SideView w={d.w} h={d.h} sd={{ ...design[s.name], bg: 'transparent' }} style={{ width: '100%', height: '100%' }} /></foreignObject>
        </svg>
        <figcaption className="mt-2 text-[12.5px] font-semibold text-[#6B7280]">{label}</figcaption>
      </figure>
    );
  };
  return <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-10">{view(sides[0]?.name, 'Front')}{sides[1] && view(sides[1].name, 'Back')}</div>;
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
  const [help, setHelp] = useState(false);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState<{ text: string; field?: string } | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF(x => ({ ...x, [k]: e.target.value }));
  const designed = sides.filter(s => design[s.name]?.layers.some(l => !l.hidden));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null);
    try {
      setBusy('Preparing your design…');
      await ensureFonts(design);
      const proofs: { side: string; url: string }[] = [];
      for (const s of designed) {
        const d = sideDims(s), ppi = Math.min(150, 1600 / Math.max(d.w, d.h));
        const cv = await renderSide(s, design[s.name], ppi);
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
        body: JSON.stringify({ ...f, intent, designHelp: help, qty: opts.qty, product: product.name, size: sizeText(opts), material: opts.material, method: opts.method, finishes, proofs, files: [...used].filter(u => u.startsWith('/media/')), design: payload(product, sides, design, opts), elapsed: Date.now() - t0.current }),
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
      <input className={cx(input, err?.field === k && '!border-[#DC2626] ring-2 ring-[#DC2626]/15')} value={f[k]} onChange={set(k)} {...props} /></label>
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
            <div className="grid gap-4 sm:grid-cols-2">
              {field('name', 'Your name', { autoComplete: 'name', required: true })}
              {field('company', 'Company (optional)', { autoComplete: 'organization' })}
              {field('email', 'Email', { type: 'email', autoComplete: 'email', required: true })}
              {field('whatsapp', 'WhatsApp number', { type: 'tel', autoComplete: 'tel', placeholder: '+92 321 1234567', required: true })}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-[13px] font-semibold text-[#374151]">Quantity</span>
                <input className={input} inputMode="numeric" placeholder={product.minQty ? `Minimum ${product.minQty}` : 'For example 500'} value={opts.qty} onChange={e => setOpts({ ...opts, qty: e.target.value.slice(0, 30) })} /></label>
              <label className="block"><span className="mb-1.5 block text-[13px] font-semibold text-[#374151]">Size</span>
                <select className={input} value={opts.size} onChange={e => setOpts({ ...opts, size: e.target.value })}>{product.sizes.map(o => <option key={o}>{o}</option>)}</select></label>
            </div>
            <label className="block"><span className="mb-1.5 block text-[13px] font-semibold text-[#374151]">Anything else we should know? (optional)</span>
              <textarea className={cx(input, 'h-28 resize-none py-3')} value={f.notes} onChange={set('notes')} placeholder="Delivery city, deadline, finishes such as foil or matte lamination…" maxLength={3000} /></label>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-[#F6F7FB] p-4">
              <input type="checkbox" checked={help} onChange={e => setHelp(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[#2B43F0]" />
              <span className="text-[14px] leading-[1.5]"><b>I’d like help with my design.</b> <span className="text-[#4B5563]">Our designers will tidy it up or create it from your notes.</span></span>
            </label>
            <input tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" value={f.website} onChange={set('website')} />
            {err && <p role="alert" className="rounded-xl bg-[#FEF2F2] px-4 py-3 text-[14px] font-semibold text-[#B91C1C]">{err.text}</p>}
            <button type="submit" disabled={!!busy} className="ap-sbtn ap-sbtn-pri h-[52px] justify-center text-[15px] disabled:opacity-70 lg:hidden">{busy ? <><Loader2 size={18} className="animate-spin" />{busy}</> : <><Send size={17} />Send to ALL PACK</>}</button>
          </form>

          <aside className="grid content-start gap-4">
            <div className="rounded-3xl border border-[#E6E8EF] bg-white p-5">
              <div className="flex items-center gap-3">
                <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F6F7FB]"><img src={product.image} alt="" className="h-full w-full object-cover" /></span>
                <div><div className="text-[15px] font-bold">{product.name}</div><div className="text-[12.5px] text-[#6B7280]">{sizeText(opts)} · {opts.material} · {opts.method}</div></div>
              </div>
              {designed.length > 0 ? (
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {designed.map(s => { const d = sideDims(s); return <div key={s.name} className="text-center"><div className="grid aspect-square place-items-center rounded-lg bg-[#F6F7FB] p-1.5"><SideView w={d.w} h={d.h} sd={design[s.name]} className="max-h-full max-w-full shadow-sm" /></div><div className="mt-1 truncate text-[11px] font-semibold text-[#6B7280]">{s.name}</div></div>; })}
                </div>
              ) : <p className="mt-4 rounded-xl bg-[#FFFBEB] p-3 text-[12.5px] font-semibold text-[#92400E]">No design yet — that’s fine. Tick “help with my design” and describe what you need.</p>}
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
        <button type="submit" form="studio-send" disabled={!!busy} className="ap-sbtn ap-sbtn-pri hidden h-11 px-6 text-[14px] disabled:opacity-70 lg:flex">{busy ? <><Loader2 size={17} className="animate-spin" />{busy}</> : <><Send size={16} />Send to ALL PACK</>}</button>
      } />
    </>
  );
}
