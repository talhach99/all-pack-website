'use client';
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useState } from 'react';
import { Mail, MessageCircle, Phone, Trash2 } from 'lucide-react';
import { api } from './api';
import { btnDanger, btnLine, inputCls } from './ui';

export type Enquiry = { id: number; created_at: number; name: string; email: string; whatsapp: string; message: string; status: 'new' | 'contacted' | 'closed'; note: string; source: string };

/** Pakistani local numbers (03xx…) become international so wa.me opens the right chat. */
export const waDigits = (raw: string) => { const d = raw.replace(/\D/g, ''); return /^0\d{10}$/.test(d) ? `92${d.slice(1)}` : d.replace(/^00/, ''); };
const when = (t: number) => new Date(t).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Karachi' });
const TONE: Record<string, string> = { new: 'bg-brand/10 text-brand', contacted: 'bg-amber-100 text-amber-800', closed: 'bg-mist text-muted' };

export function Enquiries({ onCount }: { onCount: (n: number) => void }) {
  const [items, setItems] = useState<Enquiry[] | null>(null);
  const [db, setDb] = useState(true);
  const [filter, setFilter] = useState<'all' | Enquiry['status']>('all');
  const [err, setErr] = useState('');
  const [del, setDel] = useState<number | null>(null);

  const load = useCallback(async () => {
    try { const r = await api<{ items: Enquiry[]; dbConnected: boolean }>('/api/admin/enquiries'); setItems(r.items); setDb(r.dbConnected); onCount(r.items.filter(i => i.status === 'new').length); setErr(''); } catch (e) { setErr((e as Error).message); }
  }, [onCount]);
  useEffect(() => { load(); const t = setInterval(load, 60000); return () => clearInterval(t); }, [load]);

  const patch = async (id: number, body: Partial<Pick<Enquiry, 'status' | 'note'>>) => {
    setItems(v => v?.map(i => (i.id === id ? { ...i, ...body } : i)) ?? v);
    try { await api('/api/admin/enquiries', { method: 'PATCH', body: { id, ...body } }); if (body.status) load(); } catch (e) { setErr((e as Error).message); }
  };

  if (!db) return <p className="rounded-xl bg-amber-50 p-5 text-[15px] text-amber-900">The database is not connected yet, so inquiries cannot be stored. See the setup note on the Help tab.</p>;
  if (!items) return <p className="text-muted">{err || 'Loading…'}</p>;
  const shown = items.filter(i => filter === 'all' || i.status === filter);
  const count = (s: string) => items.filter(i => i.status === s).length;
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {([['all', `All (${items.length})`], ['new', `New (${count('new')})`], ['contacted', `Contacted (${count('contacted')})`], ['closed', `Closed (${count('closed')})`]] as const).map(([k, l]) => (
          <button key={k} type="button" onClick={() => setFilter(k)} className={`rounded-full border px-4 py-1.5 text-[14px] font-medium ${filter === k ? 'border-navy bg-navy text-white' : 'border-line bg-white hover:border-navy'}`}>{l}</button>
        ))}
        <button type="button" onClick={load} className={`${btnLine} ml-auto !py-1.5`}>Refresh</button>
      </div>
      {err && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-[14px] text-red-700">{err}</p>}
      {shown.length === 0 && <p className="rounded-xl border border-dashed border-line p-10 text-center text-[15px] text-muted">{items.length ? 'No inquiries in this view.' : 'No inquiries yet. They appear here as soon as a visitor sends the form on your Contact page.'}</p>}
      <ul className="grid gap-4">
        {shown.map(q => {
          const wa = waDigits(q.whatsapp);
          const reply = `Hello ${q.name}, this is ALL PACK. Thank you for your enquiry. `;
          return (
            <li key={q.id} className="rounded-2xl border border-line bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0"><p className="text-[17px] font-semibold">{q.name}</p><p className="text-[13px] text-muted">{when(q.created_at)}{q.source && q.source !== 'contact' ? ` · ${q.source === 'chatbot' ? 'from the chat assistant' : q.source === 'enterprise' ? 'Enterprise page' : q.source}` : ''}</p></div>
                <span className={`rounded-full px-3 py-1 text-[12px] font-semibold uppercase tracking-wide ${TONE[q.status]}`}>{q.status}</span>
              </div>
              <p className="mt-3 whitespace-pre-wrap rounded-xl bg-mist p-4 text-[15px] leading-relaxed [overflow-wrap:anywhere]">{q.message}</p>
              {/\/media\/[a-f0-9]{16}\.(png|jpg|webp|gif)/.test(q.message) && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {[...q.message.matchAll(/^(?:(.+?): )?(\/media\/[a-f0-9]{16}\.(?:png|jpg|webp|gif))$/gm)].map(m => (
                    <a key={m[2]} href={m[2]} target="_blank" rel="noopener noreferrer" title="Open full size (right-click to save)" className="block w-[132px] overflow-hidden rounded-xl border border-line bg-white">
                      <span className="grid h-[110px] place-items-center bg-[repeating-conic-gradient(#F3F4F6_0_25%,#fff_0_50%)] bg-[length:14px_14px] p-2"><img src={m[2]} alt={m[1] || 'Customer file'} className="max-h-full max-w-full object-contain" /></span>
                      <span className="block truncate px-2 py-1.5 text-[12px] font-semibold">{m[1] || 'Original file'}</span>
                    </a>
                  ))}
                </div>
              )}
              {q.source === 'studio' && /ref ([a-f0-9]{12})/.test(q.message) && <StudioFiles refId={/ref ([a-f0-9]{12})/.exec(q.message)![1]} />}
              <div className="mt-3 flex flex-wrap gap-2">
                {q.whatsapp && <a className={btnLine} href={`https://wa.me/${wa}?text=${encodeURIComponent(reply)}`} target="_blank" rel="noopener noreferrer" onClick={() => q.status === 'new' && patch(q.id, { status: 'contacted' })}><MessageCircle size={16} /> WhatsApp {q.whatsapp}</a>}
                {q.email && <a className={btnLine} href={`mailto:${q.email}?subject=${encodeURIComponent('Your inquiry to ALL PACK')}`} onClick={() => q.status === 'new' && patch(q.id, { status: 'contacted' })}><Mail size={16} /> {q.email}</a>}
                {q.whatsapp && <a className={btnLine} href={`tel:+${wa}`}><Phone size={16} /> Call</a>}
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-[180px_1fr]">
                <select aria-label="Status" className={inputCls} value={q.status} onChange={e => patch(q.id, { status: e.target.value as Enquiry['status'] })}>
                  <option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option>
                </select>
                <input aria-label="Private note" className={inputCls} defaultValue={q.note} placeholder="Private note (only you see this)" onBlur={e => e.target.value !== q.note && patch(q.id, { note: e.target.value })} />
              </div>
              <div className="mt-3 text-right">
                {del === q.id ? <><button className={`${btnDanger} !py-1.5`} onClick={async () => { await api(`/api/admin/enquiries?id=${q.id}`, { method: 'DELETE' }); setDel(null); load(); }}>Delete for good</button> <button className={`${btnLine} !py-1.5`} onClick={() => setDel(null)}>Keep</button></>
                  : <button className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-red-700" onClick={() => setDel(q.id)}><Trash2 size={14} /> Delete</button>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}


/** Design Studio requests: build the print-ready PDF in the browser, or open the design in the studio. */
function StudioFiles({ refId }: { refId: string }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const pdf = async () => {
    setBusy(true); setErr('');
    try {
      const r = await fetch(`/api/studio/design?id=${refId}`); if (!r.ok) throw new Error('Design not found');
      const data = await r.json();
      await import('@/components/studio/fonts');
      const { downloadPrintPdf } = await import('@/components/studio/print');
      await downloadPrintPdf(data, refId);
    } catch (e) { setErr((e as Error).message || 'Could not build the PDF'); }
    setBusy(false);
  };
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-white p-3">
      <span className="mr-1 text-[13px] font-semibold">Design Studio files:</span>
      <button type="button" className={btnLine} onClick={pdf} disabled={busy}>{busy ? 'Building PDF…' : 'Print-ready PDF (dieline + plates)'}</button>
      <a className={btnLine} href={`/studio?d=${refId}`} target="_blank" rel="noopener noreferrer">Open in studio</a>
      {err && <span className="text-[13px] text-red-700">{err}</span>}
    </div>
  );
}
