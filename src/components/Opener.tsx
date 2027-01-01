'use client';
/* eslint-disable @next/next/no-img-element */
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

/**
 * Navy screen with the white logo (owner, 1 Jan 2027): the letters rise, the line under them draws across, a slim strip of logo
 * blue runs along its edge. Switch: admin → Page text → Movement (`site.opener`). Exactly three moments, no others:
 *  1. The website opens on a main page (full load). CSS only, so it can never get stuck. Someone coming from Google to read a
 *     guide or a policy gets the text at once.
 *  2. A visitor opens the design studio, from any link.
 *  3. A visitor presses a quote button (a button or text link to /contact; the plain "Contact" menu link does not count).
 * All other page changes are instant: the owner tried the screen between all pages and had it removed.
 */
const MAIN = ['/', '/products', '/enterprise', '/how-it-works', '/about', '/blog', '/contact'];
const START = `(function(){var p=location.pathname.replace(/(.)\\/$/,'$1');if(${JSON.stringify(MAIN)}.indexOf(p)>-1)document.documentElement.classList.add('op-on')})()`;

const EASE = 'cubic-bezier(.7,0,.2,1)', SOFT = 'cubic-bezier(.16,.84,.3,1)', UP = 460, SHOW = 720, OUT = 500, LAG = 38, GIVE_UP = 6000;
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, Math.max(0, ms)));
const here = (path: string) => location.pathname === path;

/** Raises the screen, lets `go` change the page behind it, then lifts it away. It is a copy placed on <body>, because the studio replaces everything inside the page. */
async function cover(source: HTMLElement, path: string, go: () => void) {
  const root = document.documentElement, el = source.cloneNode(true) as HTMLElement, t0 = performance.now();
  const part = (q: string) => el.querySelector<HTMLElement>(q)!;
  const below = 'translate3d(0,100%,0)', on = 'none', above = 'translate3d(0,-100%,0)';
  const run = (x: HTMLElement, from: Keyframe, to: Keyframe, duration: number, delay = 0, easing = EASE) => x.animate([from, to], { duration, delay, easing, fill: 'both' });
  root.classList.remove('op-on'); el.classList.add('op-go'); document.body.append(el);
  try {
    run(part('.op-blue'), { transform: below }, { transform: on }, UP); run(part('.op-navy'), { transform: below }, { transform: on }, UP, LAG);
    run(part('.op-mark'), { transform: 'translate3d(0,110%,0)' }, { transform: on }, 480, 240, SOFT);
    run(part('.op-line'), { clipPath: 'inset(80% 100% 0 0)' }, { clipPath: 'inset(80% 0 0 0)' }, 380, 400, SOFT);
    await wait(UP);
    root.style.setProperty('--op', '.22s'); // the first heading of the new page waits for the screen to leave
    go();
    while (!here(path) && performance.now() - t0 < GIVE_UP) await wait(30);
    await wait(Math.max(SHOW - (performance.now() - t0), 90));
    run(part('.op-navy'), { transform: on }, { transform: above }, OUT); run(part('.op-blue'), { transform: on }, { transform: above }, OUT, LAG);
    await wait(OUT + LAG + 40);
  } finally { el.remove(); setTimeout(() => root.style.removeProperty('--op'), 3000); }
}

export function Opener({ logo }: { logo: string }) {
  const path = usePathname(), router = useRouter(), first = useRef(path), box = useRef<HTMLDivElement>(null), busy = useRef(false);
  // Done after the first page: later pages must not wait for it or show it again.
  useEffect(() => {
    const end = () => document.documentElement.classList.remove('op-on');
    if (path !== first.current) { end(); return; }
    const t = setTimeout(end, 4500);
    return () => clearTimeout(t);
  }, [path]);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const to = new URL(a.href, location.href);
      if (to.origin !== location.origin || here(to.pathname)) return;
      if (to.pathname !== '/studio' && !(to.pathname === '/contact' && a.matches('.ap-btn, .ap-tlink'))) return;
      if (!box.current?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return; // the link works as usual
      e.preventDefault(); // Next's own link handler then steps aside
      if (busy.current) return;
      busy.current = true;
      void cover(box.current, to.pathname, () => router.push(to.pathname + to.search + to.hash)).finally(() => { busy.current = false; });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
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
