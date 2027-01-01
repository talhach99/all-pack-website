'use client';
import { useEffect, useRef, useState } from 'react';
import { Paperclip, X } from 'lucide-react';
import { COUNTRIES, COUNTRIES_TOP } from '@/data/countries';

type Field = 'name' | 'email' | 'message';
type Art = { id: number; name: string; url?: string; error?: string };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_FILES = 5;

/** Shrinks a picture in the browser so it uploads quickly and fits the 1.5 MB limit. SVG files go as they are. */
async function prepare(file: File): Promise<Blob> {
  if (file.type === 'image/svg+xml') return file;
  const bmp = await createImageBitmap(file);
  for (const side of [2000, 1500, 1100, 800]) {
    const k = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    const out = await new Promise<Blob | null>(r => c.toBlob(r, 'image/webp', .88));
    if (out && out.size < 1_400_000) return out;
  }
  throw new Error('This picture is too large.');
}

/** Quote form on the Contact page: name, work email, company, country, product, quantity, project notes and artwork pictures. Lands in admin → Inquiries. */
export function EnquiryForm({ products, wanted = '', country = '', email, source = 'contact' }: { products: string[]; wanted?: string; /** From the map on the homepage. */ country?: string; email: string; source?: string }) {
  const shown = useRef(Date.now());
  const pick = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const n = useRef(0);
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  const [bad, setBad] = useState<Partial<Record<Field, string>>>({});
  const [art, setArt] = useState<Art[]>([]);
  useEffect(() => { shown.current = Date.now(); }, []);
  const options = wanted && !products.includes(wanted) ? [wanted, ...products] : products;
  const uploading = art.some(a => !a.url && !a.error);

  async function add(files: FileList | null) {
    for (const f of [...(files ?? [])].slice(0, MAX_FILES - art.length)) {
      const id = ++n.current;
      const done = (x: Partial<Art>) => setArt(v => v.map(a => (a.id === id ? { ...a, ...x } : a)));
      setArt(v => [...v, { id, name: f.name }]);
      if (!f.type.startsWith('image/')) { done({ error: `Please email this file to ${email}` }); continue; }
      try {
        const body = await prepare(f);
        const res = await fetch('/api/studio/upload', { method: 'POST', headers: { 'content-type': body.type || f.type, 'x-name': encodeURIComponent(f.name) }, body });
        const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
        done(res.ok && j.url ? { url: j.url } : { error: j.error || 'This file could not be uploaded.' });
      } catch { done({ error: `This file could not be uploaded. Please email it to ${email}` }); }
    }
    if (pick.current) pick.current.value = '';
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, d = new FormData(form);
    const v = (k: string) => String(d.get(k) ?? '').trim();
    const b: typeof bad = {};
    if (v('name').length < 2) b.name = 'Please enter your name.';
    if (!EMAIL.test(v('email'))) b.email = 'Please enter a valid email address.';
    if (v('message').length < 5) b.message = 'Please tell us about your project.';
    setBad(b); setError('');
    const first = (Object.keys(b) as Field[])[0];
    if (first) { (form.elements.namedItem(first) as HTMLElement | null)?.focus(); return; }
    setState('sending');
    const head = [['Company', v('company')], ['Deliver to', v('country')], ['Product', v('product')], ['Quantity', v('quantity')]].filter(([, x]) => x).map(([k, x]) => `${k}: ${x}`);
    const files = art.filter(a => a.url).map(a => `${a.name.replace(/[:\n]/g, ' ').slice(0, 60)}: ${a.url}`);
    const message = [head.join('\n'), v('message'), files.length ? `Artwork\n${files.join('\n')}` : ''].filter(Boolean).join('\n\n');
    try {
      const res = await fetch('/api/enquiry', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: v('name'), email: v('email'), message, website: d.get('website'), elapsed: Date.now() - shown.current, source }) });
      const j = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; field?: Field };
      if (res.ok && j.ok) { setArt([]); setState('done'); requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'center' })); return; }
      if (j.field) setBad({ [j.field]: j.error });
      setError(j.error || 'Something went wrong. Please try again.');
    } catch { setError('We could not reach the server. Please check your connection and try again.'); }
    setState('idle');
  }

  if (state === 'done') {
    return (
      <div ref={top} role="status" className="flex min-h-[320px] flex-col items-start justify-center bg-[#F2F0EC] px-6 py-12 lg:px-14">
        <h2 className="text-[28px] leading-[1.15] lg:text-[34px]">Your request is with us.</h2>
        <p className="mt-3 max-w-[460px] text-[17px] leading-[1.6] text-[#555A68]">We will reply by email within one business day.</p>
        <button type="button" onClick={() => { shown.current = Date.now(); setState('idle'); }} className="ap-tlink mt-5">Send another request</button>
      </div>
    );
  }

  const text = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, err?: string) => (
    <div>
      <label htmlFor={`q-${name}`} className="ap-label">{label}</label>
      <input id={`q-${name}`} name={name} maxLength={160} className="ap-input" aria-invalid={err ? true : undefined} aria-describedby={err ? `q-${name}-e` : undefined} {...props} />
      {err && <span id={`q-${name}-e`} className="ap-err">{err}</span>}
    </div>
  );
  return (
    <form onSubmit={submit} onInput={e => { const k = (e.target as HTMLInputElement).name as Field; if (bad[k]) setBad(v => ({ ...v, [k]: undefined })); }} noValidate className="relative grid gap-5 sm:grid-cols-2 sm:gap-6">
      {text('name', 'Full name', { autoComplete: 'name', required: true }, bad.name)}
      {text('email', 'Work email', { type: 'email', autoComplete: 'email', inputMode: 'email', required: true }, bad.email)}
      {text('company', 'Company', { autoComplete: 'organization' })}
      <div>
        <label htmlFor="q-country" className="ap-label">Country of delivery</label>
        <select id="q-country" name="country" autoComplete="country-name" defaultValue={[...COUNTRIES_TOP, ...COUNTRIES].includes(country) ? country : ''} className="ap-input">
          <option value="">Select a country</option>
          <optgroup label="Common destinations">{COUNTRIES_TOP.map(c => <option key={c}>{c}</option>)}</optgroup>
          <optgroup label="All countries">{COUNTRIES.map(c => <option key={c}>{c}</option>)}</optgroup>
        </select>
      </div>
      <div>
        <label htmlFor="q-product" className="ap-label">Product</label>
        <select id="q-product" name="product" defaultValue={wanted} className="ap-input"><option value="">Select a product</option>{options.map(p => <option key={p}>{p}</option>)}</select>
      </div>
      {text('quantity', 'Quantity', { inputMode: 'text', maxLength: 80 })}
      <div className="sm:col-span-2">
        <label htmlFor="q-message" className="ap-label">About your project</label>
        <textarea id="q-message" name="message" rows={5} maxLength={3000} required className="ap-input" aria-invalid={bad.message ? true : undefined} aria-describedby={bad.message ? 'q-message-e' : undefined} />
        {bad.message && <span id="q-message-e" className="ap-err">{bad.message}</span>}
      </div>
      {/* Hidden from people, filled in by simple bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {art.length > 0 && (
        <ul className="grid gap-2 sm:col-span-2">
          {art.map(a => (
            <li key={a.id} className="flex min-h-[48px] items-center gap-3 rounded-md border border-[#DEDBD4] pl-4 text-[15px]">
              <span className="min-w-0 flex-1 py-2"><span className="block truncate font-medium">{a.name}</span>{(a.error || !a.url) && <span className={`block text-[14px] ${a.error ? 'text-[#B3202A]' : 'text-[#555A68]'}`}>{a.error || 'Uploading'}</span>}</span>
              <button type="button" onClick={() => setArt(v => v.filter(x => x.id !== a.id))} aria-label={`Remove ${a.name}`} className="grid h-12 w-12 flex-none place-items-center text-[#555A68] hover:text-[#0B0D12]"><X size={18} /></button>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="rounded-md bg-[#FBEDEE] px-4 py-3 text-[15px] text-[#8E1720] sm:col-span-2">{error}</p>}
      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <input ref={pick} type="file" multiple accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={e => add(e.target.files)} />
          <button type="button" onClick={() => pick.current?.click()} disabled={art.length >= MAX_FILES} className="ap-tlink gap-2 disabled:opacity-50"><Paperclip size={18} strokeWidth={1.8} aria-hidden="true" />Attach artwork</button>
          <p className="text-[14px] leading-[1.5] text-[#555A68]">PNG, JPG or SVG. Send PDF and AI files by email.</p>
        </div>
        <button type="submit" disabled={state === 'sending' || uploading} className="ap-btn ap-btn-lg ap-blue w-full disabled:opacity-60 sm:w-auto sm:min-w-[180px]">{state === 'sending' ? 'Sending' : 'Send request'}</button>
      </div>
    </form>
  );
}
