'use client';
/* eslint-disable @next/next/no-img-element */
/**
 * Site header (owner pick "Best of all", 30 Dec 2026): white bar 80 px high (64 on phones), logo without the tagline, menu with a
 * navy line under the current page, search + Design online + navy "Get a quote" on the right. The phone menu is a full-height list. Hovering (or clicking) Products opens a
 * picture menu (first six product sections + a navy feature card); Enterprise (21 Dec 2026) replaced Industries. Search opens a
 * panel that searches products, industries, guides and pages in the browser. All content comes from the admin
 * (product sections, industries, blog, and the `nav.feature.*` page-text fields).
 */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import { rs } from '@/lib/img';

export const NAV = [
  { text: 'Home', href: '/' },
  { text: 'Products', href: '/products', menu: 'products' as const },
  { text: 'Enterprise', href: '/enterprise' },
  { text: 'How it works', href: '/how-it-works' },
  { text: 'Blog', href: '/blog' },
  { text: 'Contact', href: '/contact' },
];

export type NavCard = { title: string; text: string; href: string; img?: string };
export type SearchEntry = { title: string; href: string; kind: string; extra?: string };
export type NavFeature = { title: string; text: string; link: string; href: string; img: string };
type Props = { logo: string; products: NavCard[]; feature: NavFeature; search: SearchEntry[] };

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ');

