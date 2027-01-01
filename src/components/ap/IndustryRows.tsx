'use client';
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { rs } from '@/lib/img';

export type IndustryRow = { name: string; link: string; img?: string; color: string; cut: boolean };

/** "Made for your industry" lines on the homepage. With a mouse, a small photo of the product follows the line being pointed at (owner pick "1. Calm", 1 Jan 2027). */
export function IndustryRows({ rows, photos }: { rows: IndustryRow[]; photos: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(-1);
  const [load, setLoad] = useState(false); // photos are fetched when the mouse first reaches the list
  const move = (e: React.PointerEvent, i: number) => {
    if (!photos || e.pointerType !== 'mouse') return;
    if (!load) setLoad(true);
    const r = e.currentTarget.getBoundingClientRect();
    if (box.current) box.current.style.transform = `translate3d(${Math.round(r.right - 300)}px,${Math.round(e.clientY - 115)}px,0)`;
    if (i !== at) setAt(rows[i].img ? i : -1);
  };
  return (
    <>
      <ul className="mv-rows border-b border-[#DEDBD4]" onPointerLeave={() => setAt(-1)}>
        {rows.map((x, i) => (
          <li key={x.name} data-mv-up="" className="border-t border-[#DEDBD4]" onPointerMove={e => move(e, i)}>
            <Link href={x.link} className="ap-rowlink flex items-center justify-between gap-5 py-[22px] text-[21px] font-medium leading-[1.25] tracking-[-.02em] lg:py-[30px] lg:text-[34px]">{x.name}<ChevronRight size={22} strokeWidth={1.6} className="flex-none" aria-hidden="true" /></Link>
          </li>
        ))}
      </ul>
      {photos && (
        <div ref={box} aria-hidden="true" className={`mv-float hidden xl:block ${at >= 0 ? 'on' : ''}`}>
          {load && rows.map((x, i) => x.img && <span key={x.name} className={i === at ? 'k' : ''} style={{ background: x.color }}><img {...rs(x.img, '240px')} alt="" width={960} height={720} className={`h-full w-full ${x.cut ? 'object-contain p-2' : 'object-cover'}`} /></span>)}
        </div>
      )}
    </>
  );
}
