'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { btnLine } from './ui';

type Session = { session: string; started: number; last: number; questions: number; lead: number; first: string | null; page: string | null };
type Usage = { day: string; neurons: number; messages: number; leads: number };
type Msg = { role: string; text: string; at: number; page: string };

const when = (t: number) => new Date(t).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Karachi' });
const time = (t: number) => new Date(t).toLocaleTimeString('en-GB', { timeStyle: 'short', timeZone: 'Asia/Karachi' });

/** Chatbot conversations, leads and how much of the free daily AI allowance is used. */
export function Chats() {
  const [data, setData] = useState<{ dbConnected: boolean; sessions: Session[]; usage: Usage[]; limit: number } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[] | null>(null);
  const [err, setErr] = useState('');
  const [onlyLeads, setOnlyLeads] = useState(false);

  const load = useCallback(async () => { try { setData(await api('/api/admin/chats')); setErr(''); } catch (e) { setErr((e as Error).message); } }, []);
  useEffect(() => { load(); }, [load]);
  const show = async (s: string) => {
    if (open === s) { setOpen(null); return; }
    setOpen(s); setMsgs(null);
    try { setMsgs((await api<{ messages: Msg[] }>(`/api/admin/chats?session=${encodeURIComponent(s)}`)).messages); } catch (e) { setErr((e as Error).message); }
  };

  if (err) return <p className="rounded-lg bg-red-50 px-3 py-2 text-[14px] text-red-700">{err}</p>;
  if (!data) return <p className="text-muted">Loading…</p>;
  if (!data.dbConnected) return <p className="rounded-xl bg-amber-50 p-5 text-[15px] text-amber-900">The database is not connected yet, so conversations cannot be stored.</p>;
  const today = data.usage.find(u => u.day === new Date().toISOString().slice(0, 10));
  const pct = Math.min(100, Math.round(((today?.neurons ?? 0) / 10000) * 100));
  const week = data.usage.slice(0, 7);
  const sum = (k: 'messages' | 'leads') => week.reduce((a, u) => a + (u[k] ?? 0), 0);
  const list = data.sessions.filter(s => !onlyLeads || s.lead);

  return (
    <div>
      <p className="mb-5 max-w-3xl text-[15px] text-secondary">Every conversation with the “Ask ALL PACK” assistant. Visitors who fill in the quote form inside the chat also appear in Inquiries, with the conversation attached. Teach the assistant new answers in the “Chatbot: extra knowledge” tab.</p>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-muted">Free AI allowance today</p>
          <p className="mt-1 text-[24px] font-semibold">{pct}%</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-mist"><div className="h-full rounded-full bg-navy" style={{ width: `${pct}%` }} /></div>
          <p className="mt-2 text-[13px] text-muted">{Math.round(today?.neurons ?? 0).toLocaleString()} of 10,000 free units. The assistant pauses at {data.limit.toLocaleString()} so it never costs money, and restarts at 5:00 AM Pakistan time.</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-muted">Answers</p>
          <p className="mt-1 text-[24px] font-semibold">{today?.messages ?? 0} <span className="text-[15px] font-normal text-muted">today</span></p>
          <p className="mt-2 text-[13px] text-muted">{sum('messages')} in the last 7 days</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-[13px] font-semibold uppercase tracking-wide text-muted">Quote requests from chat</p>
          <p className="mt-1 text-[24px] font-semibold">{today?.leads ?? 0} <span className="text-[15px] font-normal text-muted">today</span></p>
          <p className="mt-2 text-[13px] text-muted">{sum('leads')} in the last 7 days</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setOnlyLeads(false)} className={`rounded-full border px-4 py-1.5 text-[14px] font-medium ${!onlyLeads ? 'border-navy bg-navy text-white' : 'border-line bg-white hover:border-navy'}`}>All ({data.sessions.length})</button>
        <button type="button" onClick={() => setOnlyLeads(true)} className={`rounded-full border px-4 py-1.5 text-[14px] font-medium ${onlyLeads ? 'border-navy bg-navy text-white' : 'border-line bg-white hover:border-navy'}`}>Left their details ({data.sessions.filter(s => s.lead).length})</button>
        <button type="button" onClick={load} className={`${btnLine} ml-auto !py-1.5`}>Refresh</button>
      </div>
      {list.length === 0 && <p className="rounded-xl border border-dashed border-line p-10 text-center text-[15px] text-muted">No conversations yet.</p>}
      <ul className="grid gap-3">
        {list.map(s => (
          <li key={s.session} className="rounded-2xl border border-line bg-white">
            <button type="button" onClick={() => show(s.session)} aria-expanded={open === s.session} className="flex w-full items-start justify-between gap-3 p-4 text-left">
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-semibold">{s.first || '(no question)'}</span>
                <span className="text-[13px] text-muted">{when(s.started)} · {s.questions} question{s.questions === 1 ? '' : 's'}{s.page ? ` · started on ${s.page}` : ''}</span>
              </span>
              {!!s.lead && <span className="shrink-0 rounded-full bg-brand/10 px-3 py-1 text-[12px] font-semibold uppercase tracking-wide text-brand">Lead</span>}
            </button>
            {open === s.session && (
              <div className="border-t border-line p-4">
                {!msgs ? <p className="text-muted">Loading…</p> : (
                  <ol className="grid gap-2">
                    {msgs.map((m, i) => (
                      <li key={i} className={m.role === 'user' ? 'ml-auto max-w-[85%] rounded-xl bg-navy px-3 py-2 text-[14px] text-white' : m.role === 'lead' ? 'rounded-xl border border-brand/30 bg-brand/5 px-3 py-2 text-[14px]' : 'max-w-[85%] rounded-xl bg-mist px-3 py-2 text-[14px]'}>
                        <span className="block whitespace-pre-wrap [overflow-wrap:anywhere]">{m.role === 'lead' ? `Left details: ${m.text}` : m.text}</span>
                        <span className={`mt-1 block text-[11px] ${m.role === 'user' ? 'text-white/70' : 'text-muted'}`}>{time(m.at)}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
