/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { getSite, pageMeta } from '@/lib/site';
import { heroTitle } from '@/components/PageHero';
import type { CatalogItem } from '@/data/home';
import { rs } from '@/lib/img';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('industries', '/industries'); }

/**
 * Industries page (Dec 2026, owner: laid out like the TradeLinks industries page).
 * Dark photo banner → strip of small picture tiles (jump links) → one section per industry with
 * its product cards (names in the industry's "products" list that match a Products-page item) → closing banner.
 */
export default async function IndustriesPage() {
  const { industries: INDUSTRIES, catalog, copy: t, links } = await getSite();
  const wa = links.whatsappLink();
  const byName = new Map<string, { item: CatalogItem; section: string; title: string }>();
  for (const s of catalog) for (const it of s.items) if (it.src && !byName.has(it.name.toLowerCase())) byName.set(it.name.toLowerCase(), { item: it, section: s.id, title: s.title });

  return (
    <main className="ap">
      {/* Banner */}
      <section className="relative overflow-hidden bg-[#0B0D12] px-5">
        <img {...rs(t['hero.industries.banner'], '100vw')} alt="" width={1600} height={700} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[rgba(11,13,18,.85)] via-[rgba(11,13,18,.55)] to-[rgba(11,13,18,.15)]" />
        <div className="relative mx-auto flex max-w-[1200px] flex-col gap-5 py-20 sm:py-28">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[14px] text-[#C9CCD4]">
            <Link href="/" className="ap-ul">Home</Link><span aria-hidden="true">/</span><span aria-current="page" className="text-white">Industries</span>
          </nav>
          <h1 className="max-w-[760px] text-[38px] leading-[1.04] tracking-[-.03em] !text-white sm:text-[54px] [&_.ap-accent]:!text-[#7FD8F2]">{heroTitle(t, 'industries')}</h1>
          <p className="max-w-[600px] text-[17px] leading-[1.6] text-[#DDE0E7]">{t['hero.industries.lead']}</p>
        </div>
      </section>

      {/* Industry strip: small picture tiles that jump to each section */}
      <nav aria-label="Industries" className="border-b border-[#E8E6E1] bg-white px-5">
        <div className="mx-auto flex max-w-[1320px] snap-x gap-2 overflow-x-auto py-4 [scrollbar-width:none] lg:grid lg:grid-cols-6 lg:gap-2 lg:overflow-visible">
          {INDUSTRIES.map(i => (
            <a key={i.id} href={`#${i.id}`} className="group flex min-w-[220px] snap-start items-center gap-3 rounded-[14px] p-2 transition-colors hover:bg-[#F7F7F5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B43F0] lg:min-w-0">
              <img {...rs(i.src, '64px')} alt="" width={64} height={64} className="h-[52px] w-[52px] flex-none rounded-[10px] object-cover" />
              <span className="flex-1 text-[14.5px] font-bold leading-tight">{i.name.replace(/-/g, '\u2011')}</span>
              <svg viewBox="0 0 20 20" className="h-4 w-4 flex-none text-[#6B7180] transition-transform group-hover:translate-y-0.5" aria-hidden="true"><path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </a>
          ))}
        </div>
      </nav>

      {/* One section per industry */}
      {INDUSTRIES.map((i, k) => {
        const cards = i.products.map(p => byName.get(p.trim().toLowerCase())).filter(Boolean) as { item: CatalogItem; section: string; title: string }[];
        const extra = i.products.filter(p => !byName.has(p.trim().toLowerCase()));
        return (
          <section key={i.id} id={i.id} className={`scroll-mt-24 px-5 py-12 sm:py-20 ${k % 2 ? 'bg-white' : 'ap-stone'}`} aria-labelledby={`h-${i.id}`}>
            <div className="mx-auto max-w-[1200px]">
              <div className="ap-rv grid items-center gap-8 md:grid-cols-[.9fr_1.1fr] md:gap-14">
                <div className="overflow-hidden rounded-[18px] bg-[#F3EEE4]"><img {...rs(i.src, '(max-width: 1024px) 100vw, 560px')} alt={`${i.name} packaging by ALL PACK`} width={720} height={540} loading="lazy" className={`aspect-[4/3] w-full ${i.fit === 'contain' ? 'object-contain p-6' : 'object-cover'}`} /></div>
                <div>
                  <span className="ap-kicker">{i.kicker}</span>
                  <h2 id={`h-${i.id}`} className="mt-3 text-[32px] leading-[1.06] sm:text-[40px]">{i.name}</h2>
                  <p className="mt-3 text-[17px] font-semibold leading-[1.5] text-[#24262C]">{i.desc}</p>
                  <p className="mt-3 text-[16px] leading-[1.7] text-[#4A4D55]">{i.long}</p>
                  <ul className="mt-5 flex flex-col gap-2.5">
                    {i.points.map(p => (
                      <li key={p} className="flex items-start gap-3 text-[15px] leading-[1.5] text-[#24262C]">
                        <svg viewBox="0 0 20 20" className="mt-[2px] h-5 w-5 flex-none" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#E8F8FD" /><path d="M6 10.4l2.6 2.6L14 7.6" fill="none" stroke="#0A208C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>{p}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {(cards.length > 0 || extra.length > 0) && (
                <div className="mt-9 sm:mt-12">
                  <h3 className="text-[20px] !tracking-[-.01em]">{t['industries.products.title']}</h3>
                  {cards.length > 0 && (
                    <div className="ap-swipe -mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 scroll-px-5 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4">
                      {cards.slice(0, 4).map(({ item, section, title }) => (
                        <Link key={item.name} href={`/products#${section}`} className="ap-card group flex w-[64%] flex-none snap-start flex-col gap-2 rounded-[18px] border sm:w-auto border-[#E8E6E1] bg-white p-2.5 pb-3.5 transition-shadow hover:shadow-[0_10px_30px_rgba(16,24,40,.08)]">
                          <div className="aspect-[4/3] overflow-hidden rounded-[12px] bg-[#F3EEE4]"><img {...rs(item.src, '(max-width: 640px) 50vw, 240px')} alt={`ALL PACK ${item.name}`} width={480} height={360} loading="lazy" className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${item.fit === 'contain' ? 'object-contain p-3' : 'object-cover'}`} /></div>
                          <span className="px-1 pt-1 text-[11px] font-bold uppercase tracking-[.08em] text-[#6B7180]">{title}</span>
                          <span className="px-1 text-[15px] font-bold leading-snug">{item.name}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                  {extra.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{extra.map(p => <span key={p} className="rounded-full border border-[#E2DFD8] bg-white px-3 py-1.5 text-[13px] font-semibold">{p}</span>)}</div>}
                  <Link href={`/contact?product=${encodeURIComponent(i.name)}`} className="ap-btn ap-dark mt-8 inline-flex">Request a quote for {i.short} <span className="ap-go">›</span></Link>
                </div>
              )}
            </div>
          </section>
        );
      })}

      {/* Closing banner */}
      <section className="bg-white px-5 py-20 sm:py-24">
        <div className="ap-rv mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-7 rounded-[24px] bg-[#0B0D12] p-7 text-white sm:rounded-[28px] sm:p-16">
          <div className="max-w-[620px]"><h2 className="text-[32px] leading-[1.05] !text-white sm:text-[40px]">Don&apos;t see your industry?</h2><p className="mt-3 text-[17px] leading-[1.6] text-[#B9BCC6]">Tell us what you make and send a photo or sample size. We will recommend a structure and material that fits.</p></div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="ap-btn ap-white">Request a quote</Link>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="ap-btn border border-[#3A3E4A] text-white">Chat on WhatsApp</a>}
          </div>
        </div>
      </section>
    </main>
  );
}
