'use client';
/**
 * "Ask ALL PACK" chat assistant (owner pick 3 "The open box, simplified", 30 Dec 2026): the window is an open shipping box on blue.
 * Start: one question as the heading and the four topics as plain white cards standing in the box (they slide up when it opens).
 * Conversation: answers on white cards, the visitor's words as plain light text. The typing box always sits on the front of the box.
 * Desktop: floating panel above the button. Phone: sheet over the lower ~72% of the screen, never full screen.
 * Talks to /api/chat (Cloudflare Workers AI), quote form posts to /api/chat/lead (lands in admin Inquiries).
 * The conversation is kept in this browser for 24 hours so it survives page changes and reloads.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowLeft, ArrowUp, SquarePen, X } from 'lucide-react';
import { matchInstant, smallTalk, type Instant } from '@/lib/chat-instant';
import { ChatLauncher, type LauncherSide } from '@/components/ChatLauncher';

type Action = { type: 'quote' | 'studio' | 'email' | 'page'; href?: string; label?: string };
type Msg = { role: 'user' | 'assistant'; content: string; actions?: Action[]; suggestions?: string[]; lead?: 'form' | 'sent'; streaming?: boolean };
type Props = { copy: Record<string, string>; mail: string; instant: Instant[] };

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

export function ChatWidget({ copy, mail, instant }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(false); // back on the start screen while a conversation is still open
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

  // Show the newest question at the top with its answer below, or the quote form when it is open.
  useEffect(() => { const el = listRef.current; if (!el) return; const asked = el.querySelectorAll<HTMLElement>('[data-you]'), last = asked[asked.length - 1], form = msgs[msgs.length - 1]?.lead === 'form'; el.scrollTo({ top: last && !form ? last.offsetTop - el.offsetTop - 8 : el.scrollHeight, behavior: 'smooth' }); }, [msgs, busy, open, start]);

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
    setStart(false);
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
        const reply = j.reply || j.error || 'Sorry, something went wrong. Please try again, or email us.';
        setMsgs(v => [...v, { role: 'assistant', content: reply, actions: j.actions ?? (j.reply ? [] : [{ type: 'email' }]), suggestions: j.suggestions ?? [] }]);
      }
    } catch {
      setMsgs(v => [...v.filter(m => !(m.streaming && !m.content)), { role: 'assistant', content: 'I could not connect just now. Please check your internet connection and try again, or email us.', actions: [{ type: 'email' }] }]);
    } finally { setBusy(false); }
  }, [busy, msgs, pathname, session, instant]);

  const showForm = (i: number) => setMsgs(v => v.map((m, j): Msg => (j === i ? { ...m, lead: m.lead === 'sent' ? 'sent' : 'form' } : m)));
  const restart = () => { setStart(false); setMsgs([]); setSession(newId()); setInput(''); inputRef.current?.focus(); };

  const tiles = [1, 2, 3, 4].map(n => ({ title: copy[`chat.tile${n}.title`], ask: copy[`chat.tile${n}.ask`] })).filter(t => t.title && t.ask);
  const lastBot = msgs.map(m => m.role).lastIndexOf('assistant');

  const home = msgs.length === 0 || start;
  // The cards in the box, front one first.
  const cards = [...tiles.map(t => ({ title: t.title, go: () => { void send(t.ask); } })), ...(msgs.length ? [{ title: 'Continue your conversation', go: () => setStart(false) }] : [])];
  const close = () => { setOpen(false); pillRef.current?.focus(); };

  return (
    <>
      {open && <button type="button" aria-label="Close chat" tabIndex={-1} onClick={() => setOpen(false)} className="chat-scrim fixed inset-0 z-[55] bg-[#0B1230]/25 sm:hidden" />}

      {open && <section
        role="dialog" aria-modal="false" aria-label={copy['chat.label']}
        className={`chat-panel cb fixed z-[60] flex flex-col overflow-hidden bg-[#1B2E5E] text-white shadow-[0_24px_60px_-18px_rgba(15,23,42,.55)]
          inset-x-0 bottom-0 h-[72dvh] max-h-[640px] rounded-t-xl
          sm:inset-x-auto sm:bottom-[92px] ${side === 'left' ? 'sm:left-6 chat-panel-l' : 'sm:right-6'} sm:h-[min(684px,calc(100dvh-108px))] sm:max-h-none sm:w-[390px] sm:rounded-lg`}
      >
        <header className={`${home ? 'absolute inset-x-0 top-0' : 'relative flex-none'} z-[3] flex h-14 items-center px-2`}>
          {!home && <button type="button" onClick={() => setStart(true)} aria-label="Back to the start" title="Back" className={iconBtn}><ArrowLeft size={22} strokeWidth={1.8} /></button>}
          {!home && <button type="button" onClick={restart} aria-label="New conversation" title="New conversation" className={`${iconBtn} ml-auto`}><SquarePen size={19} strokeWidth={1.8} /></button>}
          <button type="button" onClick={close} aria-label="Close chat" title="Close" className={`${iconBtn} ${home ? 'ml-auto' : ''}`}><X size={23} strokeWidth={1.8} /></button>
        </header>

        {home ? (
          <div className="relative min-h-0 flex-1 overflow-clip" style={{ '--n': cards.length } as React.CSSProperties}>
            <p className="cb-title absolute left-[26px] top-6 max-w-[290px] font-semibold tracking-[-.04em]">{copy['chat.heading']}</p>
            <span className="cb-back" aria-hidden="true" />
            <ul>
              {cards.map((c, i) => (
                <li key={c.title} className="cb-card" style={{ '--i': i, zIndex: cards.length - i } as React.CSSProperties}>
                  <button type="button" onClick={c.go}>{c.title}</button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-2 [scrollbar-color:#7084B8_transparent] [scrollbar-width:thin] sm:px-[26px]" aria-live="polite">
            <div className="flex flex-col gap-5">
              {msgs.map((m, i) => m.role === 'user'
                ? <p key={i} data-you="" className="whitespace-pre-wrap text-[17px] font-medium leading-[1.45] text-[#D5DCEE] [overflow-wrap:anywhere]"><span className="sr-only">You: </span>{m.content}</p>
                : (
                  <div key={i}>
                    <Answer text={m.content} streaming={m.streaming}>
                      {!!m.actions?.length && m.lead !== 'form' && !m.streaming && (
                        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
                          {m.actions.map((a, k) => <ActionBtn key={k} a={a} primary={k === 0} sent={m.lead === 'sent'} onQuote={() => showForm(i)} mail={mail} />)}
                        </div>
                      )}
                      {m.lead === 'form' && <LeadForm session={session} onDone={() => setMsgs(v => v.map((x, j): Msg => (j === i ? { ...x, lead: 'sent' } : x)).concat({ role: 'assistant', content: 'Thank you. Your request and this conversation are with the ALL PACK team, and they will reply by email within one business day.' }))} onCancel={() => setMsgs(v => v.map((x, j) => (j === i ? { ...x, lead: undefined } : x)))} />}
                    </Answer>
                    {i === lastBot && !busy && !m.streaming && m.lead !== 'form' && !!m.suggestions?.length && <Next items={m.suggestions} onPick={send} />}
                  </div>
                ))}
              {busy && <div className="self-start rounded bg-[#FBF8F2] px-5 py-4" aria-label="Typing"><span className="flex items-center gap-1.5"><i className="chat-dot" /><i className="chat-dot [animation-delay:.15s]" /><i className="chat-dot [animation-delay:.3s]" /></span></div>}
            </div>
          </div>
        )}

        <div className="cb-front relative z-[2]">
          <form onSubmit={e => { e.preventDefault(); send(input); }} className="flex items-end gap-2 rounded-md bg-white py-1.5 pl-4 pr-1.5 shadow-[0_1px_3px_rgba(40,22,5,.35)] focus-within:outline focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-[#0A1433]">
            <label htmlFor="ap-chat-input" className="sr-only">Your message</label>
            <textarea
              id="ap-chat-input" ref={inputRef} rows={1} value={input} style={{ height: 44 }} maxLength={700} placeholder={copy['chat.placeholder']}
              onChange={e => { setInput(e.target.value); e.target.style.height = '44px'; e.target.style.height = `${Math.min(Math.max(e.target.scrollHeight, 44), 116)}px`; }}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(input); } }}
              className="max-h-[116px] min-h-[44px] flex-1 resize-none bg-transparent py-[10px] text-[16px] leading-[1.5] text-[#0A1433] outline-none placeholder:text-[#6A655A]"
            />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send message" className="grid h-11 w-11 shrink-0 place-items-center rounded-[5px] bg-[#0A1433] text-white transition-colors hover:bg-[#1B2E5E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B43F0]"><ArrowUp size={20} strokeWidth={2} /></button>
          </form>
          <p className="flex justify-between px-1 text-[14px] font-medium text-[#0A1433]">
            <a href={mail} className="inline-flex min-h-[44px] items-center underline-offset-4 hover:underline">Email us</a>
            <a href="/privacy" className="inline-flex min-h-[44px] items-center underline-offset-4 hover:underline">Privacy</a>
          </p>
        </div>
      </section>}

      <ChatLauncher ref={pillRef} open={open} label={copy['chat.label']} onToggle={() => setOpen(o => !o)} onSide={setSide} />
    </>
  );
}

/** Follow-up questions under the newest answer, as plain links. */
function Next({ items, onPick }: { items: string[]; onPick: (s: string) => void }) {
  return (
    <ul className="mt-3">
      {items.map(s => <li key={s}><button type="button" onClick={() => onPick(s)} className="min-h-[40px] py-1.5 text-left text-[15.5px] font-medium leading-[1.4] text-white underline decoration-white/45 decoration-1 underline-offset-[6px] hover:decoration-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">{s}</button></li>)}
    </ul>
  );
}

