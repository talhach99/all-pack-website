'use client';
import { useRef, useState } from 'react';

/** Enterprise page enquiry form (owner, 21 Dec 2026): two steps (contact, then business details), sent to /api/enquiry with source "enterprise". */
type Props = { industries: string[]; volumes: string[]; done: string };
type Field = 'name' | 'email' | 'whatsapp' | 'company' | 'message';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function EnterpriseForm({ industries, volumes, done }: Props) {
  const shown = useRef(Date.now());
  const [step, setStep] = useState(1);
  const [v, setV] = useState({ name: '', email: '', whatsapp: '', company: '', site: '', industry: '', volume: '', message: '', trap: '' });
  const [err, setErr] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [fail, setFail] = useState('');
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV(o => ({ ...o, [k]: e.target.value }));

  function check1() {
    const e: typeof err = {};
    if (v.name.trim().length < 2) e.name = 'Please enter your name.';
    if (!EMAIL.test(v.email.trim())) e.email = 'Please enter a valid email address.';
    const d = v.whatsapp.replace(/\D/g, '');
    if (d.length < 10 || d.length > 15) e.whatsapp = 'Please enter a valid WhatsApp number.';
    if (v.company.trim().length < 2) e.company = 'Please enter your company name.';
    setErr(e); return Object.keys(e).length === 0;
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (step === 1) { if (check1()) setStep(2); return; }
    if (v.message.trim().length < 5) { setErr({ message: 'Please tell us what you need.' }); return; }
    setState('sending'); setFail(''); setErr({});
    const head = [`Company: ${v.company.trim()}`, v.site.trim() ? `Website: ${v.site.trim()}` : '', v.industry ? `Industry: ${v.industry}` : '', v.volume ? `Yearly volume: ${v.volume}` : ''].filter(Boolean);
    const message = `Enterprise enquiry\n${head.join('\n')}\n\n${v.message.trim()}`;
    try {
      const res = await fetch('/api/enquiry', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: v.name, email: v.email, whatsapp: v.whatsapp, message, website: v.trap, elapsed: Date.now() - shown.current, source: 'enterprise' }) });
      const j = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; field?: Field };
      if (res.ok && j.ok) { setState('done'); return; }
      if (j.field) { setErr({ [j.field]: j.error }); if (j.field !== 'message') setStep(1); }
      setFail(j.error || 'Something went wrong. Please try again.');
    } catch { setFail('We could not reach the server. Please check your connection and try again.'); }
    setState('idle');
  }

  if (state === 'done') return <div role="status" className="flex min-h-[300px] flex-col justify-center"><p className="text-[22px] font-bold text-[#0B0D12]">Request received</p><p className="mt-3 max-w-[460px] text-[16px] leading-[1.6] text-[#4A5160]">{done}</p></div>;

  const input = (k: keyof typeof v, label: string, type = 'text', auto = '', f?: Field) => (
    <label className="block min-w-0">
      <span className="text-[14.5px] font-bold text-[#0B0D12]">{label}</span>
      <input type={type} value={v[k]} onChange={set(k)} autoComplete={auto || undefined} aria-invalid={f && err[f] ? true : undefined}
        className={`mt-2 block w-full rounded-[8px] border bg-white px-3.5 py-3 text-[15px] outline-none transition-colors focus:border-[#0A1433] focus-visible:ring-2 focus-visible:ring-[#2B43F0]/30 ${f && err[f] ? 'border-[#C62828]' : 'border-[#CFCCC5]'}`} />
      {f && err[f] && <span className="mt-1.5 block text-[13px] text-[#C62828]">{err[f]}</span>}
    </label>
  );
  const select = (k: 'industry' | 'volume', label: string, opts: string[]) => (
    <label className="block min-w-0">
      <span className="text-[14.5px] font-bold text-[#0B0D12]">{label}</span>
      <select value={v[k]} onChange={set(k)} className="mt-2 block w-full rounded-[8px] border border-[#CFCCC5] bg-white px-3 py-3 text-[15px] outline-none focus:border-[#0A1433] focus-visible:ring-2 focus-visible:ring-[#2B43F0]/30">
        <option value="">Choose…</option>{opts.map(o => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
  const dot = (n: number, label: string) => (
    <span className={`flex items-center gap-2.5 text-[15px] ${step === n ? 'font-bold text-[#0B0D12]' : 'text-[#5C6272]'}`}>
      <span className={`grid h-[26px] w-[26px] place-items-center rounded-full border-[1.5px] text-[13px] ${step >= n ? 'border-[#0B0D12]' : 'border-[#BDBAB3]'}`}>{n}</span>{label}
    </span>
  );

  return (
    <form onSubmit={send} noValidate>
      <div className="flex items-center gap-3.5">{dot(1, 'Contact info')}<span aria-hidden="true" className="h-px w-10 bg-[#BDBAB3]" />{dot(2, 'Business details')}</div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={v.trap} onChange={set('trap')} /></label></div>
      {step === 1 ? (
        <div className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {input('name', 'Full name', 'text', 'name', 'name')}
          {input('email', 'Work email', 'email', 'email', 'email')}
          {input('whatsapp', 'WhatsApp number', 'tel', 'tel', 'whatsapp')}
          {input('company', 'Company', 'text', 'organization', 'company')}
        </div>
      ) : (
        <div className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {input('site', 'Website (optional)', 'url', 'url')}
          {select('industry', 'Industry', industries)}
          {select('volume', 'Yearly volume', volumes)}
          <label className="block min-w-0 sm:col-span-2">
            <span className="text-[14.5px] font-bold text-[#0B0D12]">What do you need?</span>
            <textarea value={v.message} onChange={set('message')} rows={4} aria-invalid={err.message ? true : undefined} placeholder="Products, sizes, finishes and timelines"
              className={`mt-2 block w-full resize-y rounded-[8px] border bg-white px-3.5 py-3 text-[15px] outline-none focus:border-[#0A1433] focus-visible:ring-2 focus-visible:ring-[#2B43F0]/30 ${err.message ? 'border-[#C62828]' : 'border-[#CFCCC5]'}`} />
            {err.message && <span className="mt-1.5 block text-[13px] text-[#C62828]">{err.message}</span>}
          </label>
        </div>
      )}
      {fail && <p role="alert" className="mt-5 text-[14px] text-[#C62828]">{fail}</p>}
      <div className="mt-8 flex flex-wrap items-center gap-4">
        {step === 2 && <button type="button" onClick={() => setStep(1)} className="ap-btn ap-ghost">Back</button>}
        <button type="submit" disabled={state === 'sending'} className="ap-btn bg-[#0A1433] text-white hover:bg-[#16244F] disabled:opacity-60">{step === 1 ? 'Continue' : state === 'sending' ? 'Sending…' : 'Send request'}</button>
      </div>
    </form>
  );
}
