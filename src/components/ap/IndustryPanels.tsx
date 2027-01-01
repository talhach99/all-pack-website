'use client';
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { rs } from '@/lib/img';

export type IndustryPanel = { name: string; text?: string; link: string; img?: string; color: string; cut: boolean };

/** "Made for your industry" (owner, 1 Jan 2027): tall picture panels; the one pointed at, focused or tapped opens wide with its text and link. Phones: the same panels stacked as rows. */
export function IndustryPanels({ items, cta }: { items: IndustryPanel[]; cta: string }) {
  const [on, setOn] = useState(0);
  return (
    <ul className="ip">
      {items.map((x, i) => (
        <li key={x.name} className={i === on ? 'on' : ''} style={{ background: x.color }} onPointerEnter={e => { if (e.pointerType === 'mouse') setOn(i); }}>
          {x.img && <img {...rs(x.img, '(max-width: 1023px) 100vw, 620px')} alt="" width={960} height={720} loading="lazy" decoding="async" className={x.cut ? 'ip-cut' : 'ip-photo'} style={x.img.includes('pharma-cartons') ? { ['--sx' as string]: '14%' } : undefined} />}
          <div className="ip-text">
            <h3>{x.name}</h3>
            <div className="ip-more"><div>{x.text && <p>{x.text}</p>}<span className="ip-go">{cta} <ArrowRight size={17} strokeWidth={1.8} aria-hidden="true" /></span></div></div>
          </div>
          {/* Closed on a phone: the first tap opens the panel, the next one follows the link. */}
          <Link href={x.link} aria-label={`${x.name}: ${cta.toLowerCase()}`} className="ip-link" onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setOn(i); }}
            onClick={e => { if (i !== on && !matchMedia('(hover: hover)').matches) { e.preventDefault(); setOn(i); } }} />
        </li>
      ))}
    </ul>
  );
}