/** An answer on a white card: a short first sentence is set large, the rest in normal text. */
function Answer({ text, streaming, children }: { text: string; streaming?: boolean; children?: React.ReactNode }) {
  const cut = /^([^\n]{6,110}?[.!?])\s+(?=[\S])/.exec(text), whole = !cut && text.length <= 110 && !/^[-*•\d]/.test(text);
  const lead = cut && !/^[-*•\d]/.test(text) ? cut[1] : whole ? text : '', rest = lead ? text.slice(cut ? cut[0].length : text.length) : text;
  return (
    <div className="rounded bg-[#FBF8F2] p-5 text-[#0A1433] shadow-[0_16px_30px_-16px_rgba(0,0,0,.55)] [overflow-wrap:anywhere] sm:p-6">
      {lead && <div className="text-[20px] font-semibold leading-[1.3] tracking-[-.02em]"><Rich text={lead} /></div>}
      {rest && <div className={`text-[16px] leading-[1.6] text-[#3E434F] ${lead ? 'mt-2.5' : ''}`}><Rich text={rest} /></div>}
      {streaming && <span className="chat-caret" aria-hidden="true" />}
      {children}
    </div>
  );
}

const iconBtn = 'grid h-11 w-11 flex-none place-items-center rounded-md text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white';


const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B43F0]';
const btnSolid = `inline-flex min-h-[48px] items-center rounded-md bg-[#0A1433] px-5 text-[16px] font-semibold text-white transition-colors hover:bg-[#1B2E5E] ${focusRing}`;
const btnLink = `inline-flex min-h-[48px] items-center text-[16px] font-semibold text-[#0A1433] underline decoration-1 underline-offset-[6px] hover:decoration-2 ${focusRing}`;

