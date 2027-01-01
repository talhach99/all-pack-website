'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import POINTS from '@/data/map-points.json';

const P = POINTS as [string, number, number][]; // country, longitude, latitude; the first seven are the usual destinations (countries.ts)
const TOUR = 7, RAD = Math.PI / 180;
type Words = { title: React.ReactNode; intro: string; pick: string; idle: string; text: string; button: string };

/**
 * World section at the end of the homepage: a globe made of dots on burgundy (owner, 1 Jan 2027: the flat navy map "looks very generic"). It turns by
 * itself, can be dragged, and turns to the country the visitor picks; the quote button carries the country to the form. The marker shows a
 * delivery country to choose, never an office, factory or customer: the site names none. Drawn on a canvas, only while it is on screen.
 */
export function WorldMap({ words: w }: { words: Words }) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), tag = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState(-1), [tour, setTour] = useState(0), [seen, setSeen] = useState(false);
  const sorted = useMemo(() => P.map(([n], i) => [n, i] as const).sort((a, b) => a[0].localeCompare(b[0])), []);
  const show = at >= 0 ? at : tour, name = at >= 0 ? P[at][0] : '';
  const live = useRef({ show, at }); live.current = { show, at };
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    const el = box.current!, c = cv.current!, g = c.getContext('2d'); if (!g) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let land: Float32Array | null = null, raf = 0, on = false, size = 0, dpr = 1;
    let lon = P[0][1], lat = 20, vx = 0, drag: { x: number; y: number; moved: boolean } | null = null, free = 0, last = -1, turned = 0;
    const vec = (o: number, a: number) => [Math.cos(a * RAD) * Math.sin(o * RAD), Math.sin(a * RAD), Math.cos(a * RAD) * Math.cos(o * RAD)];
    const pts = P.map(([, o, a]) => vec(o, a));
    const fit = () => { dpr = Math.min(devicePixelRatio || 1, 2); size = el.clientWidth; c.width = c.height = Math.round(size * dpr); };
    /** Turns a point by the current view; z > 0 faces the visitor. */
    const turn = (x: number, y: number, z: number, so: number, co: number, sa: number, ca: number) => { const x1 = x * co - z * so, z1 = x * so + z * co; return [x1, y * ca - z1 * sa, y * sa + z1 * ca]; };
    const draw = (now: number) => {
      raf = 0;
      const { show: target } = live.current, [, to, ta] = P[target];
      if (target !== last) { last = target; free = 0; turned = now; }
      let busy = on && !still;
      if (!drag) {
        if (now > free) { // ease towards the marked country, then drift slowly around it
          const goal = to + (still ? 0 : Math.sin((now - turned) / 2600) * 9), d = ((goal - lon + 540) % 360) - 180, k = still ? 1 : .045;
          lon += d * k; lat += (Math.max(-35, Math.min(45, ta * .75)) - lat) * k;
        } else { lon += vx; vx *= .95; busy = true; }
      }
      const so = Math.sin(lon * RAD), co = Math.cos(lon * RAD), sa = Math.sin(lat * RAD), ca = Math.cos(lat * RAD), S = size * dpr, m = S / 2, R = S * .455;
      g.clearRect(0, 0, S, S);
      g.fillStyle = '#45151F'; g.beginPath(); g.arc(m, m, R, 0, 7); g.fill();
      g.strokeStyle = 'rgba(240,205,196,.28)'; g.lineWidth = dpr; g.beginPath(); g.arc(m, m, R, 0, 7); g.stroke();
      if (land) {
        const unit = Math.max(2 * dpr, S / 190);
        for (const back of [true, false]) {
          g.fillStyle = back ? '#6B2C39' : '#FFD9CE';
          for (let i = 0; i < land.length; i += 3) {
            const x = land[i], y = land[i + 1], z = land[i + 2], x1 = x * co - z * so, z1 = x * so + z * co, zz = y * sa + z1 * ca;
            if (back ? zz > -.02 : zz <= .02) continue;
            const yy = y * ca - z1 * sa, q = back ? unit * .45 : unit * (.45 + .6 * zz);
            if (!back) g.globalAlpha = .5 + .5 * zz;
            g.fillRect(m + x1 * R - q / 2, m - yy * R - q / 2, q, q);
          }
          g.globalAlpha = 1;
        }
      }
      const p = pts[target], [px, py, pz] = turn(p[0], p[1], p[2], so, co, sa, ca), X = m + px * R, Y = m - py * R;
      if (pz > 0) {
        const u = S / 560;
        for (const o of still ? [.4] : [0, .5]) { const f = ((now / 2200) + o) % 1; g.strokeStyle = `rgba(255,255,255,${(.75 * (1 - f)).toFixed(3)})`; g.lineWidth = 1.6 * u; g.beginPath(); g.ellipse(X, Y, (7 + 30 * f) * u, (7 + 30 * f) * u * Math.max(.35, pz), Math.atan2(-py, px) + Math.PI / 2, 0, 7); g.stroke(); }
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(X, Y, 6 * u, 0, 7); g.fill();
      }
      const b = tag.current; if (b) { b.style.opacity = pz > .15 ? '1' : '0'; b.style.transform = `translate3d(${(X / dpr).toFixed(1)}px,${(Y / dpr).toFixed(1)}px,0)`; }
      if (busy) raf = requestAnimationFrame(draw);
    };
    const kick = () => { if (!raf && on) raf = requestAnimationFrame(draw); };
    wake.current = kick; fit();
    const io = new IntersectionObserver(es => { on = es[0].isIntersecting; setSeen(on); kick(); }, { threshold: .1 }); io.observe(el);
    // The dots are fetched shortly before the globe comes into view.
    const near = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return; near.disconnect();
      fetch('/map/globe-v1.json').then(r => r.json()).then((d: number[]) => { const a = new Float32Array(d.length / 2 * 3); for (let i = 0; i < d.length / 2; i++) a.set(vec(d[i * 2] / 10, d[i * 2 + 1] / 10), i * 3); land = a; kick(); }).catch(() => {});
    }, { rootMargin: '900px 0px' }); near.observe(el);
    const ro = new ResizeObserver(() => { fit(); kick(); }); ro.observe(el);
    const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, moved: false }; vx = 0; c.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) < 5) return; drag.moved = true; const k = 130 / size; vx = -dx * k; lon += vx; lat = Math.max(-60, Math.min(70, lat + dy * k)); drag.x = e.clientX; drag.y = e.clientY; kick(); };
    const up = (e: PointerEvent) => {
      if (!drag) return; const click = !drag.moved && e.type === 'pointerup'; drag = null;
      if (!click) { free = performance.now() + 2600; kick(); return; }
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left - size / 2) / (size * .455), y = -(e.clientY - r.top - size / 2) / (size * .455);
      const so = Math.sin(lon * RAD), co = Math.cos(lon * RAD), sa = Math.sin(lat * RAD), ca = Math.cos(lat * RAD); let best = -1, d = .018;
      pts.forEach((p, i) => { const [a, b, z] = turn(p[0], p[1], p[2], so, co, sa, ca); const q = (a - x) ** 2 + (b - y) ** 2; if (z > .1 && q < d) { d = q; best = i; } });
      if (best >= 0) setAt(best);
    };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    return () => { cancelAnimationFrame(raf); io.disconnect(); near.disconnect(); ro.disconnect(); c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); };
  }, []);
  useEffect(() => { wake.current(); }, [show]);
  // Until a country is picked, the globe visits the usual destinations.
  useEffect(() => {
    if (!seen || at >= 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setTour(n => (n + 1) % TOUR), 4200); return () => clearInterval(t);
  }, [seen, at]);

  return (
    <div className="gl">
      <div className="gl-text">
        {w.title}
        {w.intro && <p data-mv-up="" className="mt-4 max-w-[440px] text-[17px] leading-[1.6] text-[#EBD3CE] lg:mt-5 lg:text-[20px]">{w.intro}</p>}
        <label className="mt-7 block max-w-[440px] lg:mt-9"><span className="ap-label">{w.pick}</span>
          <select className="ap-input !border-transparent" value={at} onChange={e => setAt(Number(e.target.value))}><option value={-1}>Select a country</option>{sorted.map(([n, i]) => <option key={n} value={i}>{n}</option>)}</select>
        </label>
        <p className="mt-4 max-w-[440px] text-[16px] leading-[1.55] text-[#EBD3CE] lg:min-h-[75px]" aria-live="polite">{name ? w.text.replaceAll('{country}', name) : w.idle}</p>
        <Link href={name ? `/contact?country=${encodeURIComponent(name)}` : '/contact'} className="ap-btn ap-btn-lg ap-white mt-5 w-full sm:w-auto">{w.button}</Link>
      </div>
      <div ref={box} className="gl-ball"><canvas ref={cv} aria-hidden="true" /><span ref={tag} className="gl-tag" aria-hidden="true"><b key={show}>{P[show][0]}</b></span></div>
    </div>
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
