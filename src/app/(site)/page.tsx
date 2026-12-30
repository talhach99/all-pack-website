/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import Link from 'next/link';
import { preload } from 'react-dom';
import { ChevronRight } from 'lucide-react';
import { getSite, pageMeta } from '@/lib/site';
import { logoHeight } from '@/lib/company';
import { rs } from '@/lib/img';

export async function generateMetadata(): Promise<Metadata> { return pageMeta('home', '/'); }

/**
 * Homepage (owner pick "Best of all", 30 Dec 2026): full-width dark photo → one large sentence → rigid boxes → eight products →
 * design studio on navy → industry list → foil photo with the quote button. One idea per section, no badges, counters or sliders.
 * Words and big pictures: Page text → Homepage (`hm.*`). Lists: tabs "Homepage: products" and "Homepage: industries".
 */
const WRAP = 'mx-auto w-full max-w-[1360px] px-5 lg:px-10';
const H2 = 'text-[32px] leading-[1.12] sm:text-[44px]';

export default async function Home() {
  const { clients, copy: t, homeProducts, homeIndustries } = await getSite();
  const logos = clients.filter(c => c.logo);
  const showClients = t['clients.show']?.trim().toLowerCase() === 'yes' && logos.length > 0;
  const tiles = homeProducts.filter(x => x.image && x.name);
  const hero = rs(t['hm.hero.photo'], '(max-width: 640px) 220vw, 100vw');
  if (hero.src) preload(hero.src, { as: 'image', fetchPriority: 'high', ...(hero.srcSet ? { imageSrcSet: hero.srcSet, imageSizes: hero.sizes } : {}) });
  return (
    <main className="ap">
      <section className="relative flex h-[calc(100svh-64px)] max-h-[700px] min-h-[540px] items-end overflow-hidden bg-[#0C0C0E] text-white lg:h-[calc(100svh-80px)] lg:max-h-[820px] lg:min-h-[620px]">
        <img {...hero} alt="Navy, black and stone rigid boxes and a carton on a dark marble table" width={2000} height={1130} fetchPriority="high" className="hm-hero absolute inset-0 h-full w-full object-cover"
          style={{ ['--pos' as string]: t['hm.hero.pos'] || '50% 30%', ['--pos-phone' as string]: t['hm.hero.posPhone'] || '28% 50%' }} />
        <div className="hm-shade absolute inset-0" aria-hidden="true" />
        <div className={`${WRAP} relative flex flex-wrap items-end justify-between gap-7 pb-9 lg:pb-16`}>
          <div>
            <h1 className="max-w-[820px] text-balance text-[42px] leading-[1.06] !text-white sm:text-[56px] lg:text-[72px]">{t['hm.hero.title']}</h1>
            <p className="mt-4 max-w-[680px] text-[17px] leading-[1.6] text-[#E4E6EE] lg:mt-[18px] lg:text-[20px]">{t['hm.hero.text']}</p>
          </div>
          <Link href="/products" className="ap-btn ap-btn-lg ap-white w-full sm:w-auto">{t['hm.hero.cta']}</Link>
        </div>
      </section>

      <section className={`${WRAP} py-[72px] lg:py-32`}>
        <p className="max-w-[1080px] text-[27px] font-semibold leading-[1.28] tracking-[-.025em] [text-wrap:pretty] sm:text-[36px] lg:text-[46px] lg:leading-[1.24] lg:tracking-[-.03em]">{t['hm.about.text']}</p>
        <Link href="/about" className="ap-tlink mt-7 lg:mt-8">{t['hm.about.link']}</Link>
      </section>

      {showClients && <section aria-label="Clients" className="border-y border-[#DEDBD4] bg-white">
        <div className={`${WRAP} flex flex-col gap-6 py-10 lg:flex-row lg:items-center lg:gap-14`}>
          <p className="shrink-0 text-[17px] font-semibold">{t['home.clients.big']}</p>
          <div className="ap-loopwrap ap-fade min-w-0 flex-1 overflow-hidden">
            <div className="ap-loop items-center gap-12 pl-12 sm:gap-[72px]" style={{ animationDuration: `${Math.max(30, logos.length * 5)}s` }}>
              {[...logos, ...logos].map((c, i) => { const h = logoHeight(c); return <img key={i} src={c.logo} alt={i < logos.length ? c.name : ''} aria-hidden={i >= logos.length || undefined} height={h} loading="lazy" decoding="async" className="ap-client w-auto max-w-none shrink-0 object-contain" style={{ ['--h' as string]: `${h}px` }} />; })}
            </div>
          </div>
        </div>
      </section>}

      <section className="grid bg-[#F2F0EC] lg:grid-cols-[3fr_2fr]">
        <div className="aspect-[4/3]"><img {...rs(t['hm.feature.photo'], '(max-width: 1024px) 100vw, 60vw')} alt={t['hm.feature.title']} width={1920} height={1440} loading="lazy" className="h-full w-full object-cover" /></div>
        <div className="flex flex-col items-start justify-center gap-4 px-5 pb-14 pt-2 sm:px-10 lg:py-12 lg:pl-12 lg:pr-[72px]">
          <h2 className="text-[38px] leading-[1.06] lg:text-[60px]">{t['hm.feature.title']}</h2>
          <p className="max-w-[400px] text-[17px] leading-[1.6] text-[#555A68] lg:text-[19px]">{t['hm.feature.text']}</p>
          <Link href={t['hm.feature.href'] || '/products'} className="ap-tlink">{t['hm.feature.link']}</Link>
        </div>
      </section>

      {tiles.length > 0 && <section className={`${WRAP} py-[72px] lg:py-32`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
          <h2 className={H2}>{t['hm.products.title']}</h2>
          <Link href="/products" className="ap-tlink">{t['hm.products.link']}</Link>
        </div>
        <ul className="ap-swipe -mx-5 mt-6 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 scroll-px-5 sm:mx-0 sm:mt-11 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-14 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {tiles.map(x => (
            <li key={x.name} className="w-[70%] flex-none snap-start sm:w-auto">
              <Link href={x.link || '/products'} className="ap-tile block">
                <span className="block aspect-square overflow-hidden bg-[#F2F0EC]"><img {...rs(x.image, '(max-width: 640px) 94vw, (max-width: 1024px) 66vw, 420px')} alt="" width={960} height={720} loading="lazy" decoding="async" className="ap-tile-img h-full w-full object-contain" /></span>
                <span className="mt-4 block text-[19px] font-semibold leading-[1.3] tracking-[-.01em] lg:mt-5 lg:text-[20px]">{x.name}</span>
                <span className="mt-1 block text-[15px] leading-[1.5] text-[#555A68] lg:text-[16px]">{x.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>}

      <section className="overflow-hidden bg-[#0A1433] text-white">
        <div className={`${WRAP} grid items-center gap-10 pt-[72px] lg:grid-cols-[5fr_8fr] lg:gap-[72px] lg:py-[120px]`}>
          <div className="flex flex-col items-start gap-5">
            <h2 className="text-[34px] leading-[1.1] !text-white lg:text-[48px]">{t['hm.studio.title']}</h2>
            <p className="text-[17px] leading-[1.6] text-[#B8C0D9] lg:text-[18px]">{t['hm.studio.text']}</p>
            <Link href="/studio" className="ap-btn ap-btn-lg ap-white mt-1 w-full sm:w-auto">{t['hm.studio.cta']}</Link>
          </div>
          <Link href="/studio" aria-label={t['hm.studio.cta']} tabIndex={-1} className="block overflow-hidden rounded-t-lg lg:rounded-lg">
            <img {...rs(t['hm.studio.photo'], '(max-width: 1024px) 170vw, 800px')} alt="The ALL PACK design studio, showing a box lid with its print area" width={2160} height={1350} loading="lazy" className="block w-[170%] max-w-none sm:w-full" />
          </Link>
        </div>
      </section>

      <section className={`${WRAP} grid gap-7 py-[72px] lg:grid-cols-[5fr_8fr] lg:gap-10 lg:py-32`}>
        <h2 className="max-w-[320px] text-[32px] leading-[1.12] lg:text-[40px]">{t['hm.industries.title']}</h2>
        <ul className="border-b border-[#DEDBD4]">
          {homeIndustries.filter(x => x.name).map(x => (
            <li key={x.name} className="border-t border-[#DEDBD4]">
              <Link href={x.link || '/products'} className="ap-rowlink flex items-center justify-between gap-5 py-[22px] text-[21px] font-medium leading-[1.25] tracking-[-.02em] lg:py-[30px] lg:text-[34px]">{x.name}<ChevronRight size={22} strokeWidth={1.6} className="flex-none" aria-hidden="true" /></Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid bg-[#0A1433] text-white lg:grid-cols-2">
        <div className="hm-gutter flex flex-col items-start justify-center gap-6 px-5 pb-14 pt-16 sm:px-10 lg:min-h-[720px] lg:gap-7 lg:py-16 lg:pr-16">
          <h2 className="text-balance text-[42px] leading-[1.06] !text-white lg:text-[clamp(56px,5.2vw,76px)]">{t['hm.close.title']}</h2>
          <p className="text-[18px] leading-[1.6] text-[#B8C0D9] lg:text-[20px]">{t['hm.close.text']}</p>
          <Link href="/contact" className="ap-btn ap-btn-lg ap-white w-full sm:w-auto">{t['hm.close.cta']}</Link>
        </div>
        <div className="h-[340px] sm:h-[460px] lg:h-auto"><img {...rs(t['hm.close.photo'], '(max-width: 1024px) 140vw, 70vw')} alt="Close view of gold foil lines on the corner of a navy box" width={1600} height={1067} loading="lazy" className="h-full w-full object-cover object-[38%_50%] lg:max-h-[860px]" /></div>
      </section>
    </main>
  );
}
