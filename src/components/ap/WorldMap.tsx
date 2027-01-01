'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import POINTS from '@/data/map-points.json';

const P = POINTS as [string, number, number][];
const W = 1200, H = 560, TOUR = 7; // the first seven are the usual destinations (countries.ts)
type Words = { pick: string; idle: string; text: string; button: string };

/**
 * World map at the end of the homepage (owner, 1 Jan 2027). Every dot is a country the visitor can pick for delivery. It deliberately does not
 * mark offices, factories or past customers: the site names none. Click the map or use the list; the quote button carries the country to the form.
 */
export function WorldMap({ words: w }: { words: Words }) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(-1), [hover, setHover] = useState(-1), [tour, setTour] = useState(0), [seen, setSeen] = useState(false);
  const sorted = useMemo(() => P.map(([n], i) => [n, i] as const).sort((a, b) => a[0].localeCompare(b[0])), []);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(es => setSeen(es[0].isIntersecting), { threshold: .2 }); io.observe(el); return () => io.disconnect();
  }, []);
  // Until a country is picked, one usual destination after another lights up.
  useEffect(() => {
    if (!seen || at >= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setTour(n => (n + 1) % TOUR), 2200); return () => clearInterval(t);
  }, [seen, at]);
  const near = (e: React.PointerEvent | React.MouseEvent) => {
    const r = box.current!.getBoundingClientRect(), k = W / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
    let best = -1, d = Math.max(34, 26 * k) ** 2;
    P.forEach(([, a, b], i) => { const q = (a - x) ** 2 + (b - y) ** 2; if (q < d) { d = q; best = i; } });
    return best;
  };
  const show = hover >= 0 ? hover : at >= 0 ? at : tour, p = P[show], name = at >= 0 ? P[at][0] : '';
  return (
    <>
      <div className="wm-bar">
        <label className="wm-pick"><span className="ap-label">{w.pick}</span>
          <select className="ap-input" value={at} onChange={e => setAt(Number(e.target.value))}><option value={-1}>Select a country</option>{sorted.map(([n, i]) => <option key={n} value={i}>{n}</option>)}</select>
        </label>
        <p className="wm-say" aria-live="polite">{name ? w.text.replaceAll('{country}', name) : w.idle}</p>
        <Link href={name ? `/contact?country=${encodeURIComponent(name)}` : '/contact'} className="ap-btn ap-btn-lg ap-blue">{w.button}</Link>
      </div>
      <div ref={box} className={`wm ${hover >= 0 ? 'wm-hit' : ''}`} onPointerMove={e => { if (e.pointerType === 'mouse') setHover(near(e)); }} onPointerLeave={() => setHover(-1)} onClick={e => { const i = near(e); if (i >= 0) setAt(i); }}>
        <img src="/map/world-v1.svg" alt="" width={W} height={H} loading="lazy" decoding="async" />
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">{P.map(([n, x, y], i) => <circle key={n} cx={x} cy={y} r={i === at ? 5 : 2.6} className={i === at ? 'k' : ''} />)}</svg>
        <span key={`${show}-${at}`} className={`wm-pin ${p[1] > W * .8 ? 'l' : p[1] < W * .2 ? 'r' : ''}`} style={{ left: `${p[1] / W * 100}%`, top: `${p[2] / H * 100}%` }} aria-hidden="true"><i /><b>{p[0]}</b></span>
      </div>
    </>
  );
}

/** A figure that counts up once when it comes into view, e.g. "10 to 15 days". The full figure is in the page from the start. */
export function CountUp({ value }: { value: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const e = el.current; if (!e || matchMedia('(prefers-reduced-motion: reduce)').matches || e.getBoundingClientRect().top < window.innerHeight) return;
    let raf = 0; setK(0);
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); const t0 = performance.now(); const step = (n: number) => { const q = Math.min(1, (n - t0) / 1400); setK(1 - Math.pow(1 - q, 3)); if (q < 1) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); }, { threshold: .5 });
    io.observe(e); return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return <span ref={el}>{k === 1 ? value : value.replace(/\d+/g, n => String(Math.round(Number(n) * k)))}</span>;
}
