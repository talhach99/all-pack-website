'use client';
/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { rs } from '@/lib/img';

export type BlogCard = { slug: string; title: string; category: string; excerpt: string; img: string; alt: string; date: string; minutes: number };

const dateText = (d: string) => { const t = new Date(d); return Number.isNaN(t.getTime()) ? '' : t.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); };

/** Blog list (owner, 21 Dec 2026, laid out like imlaak.com/blog in the ALL PACK theme): topic tabs, then equal bordered cards, three per row: photo, date, title, text, Read (owner, 30 Dec 2026). */
export function BlogList({ posts, labels }: { posts: BlogCard[]; labels: { topics: string; latest: string; read: string } }) {
  const topics = useMemo(() => [...new Set(posts.map(p => p.category).filter(Boolean))], [posts]);
  const [topic, setTopic] = useState('');
  const shown = topic ? posts.filter(p => p.category === topic) : posts;
  const tab = (label: string, value: string) => (
    <button key={label} type="button" role="tab" aria-selected={topic === value} onClick={() => setTopic(value)}
      className={`shrink-0 border-b-2 pb-2.5 text-[15px] font-semibold transition-colors ${topic === value ? 'border-[#0A208C] text-[#0A208C]' : 'border-transparent text-[#4A4D55] hover:text-[#0B0D12]'}`}>{label}</button>
  );
  return (
    <>
      <div className="border-b border-[#E8E6E1] py-6">
        <p className="text-[14px] font-semibold text-[#8A93A8]">{labels.topics}</p>
        <div role="tablist" aria-label={labels.topics} className="-mx-5 mt-4 flex gap-7 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {tab('All guides', '')}
          {topics.map(t => tab(t, t))}
        </div>
      </div>
      <h2 className="mb-7 mt-12 text-[26px] sm:text-[30px]">{labels.latest}</h2>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-9 lg:gap-y-10 xl:gap-x-11">
        {shown.map((p, i) => (
          <li key={p.slug} data-mv-up="">
            <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col border border-[#DEDBD4] bg-white transition-colors hover:border-[#0A1433] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2B43F0]">
              <span className="block aspect-[3/2] overflow-hidden bg-[#F2F0EC]"><img {...rs(p.img, '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 400px')} alt={p.alt} width={960} height={640} loading={i < 3 ? 'eager' : 'lazy'} decoding="async" className="h-full w-full object-cover object-[50%_75%] transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" /></span>
              <span className="flex flex-1 flex-col p-5 pb-6 sm:p-6 sm:pb-7">
                <time dateTime={p.date} className="text-[14px] font-semibold text-[#0A208C]">{dateText(p.date)}</time>
                <h3 className="mt-2 text-[21px] leading-[1.25] lg:text-[22px]">{p.title}</h3>
                <span className="mt-3.5 block flex-1 text-[16px] leading-[1.65] text-[#3E434F]">{p.excerpt}</span>
                <span className="mt-6 inline-flex items-center gap-1.5 text-[16px] font-semibold text-[#0B0D12]">{labels.read} <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
