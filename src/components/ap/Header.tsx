'use client';
/* eslint-disable @next/next/no-img-element */
/**
 * Site header (owner pick "3B", Dec 2026): clean white bar, logo left, centred menu with a small blue dot under the
 * current page, search + Design online + navy "Get a quote" on the right. Hovering (or clicking) Products opens a
 * picture menu (first six product sections + a navy feature card); Industries opens a picture list. Search opens a
 * panel that searches products, industries, guides and pages in the browser. All content comes from the admin
 * (product sections, industries, blog, and the `nav.feature.*` page-text fields).
 */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Menu, Search, X } from 'lucide-react';
import { rs } from '@/lib/img';

export const NAV = [
  { text: 'Home', href: '/' },
  { text: 'Products', href: '/products', menu: 'products' as const },
  { text: 'Industries', href: '/industries', menu: 'industries' as const },
  { text: 'How it works', href: '/how-it-works' },
  { text: 'Blog', href: '/blog' },
  { text: 'Contact', href: '/contact' },
];

export type NavCard = { title: string; text: string; href: string; img?: string };
export type SearchEntry = { title: string; href: string; kind: string; extra?: string };
export type NavFeature = { title: string; text: string; link: string; href: string; img: string };
type Props = { logo: string; products: NavCard[]; industries: NavCard[]; feature: NavFeature; search: SearchEntry[] };

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ');

