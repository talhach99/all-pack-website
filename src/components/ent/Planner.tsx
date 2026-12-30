'use client';
import { useState } from 'react';
import { addDays, dayOf, isoOf, planBack, soonest } from '@/lib/pack';
import { useEnt } from './context';

type Props = { today: string; words: { need: string; transit: string; add: string; added: string; late: string; steps: { name: string; text: string }[] } };
const D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const short = (d: Date) => `${D[d.getUTCDay()]} ${d.getUTCDate()} ${M[d.getUTCMonth()]}`;
const long = (d: Date) => `${short(d)} ${d.getUTCFullYear()}`;

/** Works back from the date the boxes are needed, using the longest standard times (proof 2, production 15 business days). */
export function Planner({ today, words }: Props) {
  const { attach, detach, attached } = useEnt();
  const now = dayOf(today);
  const [need, setNeed] = useState(() => isoOf(addDays(now, 90)));
  const [days, setDays] = useState('8');
  const transit = Math.min(60, Math.max(1, parseInt(days, 10) || 1));
  const at = dayOf(need), good = !Number.isNaN(at.getTime());
  const plan = planBack(good ? at : addDays(now, 90), transit), first = soonest(now, transit), late = good && plan[0] < now;
  const span = plan[4].getTime() - plan[0].getTime(), pc = (i: number) => (plan[i].getTime() - plan[0].getTime()) / span * 100;
  const on = attached.some(a => a.id === 'date');
  const info = { id: 'date' as const, title: 'Your launch date', lines: [`Needed by: ${long(plan[4])}`, `Days in transit: ${transit}`, `Production to start: ${long(plan[2])}`] };
  return (
    <>
      <div className="grid w-full grid-cols-2 gap-3 lg:w-[400px]">
        <label className="block min-w-0"><span className="ap-label">{words.need}</span><input type="date" value={need} min={today} onChange={e => { setNeed(e.target.value); detach('date'); }} className="ap-input !px-3.5 tabular-nums" /></label>
        <label className="block min-w-0"><span className="ap-label">{words.transit}</span><input inputMode="numeric" value={days} onChange={e => { setDays(e.target.value.replace(/\D/g, '').slice(0, 2)); detach('date'); }} onBlur={() => setDays(String(transit))} className="ap-input tabular-nums" /></label>
      </div>
      <div className="order-last w-full">
        {late ? (
          <div role="status" className="border-t border-[#0A1433] pt-6">
            <p className="max-w-[620px] text-[22px] font-semibold leading-[1.35] tracking-[-.015em]">{words.late.replace('{date}', long(first))}</p>
            <button type="button" onClick={() => setNeed(isoOf(first))} className="ap-tlink mt-2">Use {short(first)}</button>
          </div>
        ) : (
          <>
            <div className="relative hidden h-3 bg-[#E4E1DA] lg:block" aria-hidden="true">
              <span className="absolute inset-y-0 left-0 bg-[#0B0D12] transition-[width] duration-300" style={{ width: `${pc(2)}%` }} />
              <span className="absolute inset-y-0 bg-[#0A208C] transition-[left,width] duration-300" style={{ left: `${pc(2)}%`, width: `${pc(3) - pc(2)}%` }} />
            </div>
            <ol className="lg:mt-7 lg:grid lg:grid-cols-5 lg:gap-6">
              {words.steps.map((s, i) => (
                <li key={i} className="grid grid-cols-[108px_minmax(0,1fr)] gap-4 border-t border-[#DEDBD4] py-[18px] lg:block lg:border-0 lg:py-0">
                  <time dateTime={isoOf(plan[i])} className="text-[17px] font-semibold tabular-nums lg:text-[26px] lg:tracking-[-.02em]">{short(plan[i])}</time>
                  <div><p className="text-[17px] font-semibold lg:mt-2">{s.name}</p><p className="mt-1 text-[15px] leading-[1.5] text-[#555A68]">{s.text}</p></div>
                </li>
              ))}
            </ol>
            <button type="button" aria-pressed={on} disabled={!good} onClick={() => on ? detach('date') : attach(info, false)} className="ap-tlink mt-5 lg:mt-8">{on ? words.added : words.add}</button>
          </>
        )}
      </div>
    </>
  );
}
