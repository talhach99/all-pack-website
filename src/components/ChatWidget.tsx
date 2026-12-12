'use client';
/**
 * "ALL PACK" chat assistant. Window design B (owner pick, Dec 2026): navy header with the ALL PACK logo, assistant replies as
 * plain text next to the logo, navy rounded bubbles for the visitor, pill message box with a round send button.
 * Desktop: floating panel above the pill. Phone: sheet over the lower ~72% of the screen, page still visible above.
 * Talks to /api/chat (Cloudflare Workers AI), quote form posts to /api/chat/lead (lands in admin Inquiries).
 * The conversation is kept in this browser for 24 hours so it survives page changes and reloads.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowUp, ChevronRight, MessageCircle, Minus, MoreVertical, RotateCcw, X } from 'lucide-react';
import { matchInstant, smallTalk, type Instant } from '@/lib/chat-instant';
import { ChatLauncher, type LauncherSide } from '@/components/ChatLauncher';

type Action = { type: 'quote' | 'studio' | 'whatsapp' | 'page'; href?: string; label?: string };
type Msg = { role: 'user' | 'assistant'; content: string; actions?: Action[]; suggestions?: string[]; lead?: 'form' | 'sent'; streaming?: boolean };
type Props = { copy: Record<string, string>; wa: string | null; instant: Instant[] };

const STORE = 'ap-chat-v1';
const DAY = 86400_000;
const newId = () => (crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`).replace(/[^a-z0-9-]/gi, '').slice(0, 36);

/* Minimal, safe formatting: **bold**, [text](/link), bare /paths stay text, "- " and "1. " lists. */
function inline(s: string, key: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    if (m[1]) out.push(<strong key={`${key}b${i++}`} className="font-semibold text-[#0A208C]">{m[1]}</strong>);
    else {
      const href = m[3];
      const safe = href.startsWith('/') || /^https:\/\/(www\.)?allpackpk\.com\//.test(href) || /^mailto:/.test(href);
      out.push(safe ? <a key={`${key}a${i++}`} href={href} className="font-semibold text-[#2B43F0] underline underline-offset-2">{m[2]}</a> : m[2]);
    }
    last = re.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
function Rich({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  const lines = text.split('\n');
  let list: { ordered: boolean; items: string[] } | null = null;
  const flush = () => {
    if (!list) return;
    const L = list; list = null;
    blocks.push(L.ordered
      ? <ol key={`l${blocks.length}`} className="my-1 list-decimal space-y-0.5 pl-5">{L.items.map((t, i) => <li key={i}>{inline(t, `o${i}`)}</li>)}</ol>
      : <ul key={`l${blocks.length}`} className="my-1 list-disc space-y-0.5 pl-5">{L.items.map((t, i) => <li key={i}>{inline(t, `u${i}`)}</li>)}</ul>);
  };
  for (const raw of lines) {
    const line = raw.trim();
    const ul = /^[-*•]\s+(.*)/.exec(line), ol = /^\d+[.)]\s+(.*)/.exec(line);
    if (ul || ol) {
      const ordered = !!ol;
      if (!list || list.ordered !== ordered) { flush(); list = { ordered, items: [] }; }
      list.items.push((ul ?? ol)![1]);
      continue;
    }
    flush();
    if (line) blocks.push(<p key={`p${blocks.length}`} className="[&:not(:first-child)]:mt-2">{inline(line.replace(/^#+\s*/, ''), `p${blocks.length}`)}</p>);
  }
  flush();
  return <>{blocks}</>;
}

export function ChatWidget({ copy, wa, instant }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [side, setSide] = useState<LauncherSide>('right');
  // Other parts of the page (for example the homepage FAQ card) can open the chat.
  useEffect(() => { const o = () => setOpen(true); window.addEventListener('ap:open-chat', o); return () => window.removeEventListener('ap:open-chat', o); }, []);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [session, setSession] = useState('');
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);

  // Restore the conversation (24 hours) from this browser.
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(STORE) || 'null') as { id: string; at: number; msgs: Msg[] } | null;
      if (s && Date.now() - s.at < DAY && Array.isArray(s.msgs)) { setSession(s.id); setMsgs(s.msgs.slice(-40)); }
      else setSession(newId());
    } catch { setSession(newId()); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORE, JSON.stringify({ id: session, at: Date.now(), msgs: msgs.slice(-40) })); } catch { /* private mode */ }
  }, [msgs, session, ready]);

  // Keep the newest message in view.
  useEffect(() => { const el = listRef.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }); }, [msgs, busy, open]);

  // Esc closes; focus moves into the panel and back to the pill.
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => { if (window.matchMedia('(min-width: 640px)').matches) inputRef.current?.focus(); }, 60);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); pillRef.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('chat-open');
    return () => { clearTimeout(t); document.removeEventListener('keydown', onKey); document.documentElement.classList.remove('chat-open'); };
  }, [open]);

  const send = useCallback(async (text: string) => {
    const q = text.trim().slice(0, 700);
    if (!q || busy) return;
    if (inputRef.current) inputRef.current.style.height = '44px';
    const next: Msg[] = [...msgs.map(m => ({ ...m, suggestions: undefined })), { role: 'user', content: q }];
    setInput('');
    const payload = JSON.stringify({ session, page: pathname, messages: next.map(m => ({ role: m.role, content: m.content })).slice(-7) });

    // Instant path: greetings, start tiles, FAQs and owner Q&As are answered right here, with no wait.
    const st = smallTalk(q);
    const hit = st ? null : matchInstant(instant, q);
    if (st || hit) {
      setMsgs([...next, { role: 'assistant', content: st ? st.a : hit!.a, actions: st ? [] : hit!.actions, suggestions: st ? instant.slice(4, 7).map(i => i.q) : hit!.suggestions }]);
      // Still recorded for the admin's conversation log (no AI is used on the server either).
      fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: payload, keepalive: true }).catch(() => null);
      return;
    }

    setMsgs(next); setBusy(true);
    const put = (patch: Partial<Msg>) => setMsgs(v => {
      const copyV = [...v]; const lastM = copyV[copyV.length - 1];
      if (lastM?.role === 'assistant' && lastM.streaming) copyV[copyV.length - 1] = { ...lastM, ...patch };
      else copyV.push({ role: 'assistant', content: '', streaming: true, ...patch });
      return copyV;
    });
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: payload });
      if ((res.headers.get('content-type') || '').includes('ndjson') && res.body) {
        // Streamed AI answer: words appear as they are written.
        const reader = res.body.getReader(); const dec = new TextDecoder();
        let buf = '', textSoFar = '';
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let i: number;
          while ((i = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, i); buf = buf.slice(i + 1);
            if (!line.trim()) continue;
            let ev: { t: string; v?: string; reply?: string; actions?: Action[]; suggestions?: string[] };
            try { ev = JSON.parse(line); } catch { continue; }
            if (ev.t === 'd' && ev.v) { textSoFar += ev.v; const shown = textSoFar.split('[[')[0].trimEnd(); if (shown) { setBusy(false); put({ content: shown }); } }
            else if (ev.t === 'reset') { textSoFar = ''; }
            else if (ev.t === 'done') { setBusy(false); put({ content: ev.reply ?? textSoFar, actions: ev.actions ?? [], suggestions: ev.suggestions ?? [], streaming: false }); }
          }
        }
        setMsgs(v => v.map(m => (m.streaming ? { ...m, streaming: false } : m)));
      } else {
        const j = (await res.json().catch(() => ({}))) as { reply?: string; actions?: Action[]; suggestions?: string[]; error?: string };
        const reply = j.reply || j.error || 'Sorry, something went wrong. Please try again, or message us on WhatsApp.';
        setMsgs(v => [...v, { role: 'assistant', content: reply, actions: j.actions ?? (j.reply ? [] : [{ type: 'whatsapp' }]), suggestions: j.suggestions ?? [] }]);
      }
    } catch {
      setMsgs(v => [...v.filter(m => !(m.streaming && !m.content)), { role: 'assistant', content: 'I could not connect just now. Please check your internet connection and try again, or message us on WhatsApp.', actions: [{ type: 'whatsapp' }] }]);
    } finally { setBusy(false); }
  }, [busy, msgs, pathname, session, instant]);

  const showForm = (i: number) => setMsgs(v => v.map((m, j): Msg => (j === i ? { ...m, lead: m.lead === 'sent' ? 'sent' : 'form' } : m)));
  const restart = () => { setMsgs([]); setSession(newId()); setInput(''); inputRef.current?.focus(); };

  const tiles = [1, 2, 3, 4].map(n => ({ title: copy[`chat.tile${n}.title`], text: copy[`chat.tile${n}.text`], ask: copy[`chat.tile${n}.ask`] })).filter(t => t.title && t.ask);
  const lastBot = msgs.map(m => m.role).lastIndexOf('assistant');
  const starters = (copy['chat.starters'] ?? '').split('|').map(x => x.trim()).filter(Boolean).slice(0, 3);

  return (
    <>
      {open && <button type="button" aria-label="Close chat" tabIndex={-1} onClick={() => setOpen(false)} className="chat-scrim fixed inset-0 z-[55] bg-[#0B1230]/25 sm:hidden" />}

      {open && <section
        role="dialog" aria-modal="false" aria-label={copy['chat.title']}
        className={`chat-panel fixed z-[60] flex flex-col overflow-hidden bg-white text-[#10142E] shadow-[0_24px_60px_-18px_rgba(15,23,42,.45)] ring-1 ring-black/5
          inset-x-0 bottom-0 h-[72dvh] max-h-[640px] rounded-t-[20px]
          sm:inset-x-auto sm:bottom-[92px] ${side === 'left' ? 'sm:left-6 chat-panel-l' : 'sm:right-6'} sm:h-[min(640px,calc(100dvh-120px))] sm:w-[390px] sm:rounded-[20px]`}
      >
        <header className="relative flex items-center gap-2 bg-white px-3 pb-2 pt-3">
          <button type="button" onClick={() => setMenu(m => !m)} aria-label="Chat options" aria-expanded={menu} className={iconBtn}><MoreVertical size={20} /></button>
          {menu && <div className="absolute left-3 top-[52px] z-10 w-56 overflow-hidden rounded-xl border border-[#E8E6E1] bg-white py-1 text-[14px] shadow-[0_12px_30px_-12px_rgba(15,23,42,.35)]">
            <button type="button" onClick={() => { setMenu(false); restart(); }} className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left font-medium text-[#0A1433] hover:bg-[#F7F7F5]"><RotateCcw size={16} />New conversation</button>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => setMenu(false)} className="flex w-full items-center gap-2.5 px-3.5 py-2.5 font-medium text-[#0A1433] hover:bg-[#F7F7F5]"><MessageCircle size={16} />Talk to a person on WhatsApp</a>}
          </div>}
          <Avatar className="h-9 w-9" />
          <p className="min-w-0 flex-1 truncate pl-1 text-[17px] font-semibold text-[#0A1433]">{copy['chat.title']}</p>
          <button type="button" onClick={() => { setOpen(false); pillRef.current?.focus(); }} aria-label="Minimise chat" title="Minimise" className={iconBtn}><Minus size={22} /></button>
          <button type="button" onClick={() => { setOpen(false); pillRef.current?.focus(); }} aria-label="Close chat" className={iconBtn}><X size={22} /></button>
        </header>

        <div ref={listRef} className="flex-1 overflow-y-auto overscroll-contain bg-white px-4 pb-5 pt-3" aria-live="polite">
          <div className="flex flex-col gap-5">
            <Bubble><Rich text={copy['chat.greeting']} /></Bubble>
            {msgs.length === 0 && tiles.length > 0 && (
              <div className="grid grid-cols-2 gap-2 pl-[42px]">
                {tiles.map(t => (
                  <button key={t.title} type="button" onClick={() => send(t.ask)} className="rounded-2xl border border-[#E6E3DD] bg-white p-3 text-left transition-colors hover:border-[#0A1433] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B43F0]">
                    <span className="block text-[13.5px] font-bold leading-snug text-[#0A1433]">{t.title}</span>
                    {t.text && <span className="mt-0.5 block text-[11.5px] leading-snug text-[#626884]">{t.text}</span>}
                  </button>
                ))}
              </div>
            )}
            {msgs.length === 0 && starters.length > 0 && <div className="pl-[42px]"><Chips items={starters} onPick={send} /></div>}
            {msgs.map((m, i) => m.role === 'user'
              ? <p key={i} className="ml-auto max-w-[82%] whitespace-pre-wrap rounded-[24px] bg-[#0A1433] px-[18px] py-3 text-[15px] leading-relaxed text-white [overflow-wrap:anywhere]">{m.content}</p>
              : (
                <div key={i} className="flex flex-col gap-2.5">
                  <Bubble><Rich text={m.content} />{m.streaming && <span className="chat-caret" aria-hidden="true" />}</Bubble>
                  {!!m.actions?.length && m.lead !== 'form' && !m.streaming && (
                    <div className="flex flex-wrap gap-2 pl-[42px]">
                      {m.actions.map((a, k) => <ActionBtn key={k} a={a} primary={k === 0} sent={m.lead === 'sent'} onQuote={() => showForm(i)} wa={wa} />)}
                    </div>
                  )}
                  {m.lead === 'form' && <div className="pl-[42px]"><LeadForm session={session} onDone={() => setMsgs(v => v.map((x, j): Msg => (j === i ? { ...x, lead: 'sent' } : x)).concat({ role: 'assistant', content: 'Thank you. Your request and this conversation are with the ALL PACK team, and they will reply by WhatsApp or email, usually within one business day.' }))} onCancel={() => setMsgs(v => v.map((x, j) => (j === i ? { ...x, lead: undefined } : x)))} /></div>}
                  {i === lastBot && !busy && !m.streaming && m.lead !== 'form' && !!m.suggestions?.length && <div className="pl-[42px]"><Chips items={m.suggestions} onPick={send} /></div>}
                </div>
              ))}
            {busy && <div className="flex items-center gap-3 self-start" aria-label="Typing"><Avatar className="h-8 w-8" /><span className="flex items-center gap-1.5 py-2"><i className="chat-dot" /><i className="chat-dot [animation-delay:.15s]" /><i className="chat-dot [animation-delay:.3s]" /></span></div>}
          </div>
        </div>

        <form onSubmit={e => { e.preventDefault(); send(input); }} className="bg-white px-3 pb-1.5 pt-2">
          <div className="flex items-end gap-2 rounded-[28px] border border-[#D9D7D1] bg-white py-1.5 pl-5 pr-1.5 transition-[border-color,box-shadow] focus-within:border-[#0A1433] focus-within:shadow-[0_0_0_3px_rgba(10,20,51,.12)]">
          <label htmlFor="ap-chat-input" className="sr-only">Your message</label>
          <textarea
            id="ap-chat-input" ref={inputRef} rows={1} value={input} style={{ height: 40 }} maxLength={700} placeholder={copy['chat.placeholder']}
            onChange={e => { setInput(e.target.value); e.target.style.height = '40px'; e.target.style.height = `${Math.min(Math.max(e.target.scrollHeight, 40), 120)}px`; }}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(input); } }}
            className="max-h-[120px] min-h-[40px] flex-1 resize-none bg-transparent py-[9px] text-[16px] leading-snug text-[#0A1433] outline-none placeholder:text-[#8A90A6] sm:text-[15px]"
          />
          <button type="submit" disabled={busy || !input.trim()} aria-label="Send message" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0A1433] text-white transition-colors hover:bg-[#16224D] disabled:bg-[#ECEBE8] disabled:text-[#9A9DAB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B43F0]"><ArrowUp size={19} strokeWidth={2.4} /></button>
          </div>
        </form>
        <p className="bg-white px-4 pb-3 pt-1 text-center text-[13px] text-[#80859A]">
          <a href="/privacy" className="hover:text-[#0A1433] hover:underline">Privacy</a>
        </p>
      </section>}

      <ChatLauncher ref={pillRef} open={open} label={copy['chat.label']} onToggle={() => setOpen(o => !o)} onSide={setSide} />
    </>
  );
}

