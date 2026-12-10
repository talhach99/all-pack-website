'use client';
import { useEffect, useRef, useState } from 'react';
import { Check, Pipette, Plus } from 'lucide-react';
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

const HEX6 = /^#[0-9a-f]{6}$/i;
const hexToRgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgbToHex = (r: number, g: number, b: number) => '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
function rgbToHsv(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx];
}
function hsvToHex(h: number, s: number, v: number) {
  const f = (n: number) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return rgbToHex(f(5) * 255, f(3) * 255, f(1) * 255);
}
const RECENT_KEY = 'ap-studio-recent-colors';
const readRecent = (): string[] => { try { const a = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); return Array.isArray(a) ? a.filter(x => HEX6.test(x)).slice(0, 10) : []; } catch { return []; } };
const pushRecent = (c: string) => { try { localStorage.setItem(RECENT_KEY, JSON.stringify([c, ...readRecent().filter(x => x !== c)].slice(0, 10))); } catch { /* storage unavailable */ } };

/** Full colour picker: shade square, hue bar, hex / RGB / CMYK fields, eyedropper and recent colours. */
export function ColorPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  const start = HEX6.test(value) ? value.toUpperCase() : '#2B43F0';
  const [hsv, setHsv] = useState(() => rgbToHsv(...(hexToRgb(start) as [number, number, number])));
  const [hex, setHex] = useState(start);
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => setRecent(readRecent()), []);
  useEffect(() => {
    if (HEX6.test(value) && value.toUpperCase() !== hsvToHex(hsv[0], hsv[1], hsv[2])) { setHsv(rgbToHsv(...(hexToRgb(value) as [number, number, number]))); setHex(value.toUpperCase()); }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  const emit = (c: string, save = false) => { setHex(c); onChange(c); if (save) { pushRecent(c); setRecent(readRecent()); } };
  const setFromHsv = (h: number, s: number, v: number, save = false) => { setHsv([h, s, v]); emit(hsvToHex(h, s, v), save); };
  const drag = (el: HTMLElement, fn: (x: number, y: number) => void, e: React.PointerEvent) => {
    const go = (ev: PointerEvent | React.PointerEvent) => { const r = el.getBoundingClientRect(); fn(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height))); };
    go(e); el.setPointerCapture(e.pointerId);
    const mv = (ev: PointerEvent) => go(ev), up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); pushRecent(hsvToHex(hsvRef.current[0], hsvRef.current[1], hsvRef.current[2])); setRecent(readRecent()); };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up);
  };
  const hsvRef = useRef(hsv); hsvRef.current = hsv;
  const [r, g, b] = hexToRgb(HEX6.test(hex) ? hex : start);
  const k = 1 - Math.max(r, g, b) / 255, cmyk = [r, g, b].map(v => k >= 1 ? 0 : Math.round((1 - v / 255 - k) / (1 - k) * 100)).concat(Math.round(k * 100));
  const fromCmyk = (i: number, n: number) => { const c = [...cmyk]; c[i] = Math.max(0, Math.min(100, n)); const K = c[3] / 100, out = rgbToHex(...(c.slice(0, 3).map(x => 255 * (1 - x / 100) * (1 - K)) as [number, number, number])); setHsv(rgbToHsv(...(hexToRgb(out) as [number, number, number]))); emit(out); };
  const fromRgb = (i: number, n: number) => { const c = [r, g, b]; c[i] = Math.max(0, Math.min(255, n)); const out = rgbToHex(c[0], c[1], c[2]); setHsv(rgbToHsv(...(hexToRgb(out) as [number, number, number]))); emit(out); };
  const eye = typeof window !== 'undefined' && 'EyeDropper' in window;
  const pickScreen = async () => {
    try { const res = await new (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper().open(); const c = res.sRGBHex.startsWith('#') ? res.sRGBHex.toUpperCase() : rgbToHex(...((res.sRGBHex.match(/\d+/g) || []).map(Number) as [number, number, number])); setHsv(rgbToHsv(...(hexToRgb(c) as [number, number, number]))); emit(c, true); } catch { /* cancelled */ }
  };
  const field = 'h-9 w-full min-w-0 rounded-lg border border-[#E3E6EE] bg-white px-1.5 text-center text-[13px] font-semibold tabular-nums outline-none focus:border-[#2B43F0] focus:ring-2 focus:ring-[#2B43F0]/15';
  return (
    <div className="mt-3 rounded-xl border border-[#E6E8EF] bg-white p-3">
      <div className="relative h-36 w-full cursor-crosshair touch-none overflow-hidden rounded-lg" style={{ background: `linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl(${hsv[0]},100%,50%))` }}
        onPointerDown={e => drag(e.currentTarget, (x, y) => setFromHsv(hsvRef.current[0], x, 1 - y), e)} role="slider" aria-label="Shade" aria-valuenow={Math.round(hsv[1] * 100)}>
        <span className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,.35)]" style={{ left: `${hsv[1] * 100}%`, top: `${(1 - hsv[2]) * 100}%`, background: hex }} />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <div className="relative h-3.5 flex-1 cursor-pointer touch-none rounded-full" style={{ background: 'linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)' }}
          onPointerDown={e => drag(e.currentTarget, x => setFromHsv(x * 359.9, hsvRef.current[1], hsvRef.current[2]), e)} role="slider" aria-label="Hue" aria-valuenow={Math.round(hsv[0])}>
          <span className="pointer-events-none absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,.35)]" style={{ left: `${hsv[0] / 3.6}%`, background: `hsl(${hsv[0]},100%,50%)` }} />
        </div>
        {eye && (
          <button type="button" onClick={pickScreen} title="Pick a colour from your screen (e.g. from your logo)" aria-label="Pick a colour from the screen" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#E3E6EE] text-[#374151] hover:border-[#2B43F0]">
            <Pipette size={16} />
          </button>
        )}
      </div>
      <div className="mt-3 grid grid-cols-[1.4fr_repeat(3,1fr)] gap-1.5 text-[10.5px] font-bold uppercase tracking-[.06em] text-[#6B7280]">
        <span>Hex</span><span className="text-center">R</span><span className="text-center">G</span><span className="text-center">B</span>
        <input aria-label="Hex colour code" className={cx(field, '!text-left uppercase')} value={hex} maxLength={7}
          onChange={e => { let v = e.target.value.trim(); if (!v.startsWith('#')) v = '#' + v; setHex(v.toUpperCase()); if (HEX6.test(v)) { setHsv(rgbToHsv(...(hexToRgb(v) as [number, number, number]))); onChange(v.toUpperCase()); } }}
          onBlur={() => { if (HEX6.test(hex)) { pushRecent(hex); setRecent(readRecent()); } else setHex(start); }} />
        {[r, g, b].map((v, i) => <input key={i} aria-label={'RGB'[i]} inputMode="numeric" className={field} value={v} onChange={e => fromRgb(i, Number(e.target.value.replace(/\D/g, '')) || 0)} />)}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1.5 text-[10.5px] font-bold uppercase tracking-[.06em] text-[#6B7280]">
        {['C', 'M', 'Y', 'K'].map(l => <span key={l} className="text-center">{l} %</span>)}
        {cmyk.map((v, i) => <input key={i} aria-label={['Cyan', 'Magenta', 'Yellow', 'Black'][i] + ' percent'} inputMode="numeric" className={field} value={v} onChange={e => fromCmyk(i, Number(e.target.value.replace(/\D/g, '')) || 0)} />)}
      </div>
      <p className="mt-2 text-[11.5px] leading-snug text-[#6B7280]">Have a Pantone code? Type it in your request and we match it on press.</p>
      {recent.length > 0 && (
        <div className="mt-3">
          <div className="mb-1.5 text-[10.5px] font-bold uppercase tracking-[.06em] text-[#6B7280]">Recently used</div>
          <div className="flex flex-wrap gap-1.5">
            {recent.map(c => <button key={c} type="button" title={c} aria-label={`Colour ${c}`} onClick={() => { setHsv(rgbToHsv(...(hexToRgb(c) as [number, number, number]))); emit(c); }} className="h-6 w-6 rounded-full border border-black/10" style={{ background: c }} />)}
          </div>
        </div>
      )}
    </div>
  );
}

