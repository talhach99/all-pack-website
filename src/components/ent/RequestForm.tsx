'use client';
import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { COUNTRIES, COUNTRIES_TOP } from '@/data/countries';
import { useEnt } from './context';

/** Enterprise request form: one step. The specification, brand and date chosen higher up the page are listed here and sent with it (source "enterprise"). */
type Field = 'name' | 'email' | 'company' | 'message';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function RequestForm({ done, button, mail }: { done: string; button: string; mail: string }) {
  const { attached, detach } = useEnt();
  const shown = useRef(Date.now()), form = useRef<HTMLFormElement>(null);
  const [v, setV] = useState({ name: '', email: '', company: '', country: '', message: '', trap: '' });
  const [err, setErr] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [fail, setFail] = useState('');
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { setV(o => ({ ...o, [k]: e.target.value })); setErr(o => ({ ...o, [k]: undefined })); };

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const bad: typeof err = {};
    if (v.name.trim().length < 2) bad.name = 'Please enter your name.';
    if (!EMAIL.test(v.email.trim())) bad.email = 'Please enter a valid email address.';
    if (v.company.trim().length < 2) bad.company = 'Please enter your company name.';
    if (!attached.length && v.message.trim().length < 5) bad.message = 'Please tell us what you need.';
    setErr(bad); setFail('');
    const firstBad = Object.keys(bad)[0]; if (firstBad) { form.current?.querySelector<HTMLElement>(`#en-${firstBad}`)?.focus(); return; }
    setState('sending');
    const message = ['Enterprise request', `Company: ${v.company.trim()}`, v.country ? `Deliver to: ${v.country}` : null, ...attached.flatMap(a => ['', a.title, ...a.lines]), v.message.trim() ? `\n${v.message.trim()}` : null].filter(x => x !== null).join('\n');
    try {
      const res = await fetch('/api/enquiry', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: v.name, email: v.email, message, website: v.trap, elapsed: Date.now() - shown.current, source: 'enterprise' }) });
      const j = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; field?: Field };
      if (res.ok && j.ok) { setState('done'); return; }
      if (j.field) setErr({ [j.field]: j.error });
      setFail(j.error || 'Something went wrong. Please try again.');
    } catch { setFail('We could not reach the server. Please check your connection and try again.'); }
    setState('idle');
  }

  if (state === 'done') return <div role="status" className="flex min-h-[320px] flex-col justify-center"><p className="text-[28px] font-semibold tracking-[-.02em]">Request received</p><p className="mt-3 max-w-[460px] text-[17px] leading-[1.6] text-[#555A68]">{done}</p></div>;

  const input = (k: 'name' | 'email' | 'company', label: string, type: string, auto: string) => (
    <div className="min-w-0">
      <label htmlFor={`en-${k}`} className="ap-label">{label}</label>
      <input id={`en-${k}`} type={type} value={v[k]} onChange={set(k)} autoComplete={auto} aria-invalid={err[k] ? true : undefined} aria-describedby={err[k] ? `en-${k}-e` : undefined} className="ap-input" />
      {err[k] && <span id={`en-${k}-e`} className="ap-err">{err[k]}</span>}
    </div>
  );
  return (
    <form ref={form} onSubmit={send} noValidate className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={v.trap} onChange={set('trap')} /></label></div>
      {attached.length > 0 && (
        <ul className="grid gap-3 sm:col-span-2" aria-label="Sent with your request">
          {attached.map(a => (
            <li key={a.id} className="flex items-start gap-4 rounded-md border border-[#C9C6BE] bg-white p-4 pl-5">
              <div className="min-w-0 flex-1"><p className="text-[16px] font-semibold">{a.title}</p><ul className="mt-1 text-[15px] leading-[1.6] text-[#555A68]">{a.lines.map(x => <li key={x}>{x}</li>)}</ul></div>
              <button type="button" onClick={() => detach(a.id)} aria-label={`Remove: ${a.title}`} className="-mr-1.5 -mt-1.5 grid h-11 w-11 flex-none place-items-center rounded-md text-[#555A68] hover:bg-[#F2F0EC] hover:text-[#0B0D12]"><X size={18} strokeWidth={1.8} /></button>
            </li>
          ))}
        </ul>
      )}
      {input('name', 'Full name', 'text', 'name')}
      {input('email', 'Work email', 'email', 'email')}
      {input('company', 'Company', 'text', 'organization')}
      <div className="min-w-0"><label htmlFor="en-country" className="ap-label">Country of delivery</label>
        <select id="en-country" value={v.country} onChange={set('country')} autoComplete="country-name" className="ap-input"><option value="">Select</option>{[...COUNTRIES_TOP, ...COUNTRIES].map((o, i) => <option key={o + i}>{o}</option>)}</select></div>
      <div className="min-w-0 sm:col-span-2"><label htmlFor="en-message" className="ap-label">{attached.length ? 'Anything else? (optional)' : 'What do you need?'}</label>
        <textarea id="en-message" value={v.message} onChange={set('message')} rows={5} aria-invalid={err.message ? true : undefined} className="ap-input" />
        {err.message && <span className="ap-err">{err.message}</span>}</div>
      {fail && <p role="alert" className="text-[15px] text-[#B3202A] sm:col-span-2">{fail}</p>}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 sm:col-span-2">
        <a href={mail} className="ap-tlink order-2 sm:order-1">Or send an email</a>
        <button type="submit" disabled={state === 'sending'} className="ap-btn ap-btn-lg ap-blue order-1 w-full disabled:opacity-60 sm:order-2 sm:w-auto">{state === 'sending' ? 'Sending' : button}</button>
      </div>
    </form>
  );
}
