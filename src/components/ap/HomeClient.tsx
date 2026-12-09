'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { HeroSlide, PrintRow } from '@/data/home';

/**
 * Homepage hero (Dec 2026, "warm editorial"): text on stone on the left, the slide's photo running to the
 * right edge of the screen, labelled progress tabs under the text and an optional badge on the photo.
 */
export function HeroSlider({ slides: HERO_SLIDES, seconds = 6, chip }: { slides: HeroSlide[]; seconds?: number; chip?: { title: string; text: string } }) {
  const [i, setI] = useState(0);
  const t = useRef<ReturnType<typeof setInterval> | null>(null);
  const start = useCallback(() => { if (t.current) clearInterval(t.current); if (HERO_SLIDES.length < 2) return; t.current = setInterval(() => setI(v => (v + 1) % HERO_SLIDES.length), seconds * 1000); }, [HERO_SLIDES.length, seconds]);
  useEffect(() => {
    // Autoplay only while the tab is visible, so background tabs don't keep re-rendering.
    const stop = () => { if (t.current) clearInterval(t.current); t.current = null; };
    const onVis = () => (document.hidden ? stop() : start());
    start(); document.addEventListener('visibilitychange', onVis);
    return () => { stop(); document.removeEventListener('visibilitychange', onVis); };
  }, [start]);
  const s = HERO_SLIDES[i % HERO_SLIDES.length];
  return (
    <section aria-roledescription="carousel" aria-label="Highlights" className="ap-stone grid lg:min-h-[680px] lg:grid-cols-2">
      <div className="flex flex-col px-5 pb-8 pt-12 sm:px-10 sm:pt-16 lg:py-0 lg:pl-[max(40px,calc((100vw-1280px)/2+40px))] lg:pr-16">
        <div key={`t${i}`} className="flex max-w-[560px] flex-col gap-6 lg:my-auto lg:pt-10">
          <span className="ap-rise ap-kicker">{s.kicker}</span>
          <h1 className="ap-rise ap-d1 text-[42px] leading-[1] tracking-[-.045em] sm:text-[64px] lg:text-[76px] xl:text-[84px]">{s.title}</h1>
          <p className="ap-rise ap-d2 max-w-[500px] text-[17px] leading-[1.6] text-[#4F4A40] sm:text-[19px]">{s.text}</p>
          <div className="ap-rise ap-d3 flex flex-wrap gap-3">
            <Link href={s.href} className="ap-btn ap-dark">{s.cta} <span className="ap-go">›</span></Link>
            <Link href="/contact" className="ap-btn ap-white">Get a quote</Link>
          </div>
        </div>
        {HERO_SLIDES.length > 1 && (
          <div className="mt-10 grid grid-cols-3 gap-4 lg:mb-10 lg:mt-12">
            {HERO_SLIDES.map((h, k) => (
              <button key={`${h.tab}-${k}`} type="button" onClick={() => { setI(k); start(); }} aria-label={`Show slide ${k + 1}: ${h.tab}`} aria-current={k === i} className="flex min-h-[44px] flex-col justify-end gap-2.5 text-left">
                <span className="block h-[2px] overflow-hidden rounded bg-[#DDD6C8]">{k === i && <span key={`p${i}`} className="ap-prog block h-full bg-[#0B0D12]" style={{ animationDuration: `${seconds}s` }} />}</span>
                <span className={`text-[12px] font-bold leading-tight transition-colors sm:text-[14px] ${k === i ? 'text-[#0B0D12]' : 'text-[#9A9384]'}`}>0{k + 1}<span className="hidden sm:inline">&nbsp; {h.tab}</span></span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="relative h-[340px] overflow-hidden sm:h-[480px] lg:h-auto" style={{ background: s.bg }}>
        <img key={`i${i}`} src={s.image} srcSet={s.srcSet || undefined} sizes="(max-width: 1024px) 100vw, 50vw" alt={s.alt} width={1600} height={1100} fetchPriority={i === 0 ? 'high' : 'auto'} decoding="async" className={`ap-heroimg absolute inset-0 h-full w-full ${s.cutout ? 'object-contain p-8 sm:p-14' : 'object-cover'}`} />
        {chip?.title && (
          <div className="absolute bottom-5 left-5 rounded-[18px] bg-white px-5 py-4 text-[14px] text-[#5C574C] shadow-[0_24px_48px_-24px_rgba(40,30,10,.45)] sm:bottom-8 sm:left-8">
            <b className="block text-[15px] text-[#0B0D12] sm:text-[16px]">{chip.title}</b>{chip.text}
          </div>
        )}
      </div>
    </section>
  );
}

/** "Everything your brand needs": pill tabs, each showing one large photo and four tiles (admin: Homepage: what we make). */
export function CapabilityTabs({ rows }: { rows: PrintRow[] }) {
  const list = rows.filter(r => (r.cards ?? []).some(c => c.src));
  const [i, setI] = useState(0);
  const row = list[Math.min(i, list.length - 1)];
  if (!row) return null;
  const cards = row.cards.filter(c => c.src).slice(0, 5);
  const [big, ...rest] = cards;
  return (
    <div>
      <div role="tablist" aria-label="What we make" className="-mx-5 mb-10 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:justify-center sm:px-0">
        {list.map((r, k) => (
          <button key={`${r.kicker}-${k}`} role="tab" type="button" aria-selected={k === i} onClick={() => setI(k)}
            className={`shrink-0 whitespace-nowrap rounded-full px-5 py-3 text-[15px] font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B43F0] ${k === i ? 'bg-[#0B0D12] text-white' : 'bg-white text-[#0B0D12] hover:bg-[#EAE5DA]'}`}>
            {r.kicker}
          </button>
        ))}
      </div>
      <div key={i} role="tabpanel" className="ap-rise grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-[1.4fr_1fr_1fr] lg:grid-rows-[330px_330px]">
        {big && (
          <div className="ap-card relative col-span-2 h-[340px] overflow-hidden rounded-[24px] bg-white sm:h-[460px] lg:col-span-1 lg:row-span-2 lg:h-auto">
            <img src={big.src} alt={`ALL PACK ${big.name}`} width={900} height={900} loading="lazy" className={`ap-img absolute inset-0 h-full w-full ${big.fit === 'contain' ? 'object-contain p-10' : 'object-cover'}`} />
            <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3 sm:inset-x-6 sm:bottom-6">
              <span className="rounded-xl bg-white/95 px-4 py-2.5 text-[15px] font-bold">{big.name}</span>
              {row.href && <Link href={row.href} className="ap-btn ap-dark !min-h-[44px] !px-5 text-[14px]">{row.link || 'Explore'} <span className="ap-go">›</span></Link>}
            </div>
          </div>
        )}
        {rest.map((c, k) => (
          <Link key={`${c.name}-${k}`} href={row.href || '/products'} className="ap-card relative h-[190px] overflow-hidden rounded-[24px] bg-white sm:h-[300px] lg:h-auto">
            <img src={c.src} alt={`ALL PACK ${c.name}`} width={600} height={600} loading="lazy" className={`ap-img absolute inset-0 h-full w-full ${c.fit === 'contain' ? 'object-contain px-6 pb-14 pt-6 sm:px-8 sm:pb-16 sm:pt-8' : 'object-cover'}`} />
            <span className="ap-chip absolute bottom-3 left-3 max-w-[calc(100%-24px)] rounded-xl bg-white/95 px-3 py-2 text-[13px] font-bold leading-tight sm:bottom-5 sm:left-5 sm:px-4 sm:py-2.5 sm:text-[15px]">{c.name}</span>
          </Link>
        ))}
      </div>
      {row.text && <p className="mx-auto mt-8 max-w-[640px] text-center text-[16px] leading-[1.6] text-[#5C574C]">{row.text}</p>}
    </div>
  );
}