export function Header({ logo, products, industries, feature, search }: Props) {
  const path = usePathname();
  const [open, setOpen] = useState(false);          // phone menu
  const [menu, setMenu] = useState<'products' | 'industries' | null>(null);
  const [finding, setFinding] = useState(false);    // search panel
  const closeT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(false); setMenu(null); setFinding(false); }, [path]);
  useEffect(() => { document.body.style.overflow = open || finding ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open, finding]);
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
  const show = useCallback((m: 'products' | 'industries' | null) => { if (closeT.current) clearTimeout(closeT.current); setMenu(m); }, []);
  const hide = useCallback(() => { if (closeT.current) clearTimeout(closeT.current); closeT.current = setTimeout(() => setMenu(null), 160); }, []);

  return (
    <>
      <header className="ap sticky top-0 z-40 border-b border-[#EDEBE6] bg-white/[.97] backdrop-blur-xl">
        <div ref={navRef} className="ap-wrap relative flex h-[74px] items-center gap-6">
          <Link href="/" aria-label="ALL PACK home" className="shrink-0"><img src={logo} alt="ALL PACK — The Packaging Experts" width={150} height={46} className="h-[34px] w-auto" /></Link>

          <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-1 lg:flex xl:gap-3" onMouseLeave={hide}>
            {NAV.map(n => {
              const on = active(n.href);
              const cls = `ap-navlink relative inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-[14.5px] font-semibold transition-colors ${on || menu === n.menu ? 'text-[#0A1433]' : 'text-[#4A4D55] hover:text-[#0A1433]'} ${on ? 'ap-nav-dot' : ''}`;
              if (!n.menu) return <Link key={n.href} href={n.href} prefetch className={cls} onMouseEnter={() => show(null)}>{n.text}</Link>;
              const m = n.menu;
              return (
                <div key={n.href} className="relative" onMouseEnter={() => show(m)}>
                  <button type="button" className={cls} aria-expanded={menu === m} aria-haspopup="true" onClick={() => setMenu(v => (v === m ? null : m))}>
                    {n.text}<ChevronDown size={15} strokeWidth={2.2} className={`opacity-60 transition-transform ${menu === m ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </nav>

          <div className="ml-auto hidden items-center gap-3 lg:flex">
            <button type="button" onClick={() => setFinding(true)} aria-label="Search the site" title="Search (press /)"
              className="grid h-10 w-10 place-items-center rounded-full border border-[#E6E3DD] text-[#0A1433] transition-colors hover:border-[#0A1433] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B43F0]">
              <Search size={17} strokeWidth={2.2} />
            </button>
            <Link href="/studio" className="hidden whitespace-nowrap px-2 text-[14.5px] font-bold text-[#0A1433] hover:text-[#2B43F0] min-[1100px]:inline">Design online</Link>
            <Link href="/contact" className="ap-btn !min-h-[42px] whitespace-nowrap !rounded-full bg-[#0A1433] !px-5 text-[14.5px] text-white hover:bg-[#16224D]">Get a quote</Link>
          </div>

          <div className="ml-auto flex items-center gap-2 lg:hidden">
            <button type="button" onClick={() => setFinding(true)} aria-label="Search the site" className="grid h-11 w-11 place-items-center rounded-full border border-[#E6E3DD] text-[#0A1433]"><Search size={19} /></button>
            <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} className="grid h-11 w-11 place-items-center rounded-full border border-[#E6E3DD]">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {/* Products: picture menu */}
          {menu === 'products' && (
            <div className="ap-mega absolute left-1/2 top-[calc(100%+10px)] hidden w-[min(940px,calc(100vw-48px))] -translate-x-1/2 lg:block" onMouseEnter={() => show('products')} onMouseLeave={hide}>
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_260px] gap-2 rounded-[22px] bg-white p-5 shadow-[0_30px_70px_-20px_rgba(10,20,51,.35)] ring-1 ring-[#0A1433]/5">
                {[0, 1].map(col => (
                  <div key={col} className="flex min-w-0 flex-col gap-1">
                    {products.filter((_, k) => k % 2 === col).map(p => (
                      <Link key={p.href} href={p.href} className="group flex min-w-0 items-center gap-4 rounded-2xl p-3 transition-colors hover:bg-[#F4F3F0]">
                        <span className="h-14 w-14 flex-none overflow-hidden rounded-xl bg-[#F4F3F0]">{p.img && <img {...rs(p.img, '112px')} alt="" width={112} height={112} loading="lazy" className="h-full w-full object-cover" />}</span>
                        <span className="min-w-0"><b className="block text-[14.5px] font-bold text-[#0A1433]">{p.title}</b><span className="block truncate text-[12.5px] text-[#6A6D76]">{p.text}</span></span>
                      </Link>
                    ))}
                  </div>
                ))}
                <Link href={feature.href} className="group relative row-span-1 flex min-h-[250px] flex-col justify-end overflow-hidden rounded-2xl bg-[#0A1433] p-5 text-white">
                  {feature.img && <img {...rs(feature.img, '540px')} alt="" width={540} height={500} loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105" />}
                  <span className="ap-mega-shade absolute inset-0" aria-hidden="true" />
                  <span className="relative text-[17px] font-bold leading-snug">{feature.title}</span>
                  <span className="relative mt-1.5 text-[13px] leading-relaxed text-[#C3CAE0]">{feature.text}</span>
                  <span className="relative mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#22C3EE]">{feature.link}<ArrowRight size={15} /></span>
                </Link>
                <Link href="/products" className="col-span-2 mt-1 inline-flex items-center gap-1.5 justify-self-start rounded-full px-3 py-2 text-[13.5px] font-bold text-[#2B43F0] hover:bg-[#F2F4FE]">See all products<ArrowRight size={15} /></Link>
              </div>
            </div>
          )}

          {/* Industries: picture list */}
          {menu === 'industries' && (
            <div className="ap-mega absolute left-1/2 top-[calc(100%+10px)] hidden w-[min(640px,calc(100vw-48px))] -translate-x-1/2 lg:block" onMouseEnter={() => show('industries')} onMouseLeave={hide}>
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-1 rounded-[22px] bg-white p-4 shadow-[0_30px_70px_-20px_rgba(10,20,51,.35)] ring-1 ring-[#0A1433]/5">
                {industries.map(p => (
                  <Link key={p.href} href={p.href} className="flex min-w-0 items-center gap-3.5 rounded-2xl p-2.5 transition-colors hover:bg-[#F4F3F0]">
                    <span className="h-12 w-12 flex-none overflow-hidden rounded-xl bg-[#F4F3F0]">{p.img && <img {...rs(p.img, '112px')} alt="" width={96} height={96} loading="lazy" className="h-full w-full object-cover" />}</span>
                    <span className="min-w-0"><b className="block text-[14px] font-bold text-[#0A1433]">{p.title}</b><span className="block truncate text-[12.5px] text-[#6A6D76]">{p.text}</span></span>
                  </Link>
                ))}
                <Link href="/industries" className="col-span-2 mt-1 inline-flex items-center gap-1.5 justify-self-start rounded-full px-3 py-2 text-[13.5px] font-bold text-[#2B43F0] hover:bg-[#F2F4FE]">All industries<ArrowRight size={15} /></Link>
              </div>
            </div>
          )}
        </div>

        {open && (
          <nav id="mobile-nav" aria-label="Mobile" className="max-h-[calc(100dvh-74px)] overflow-y-auto border-t border-[#EDEBE6] bg-white px-5 pb-8 pt-4 lg:hidden">
            <ul className="grid gap-1">
              {[...NAV.slice(0, 5), { text: 'About', href: '/about' }, { text: 'Contact', href: '/contact' }].map(n => (
                <li key={n.href}><Link href={n.href} className={`block rounded-xl px-3 py-3 text-[17px] font-semibold hover:bg-[#F4F3F0] ${active(n.href) ? 'text-[#2B43F0]' : ''}`}>{n.text}</Link></li>
              ))}
            </ul>
            {products.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {products.map(p => (
                  <Link key={p.href} href={p.href} className="flex items-center gap-2.5 rounded-xl border border-[#EDEBE6] p-2 text-[13px] font-semibold text-[#0A1433]">
                    <span className="h-9 w-9 flex-none overflow-hidden rounded-lg bg-[#F4F3F0]">{p.img && <img {...rs(p.img, '112px')} alt="" width={72} height={72} loading="lazy" className="h-full w-full object-cover" />}</span>
                    <span className="leading-tight">{p.title}</span>
                  </Link>
                ))}
              </div>
            )}
            <Link href="/studio" className="ap-btn mt-4 w-full border border-[#DCD9D2] bg-white">Design online</Link>
            <Link href="/contact" className="ap-btn mt-3 w-full bg-[#0A1433] text-white">Get a quote</Link>
          </nav>
        )}
      </header>
      {finding && <SearchPanel entries={search} quick={products} onClose={() => setFinding(false)} />}
    </>
  );
}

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
      <div style={{ ["--tx" as string]: "0" }} className="ap-mega h-fit w-full max-w-[640px] overflow-hidden rounded-[22px] bg-white shadow-[0_40px_90px_-20px_rgba(10,20,51,.5)]">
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
              <p className="mb-2 px-1 text-[12px] font-bold uppercase tracking-[.12em] text-[#8C8F97]">Popular</p>
              <div className="flex flex-wrap gap-2">
                {quick.map(p => <Link key={p.href} href={p.href} onClick={onClose} className="rounded-full border border-[#E6E3DD] px-3.5 py-2 text-[13.5px] font-semibold text-[#0A1433] hover:border-[#0A1433]">{p.title}</Link>)}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="p-5 text-[14.5px] text-[#4A4D55]">No matches for “{q.trim()}”. <Link href="/contact" onClick={onClose} className="font-bold text-[#2B43F0]">Ask us for a quote</Link> and we will make it for you.</div>
          ) : (
            <ul>
              {results.map((r, k) => (
                <li key={r.href + r.title}>
                  <Link href={r.href} onClick={onClose} onMouseEnter={() => setSel(k)} className={`flex items-center justify-between gap-4 rounded-xl px-4 py-3 ${k === sel ? 'bg-[#F4F3F0]' : ''}`}>
                    <span className="min-w-0"><b className="block truncate text-[15px] font-semibold text-[#0A1433]">{r.title}</b>{r.extra && <span className="block truncate text-[12.5px] text-[#6A6D76]">{r.extra}</span>}</span>
                    <span className="flex-none rounded-full bg-[#F4F3F0] px-2.5 py-1 text-[11.5px] font-bold text-[#4A4D55]">{r.kind}</span>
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
