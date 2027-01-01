'use client';
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import { PACKS, PACK_IDS, type PackId } from '@/lib/pack';
import { rs } from '@/lib/img';
import { Rise } from '@/components/ap/Rise';
import { useEnt } from './context';

type Words = { title: string; text: string; image: string; imageAlt: string; pick: string; button: string; unsure: string; unsureButton: string };
const ICON: Record<PackId, [number, number, number]> = { carton: [60, 36, 96], mailer: [100, 74, 30], rigid: [80, 80, 32], shipping: [90, 68, 58], bag: [72, 34, 96] };

/** Top of the Enterprise page (owner pick 2, 30 Dec 2026): burgundy half with the shipping boxes, white half where the buyer picks a structure; the button opens the builder below with that structure. */
export function EntHero({ words: w, color }: { words: Words; color: string }) {
  const { pack, setPack, attach } = useEnt();
  const [unsure, setUnsure] = useState(false);
  const go = () => {
    if (unsure) return attach({ id: 'spec', title: 'Your specification', lines: ['Structure not decided yet: please recommend one.'] });
    document.getElementById('build')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const tile = (on: boolean) => `flex min-h-[138px] w-full flex-col items-center justify-end gap-3 rounded-md px-2 pb-3 pt-3.5 text-center text-[15px] font-semibold leading-[1.25] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B43F0] lg:min-h-[176px] lg:gap-[18px] lg:pb-[18px] lg:text-[17px] ${on ? 'bg-[#F2F0EC] shadow-[inset_0_0_0_2px_#0A1433]' : 'bg-white shadow-[inset_0_0_0_1px_#C9C6BE] hover:shadow-[inset_0_0_0_1px_#0A1433]'}`;
  return (
    <section className="lg:grid lg:min-h-[min(780px,calc(100vh-80px))] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col overflow-hidden text-white" style={{ background: color }}>
        <div className="px-5 pt-12 lg:pl-[max(40px,calc((100vw-1280px)/2))] lg:pr-8 lg:pt-[84px] xl:pr-11">
          <h1 className="text-balance text-[44px] leading-[1.05] !text-white lg:text-[clamp(44px,4.3vw,62px)] min-[1600px]:text-[56px]"><Rise text={w.title} now /></h1>
          <p className="mv-soft mt-4 max-w-[380px] text-[18px] leading-[1.6] text-[#EBD9DC] lg:mt-[22px] lg:text-[20px]">{w.text}</p>
        </div>
        {w.image && (
          <div className="mt-auto px-5 pb-6 pt-10 lg:pb-11 lg:pl-[max(24px,calc((100vw-1280px)/2-24px))] lg:pr-5 lg:pt-14">
            <img {...rs(w.image, '(max-width: 1023px) 92vw, 540px')} alt={w.imageAlt} width={1600} height={853} fetchPriority="high" className="mx-auto h-auto w-full max-w-[540px] lg:mx-0" />
          </div>
        )}
      </div>
      <div className="flex flex-col justify-center px-5 pb-14 pt-10 lg:py-[72px] lg:pl-12 lg:pr-[max(40px,calc((100vw-1280px)/2))] xl:pl-[72px]">
        <h2 id="ent-pick" className="text-[28px] leading-[1.15] lg:text-[40px]">{w.pick}</h2>
        <div role="radiogroup" aria-labelledby="ent-pick" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:mt-7 lg:gap-4">
          {PACK_IDS.map(id => <button key={id} type="button" role="radio" aria-checked={!unsure && pack === id} onClick={() => { setUnsure(false); setPack(id); }} className={tile(!unsure && pack === id)}><Icon id={id} />{PACKS[id].full.split(',')[0]}</button>)}
          <button type="button" role="radio" aria-checked={unsure} onClick={() => setUnsure(true)} className={`${tile(unsure)} !justify-center`}>{w.unsure}</button>
        </div>
        <button type="button" onClick={go} className="ap-btn ap-btn-lg ap-blue mt-5 w-full sm:w-auto sm:self-start lg:mt-7">{unsure ? w.unsureButton : w.button}</button>
      </div>
    </section>
  );
}

/** Small line drawing of a structure, at the same angle as the folded pack in the builder. */
function Icon({ id }: { id: PackId }) {
  const [l, w, h] = ICON[id], c = Math.cos(Math.PI / 6), up = id === 'bag' ? 16 : 0, k = 84 / Math.max((l + w) * c, (l + w) / 2 + h), W = (l + w) * c * k + 4, H = ((l + w) / 2 + h) * k + up + 4;
  const P = (a: number, b: number, z: number) => [2 + (a - b + w) * c * k, 2 + up + ((a + b) / 2 + h - z) * k].map(v => v.toFixed(1)).join(' ');
  const face = (...p: string[]) => `M${p.join('L')}Z`;
  const handle = (b: number) => { const [x1, y1] = P(l * .3, b, h).split(' ').map(Number), [x2, y2] = P(l * .7, b, h).split(' ').map(Number); return `M${x1} ${y1}C${x1} ${y1 - 18} ${x2} ${y2 - 18} ${x2} ${y2}`; };
  return (
    <svg viewBox={`0 0 ${W.toFixed(1)} ${H.toFixed(1)}`} width={W} height={H} aria-hidden="true" className="h-auto max-w-[74%] origin-bottom lg:max-w-none" stroke="#0A1433" strokeWidth="1.6" strokeLinejoin="round" fill="none">
      {id === 'bag' && <path d={handle(0)} />}
      <path d={face(P(0, 0, h), P(l, 0, h), P(l, w, h), P(0, w, h))} fill={id === 'bag' ? '#DAD6CC' : '#FBFAF8'} />
      <path d={face(P(0, w, 0), P(l, w, 0), P(l, w, h), P(0, w, h))} fill="#ECE9E2" />
      <path d={face(P(l, 0, 0), P(l, w, 0), P(l, w, h), P(l, 0, h))} fill="#DDD9CF" />
      {id === 'bag' && <path d={handle(w)} />}
    </svg>
  );
}
