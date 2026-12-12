'use client';
/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { HeroSlide } from '@/data/home';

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

/**
 * "Ask ALL PACK" card in the homepage FAQ: navy card with the chat launcher's box-and-plane mark, an online dot and an
 * arrow that slides on hover. Opens the chat assistant (ChatWidget listens for the `ap:open-chat` event).
 */
export function AskButton({ label, sub }: { label: string; sub: string }) {
  if (!label) return null;
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event('ap:open-chat'))}
      className="ap-ask group relative mt-8 flex w-full max-w-[420px] items-center gap-4 overflow-hidden rounded-[22px] bg-[#0A1433] p-4 pr-5 text-left text-white shadow-[0_18px_40px_-18px_rgba(10,20,51,.6)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B43F0]">
      <span className="relative grid h-14 w-14 flex-none place-items-center rounded-2xl bg-white/[.08] ring-1 ring-white/10" aria-hidden="true">
        <svg viewBox="0 0 100 100" className="h-10 w-10">
          <g fill="#fff">
            <path d="M20.6 42.3L43.1 36.5 50 43.3 27.5 49.2z" /><path d="M57.3 36.5L79.4 42.3 72.5 49.2 50.4 43.3z" />
            <path d="M29.2 49.8L50 43.9 70.4 49.8 50 55.6z" /><path d="M20.3 57.3L27.5 49.8 49.6 56.5 42.5 64.2z" />
            <path d="M50.4 56.5L72.5 49.8 79.7 57.3 57.3 64.2z" /><path d="M27.9 60.8L42.7 65.6 49.6 57 49.6 82.3 27.9 75.6z" />
            <path d="M50.4 57L57.3 65.6 72.1 60.6 72.1 75.6 50.4 82.3z" />
          </g>
          <g className="ap-ask-plane"><path d="M82.3 17.3L60.2 24.4 65.4 27.3 67.7 33.8 70.2 30.6 76.3 33.4z" fill="#22C3EE" /></g>
        </svg>
        <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#0A1433] bg-[#2ED47A]" />
      </span>
      <span className="min-w-0">
        <b className="block text-[16.5px] font-bold">{label}</b>
        {sub && <span className="mt-0.5 block text-[13.5px] text-[#B8C0D9]">{sub}</span>}
      </span>
      <span className="ml-auto grid h-10 w-10 flex-none place-items-center rounded-full bg-white text-[#0A1433] transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </span>
    </button>
  );
}