export function Swatches({ value, onChange, extra = [], allowNone }: { value: string; onChange: (c: string) => void; extra?: string[]; allowNone?: boolean }) {
  const list = [...new Set([...extra, ...STUDIO_COLORS])].slice(0, 20);
  const [open, setOpen] = useState(false);
  const custom = HEX6.test(value) && !list.some(c => c.toLowerCase() === value.toLowerCase());
  const ring = 'ring-2 ring-[#2B43F0] ring-offset-2';
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {allowNone && (
          <button type="button" title="No color" aria-label="No color" onClick={() => onChange('none')} className={cx('relative h-7 w-7 rounded-full border border-[#D6DAE3] bg-white', value === 'none' && ring)}>
            <span className="absolute left-1/2 top-1/2 h-[2px] w-6 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#E5484D]" />
          </button>
        )}
        {custom && <span title={value} aria-label={`Current colour ${value}`} className={cx('h-7 w-7 rounded-full border border-black/10', ring)} style={{ background: value }} />}
        {list.map(c => (
          <button key={c} type="button" title={c} aria-label={`Color ${c}`} onClick={() => onChange(c)}
            className={cx('grid h-7 w-7 place-items-center rounded-full border border-black/10', value.toLowerCase() === c.toLowerCase() && ring)} style={{ background: c }}>
            {value.toLowerCase() === c.toLowerCase() && <Check size={13} strokeWidth={3} className={c === '#FFFFFF' || c === '#F5F0E6' ? 'text-[#0B0D12]' : 'text-white'} />}
          </button>
        ))}
        <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} title="Any colour" aria-label="Choose any colour"
          className={cx('relative h-7 w-7 rounded-full border border-black/10', open && ring)} style={{ background: 'conic-gradient(#ef4444,#f59e0b,#22c55e,#06b6d4,#3b82f6,#a855f7,#ef4444)' }}>
          <Plus size={13} strokeWidth={3} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 text-[#0B0D12]" />
        </button>
      </div>
      {open ? <ColorPicker value={value} onChange={onChange} /> : (
        <button type="button" onClick={() => setOpen(true)} className="mt-2 text-[12.5px] font-semibold text-[#2B43F0] hover:underline">Choose any colour (hex, RGB, CMYK)</button>
      )}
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
