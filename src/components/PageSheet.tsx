'use client';
/* eslint-disable @next/next/no-img-element */
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

/**
 * Navy sheet with the white logo (owner pick from the motion samples, 1 Jan 2027, "you can still make it better"): the letters rise, the line
 * under them draws across, and a thin edge of logo blue runs ahead of and behind the navy. Switch: admin → Page text → Movement (`site.opener`).
 *  1. Website opens: the sheet is there at the first paint and lifts away. CSS only, so it can never get stuck. The small script
 *     below shows it on the main pages only: someone coming from Google to read a guide or a policy gets the text at once.
 *  2. Moving between main pages: the sheet rises, the page changes behind it, the sheet leaves at the top. The next page is
 *     requested while the sheet is still rising, so it covers loading time instead of adding to it.
 * Back/forward, new tabs, the studio, guides and policies are never delayed. Nothing happens with reduced motion.
 */
const MAIN = ['/', '/products', '/enterprise', '/how-it-works', '/about', '/blog', '/contact'];
const EASE = 'cubic-bezier(.7,0,.2,1)', SOFT = 'cubic-bezier(.16,.84,.3,1)', UP = 460, SHOW = 720, OUT = 500, LAG = 38, GIVE_UP = 5000;
const START = `(function(){var p=location.pathname.replace(/(.)\\/$/,'$1');if(${JSON.stringify(MAIN)}.indexOf(p)>-1)document.documentElement.classList.add('op-on')})()`;
// The logo picture is used twice: its letters, and the line under them (the lowest part of the picture).
const HIDE = 'inset(80% 100% 0 0)', DRAWN = 'inset(80% 0 0 0)';
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, Math.max(0, ms)));

export function PageSheet({ logo }: { logo: string }) {
  const path = usePathname(), router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const arrived = useRef<(() => void) | null>(null);

  // The new page is on screen (behind the sheet).
  useEffect(() => { arrived.current?.(); arrived.current = null; }, [path]);

  useEffect(() => {
    const root = document.documentElement;
    const done = setTimeout(() => root.classList.remove('op-on'), 4500);
    let busy = false, gone = false;
    const onClick = async (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const to = new URL(a.href, location.href);
      if (to.origin !== location.origin || to.pathname === location.pathname || !MAIN.includes(to.pathname) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const el = box.current;
      if (!el?.animate) return; // the link works as usual
      e.preventDefault();
      if (busy) return;
      busy = true;
      const t0 = performance.now();
      root.classList.remove('op-on'); root.style.setProperty('--op', '.22s');
      el.classList.add('op-go');
      const [blue, navy, mark, line] = ['.op-blue', '.op-navy', '.op-mark', '.op-line'].map(q => el.querySelector<HTMLElement>(q)!);
      const below = 'translate3d(0,100%,0)', on = 'none', above = 'translate3d(0,-100%,0)', runs: Animation[] = [];
      const run = (x: HTMLElement, from: Keyframe, to: Keyframe, duration: number, delay = 0, easing = EASE) => { const a = x.animate([from, to], { duration, delay, easing, fill: 'both' }); runs.push(a); return a; };
      run(blue, { transform: below }, { transform: on }, UP); run(navy, { transform: below }, { transform: on }, UP, LAG);
      run(mark, { transform: 'translate3d(0,110%,0)' }, { transform: on }, 480, 240, SOFT); run(line, { clipPath: HIDE }, { clipPath: DRAWN }, 380, 400, SOFT);
      const here = new Promise<void>(r => { arrived.current = r; });
      await wait(UP);
      router.push(to.pathname + to.search + to.hash);
      await Promise.race([here, wait(GIVE_UP)]);
      await wait(SHOW - (performance.now() - t0));
      if (gone) return;
      const last = run(blue, { transform: on }, { transform: above }, OUT, LAG); run(navy, { transform: on }, { transform: above }, OUT);
      await Promise.race([last.finished.catch(() => {}), wait(OUT + LAG + 300)]);
      el.classList.remove('op-go'); runs.forEach(a => a.cancel());
      busy = false;
    };
    const onBack = () => root.style.removeProperty('--op');
    document.addEventListener('click', onClick, true); // before Next's own link handler, which then steps aside
    window.addEventListener('popstate', onBack);
    return () => { gone = true; clearTimeout(done); root.classList.remove('op-on'); document.removeEventListener('click', onClick, true); window.removeEventListener('popstate', onBack); };
  }, [router]);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: START }} />
      <div ref={box} className="op-sheet" aria-hidden="true">
        <i className="op-blue" />
        <div className="op-navy"><span className="op-logo"><span className="op-top"><img src={logo} alt="" width={440} height={97} fetchPriority="high" className="op-mark" /></span><img src={logo} alt="" width={440} height={97} className="op-line" /></span></div>
      </div>
    </>
  );
}
