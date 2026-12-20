/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { SlideRow } from '@/components/ap/SlideRow';
import { getSite, pageMeta } from '@/lib/site';
import { type CatalogItem } from '@/data/home';
import { Arrivals } from '@/components/ap/Arrivals';
import { rs } from '@/lib/img';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('products', '/products'); }

function Thumb({ item, eager }: { item: CatalogItem; eager?: boolean }) {
  if (!item.src) return null;
  const contain = item.fit === 'contain';
  return (
    <div className={`aspect-[4/3] overflow-hidden rounded-[20px] border border-[#E8E6E1] bg-white`}>
      <img {...rs(item.src, '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px')} alt={`ALL PACK ${item.name}`} width={480} height={360} loading={eager ? 'eager' : 'lazy'} className={`ap-img h-full w-full ${contain ? 'object-contain p-4' : 'object-cover'}`} />
    </div>
  );
}

export default async function ProductsPage() {
  const { catalog: ALL, newArrivals: NEW_ARRIVALS, copy: t } = await getSite();
  // Sections with no photo yet stay hidden until the owner adds one in the admin.
  const CATALOG = ALL.filter(s => s.items.some(x => x.src));
  return (
    <main className="ap ap-stone px-5 pb-20 pt-8 sm:pb-24 sm:pt-12">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-start gap-14">
        <aside className="sticky top-24 hidden max-w-[250px] flex-[1_1_220px] flex-col lg:flex">
          <a href="#shopby" className="py-2 text-[15px] font-bold transition-colors hover:text-[#2B43F0]">Shop by category</a>
          <a href="#new" className="py-2 text-[15px] font-bold transition-colors hover:text-[#2B43F0]">New products</a>
          <div className="my-4 h-px bg-[#E6E3DD]" />
          <span className="py-2 text-[15px] font-bold">All products</span>
          {CATALOG.map(s => <a key={s.id} href={`#${s.id}`} className="py-2 text-[15px] font-semibold text-[#3B4256] transition-[color,padding] hover:pl-1.5 hover:text-[#2B43F0]">{s.title}</a>)}
        </aside>

        <div className="min-w-0 flex-[999_1_640px]">
          <h1 id="shopby" className="ap-rise scroll-mt-28 text-[28px] sm:text-[32px]">{t['products.h1'] || 'Shop custom packaging by category'}</h1>
          <div className="ap-swipe -mx-5 mt-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 scroll-px-5 sm:mx-0 sm:mt-6 sm:grid sm:grid-cols-4 sm:gap-x-3 sm:gap-y-5 sm:overflow-visible sm:px-0 xl:grid-cols-6">
            {CATALOG.map((s, i) => {
              const shown = s.items.filter(x => x.src);
              return (
                <a key={s.id} href={`#${s.id}`} className="ap-card ap-rise group flex w-[30%] flex-none snap-start flex-col items-center gap-2 text-center sm:w-auto" style={{ animationDelay: `${i * .04}s` }}>
                  <div className="w-full transition-transform duration-200 group-hover:-translate-y-1"><Thumb item={shown[0]} eager={i < 12} /></div>
                  <span className="px-1 text-[13px] font-bold leading-tight sm:text-[14px]">{s.title}</span>
                  <span className="text-[12px] font-semibold text-[#6B7180]">{shown.length} {shown.length === 1 ? 'product' : 'products'}</span>
                </a>
              );
            })}
          </div>

          <Arrivals items={NEW_ARRIVALS} />

          {CATALOG.map(s => (
            <section key={s.id} id={s.id} className="mt-14 scroll-mt-24 sm:mt-24 sm:scroll-mt-28" aria-labelledby={`h-${s.id}`}>
              {s.banner ? (
                <div className="ap-rv relative mb-7 h-[240px] overflow-hidden rounded-3xl">
                  <img {...rs(s.banner, '100vw')} alt="" width={1400} height={480} loading="lazy" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[rgba(7,11,31,.72)] to-transparent" />
                  <div className="absolute bottom-8 left-9 max-w-[420px] text-white"><h2 id={`h-${s.id}`} className="text-[32px] !text-white">{s.title}</h2><p className="mt-1.5 text-[15px] text-[#DDE3F5]">{s.desc}</p></div>
                </div>
              ) : (
                <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 sm:mb-6">
                  <div className="max-w-[560px]"><h2 id={`h-${s.id}`} className="text-[24px] sm:text-[30px]">{s.title}</h2><p className="mt-1.5 text-[14px] leading-[1.55] text-[#3B4256] sm:mt-2 sm:text-[15px]">{s.desc}</p></div>
                  <Link href="/contact" className="text-[15px] font-bold text-[#2B43F0]">Get a quote →</Link>
                </div>
              )}
              <SlideRow label={s.title}>
                {s.items.filter(it => it.src).map(it => (
                  <div key={it.name} className="ap-rowcard group flex w-[66%] flex-none snap-start flex-col gap-2 rounded-[22px] bg-white p-2.5 pb-3 transition-shadow sm:w-auto hover:shadow-[0_10px_30px_rgba(16,24,40,.08)]">
                    <div className="transition-transform duration-200 group-hover:-translate-y-0.5"><Thumb item={it} /></div>
                    <span className="px-1 pt-1 text-[11px] font-bold uppercase tracking-[.08em] text-[#6B7180]">{s.title}</span>
                    <span className="px-1 text-[15px] font-bold leading-snug">{it.name}</span>
                    <Link href={`/contact?product=${encodeURIComponent(it.name)}`} className="mt-auto rounded-full bg-[#111] px-4 py-2.5 text-center text-[13px] font-bold text-white transition-colors hover:bg-[#2B43F0]">Request a quote</Link>
                  </div>
                ))}
              </SlideRow>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
