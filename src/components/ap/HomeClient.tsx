'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { HeroSlide, PrintRow } from '@/data/home';

/**
 * Homepage hero (Dec 2026, owner pick): full-width banner whose colour theme changes with each slide
 * (slide 1 stone + navy with the cut-out box set, slide 2 ivory + gold with the marble photo, slide 3 deep olive with the
 * clothing-rail photo). Photos fade into the slide colour from the right (from the top on phones); cut-out pictures are
 * shown whole with a soft shadow. Labelled progress tabs run along the bottom. All colours are admin fields per slide.
 */
export function HeroSlider({ slides: HERO_SLIDES, seconds = 6 }: { slides: HeroSlide[]; seconds?: number }) {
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
  const ink = s.ink || '#0A1433';
  const theme = {
    '--h-bg': s.bg || '#F7F7F5', '--h-ink': ink, '--h-muted': s.muted || '#4A4D55', '--h-accent': s.accent || '#2B43F0',
    '--h-btn': s.button || ink, '--h-btn-ink': s.buttonInk || '#FFFFFF',
  } as React.CSSProperties;
  return (
    <section aria-roledescription="carousel" aria-label="Highlights" className="ap-hero relative overflow-hidden" style={theme}>
      {/* picture */}
      <div key={`i${i}`} className={`ap-heroimg ap-hero-media ${s.cutout ? 'ap-hero-cut' : 'ap-hero-fade'}`}>
        <img src={s.image} srcSet={s.srcSet || undefined} sizes="(max-width: 1024px) 100vw, 62vw" alt={s.alt} width={1600} height={1000}
          fetchPriority={i === 0 ? 'high' : 'auto'} decoding="async" style={s.pos ? { objectPosition: s.pos } : undefined} />
      </div>
      {/* text */}
      <div className="relative mx-auto max-w-[1160px] px-5 sm:px-8 xl:px-0">
        <div className="flex min-h-[400px] flex-col pb-8 pt-2 sm:min-h-[380px] sm:pb-10 lg:min-h-[560px] lg:justify-center lg:py-20">
          <div key={`t${i}`} className="flex max-w-[560px] flex-col gap-5">
            <span className="ap-rise text-[13px] font-bold uppercase tracking-[.14em]" style={{ color: 'var(--h-accent)' }}>{s.kicker}</span>
            <h1 className="ap-rise ap-d1 text-[40px] leading-[.98] tracking-[-.035em] sm:text-[54px] lg:text-[64px] xl:text-[72px]" style={{ color: 'var(--h-ink)' }}>{s.title}</h1>
            <p className="ap-rise ap-d2 max-w-[470px] text-[16px] leading-[1.6] sm:text-[18px]" style={{ color: 'var(--h-muted)' }}>{s.text}</p>
            <div className="ap-rise ap-d3 mt-2 flex flex-wrap gap-3">
              <Link href={s.href} className="ap-btn ap-hero-main">{s.cta} <span className="ap-go" aria-hidden="true">&rarr;</span></Link>
              <Link href="/contact" className="ap-btn ap-hero-ghost">Get a quote</Link>
            </div>
          </div>
        </div>
      </div>
      {/* progress tabs */}
      {HERO_SLIDES.length > 1 && (
        <div className="ap-hero-tabs relative">
          <div className="mx-auto grid max-w-[1160px] grid-cols-3 gap-4 px-5 sm:px-8 xl:px-0">
            {HERO_SLIDES.map((h, k) => (
              <button key={`${h.tab}-${k}`} type="button" onClick={() => { setI(k); start(); }} aria-label={`Show slide ${k + 1}: ${h.tab}`} aria-current={k === i}
                className="flex min-h-[56px] flex-col justify-start gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--h-accent)]">
                <span className="block h-[2px] overflow-hidden" style={{ background: 'color-mix(in srgb, var(--h-ink) 14%, transparent)' }}>
                  {k === i && <span key={`p${i}`} className="ap-prog block h-full" style={{ animationDuration: `${seconds}s`, background: 'var(--h-accent)' }} />}
                </span>
                <span className="pb-4 text-[12px] font-bold leading-tight transition-colors sm:text-[14px]" style={{ color: k === i ? 'var(--h-ink)' : 'color-mix(in srgb, var(--h-ink) 45%, transparent)' }}>
                  0{k + 1}<span className="hidden sm:inline">&nbsp; {h.tab}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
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
            className={`shrink-0 whitespace-nowrap rounded-full px-5 py-3 text-[15px] font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B43F0] ${k === i ? 'bg-[#0B0D12] text-white' : 'bg-white text-[#0B0D12] hover:bg-[#EFEDE8]'}`}>
            {r.kicker}
          </button>
        ))}
      </div>
      <div key={i} role="tabpanel" className="ap-rise grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-[1.4fr_1fr_1fr] lg:grid-rows-[280px_280px]">
        {big && (
          <div className="ap-card relative col-span-2 h-[300px] overflow-hidden rounded-[24px] bg-white sm:h-[460px] lg:col-span-1 lg:row-span-2 lg:h-auto">
            <img src={big.src} alt={`ALL PACK ${big.name}`} width={900} height={900} loading="lazy" className={`ap-img absolute inset-0 h-full w-full ${big.fit === 'contain' ? 'object-contain p-10' : 'object-cover'}`} />
            <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3 sm:inset-x-6 sm:bottom-6">
              <span className="rounded-xl bg-white/95 px-4 py-2.5 text-[15px] font-bold">{big.name}</span>
              {row.href && <Link href={row.href} className="ap-btn ap-dark !min-h-[44px] !px-5 text-[14px]">{row.link || 'Explore'} <span className="ap-go">›</span></Link>}
            </div>
          </div>
        )}
        <div className="ap-swipe col-span-2 -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 scroll-px-5 sm:contents">
        {rest.map((c, k) => (
          <Link key={`${c.name}-${k}`} href={row.href || '/products'} className="ap-card relative h-[210px] w-[62%] flex-none snap-start overflow-hidden rounded-[24px] bg-white sm:h-[300px] sm:w-auto lg:h-auto">
            <img src={c.src} alt={`ALL PACK ${c.name}`} width={600} height={600} loading="lazy" className={`ap-img absolute inset-0 h-full w-full ${c.fit === 'contain' ? 'object-contain px-6 pb-14 pt-6 sm:px-8 sm:pb-16 sm:pt-8' : 'object-cover'}`} />
            <span className="ap-chip absolute bottom-3 left-3 max-w-[calc(100%-24px)] rounded-xl bg-white/95 px-3 py-2 text-[13px] font-bold leading-tight sm:bottom-5 sm:left-5 sm:px-4 sm:py-2.5 sm:text-[15px]">{c.name}</span>
          </Link>
        ))}
        </div>
      </div>
      {row.text && <p className="mx-auto mt-8 max-w-[640px] text-center text-[16px] leading-[1.6] text-[#4A4D55]">{row.text}</p>}
    </div>
  );
}