function Chips({ items, onPick }: { items: string[]; onPick: (s: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {items.map(s => <button key={s} type="button" onClick={() => onPick(s)} className="rounded-full border border-[#E3E1DC] bg-white px-3.5 py-2 text-left text-[13.5px] font-semibold leading-snug text-[#0A1433] transition-colors hover:border-[#0A1433] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B43F0]">{s}</button>)}
    </div>
  );
}

/** Assistant message: plain text next to the ALL PACK logo (owner pick B, Dec 2026). */
function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 self-start">
      <Avatar className="h-8 w-8" />
      <div className="min-w-0 pt-[3px] text-[15px] leading-[1.6] text-[#14182B] [overflow-wrap:anywhere]">{children}</div>
    </div>
  );
}

/** Round avatar with the ALL PACK mark (Sparky-style shape, owner Dec 2026). */
function Avatar({ className }: { className: string }) {
  return (
    <span className={`grid flex-none place-items-center rounded-full border border-[#E8E6E1] bg-white ${className}`} aria-hidden="true">
      <svg viewBox="8 6 48 50" className="h-[55%] w-[55%]">
        <path fill="#0B1F4D" fillRule="evenodd" d="M32 10 52 44H12Zm0 19.5-5.6 9.5h11.2Z" />
        <rect x="12" y="49" width="16" height="4" rx="2" fill="#22C3EE" />
        <rect x="26" y="49" width="26" height="4" rx="2" fill="#2B43F0" />
      </svg>
    </span>
  );
}