export function Header({ logo, products, feature, search }: Props) {
  const path = usePathname();
  const [open, setOpen] = useState(false);          // phone menu
  const [menu, setMenu] = useState<'products' | null>(null);
  const [finding, setFinding] = useState(false);    // search panel
  const closeT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(false); setMenu(null); setFinding(false); }, [path]);
  useEffect(() => { document.body.style.overflow = open || finding ? 'hidden' : ''; document.documentElement.classList.toggle('menu-open', open); return () => { document.body.style.overflow = ''; document.documentElement.classList.remove('menu-open'); }; }, [open, finding]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenu(null); setFinding(false); }
      if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && !/input|textarea/i.test((e.target as HTMLElement)?.tagName ?? '')) { e.preventDefault(); setFinding(true); }
    };
    const onDown = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setMenu(null); };
    window.addEventListener('keydown', onKey); document.addEventListener('mousedown', onDown);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown); };
  }, []);

  const active = (href: string) => href === '/' ? path === '/' : (path === href || path.startsWith(href + '/'));
  const show = useCallback((m: 'products' | null) => { if (closeT.current) clearTimeout(closeT.current); closeT.current = setTimeout(() => setMenu(m), m ? 180 : 0); }, []);
  const hide = useCallback(() => { if (closeT.current) clearTimeout(closeT.current); closeT.current = setTimeout(() => setMenu(null), 160); }, []);

  return (
    <>
      <header className="ap sticky top-0 z-40 border-b border-[#DEDBD4] bg-white">
        <div ref={navRef} className="ap-wrap relative flex h-16 items-center gap-6 lg:h-20">
          <Link href="/" aria-label="ALL PACK home" className="shrink-0"><img src={logo} alt="ALL PACK" width={440} height={97} className="h-auto w-[112px] lg:w-[128px]" /></Link>

          <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-6 lg:flex xl:gap-8" onMouseLeave={hide}>
            {NAV.map(n => {
              const on = active(n.href);
              const cls = `relative inline-flex h-20 items-center gap-1 whitespace-nowrap text-[15px] text-[#0B0D12] transition-colors hover:text-[#0A208C] ${on ? 'ap-nav-dot font-semibold' : 'font-medium'}`;
              if (!n.menu) return <Link key={n.href} href={n.href} prefetch className={cls} onMouseEnter={() => show(null)}>{n.text}</Link>;
              const m = n.menu;
              return (
                <div key={n.href} className="relative" onMouseEnter={() => show(m)}>
                  {/* A click opens the page straight away (owner, 30 Dec 2026); the menu is only a hover shortcut, or the down arrow on a keyboard. */}
                  <Link href={n.href} prefetch className={cls} aria-expanded={menu === m} aria-haspopup="true" onClick={() => { if (closeT.current) clearTimeout(closeT.current); setMenu(null); }} onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); setMenu(m); } }}>
                    {n.text}<ChevronDown size={15} strokeWidth={2.2} className={`opacity-60 transition-transform ${menu === m ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </Link>
                </div>
              );
            })}
          </nav>

          <div className="ml-auto hidden items-center gap-5 lg:flex">
            <button type="button" onClick={() => setFinding(true)} aria-label="Search the site" title="Search (press /)"
              className="grid h-10 w-10 place-items-center text-[#0B0D12] transition-colors hover:text-[#0A208C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B43F0]">
              <Search size={20} strokeWidth={1.8} />
            </button>
            <Link href="/studio" className="hidden whitespace-nowrap text-[15px] font-medium text-[#0B0D12] hover:text-[#0A208C] min-[1160px]:inline">Design online</Link>
            <Link href="/contact" className="ap-btn ap-blue !min-h-[44px] !px-5">Get a quote</Link>
          </div>

          <div className="-mr-2.5 ml-auto flex items-center lg:hidden">
            <button type="button" onClick={() => setFinding(true)} aria-label="Search the site" className="grid h-12 w-12 place-items-center text-[#0B0D12]"><Search size={22} strokeWidth={1.8} /></button>
            <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} className="grid h-12 w-12 place-items-center text-[#0B0D12]">
              {open ? <X size={24} strokeWidth={1.8} /> : <Bars />}
            </button>
          </div>

          {/* Products: picture menu */}
          {menu === 'products' && (
            <div className="ap-mega absolute left-1/2 top-full hidden w-[min(940px,calc(100vw-48px))] -translate-x-1/2 lg:block" onMouseEnter={() => show('products')} onMouseLeave={hide}>
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_260px] gap-2 rounded-b-lg bg-white p-5 shadow-[0_30px_60px_-30px_rgba(10,20,51,.35)] ring-1 ring-[#0A1433]/10">
                {[0, 1].map(col => (
                  <div key={col} className="flex min-w-0 flex-col gap-1">
                    {products.filter((_, k) => k % 2 === col).map(p => (
                      <Link key={p.href} href={p.href} className="group flex min-w-0 items-center gap-4 rounded-md p-3 transition-colors hover:bg-[#F2F0EC]">
                        <span className="h-14 w-14 flex-none overflow-hidden rounded bg-[#F2F0EC]">{p.img && <img {...rs(p.img, '112px')} alt="" width={112} height={112} loading="lazy" className="h-full w-full object-cover" />}</span>
                        <span className="min-w-0"><b className="block text-[14.5px] font-bold text-[#0A1433]">{p.title}</b><span className="block truncate text-[12.5px] text-[#6A6D76]">{p.text}</span></span>
                      </Link>
                    ))}
                  </div>
                ))}
                <Link href={feature.href} className="group relative row-span-1 flex min-h-[250px] flex-col justify-end overflow-hidden rounded-md bg-[#0A1433] p-5 text-white">
                  {feature.img && <img {...rs(feature.img, '540px')} alt="" width={540} height={500} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105" />}
                  <span className="ap-mega-shade absolute inset-0" aria-hidden="true" />
                  <span className="relative text-[17px] font-bold leading-snug">{feature.title}</span>
                  <span className="relative mt-1.5 text-[13px] leading-relaxed text-[#C3CAE0]">{feature.text}</span>
                  <span className="relative mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-white underline underline-offset-4">{feature.link}<ArrowRight size={15} /></span>
                </Link>
                <Link href="/products" className="col-span-2 mt-1 inline-flex items-center gap-1.5 justify-self-start px-3 py-2 text-[14px] font-semibold text-[#0B0D12] underline underline-offset-4">See all products<ArrowRight size={15} /></Link>
              </div>
            </div>
          )}
        </div>

        {/* Phone menu: full height, large rows, both buttons always in reach at the bottom */}
        {open && (
          <nav id="mobile-nav" aria-label="Mobile" className="ap-sheet absolute inset-x-0 top-full flex h-[calc(100dvh-65px)] flex-col overflow-y-auto bg-white px-5 lg:hidden">
            <ul className="flex-1 py-2">
              {[...NAV.slice(0, 5), { text: 'About', href: '/about' }, { text: 'Contact', href: '/contact' }].map(n => (
                <li key={n.href} className="border-b border-[#E8E5DF]"><Link href={n.href} aria-current={active(n.href) ? 'page' : undefined} className={`flex min-h-[60px] items-center justify-between text-[22px] tracking-[-.015em] ${active(n.href) ? 'font-semibold text-[#0A208C]' : 'font-medium text-[#0B0D12]'}`}>{n.text}<ChevronRight size={20} strokeWidth={1.6} className="text-[#8C8A84]" aria-hidden="true" /></Link></li>
              ))}
            </ul>
            <div className="sticky bottom-0 grid grid-cols-2 gap-3 bg-white pb-[max(20px,env(safe-area-inset-bottom))] pt-4">
              <Link href="/studio" className="ap-btn ap-btn-lg ap-ghost !px-3">Design online</Link>
              <Link href="/contact" className="ap-btn ap-btn-lg ap-blue !px-3">Get a quote</Link>
            </div>
          </nav>
        )}
      </header>
      {finding && <SearchPanel entries={search} quick={products} onClose={() => setFinding(false)} />}
    </>
  );
}

/** Two-line menu icon, as in the approved sample. */
const Bars = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M3 8h18M3 16h18" /></svg>;

/** Full-screen search: instant results from the site's own content (no server call). */
function SearchPanel({ entries, quick, onClose }: { entries: SearchEntry[]; quick: NavCard[]; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  const results = useMemo(() => {
    const words = norm(q).split(' ').filter(w => w.length > 1);
    if (!words.length) return [];
    return entries
      .map(e => {
        const t = norm(e.title), x = norm(`${e.kind} ${e.extra ?? ''}`);
        let score = 0;
        for (const w of words) { if (t.includes(w)) score += t.startsWith(w) ? 4 : 3; else if (x.includes(w)) score += 1; else return null; }
        return { e, score };
      })
      .filter((r): r is { e: SearchEntry; score: number } => !!r)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map(r => r.e);
  }, [q, entries]);
  useEffect(() => { setSel(0); }, [q]);
  const go = (href: string) => { window.location.href = href; };
  return (
    <div className="fixed inset-0 z-[70] flex justify-center bg-[#0A1433]/40 px-4 pt-[10vh] backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Search" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ ["--tx" as string]: "0" }} className="ap-mega h-fit w-full max-w-[640px] overflow-hidden rounded-lg bg-white shadow-[0_40px_90px_-20px_rgba(10,20,51,.5)]">
        <div className="flex items-center gap-3 border-b border-[#EDEBE6] px-5">
          <Search size={19} className="text-[#6A6D76]" aria-hidden="true" />
          <input ref={input} value={q} onChange={e => setQ(e.target.value)} placeholder="Search boxes, pouches, labels, industries…" aria-label="Search the site"
            onKeyDown={e => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(s + 1, results.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(s - 1, 0)); }
              if (e.key === 'Enter' && results[sel]) go(results[sel].href);
            }}
            className="h-16 flex-1 bg-transparent text-[16px] text-[#0A1433] outline-none placeholder:text-[#8C8F97]" />
          <button type="button" onClick={onClose} aria-label="Close search" className="grid h-9 w-9 place-items-center rounded-full text-[#6A6D76] hover:bg-[#F4F3F0]"><X size={18} /></button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {q.trim().length < 2 ? (
            <div className="p-3">
              <p className="mb-3 px-1 text-[14px] font-semibold text-[#555A68]">Products</p>
              <div className="flex flex-wrap gap-2">
                {quick.map(p => <Link key={p.href} href={p.href} onClick={onClose} className="rounded-md border border-[#DEDBD4] px-3.5 py-2.5 text-[14px] font-semibold text-[#0A1433] hover:border-[#0A1433]">{p.title}</Link>)}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="p-5 text-[14.5px] text-[#4A4D55]">No matches for “{q.trim()}”. <Link href="/contact" onClick={onClose} className="font-bold text-[#2B43F0]">Ask us for a quote</Link> and we will make it for you.</div>
          ) : (
            <ul>
              {results.map((r, k) => (
                <li key={r.href + r.title}>
                  <Link href={r.href} onClick={onClose} onMouseEnter={() => setSel(k)} className={`flex items-center justify-between gap-4 rounded-md px-4 py-3 ${k === sel ? 'bg-[#F4F3F0]' : ''}`}>
                    <span className="min-w-0"><b className="block truncate text-[15px] font-semibold text-[#0A1433]">{r.title}</b>{r.extra && <span className="block truncate text-[12.5px] text-[#6A6D76]">{r.extra}</span>}</span>
                    <span className="flex-none text-[13px] text-[#6A6D76]">{r.kind}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
