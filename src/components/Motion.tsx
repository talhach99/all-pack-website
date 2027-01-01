'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Calm movement for the public pages (owner pick "1. Calm", 1 Jan 2027). Switch: admin → Page text → Movement (`site.motion`).
 * Nothing is hidden by the server: this script holds back only what is still below the screen, then lets it in once, so text and
 * photos always show without JavaScript, for search engines and on slow phones. Styles: `.mv-*` at the end of globals.css.
 *  - h2 (pages with data-mv on <main>), [data-mv-up]: rise · .mv-words: heading lines rise · .mv-fill: color, then photo · .mv-wipe: wipes open
 *  - .mv-ink: words darken with the scroll · .mv-tile: fills with color on hover (phones: the tile in the middle of the screen)
 *  - [data-par] drift, [data-tilt] and .mv-light follow the scroll or mouse on computers only. Phones get them once, without
 *    per-frame work: scroll-linked movement made iPhones stutter before.
 * Only transform, opacity and clip-path change, so nothing shifts the layout.
 */
const HOLD = '[data-mv] h2, [data-mv-up], .mv-words:not(.mv-now), .mv-fill, .mv-wipe';
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

export function Motion() {
  const path = usePathname();

  // Header: out of the way going down, back as soon as the visitor scrolls up.
  useEffect(() => {
    const root = document.documentElement;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let last = window.scrollY, calm = 0;
    const onScroll = () => {
      const y = window.scrollY, d = y - last;
      if (Math.abs(d) < 8) return;
      last = y;
      if (performance.now() < calm) return;
      const busy = root.classList.contains('menu-open') || !!document.querySelector('.ap-hdr [data-mega], .ap-hdr :focus-visible');
      root.classList.toggle('hdr-up', d > 0 && y > 160 && !busy);
    };
    // Choosing a product type moves the page by itself; the header must not slide in under the mouse then.
    const onClick = (e: MouseEvent) => { if ((e.target as Element | null)?.closest?.('#product-tabs')) calm = performance.now() + 700; };
    const show = () => root.classList.remove('hdr-up');
    const header = document.querySelector('.ap-hdr');
    window.addEventListener('scroll', onScroll, { passive: true });
    header?.addEventListener('focusin', show);
    document.addEventListener('click', onClick, true);
    return () => { window.removeEventListener('scroll', onScroll); header?.removeEventListener('focusin', show); document.removeEventListener('click', onClick, true); show(); };
  }, [path]);

  useEffect(() => {
    const main = document.getElementById('main');
    if (!main || typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const touch = !matchMedia('(hover: hover) and (pointer: fine)').matches;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const held = new Set<HTMLElement>();
    let seen = new WeakSet<Element>();

    const enter = (el: HTMLElement) => {
      held.delete(el); inView.unobserve(el);
      el.classList.add('mv-go'); el.classList.remove('mv-hold');
      const t = setTimeout(() => { el.classList.remove('mv-go'); timers.delete(t); }, 2600); // hover effects take over again
      timers.add(t);
    };
    const inView = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) enter(e.target as HTMLElement); }, { rootMargin: '0px 0px -8% 0px' });
    const middle = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('mv-lit', e.isIntersecting); }, { rootMargin: '0px -38% 0px -38%', threshold: .2 });

    const scan = () => {
      const vh = window.innerHeight;
      const list = [...main.querySelectorAll<HTMLElement>(HOLD + (touch ? ', [data-tilt], .mv-light' : ''))].filter(el => !seen.has(el));
      // Read everything first, then write, so the browser lays the page out only once.
      const read = list.map(el => {
        const r = el.getBoundingClientRect();
        if (r.top <= vh || (el.tagName === 'H2' && (el.closest('.ap-rv') || el.querySelector('.mv-words')))) return null;
        const words = el.classList.contains('mv-words') ? [...el.querySelectorAll<HTMLElement>('.mv-w')].map(w => w.offsetTop) : [];
        const cell = el.closest('li'), row = cell?.parentElement ? [...cell.parentElement.children].filter(c => (c as HTMLElement).offsetTop === cell.offsetTop).indexOf(cell) : 0;
        return { words, row: r.left >= window.innerWidth ? 0 : row };
      });
      list.forEach((el, i) => {
        seen.add(el);
        const v = read[i];
        if (!v) return;
        if (v.words.length) { const tops = [...new Set(v.words)]; el.querySelectorAll<HTMLElement>('.mv-w').forEach((w, k) => w.style.setProperty('--l', String(tops.indexOf(v.words[k])))); }
        el.style.setProperty('--n', String(Math.min(v.row, 4)));
        el.classList.add('mv-hold'); held.add(el); inView.observe(el);
      });
      main.querySelectorAll<HTMLElement>('.mv-ink:not(.mv-ink-on)').forEach(el => { if (el.getBoundingClientRect().top > vh * .86) el.classList.add('mv-ink-on'); });
      if (touch) main.querySelectorAll('.mv-tile').forEach(el => { if (!seen.has(el)) { seen.add(el); middle.observe(el); } });
      kick();
    };

    // One loop for what follows the scroll; it stops as soon as everything has settled.
    let raf = 0;
    const soft = new Map<Element, number>();
    const step = () => {
      raf = 0;
      const vh = window.innerHeight; let moving = false;
      main.querySelectorAll<HTMLElement>('.mv-ink-on').forEach(el => {
        const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
        const q = clamp((vh * .86 - r.top) / (vh * .42 + r.height)), n = el.children.length;
        for (let i = 0; i < n; i++) el.children[i].classList.toggle('k', q >= (i + 1) / n * .98);
      });
      if (!touch) {
        main.querySelectorAll<HTMLElement>('[data-par]').forEach(el => {
          const r = el.parentElement!.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
          el.style.transform = `translate3d(0,${((r.top + r.height / 2 - vh / 2) * -Number(el.dataset.par)).toFixed(1)}px,0)`;
        });
        main.querySelectorAll<HTMLElement>('[data-tilt]').forEach(el => {
          const r = el.parentElement!.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
          const x = clamp((vh - r.top) / (vh * .75)), goal = x * x * (3 - 2 * x), now = soft.get(el) ?? goal;
          const v = Math.abs(goal - now) < .0005 ? goal : now + (goal - now) * .16;
          if (v !== goal) moving = true;
          soft.set(el, v);
          el.style.transform = `rotateX(${((1 - v) * 34).toFixed(2)}deg) scale(${(.87 + .13 * v).toFixed(4)})`;
        });
        main.querySelectorAll<HTMLElement>('.mv-light').forEach(el => {
          if (el.dataset.mouse) return;
          const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
          const x = clamp((vh - r.top) / (vh + r.height));
          el.style.setProperty('--lx', `${(x * 90 - 50).toFixed(1)}%`); el.style.setProperty('--ly', `${(18 - x * 46).toFixed(1)}%`);
        });
      }
      if (moving) kick();
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('.mv-light'); if (!el) return;
      const r = el.getBoundingClientRect(); el.dataset.mouse = '1';
      el.style.setProperty('--lx', `${((e.clientX - r.left) / r.width * 100 - 50).toFixed(1)}%`); el.style.setProperty('--ly', `${((e.clientY - r.top) / r.height * 100 - 50).toFixed(1)}%`);
    };

    scan();
    let pending = 0;
    const mo = new MutationObserver(() => { if (!pending) pending = requestAnimationFrame(() => { pending = 0; scan(); }); });
    mo.observe(main, { childList: true, subtree: true });
    window.addEventListener('scroll', kick, { passive: true }); window.addEventListener('resize', kick);
    if (!touch) main.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      mo.disconnect(); inView.disconnect(); middle.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(pending);
      timers.forEach(clearTimeout); held.forEach(el => el.classList.remove('mv-hold')); seen = new WeakSet();
      main.querySelectorAll('.mv-ink-on').forEach(el => el.classList.remove('mv-ink-on'));
      window.removeEventListener('scroll', kick); window.removeEventListener('resize', kick); main.removeEventListener('pointermove', onMove);
    };
  }, [path]);
  return null;
}