const iconBtn = 'grid h-10 w-10 flex-none place-items-center rounded-full text-[#14182B] transition-colors hover:bg-[#F3F2EF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B43F0]';


const btnBase = 'inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[13px] font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B43F0]';
const btnSolid = `${btnBase} bg-[#0A1433] text-white hover:bg-[#16224D]`;
const btnOutline = `${btnBase} border border-[#E3E1DC] bg-white text-[#0A1433] hover:border-[#0A1433]`;
const Arrow = () => <ChevronRight size={15} strokeWidth={2.4} aria-hidden="true" />;

function ActionBtn({ a, primary, sent, onQuote, wa }: { a: Action; primary: boolean; sent: boolean; onQuote: () => void; wa: string | null }) {
  const cls = primary ? btnSolid : btnOutline;
  if (a.type === 'quote') return sent ? <span className={`${btnBase} bg-[#EEF1FA] text-[#0A208C]`}>Request sent</span> : <button type="button" className={cls} onClick={onQuote}>Request a quote <Arrow /></button>;
  if (a.type === 'studio') return <a className={cls} href="/studio">Design online <Arrow /></a>;
  if (a.type === 'page' && a.href) return <a className={cls} href={a.href}>{a.label} <Arrow /></a>;
  if (a.type === 'whatsapp') return wa ? <a className={cls} href={wa} target="_blank" rel="noopener noreferrer">Chat on WhatsApp <Arrow /></a> : null;
  return null;
}

