/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { rs } from '@/lib/img';
import { Rise } from './Rise';
import { hexOr } from '@/lib/color';

/**
 * Top of How it works (owner pick A, 30 Dec 2026): the same carton three times, as a drawing with sizes (quote), with its artwork
 * (proof) and as the finished box. The drawings are traced from the photo: one 649 × 890 box, the photo adds 120 / 20 px around it.
 */
const P = { front: '106,7 642,17 650,855 102,891', side: '0,15 106,7 102,891 2,857', lip: '0,15 46,0 98,0 106,7', pinkFront: '106,471 648,629 650,855 102,891', pinkSide: '1,329 104,465 102,891 2,857' };
const NAVY = '#0A1433';

function Drawing({ art }: { art: boolean }) {
  return (
    <svg viewBox="0 0 649 890" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible [&_.ln]:[stroke-width:1.5px] sm:[&_.ln]:[stroke-width:2px]">
      {art && <><polygon points={P.front} fill="#F3EFE8" /><polygon points={P.side} fill="#E2DCD2" /><polygon points={P.pinkFront} fill="#E9CDC6" /><polygon points={P.pinkSide} fill="#D9B9B1" /><polygon points={P.lip} fill="#CFC8BC" /></>}
      <g fill="none" stroke={NAVY} strokeLinejoin="round" strokeLinecap="round">
        <polygon className="ln" vectorEffect="non-scaling-stroke" points={P.front} />
        <polyline className="ln" vectorEffect="non-scaling-stroke" points="106,7 0,15 2,857 102,891" />
        <polyline className="ln" vectorEffect="non-scaling-stroke" points="0,15 46,0 98,0 106,7" />
        {art && <polyline vectorEffect="non-scaling-stroke" strokeWidth="1.2" points="1,329 104,465 648,629" />}
        {!art && <path vectorEffect="non-scaling-stroke" strokeWidth="1.2" d="M102 958H650M102 942v32M650 942v32M-52 15V857M-68 15h32M-68 857h32" />}
      </g>
      {!art && (
        <g fill={NAVY} fontWeight="600" textAnchor="middle" className="text-[82px] sm:text-[52px] lg:text-[42px]">
          <text x="376" y="972" dy="1.15em">108 mm</text>
          <text transform="translate(-66 436) rotate(-90)" dy="-.45em">158 mm</text>
        </g>
      )}
    </svg>
  );
}

export function HowHero({ t }: { t: Record<string, string> }) {
  const stages = [1, 2, 3].map(i => ({ name: t[`how.hero.${i}.name`], time: t[`how.hero.${i}.time`] }));
  return (
    <section className="overflow-hidden px-5 pb-12 pt-12 text-[#0A1433] lg:px-10 lg:py-24" style={{ background: hexOr(t['how.hero.color'], '#86A8BD') }}>
      <div className="mx-auto max-w-[1280px] lg:grid lg:min-h-[min(520px,calc(100vh-272px))] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-center lg:gap-14 xl:gap-20">
        <div>
          <h1 className="text-balance text-[52px] leading-[1.02] !text-[#0A1433] lg:text-[clamp(60px,6.2vw,88px)]"><Rise text={t['how.hero.title']} now /></h1>
          <p className="mv-soft mt-3.5 max-w-[360px] text-[18px] leading-[1.55] lg:mt-6 lg:text-[21px]">{t['how.hero.text']}</p>
          <Link href="/contact" className="ap-btn ap-btn-lg ap-blue mt-7 w-full sm:w-auto lg:mt-9">{t['how.hero.button']}</Link>
        </div>
        <ol className="mt-11 grid max-w-[640px] grid-cols-3 gap-5 pl-8 sm:gap-12 sm:pl-12 lg:mt-0 lg:max-w-none lg:gap-10 xl:gap-12 xl:pl-10">
          {stages.map((s, i) => (
            <li key={i} className="mv-soft" style={{ ['--d' as string]: `${120 + i * 160}ms` }}>
              <div className="relative aspect-[649/890]">
                {i < 2 ? <Drawing art={i === 1} /> : t['how.hero.image'] && (
                  <img {...rs(t['how.hero.image'], '(max-width: 640px) 140px, 340px')} alt="Finished carton, printed in cream and pink" width={889} height={1030} fetchPriority="high" className="absolute left-[-18.49%] top-[-2.25%] h-auto w-[136.98%] max-w-none" />
                )}
              </div>
              <p className="mt-10 text-[16px] font-semibold leading-[1.25] tracking-[-.02em] sm:mt-[60px] sm:text-[20px] lg:mt-14 lg:text-[24px]">{s.name}</p>
              <p className="mt-1 text-[14px] leading-[1.4] lg:mt-1.5 lg:text-[16px]">{s.time}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
