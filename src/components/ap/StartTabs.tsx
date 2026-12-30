'use client';
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import Link from 'next/link';
import { rs } from '@/lib/img';

export type StartTab = { tab: string; title: string; text: string; points: string[]; image: string; button: string; link: string };

/** How it works: "Pick your starting point" tabs (owner pick sample C, Dec 2026). Content from how.start.N.* in the admin. */
export function StartTabs({ tabs }: { tabs: StartTab[] }) {
  const [on, setOn] = useState(0);
  const t = tabs[on] ?? tabs[0];
  if (!t) return null;
  const ext = /^https?:/.test(t.link);
  return (
    <div>
      <div role="tablist" aria-label="Starting points" className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {tabs.map((x, i) => (
          <button key={x.tab + i} type="button" role="tab" aria-selected={i === on} onClick={() => setOn(i)}
            className={`min-h-[44px] shrink-0 rounded-md border px-5 py-2.5 text-[14px] font-semibold transition ${i === on ? 'border-[#0A1433] bg-[#0A1433] text-white' : 'border-[#D9D6CF] bg-white text-[#0B0D12] hover:border-[#0A1433]'}`}>
            {x.tab}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="mt-5 grid overflow-hidden rounded-lg border border-[#E8E6E1] bg-white lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col p-7 sm:p-12">
          <h3 className="text-[26px] leading-[1.12] sm:text-[34px]">{t.title}</h3>
          {t.text && <p className="mt-3.5 text-[16px] leading-[1.6] text-[#5C6272]">{t.text}</p>}
          {t.points.length > 0 && (
            <ol className="mt-6">
              {t.points.map((p, i) => <li key={p + i} className="flex gap-3.5 border-t border-[#EEECE7] py-3 text-[15px] sm:text-[16px]"><span className="w-4 font-semibold text-[#0A208C]">{i + 1}</span>{p}</li>)}
            </ol>
          )}
          {t.button && t.link && (
            <div className="mt-7">
              {ext ? <a href={t.link} target="_blank" rel="noopener noreferrer" className="ap-btn ap-dark">{t.button}</a> : <Link href={t.link} className="ap-btn ap-dark">{t.button}</Link>}
            </div>
          )}
        </div>
        {t.image && (
          <div className="relative h-[260px] bg-[#F2F0EC] sm:h-[360px] lg:h-auto lg:min-h-[440px]">
            <img key={t.image} {...rs(t.image, '(max-width: 1024px) 100vw, 560px')} alt={t.title} width={960} height={720} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          </div>
        )}
      </div>
    </div>
  );
}
