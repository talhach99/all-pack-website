import Link from 'next/link';
import { Fragment } from 'react';

/** Policy pages (owner, 21 Dec 2026): navy banner, then one long numbered column like getservices.ai/privacy; each policy is its own page, with pill links to the others in the banner. Text comes from Page text → Policy pages. */
export const POLICIES = [
  { key: 'privacy', label: 'Privacy', name: 'Privacy policy', href: '/privacy' },
  { key: 'terms', label: 'Terms', name: 'Terms of service', href: '/terms' },
  { key: 'shipping', label: 'Shipping', name: 'Shipping policy', href: '/shipping' },
  { key: 'returns', label: 'Returns and refunds', name: 'Returns and refunds', href: '/returns' },
] as const;
export type PolicyKey = (typeof POLICIES)[number]['key'];

const fill = (s: string, v: Record<string, string>) => s.replace(/\{(email|address|name)\}/g, (_, k: string) => v[k] ?? '');

/** **bold** and [text](/link) inside a line. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).filter(Boolean);
  return <>{parts.map((p, i) => {
    const b = p.match(/^\*\*([^*]+)\*\*$/);
    if (b) return <strong key={i} className="font-bold text-[#0B0D12]">{b[1]}</strong>;
    const l = p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (l) return /^(https?:|mailto:)/.test(l[2])
      ? <a key={i} href={l[2]} className="ap-ul font-semibold text-[#0A208C]" target={l[2].startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">{l[1]}</a>
      : <Link key={i} href={l[2]} className="ap-ul font-semibold text-[#0A208C]">{l[1]}</Link>;
    return <Fragment key={i}>{p}</Fragment>;
  })}</>;
}

type Block = { h: string; items: ({ p: string } | { ul: string[] })[] };
function parse(body: string): Block[] {
  const blocks: Block[] = [];
  let cur: Block = { h: '', items: [] };
  const lines = body.replace(/\r/g, '').split('\n');
  let para: string[] = [];
  const flush = () => { if (para.length) { cur.items.push({ p: para.join(' ') }); para = []; } };
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith('## ')) { flush(); if (cur.h || cur.items.length) blocks.push(cur); cur = { h: line.slice(3).trim(), items: [] }; continue; }
    if (line.startsWith('- ')) { flush(); const last = cur.items[cur.items.length - 1]; if (last && 'ul' in last) last.ul.push(line.slice(2)); else cur.items.push({ ul: [line.slice(2)] }); continue; }
    if (!line) { flush(); continue; }
    para.push(line);
  }
  flush(); if (cur.h || cur.items.length) blocks.push(cur);
  return blocks;
}

export function PolicyPage({ current, copy, company }: { current: PolicyKey; copy: Record<string, string>; company: { name: string; email: string } }) {
  const v = { email: company.email, name: company.name, address: copy['legal.address'] ?? '' };
  const title = copy[`legal.${current}.title`];
  const intro = fill(copy[`legal.${current}.intro`] ?? '', v);
  const blocks = parse(fill(copy[`legal.${current}.body`] ?? '', v));
  let n = 0;
  return (
    <main className="ap">
      <section className="bg-[#0A1433] px-5 pb-14 pt-12 text-white sm:pb-20 sm:pt-16">
        <div className="mx-auto max-w-[800px]">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[14px] text-[#AEB8D6]">
            <Link href="/" className="ap-ul">Home</Link><span aria-hidden="true">/</span><span aria-current="page" className="text-white">{title}</span>
          </nav>
          <h1 className="mt-5 text-[38px] leading-[1.05] tracking-[-.03em] !text-white sm:text-[52px]">{title}</h1>
          {copy['legal.updated'] && <p className="mt-3 text-[15px] text-[#B9C2DD]">Last updated: {copy['legal.updated']}</p>}
          <nav aria-label="Policies" className="mt-7 flex flex-wrap gap-2">
            {POLICIES.map(p => (
              <Link key={p.key} href={p.href} aria-current={p.key === current ? 'page' : undefined}
                className={`rounded-full border px-4 py-2 text-[14px] font-bold transition ${p.key === current ? 'border-white bg-white text-[#0A1433]' : 'border-white/30 text-white hover:border-white'}`}>{p.label}</Link>
            ))}
          </nav>
        </div>
      </section>
      <article className="px-5 pb-20 pt-12 sm:pb-28 sm:pt-14">
        <div className="mx-auto max-w-[800px] text-[16.5px] leading-[1.75] text-[#2E3340]">
          {intro && <p className="mb-4 text-[18px] leading-[1.7] text-[#1C2030]"><Inline text={intro} /></p>}
          {blocks.map((b, bi) => {
            const id = b.h ? `s${++n}` : undefined;
            return (
              <section key={bi} id={id} className="scroll-mt-28">
                {b.h && <h2 className="mb-3 mt-11 text-[22px] leading-[1.25] tracking-[-.015em] text-[#0B0D12] sm:text-[24px]">{n}. {b.h}</h2>}
                {b.items.map((it, i) => 'p' in it
                  ? <p key={i} className="mt-3"><Inline text={it.p} /></p>
                  : <ul key={i} className="mt-3 flex flex-col gap-2 pl-5 [list-style:disc] marker:text-[#0A208C]">{it.ul.map((x, j) => <li key={j} className="pl-1"><Inline text={x} /></li>)}</ul>)}
              </section>
            );
          })}
          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-[#0A1433] px-7 py-6 text-white sm:px-9">
            <div><p className="text-[17px] font-bold">Questions about this policy?</p><p className="mt-1 text-[15px] text-[#B9C2DD]">Email <a href={`mailto:${company.email}`} className="ap-ul font-semibold text-white [overflow-wrap:anywhere]">{company.email}</a> or message us on WhatsApp.</p></div>
            <Link href="/contact" className="ap-btn ap-white">Contact us</Link>
          </div>
        </div>
      </article>
    </main>
  );
}
