'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { rs } from '@/lib/img';
import { Drawing } from './Drawing';

/** "From drawing to finished box" (owner asked for more features, 1 Jan 2027): drag the line to turn the drawing into the real carton. Opens by itself once when it comes into view. */
export function DrawSlider({ image, label }: { image: string; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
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
  return (
    <div ref={box} className="ds" style={{ ['--v' as string]: `${v}%` }}>
      <div className="ds-side ds-draw"><div className="ds-box"><Drawing art={false} /></div></div>
      <div className="ds-side ds-real"><div className="ds-box"><img {...rs(image, '(max-width: 640px) 320px, 480px')} alt="" width={889} height={1030} loading="lazy" className="absolute left-[-18.49%] top-[-2.25%] h-auto w-[136.98%] max-w-none" /></div></div>
      <span className="ds-line" aria-hidden="true"><i><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5" /></svg></i></span>
      <input type="range" min={0} max={100} step={1} value={Math.round(v)} aria-label={label} onPointerDown={() => { touched.current = true; }} onChange={e => { touched.current = true; setV(Number(e.target.value)); }} />
    </div>
  );
}
