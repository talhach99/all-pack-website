'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { rs } from '@/lib/img';
import { SAMPLE_NAME, useEnt } from './context';
import type { FinishScene, Glyph } from './finishGl';

type Props = { title: string; text: string; nameLabel: string; items: { name: string; text: string }[]; img: string; imgPhone: string };

/** Letters as people read them; joined scripts (Arabic, Urdu…) stay in one piece. */
function letters(s: string): string[] {
  const t = s.replace(/\s+/g, ' ').trim();
  if (/[\u0590-\u08FF\uFB1D-\uFEFC\u0900-\u0DFF]/.test(t)) return [t];
  return [...t].filter(c => c !== ' ');
}
/** Letters that start a new word get a space in front. */
const starts = (s: string) => { const out: boolean[] = []; let gap = false; for (const c of s.replace(/\s+/g, ' ').trim()) { if (c === ' ') gap = true; else { out.push(gap); gap = false; } } return out; };

/**
 * One name, five finishes (owner pick, 30 Dec 2026). The board and letters are lit live: the light follows the mouse or finger.
 * Desktop: the name in one line, one finish per letter, and choosing a finish shows the whole name in it. Phones: one letter per row.
 * Without WebGL the ready-made picture stays.
 */
export function Finishes({ title, text, nameLabel, items, img, imgPhone }: Props) {
  const { brand, setBrand, color } = useEnt();
  const name = brand.trim() || SAMPLE_NAME;
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null), cells = useRef<(HTMLDivElement | null)[]>([]);
  const scene = useRef<FinishScene | null>(null), light = useRef({ x: .08, y: .16, tx: .34, ty: .13, raf: 0, seen: false, own: false });
  const [live, setLive] = useState(false), [only, setOnly] = useState<number | null>(null), [left, setLeft] = useState<number[] | null>(null);
  const cfg = useRef({ name, color, only }); cfg.current = { name, color, only };
  const bake = useRef<() => void>(() => {}), wake = useRef<() => void>(() => {});

  useEffect(() => {
    const el = root.current, cv = canvas.current; if (!el || !cv) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, L = light.current;
    let dead = false, starting = false, io: IntersectionObserver | null = null, ro: ResizeObserver | null = null, t: ReturnType<typeof setTimeout> | undefined;
    const fam = getComputedStyle(el).fontFamily;

    const loop = () => {
      L.raf = 0; if (dead || !scene.current) return;
      const dx = L.tx - L.x, dy = L.ty - L.y, k = L.own ? .14 : .035;
      if (still) { L.x = L.tx; L.y = L.ty; } else { L.x += dx * k; L.y += dy * k; }
      scene.current.draw(L.x, L.y);
      if (!still && Math.abs(dx) + Math.abs(dy) > .0008) L.raf = requestAnimationFrame(loop);
    };
    wake.current = () => { if (!L.raf && L.seen) L.raf = requestAnimationFrame(loop); };

    bake.current = () => {
      const S = scene.current; if (!S || dead) return;
      const box = el.getBoundingClientRect(), { name: nm, color: col, only: one } = cfg.current, ls = letters(nm), sp = ls.length === 1 ? [false] : starts(nm);
      const m = document.createElement('canvas').getContext('2d')!; m.font = `700 100px ${fam}`;
      const ink = (c: string) => { const q = m.measureText(c); return { l: q.actualBoundingBoxLeft / 100, w: (q.actualBoundingBoxLeft + q.actualBoundingBoxRight) / 100 }; };
      const cap = m.measureText('M').actualBoundingBoxAscent / 100, out: Glyph[] = [];
      const wide = !!stage.current && stage.current.offsetParent !== null;
      if (wide) {
        const r = stage.current!.getBoundingClientRect(), g = ls.map(ink), n = g.length, sum = g.reduce((a, b) => a + b.w, 0) + sp.filter(Boolean).length * .26;
        const size = Math.min(r.height / (cap * 1.3), r.width / (sum + .17 * (n - 1)));
        let gap = .17 * size; const slack = r.width - sum * size - gap * (n - 1);
        if (n > 1 && slack / (n - 1) < size * .16) gap += slack / (n - 1);
        let x = r.left - box.left; const y = r.top - box.top + r.height / 2 + cap * size / 2, at: number[] = [];
        g.forEach((q, i) => { if (sp[i]) x += .26 * size; at.push(x); out.push({ ch: ls[i], x: x + q.l * size, y, size, finish: one ?? (n > 5 ? Math.floor(i * 5 / n) : i) }); x += (q.w * size) + gap; });
        setLeft(n === 5 && r.width > 1040 ? at.map(v => v - (r.left - box.left)) : null);
      } else {
        cells.current.forEach((c, i) => { if (!c) return; const r = c.getBoundingClientRect(), ch = ls[i % ls.length], q = ink(ch), size = Math.min(r.height / cap * .8, r.width / q.w); out.push({ ch, x: r.left - box.left + q.l * size, y: r.top - box.top + r.height / 2 + cap * size / 2, size, finish: i }); });
      }
      S.bake(box.width, box.height, out, col); setLive(true); S.draw(L.x, L.y); wake.current();
    };
    const later = () => { clearTimeout(t); t = setTimeout(() => bake.current(), 90); };

    const start = async () => {
      if (starting) return; starting = true;
      try {
        const [{ FinishScene }] = await Promise.all([import('./finishGl'), document.fonts.load(`700 100px ${fam}`, 'Maren').catch(() => [])]);
        if (dead) return;
        scene.current = new FinishScene(cv, fam); bake.current();
        ro = new ResizeObserver(later); ro.observe(el);
      } catch { /* no WebGL here: the picture stays */ }
    };
    io = new IntersectionObserver(es => { for (const e of es) { L.seen = e.intersectionRatio > .12; if (e.isIntersecting) void start(); if (L.seen) wake.current(); } }, { rootMargin: '500px 0px', threshold: [0, .12, .5] });
    io.observe(el);

    const move = (e: PointerEvent) => { const b = el.getBoundingClientRect(); L.own = true; L.tx = (e.clientX - b.left) / b.width; L.ty = (e.clientY - b.top) / b.height; wake.current(); };
    // On touch screens the light also travels down the letters as the page scrolls.
    const roll = () => { if (!matchMedia('(pointer: coarse)').matches || still) return; const b = el.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; L.own = true; L.ty = Math.min(.98, Math.max(.05, (innerHeight * .45 - b.top) / b.height)); L.tx = .3 + .4 * Math.abs(((L.ty * 3) % 2) - 1); wake.current(); };
    el.addEventListener('pointermove', move, { passive: true }); addEventListener('scroll', roll, { passive: true });
    return () => { dead = true; clearTimeout(t); cancelAnimationFrame(L.raf); L.raf = 0; io?.disconnect(); ro?.disconnect(); el.removeEventListener('pointermove', move); removeEventListener('scroll', roll); scene.current?.free(); scene.current = null; };
  }, []);

  useEffect(() => { const t = setTimeout(() => bake.current(), 70); return () => clearTimeout(t); }, [name, only]);
  useEffect(() => { const S = scene.current; if (S?.ready) { S.color(color); S.draw(light.current.x, light.current.y); } }, [color]);

  return (
    <section ref={root} className="relative overflow-hidden text-white" style={{ background: color }} aria-labelledby="fin-title">
      <picture aria-hidden="true" className={live ? 'invisible' : ''}>
        <source media="(max-width: 767px)" srcSet={imgPhone} />
        <img {...rs(img, '100vw')} alt="" width={2880} height={1640} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      </picture>
      <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${live ? 'opacity-100' : 'opacity-0'}`} />
      <div className="relative mx-auto max-w-[1360px] px-5 pb-14 pt-16 md:px-10 md:pb-16 md:pt-[72px]">
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
          <div className="max-w-[560px]">
            <h2 id="fin-title" className="text-[34px] leading-[1.1] !text-white md:text-[52px]">{title}</h2>
            <p className="mt-3.5 text-[17px] leading-[1.6] text-[#DDE1EC] md:max-w-[440px]">{text}</p>
          </div>
          <label className="block w-full sm:w-[240px]"><span className="text-[15px] font-semibold">{nameLabel}</span>
            <input value={brand} onChange={e => setBrand(e.target.value.slice(0, 16))} placeholder={SAMPLE_NAME} className="mt-2 block h-[52px] w-full rounded-md border border-white/40 bg-black/20 px-4 text-[16px] text-white outline-none transition-colors placeholder:text-white/70 hover:border-white/70 focus:border-white focus:ring-1 focus:ring-white" />
          </label>
        </div>
        <p className="sr-only" aria-live="polite">{name} shown in {only === null ? items.map(i => i.name).join(', ') : items[only].name}</p>

        <div ref={stage} className="mt-6 hidden h-[clamp(240px,34vw,460px)] md:block" aria-hidden="true" />
        <div className={`mt-2 hidden md:block ${left ? 'relative h-[124px]' : ''}`} role="group" aria-label="Finishes">
          <div className={left ? '' : 'grid grid-cols-5 gap-6'}>
            {items.map((f, i) => (
              <button key={f.name} type="button" aria-pressed={only === i} onClick={() => setOnly(o => o === i ? null : i)}
                style={left ? { position: 'absolute', left: left[i], width: `calc(${i < 4 ? `${left[i + 1] - left[i]}px` : `100% - ${left[i]}px`} - 20px)`, minWidth: 120 } : undefined}
                className={`rounded-sm text-left transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${only === null || only === i ? '' : 'opacity-60 hover:opacity-100'}`}>
                <span className={`text-[20px] font-semibold tracking-[-.015em] decoration-1 underline-offset-[6px] hover:underline ${only === i ? 'underline' : ''}`}>{f.name}</span>
                <span className="mt-1.5 block text-[15px] leading-[1.5] text-[#DDE1EC]">{f.text}</span>
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-8 md:hidden">
          {items.map((f, i) => (
            <li key={f.name} className="grid h-[158px] grid-cols-[120px_minmax(0,1fr)] items-center gap-6">
              <div ref={el => { cells.current[i] = el; }} className="h-[124px]" aria-hidden="true" />
              <div><p className="text-[20px] font-semibold tracking-[-.015em]">{f.name}</p><p className="mt-1 text-[15px] leading-[1.5] text-[#DDE1EC]">{f.text}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
