'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { rs } from '@/lib/img';
import { Drawing } from './Drawing';

const MIN = 8, MAX = 92; // the handle stays clear of the screen edge, where phones swipe back

/** "From drawing to finished box" (owner asked for more features, 1 Jan 2027): drag the round handle to turn the drawing into the real carton. On phones only the handle moves it (owner), so swiping over the picture just scrolls the page; with a mouse the whole picture drags, through the hidden range input (also for the keyboard and screen readers). Opens by itself once when it comes into view. */
export function DrawSlider({ image, label }: { image: string; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const grab = useRef<number | null>(null); // distance between the finger and the middle of the handle
  const [v, setV] = useState(50);
  useEffect(() => {
    const el = box.current; if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (n: number) => { if (touched.current) return; const k = Math.min(1, (n - t0) / 1900), e = 1 - Math.pow(1 - k, 3); setV(94 - 44 * e); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }, { threshold: .45 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  const end = () => { grab.current = null; };
  const down = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button) return;
    touched.current = true; e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect(); grab.current = e.clientX - r.left - r.width / 2;
  };
  const move = (e: React.PointerEvent) => {
    if (grab.current === null) return;
    const r = box.current!.getBoundingClientRect();
    setV(Math.min(MAX, Math.max(MIN, (e.clientX - grab.current - r.left) / r.width * 100)));
  };
  return (
    <div ref={box} className="ds" style={{ ['--v' as string]: `${v}%` }}>
      <div className="ds-side ds-draw"><div className="ds-box"><Drawing art={false} /></div></div>
      <div className="ds-side ds-real"><div className="ds-box"><img {...rs(image, '(max-width: 640px) 320px, 480px')} alt="" width={889} height={1030} loading="lazy" className="absolute left-[-18.49%] top-[-2.25%] h-auto w-[136.98%] max-w-none" /></div></div>
      <span className="ds-line" aria-hidden="true"><i onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5" /></svg></i></span>
      <input type="range" min={0} max={100} step={1} value={Math.round(v)} aria-label={label} onChange={e => { touched.current = true; setV(Math.min(MAX, Math.max(MIN, Number(e.target.value)))); }} />
    </div>
  );
}