function ActionBtn({ a, primary, sent, onQuote, mail }: { a: Action; primary: boolean; sent: boolean; onQuote: () => void; mail: string }) {
  const cls = primary ? btnSolid : btnLink;
  if (a.type === 'quote') return sent ? <span className="inline-flex min-h-[48px] items-center text-[16px] font-semibold text-[#0A208C]">Request sent</span> : <button type="button" className={cls} onClick={onQuote}>Request a quote</button>;
  if (a.type === 'studio') return <a className={cls} href="/studio">Design online</a>;
  if (a.type === 'page' && a.href) return <a className={cls} href={a.href}>{a.label}</a>;
  if (a.type === 'email') return <a className={cls} href={mail}>Email our team</a>;
  return null;
}

function LeadForm({ session, onDone, onCancel }: { session: string; onDone: () => void; onCancel: () => void }) {
  const [name, setName] = useState(''), [contact, setContact] = useState(''), [note, setNote] = useState(''), [hp, setHp] = useState('');
  const [err, setErr] = useState(''), [sending, setSending] = useState(false);
  const field = 'w-full rounded-md border border-[#B9B5AB] bg-white px-3.5 py-3 text-[16px] outline-none placeholder:text-[#8A90A6] focus:border-[#2B43F0] focus:ring-2 focus:ring-[#2B43F0]/20 ';
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); setSending(true);
    try {
      const r = await fetch('/api/chat/lead', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ session, name, contact, note, website: hp }) });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (r.ok && j.ok) onDone(); else setErr(j.error || 'Could not send. Please try again.');
    } catch { setErr('Could not send. Please check your connection.'); } finally { setSending(false); }
  };
  return (
    <form onSubmit={submit} className="mt-5 border-t border-[#DDD5C6] pt-4">
      <p className="mb-3 text-[16px] font-semibold">Request a quote</p>
      <div className="grid gap-2">
        <label className="sr-only" htmlFor="apc-name">Your name</label>
        <input id="apc-name" className={field} placeholder="Your name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} required maxLength={120} />
        <label className="sr-only" htmlFor="apc-contact">Email address</label>
        <input id="apc-contact" className={field} type="email" placeholder="Email address" autoComplete="email" value={contact} onChange={e => setContact(e.target.value)} required maxLength={200} />
        <label className="sr-only" htmlFor="apc-note">Anything else (optional)</label>
        <input id="apc-note" className={field} placeholder="Size, quantity, country (optional)" value={note} onChange={e => setNote(e.target.value)} maxLength={1500} />
        <input tabIndex={-1} aria-hidden="true" autoComplete="off" className="hidden" value={hp} onChange={e => setHp(e.target.value)} name="website" />
        {err && <p className="text-[12.5px] text-red-700" role="alert">{err}</p>}
        <button type="submit" disabled={sending} className={`${btnSolid} justify-center disabled:opacity-60`}>{sending ? 'Sending' : 'Send request'}</button>
        <div className="flex items-center justify-between gap-2">
          <p className="text-[13px] leading-snug text-[#555A68]">This conversation is attached, so we won’t ask twice.</p>
          <button type="button" onClick={onCancel} className="shrink-0 text-[14px] font-semibold text-[#555A68] underline underline-offset-2 hover:text-[#10142E]">Cancel</button>
        </div>
      </div>
    </form>
  );
}