function LeadForm({ session, onDone, onCancel }: { session: string; onDone: () => void; onCancel: () => void }) {
  const [name, setName] = useState(''), [contact, setContact] = useState(''), [note, setNote] = useState(''), [hp, setHp] = useState('');
  const [err, setErr] = useState(''), [sending, setSending] = useState(false);
  const field = 'w-full rounded-xl border border-[#D5DAE3] px-3 py-2.5 text-[16px] outline-none placeholder:text-[#8A90A6] focus:border-[#2B43F0] focus:ring-2 focus:ring-[#2B43F0]/20 sm:text-[13.5px]';
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setSending(true);
    try {
      const r = await fetch('/api/chat/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ session, name, contact, note, website: hp }) });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (r.ok && j.ok) onDone(); else setErr(j.error || 'Could not send. Please try again.');
    } catch { setErr('Could not send. Please check your connection.'); } finally { setSending(false); }
  };
  return (
    <form onSubmit={submit} className="w-full max-w-[320px] rounded-2xl border border-[#E6E3DD] bg-white p-3.5">
      <p className="mb-2 text-[13.5px] font-bold">Quick quote request</p>
      <div className="grid gap-2">
        <label className="sr-only" htmlFor="apc-name">Your name</label>
        <input id="apc-name" className={field} placeholder="Your name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} required maxLength={120} />
        <label className="sr-only" htmlFor="apc-contact">Email or WhatsApp number</label>
        <input id="apc-contact" className={field} placeholder="Email or WhatsApp number" autoComplete="email" value={contact} onChange={e => setContact(e.target.value)} required maxLength={200} />
        <label className="sr-only" htmlFor="apc-note">Anything else (optional)</label>
        <input id="apc-note" className={field} placeholder="Size, quantity, city (optional)" value={note} onChange={e => setNote(e.target.value)} maxLength={1500} />
        <input tabIndex={-1} aria-hidden="true" autoComplete="off" className="hidden" value={hp} onChange={e => setHp(e.target.value)} name="website" />
        {err && <p className="text-[12.5px] text-red-700" role="alert">{err}</p>}
        <button type="submit" disabled={sending} className={`${btnSolid} justify-center py-2.5 disabled:opacity-60`}>{sending ? 'Sending…' : 'Send to ALL PACK team'}</button>
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11.5px] leading-snug text-[#626884]">This conversation is attached, so we won’t ask twice.</p>
          <button type="button" onClick={onCancel} className="shrink-0 text-[12px] font-semibold text-[#626884] underline underline-offset-2 hover:text-[#10142E]">Cancel</button>
        </div>
      </div>
    </form>
  );
}
