'use client';
/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { rs } from '@/lib/img';

export type BlogCard = { slug: string; title: string; category: string; excerpt: string; img: string; alt: string; date: string; minutes: number };

const dateText = (d: string) => { const t = new Date(d); return Number.isNaN(t.getTime()) ? '' : t.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); };

/** Blog list (owner, 21 Dec 2026, laid out like imlaak.com/blog in the ALL PACK theme): topic tabs, the latest guide large, then a three-column grid. */
export function BlogList({ posts, labels }: { posts: BlogCard[]; labels: { topics: string; latest: string; read: string } }) {
  const topics = useMemo(() => [...new Set(posts.map(p => p.category).filter(Boolean))], [posts]);
  const [topic, setTopic] = useState('');
  const shown = topic ? posts.filter(p => p.category === topic) : posts;
  const [first, ...rest] = shown;
  const tab = (label: string, value: string) => (
    <button key={label} type="button" role="tab" aria-selected={topic === value} onClick={() => setTopic(value)}
      className={`shrink-0 border-b-2 pb-2.5 text-[15px] font-semibold transition-colors ${topic === value ? 'border-[#0A208C] text-[#0A208C]' : 'border-transparent text-[#4A4D55] hover:text-[#0B0D12]'}`}>{label}</button>
  );
  const meta = (p: BlogCard) => <p className="text-[13px] font-semibold text-[#8A93A8]">{dateText(p.date)}{p.minutes ? ` · ${p.minutes} min read` : ''}</p>;
  const more = <span className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-[.08em] text-[#0A208C] underline decoration-[1.5px] underline-offset-[6px]">{labels.read} <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" /></span>;
  return (
    <>
      <div className="mt-10 border-y border-[#E8E6E1] py-6">
        <p className="text-[12px] font-bold uppercase tracking-[.14em] text-[#8A93A8]">{labels.topics}</p>
        <div role="tablist" aria-label={labels.topics} className="-mx-5 mt-4 flex gap-7 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {tab('All guides', '')}
          {topics.map(t => tab(t, t))}
        </div>
      </div>
      <h2 className="mb-7 mt-12 text-[26px] sm:text-[30px]">{labels.latest}</h2>
      {first && (
        <Link href={`/blog/${first.slug}`} className="group grid overflow-hidden rounded-[24px] bg-[#F7F7F5] lg:grid-cols-[1.25fr_1fr]">
          <div className="relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:min-h-[420px]">
            <img {...rs(first.img, '(max-width: 1024px) 100vw, 680px')} alt={first.alt} width={960} height={720} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
          </div>
          <div className="flex flex-col justify-center gap-4 p-7 sm:p-12">
            <span className="self-start rounded-full bg-white px-3 py-1.5 text-[12px] font-bold text-[#0A208C]">{first.category}</span>
            <h3 className="text-[26px] leading-[1.15] sm:text-[34px]">{first.title}</h3>
            <p className="text-[16px] leading-[1.65] text-[#5C6272]">{first.excerpt}</p>
            <div className="mt-2 flex flex-col gap-5">{more}{meta(first)}</div>
          </div>
        </Link>
      )}
      {rest.length > 0 && (
        <div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map(p => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="group flex flex-col">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] bg-[#F7F7F5]">
                <img {...rs(p.img, '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px')} alt={p.alt} width={960} height={600} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              </div>
              <span className="mt-5 self-start rounded-full bg-[#EEF1FF] px-3 py-1 text-[12px] font-bold text-[#0A208C]">{p.category}</span>
              <h3 className="mt-3 text-[20px] leading-[1.25] group-hover:text-[#0A208C]">{p.title}</h3>
              <p className="mt-3 flex-1 text-[15px] leading-[1.65] text-[#5C6272]">{p.excerpt}</p>
              <div className="mt-6 flex flex-col gap-4">{more}{meta(p)}</div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
