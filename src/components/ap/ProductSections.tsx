'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { rs } from '@/lib/img';
import type { CatalogItem } from '@/data/home';

type Section = { id: string; title: string; desc: string; group: string; color?: string; items: CatalogItem[] };
const ask = (name: string) => `/contact?product=${encodeURIComponent(name)}`;

/**
 * Products page body: category tabs that stay in view, then one section per category (title on the left, photos on the right;
 * a swipeable row on phones). Each group has its own color behind the photos. Every section stays in the page, so links such as /products#rigid always work.
 */
export function ProductSections({ sections }: { sections: Section[] }) {
  const groups = [...new Set(sections.map(s => s.group))];
  const [tab, setTab] = useState('');
  // A link to a section (menu, footer, search) shows all products first, then goes to it.
  useEffect(() => {
    const go = (id: string) => { if (!id) return; setTab(''); requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView()); };
    const onHash = () => go(location.hash.slice(1));
    // The same link clicked twice does not change the address, so links on this page are followed on click as well.
    const onClick = (e: MouseEvent) => { const a = (e.target as Element | null)?.closest?.('a[href^="#"]'); if (a) go(a.getAttribute('href')!.slice(1)); };
    window.addEventListener('hashchange', onHash); document.addEventListener('click', onClick);
    return () => { window.removeEventListener('hashchange', onHash); document.removeEventListener('click', onClick); };
  }, []);
  const pick = (g: string) => {
    setTab(g);
    const bar = document.getElementById('product-tabs');
    if (bar && bar.getBoundingClientRect().top < 82) requestAnimationFrame(() => { const top = document.getElementById('product-list')!.getBoundingClientRect().top + window.scrollY - 150; window.scrollTo({ top }); });
  };
  return (
    <>
      <div id="product-tabs" className="sticky top-16 z-20 -mx-5 border-b border-[#DEDBD4] bg-white lg:top-20 lg:mx-0">
        <div role="group" aria-label="Show products by type" className="ap-swipe flex gap-7 overflow-x-auto px-5 lg:gap-8 lg:px-0">
          {['', ...groups].map(g => (
            <button key={g || 'all'} type="button" aria-pressed={tab === g} onClick={() => pick(g)}
              className={`-mb-px min-h-[52px] flex-none whitespace-nowrap border-b-2 text-[16px] transition-colors focus-visible:outline-offset-[-4px] ${tab === g ? 'border-[#0A1433] font-semibold text-[#0B0D12]' : 'border-transparent font-medium text-[#555A68] hover:text-[#0B0D12]'}`}>{g || 'All'}</button>
          ))}
        </div>
      </div>
      <div id="product-list">
        {sections.map(s => (
          <section key={s.id} id={s.id} aria-labelledby={`h-${s.id}`} className={`scroll-mt-0 border-b border-[#DEDBD4] py-12 last:border-b-0 last:pb-0 lg:scroll-mt-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:gap-10 lg:py-20 ${tab && s.group !== tab ? 'hidden' : 'lg:grid'}`}>
            <div>
              <h2 id={`h-${s.id}`} className="text-[28px] leading-[1.15] lg:text-[32px]">{s.title}</h2>
              <p className="mt-2.5 max-w-[420px] text-[16px] leading-[1.6] text-[#555A68]">{s.desc}</p>
              <Link href={ask(s.title)} className="ap-tlink mt-2 !hidden lg:!inline-flex">Get a quote</Link>
            </div>
            <ul className={`ap-swipe -mx-5 mt-6 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 scroll-px-5 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 sm:overflow-visible sm:px-0 lg:mt-0 lg:grid-cols-3`}>
              {s.items.map(it => (
                <li key={it.name} className={`flex-none snap-start sm:w-auto ${s.items.length === 1 ? 'w-full' : 'w-[78%]'}`}>
                  <Link href={ask(it.name)} aria-label={`${it.name}: get a quote`} className="ap-tile block">
                    <span className="mv-fill block aspect-[4/3] overflow-hidden" style={{ ['--c' as string]: s.color || '#F2F0EC' }}><img {...rs(it.src, '(max-width: 640px) 78vw, (max-width: 1024px) 48vw, 320px')} alt="" width={960} height={720} loading="lazy" decoding="async" className={`ap-tile-img h-full w-full ${it.fit === 'contain' ? 'object-contain p-4' : 'object-cover'}`} /></span>
                    <span className="mt-4 block text-[17px] font-semibold leading-[1.35] tracking-[-.01em]">{it.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
