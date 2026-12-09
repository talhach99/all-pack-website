'use client';
import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { STUDIO_COLORS } from '@/data/studio';

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ');

export function Label({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-[.07em] text-[#6B7280]"><span>{children}</span>{right}</div>;
}

export function IconBtn({ title, onClick, disabled, active, children, className }: { title: string; onClick?: () => void; disabled?: boolean; active?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" title={title} aria-label={title} onClick={onClick} disabled={disabled}
      className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[#374151] transition hover:bg-[#F1F3F9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B43F0] disabled:opacity-35 disabled:hover:bg-transparent', active && '!bg-[#EEF1FF] !text-[#0A208C]', className)}>
      {children}
    </button>
  );
}

/** Text field that edits on every keystroke but only reports a number when it is valid. */
export function NumField({ value, suffix, onChange, step = 0.1, min = 0.05, max = 999, decimals = 2 }: { value: number; suffix: string; onChange: (v: number) => void; step?: number; min?: number; max?: number; decimals?: number }) {
  const [v, setV] = useState(String(+value.toFixed(decimals)));
  const [focus, setFocus] = useState(false);
  useEffect(() => { if (!focus) setV(String(+value.toFixed(decimals))); }, [value, focus, decimals]);
  return (
    <label className="flex h-10 items-center rounded-lg border border-[#E3E6EE] bg-white px-3 focus-within:border-[#2B43F0] focus-within:ring-2 focus-within:ring-[#2B43F0]/15">
      <input inputMode="decimal" className="w-full min-w-0 bg-transparent text-[14px] font-semibold tabular-nums outline-none" value={v} step={step}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        onChange={e => { setV(e.target.value); const n = parseFloat(e.target.value); if (Number.isFinite(n) && n >= min && n <= max) onChange(n); }} />
      <span className="ml-2 shrink-0 text-[12px] font-semibold text-[#6B7280]">{suffix}</span>
    </label>
  );
}

export function Slider({ label, value, min, max, step = 1, unit = '', onChange, onDone }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void; onDone?: () => void }) {
  return (
    <div>
      <Label right={<span className="text-[12px] font-bold normal-case tracking-normal text-[#111827] tabular-nums">{value}{unit}</span>}>{label}</Label>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} onPointerUp={onDone} onKeyUp={onDone} aria-label={label} className="ap-range w-full" />
    </div>
  );
}

export function Swatches({ value, onChange, extra = [], allowNone }: { value: string; onChange: (c: string) => void; extra?: string[]; allowNone?: boolean }) {
  const list = [...new Set([...extra, ...STUDIO_COLORS])].slice(0, 20);
  return (
    <div className="flex flex-wrap gap-2">
      {allowNone && (
        <button type="button" title="No color" aria-label="No color" onClick={() => onChange('none')} className={cx('relative h-7 w-7 rounded-full border border-[#D6DAE3] bg-white', value === 'none' && 'ring-2 ring-[#2B43F0] ring-offset-2')}>
          <span className="absolute left-1/2 top-1/2 h-[2px] w-6 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#E5484D]" />
        </button>
      )}
      {list.map(c => (
        <button key={c} type="button" title={c} aria-label={`Color ${c}`} onClick={() => onChange(c)}
          className={cx('grid h-7 w-7 place-items-center rounded-full border border-black/10', value.toLowerCase() === c.toLowerCase() && 'ring-2 ring-[#2B43F0] ring-offset-2')} style={{ background: c }}>
          {value.toLowerCase() === c.toLowerCase() && <Check size={13} strokeWidth={3} className={c === '#FFFFFF' || c === '#F5F0E6' ? 'text-[#0B0D12]' : 'text-white'} />}
        </button>
      ))}
      <label title="Any color" className="relative grid h-7 w-7 cursor-pointer place-items-center overflow-hidden rounded-full border border-black/10" style={{ background: 'conic-gradient(#ef4444,#f59e0b,#22c55e,#06b6d4,#3b82f6,#a855f7,#ef4444)' }}>
        <input type="color" aria-label="Pick any color" className="absolute inset-0 cursor-pointer opacity-0" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'} onChange={e => onChange(e.target.value.toUpperCase())} />
      </label>
    </div>
  );
}

export function Seg<T extends string>({ value, options, onChange }: { value: T; options: [T, React.ReactNode, string][]; onChange: (v: T) => void }) {
  return (
    <div className="grid rounded-lg bg-[#F1F3F9] p-1" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      {options.map(([v, node, title]) => (
        <button key={v} type="button" title={title} aria-label={title} aria-pressed={value === v} onClick={() => onChange(v)}
          className={cx('grid h-8 place-items-center rounded-md text-[13px] font-semibold text-[#4B5563] transition', value === v && 'bg-white text-[#0A208C] shadow-[0_1px_2px_rgba(16,24,40,.10)]')}>{node}</button>
      ))}
    </div>
  );
}

export function Select({ value, options, onChange, label }: { value: string; options: string[]; onChange: (v: string) => void; label: string }) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <select value={value} onChange={e => onChange(e.target.value)} className="h-10 w-full rounded-lg border border-[#E3E6EE] bg-white px-3 text-[14px] font-medium outline-none focus:border-[#2B43F0] focus:ring-2 focus:ring-[#2B43F0]/15">
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
