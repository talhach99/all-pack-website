'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import POINTS from '@/data/map-points.json';

const P = POINTS as [string, number, number][]; // country and its place on the map; the first seven are the usual destinations (countries.ts)
const W = 1200, H = 560, STEP = 5.8, ROW = STEP * .866, TOUR = 7;
// Ink colors of the countries, in the order used by scripts/map/print.cjs; the last one is the neutral tone.
const INK = ['#1D2F66', '#B8553A', '#5F93B5', '#7A3350', '#D9937F', '#2B43F0', '#B99B72', '#A9A7A1'];
type Words = { title: React.ReactNode; intro: string; pick: string; idle: string; text: string; button: string };
type Data = { names: string[]; colors: number[]; dots: number[] };

/**
 * World map at the end of the homepage (owner, 1 Jan 2027): white, full flat map, every country in its own print color, made of ink dots like
 * real halftone print. It prints itself from left to right when it comes into view. Pointing at a country swells its dots and names it; picking one
 * carries it to the quote form. It marks delivery countries to choose, never offices, factories or customers: the site names none.
 */
export function WorldMap({ words: w }: { words: Words }) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  const [data, setData] = useState<Data | null>(null);
  const [at, setAt] = useState(-1), [over, setOver] = useState(''), [tour, setTour] = useState(0), [seen, setSeen] = useState(false), [ready, setReady] = useState(false);
  const sorted = useMemo(() => P.map(([n], i) => [n, i] as const).sort((a, b) => a[0].localeCompare(b[0])), []);
  const name = at >= 0 ? P[at][0] : '', shown = over || name || P[tour][0];
  const place = useMemo((): [number, number] => {
    const p = P.find(x => x[0] === shown); if (p) return [p[1], p[2]];
    const k = data?.names.indexOf(shown) ?? -1; let x = 0, y = 0, n = 0; // a country that is not in the list: the middle of its dots
    if (data && k > 0) for (let i = 0; i < data.dots.length; i += 3) if (data.dots[i + 2] === k) { x += data.dots[i] * STEP; y += data.dots[i + 1] * ROW; n++; }
    return n ? [x / n, y / n] : [0, 0];
  }, [shown, data]);
  const want = useRef(''); want.current = shown;
  const wake = useRef<() => void>(() => {});

  // The dots are fetched shortly before the map comes into view.
  useEffect(() => {
    const el = box.current; if (!el) return;
    const near = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; near.disconnect(); fetch('/map/print-v1.json').then(r => r.json()).then(setData).catch(() => {}); }, { rootMargin: '900px 0px' });
    const io = new IntersectionObserver(es => setSeen(es[0].isIntersecting), { threshold: .3 });
    near.observe(el); io.observe(el); return () => { near.disconnect(); io.disconnect(); };
  }, []);

  useEffect(() => {
    const el = box.current, c = cv.current, g = c?.getContext('2d'); if (!data || !el || !c || !g) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, n = data.dots.length / 3;
    const size = new Float32Array(data.names.length).fill(0); // how far each country has swollen, 0 to 1
    let raf = 0, begun = 0, done = still, k = 1;
    const fit = () => { const d = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(el.clientWidth * d); c.height = Math.round(el.clientWidth * H / W * d); k = c.width / W; };
    const draw = (now: number) => {
      raf = 0; let busy = false;
      const t = done ? 2 : (now - begun) / 2300, head = done ? W * 2 : (t * (1 + .12)) * W; // the print line
      if (!done) { busy = true; if (head > W * 1.14) { done = true; setReady(true); } }
      const pick = done ? data.names.indexOf(want.current) : -1;
      for (let i = 0; i < size.length; i++) { const goal = i === pick ? 1 : 0, d = goal - size[i]; if (Math.abs(d) > .004) { size[i] = still ? goal : size[i] + d * .16; busy = true; } else size[i] = goal; }
      g.clearRect(0, 0, c.width, c.height);
      const r = STEP * (el.clientWidth < 640 ? .47 : .38) * k; // bolder dots on phones, where thin ones look pale
      for (let i = 0; i < n; i++) {
        const row = data.dots[i * 3 + 1], x = data.dots[i * 3] * STEP + (row % 2 ? STEP / 2 : 0), id = data.dots[i * 3 + 2], ink = Math.min(1, (head - x) / (W * .12));
        if (ink <= 0) continue;
        const e = ink < 1 ? ink * ink * (3 - 2 * ink) * (1 + .5 * Math.sin(ink * Math.PI)) : 1;
        g.fillStyle = INK[data.colors[id]]; g.beginPath(); g.arc(x * k, row * ROW * k, r * e * (1 + .45 * size[id]), 0, 7); g.fill();
      }
      if (!done && head < W) { g.fillStyle = '#0A1433'; g.fillRect(head * k, 0, Math.max(1, 1.4 * k), c.height); }
      if (busy) raf = requestAnimationFrame(draw);
    };
    const kick = () => { if (!raf && (begun || still)) raf = requestAnimationFrame(draw); };
    wake.current = kick; fit();
    const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); begun = performance.now(); if (still) setReady(true); kick(); }, { threshold: .35 }); io.observe(el);
    const ro = new ResizeObserver(() => { fit(); kick(); }); ro.observe(el);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, [data]);
  useEffect(() => { wake.current(); }, [shown, ready]);
  // Until a country is picked, the map points out the usual destinations.
  useEffect(() => {
    if (!seen || !ready || at >= 0 || over || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setTour(n => (n + 1) % TOUR), 2600); return () => clearInterval(t);
  }, [seen, ready, at, over]);

  const under = (e: React.PointerEvent | React.MouseEvent) => {
    if (!data || !ready) return '';
    const b = box.current!.getBoundingClientRect(), q = W / b.width, x = (e.clientX - b.left) * q, y = (e.clientY - b.top) * q;
    let best = 0, d = Math.max(9, 14 * q) ** 2;
    for (let i = 0; i < data.dots.length; i += 3) { const row = data.dots[i + 1], a = (data.dots[i] * STEP + (row % 2 ? STEP / 2 : 0) - x) ** 2 + (row * ROW - y) ** 2; if (a < d) { d = a; best = data.dots[i + 2]; } }
    return best > 1 ? data.names[best] : '';
  };
  return (
    <>
      <div className="pm-top">
        <div>{w.title}{w.intro && <p data-mv-up="" className="mt-4 max-w-[460px] text-[17px] leading-[1.6] text-[#555A68] lg:text-[19px]">{w.intro}</p>}</div>
        <div className="pm-pick">
          <label><span className="ap-label">{w.pick}</span>
            <select className="ap-input" value={at} onChange={e => setAt(Number(e.target.value))}><option value={-1}>Select a country</option>{sorted.map(([n, i]) => <option key={n} value={i}>{n}</option>)}</select>
          </label>
          <Link href={name ? `/contact?country=${encodeURIComponent(name)}` : '/contact'} className="ap-btn ap-btn-lg ap-blue">{w.button}</Link>
          <p className="text-[16px] leading-[1.55] text-[#555A68]" aria-live="polite">{name ? w.text.replaceAll('{country}', name) : w.idle}</p>
        </div>
      </div>
      <div ref={box} className={`pm ${over ? 'pm-hit' : ''}`} onPointerMove={e => { if (e.pointerType === 'mouse') setOver(under(e)); }} onPointerLeave={() => setOver('')}
        onClick={e => { const i = P.findIndex(x => x[0] === under(e)); if (i >= 0) setAt(i); }}>
        <canvas ref={cv} aria-hidden="true" />
        {ready && place[0] > 0 && <span key={shown} className={`pm-tag ${place[0] > W * .84 ? 'l' : place[0] < W * .16 ? 'r' : ''}`} style={{ left: `${place[0] / W * 100}%`, top: `${place[1] / H * 100}%` }} aria-hidden="true"><b>{shown}</b></span>}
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
