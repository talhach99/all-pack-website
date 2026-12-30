'use client';
import { useMemo, useState } from 'react';
import { PACKS, PACK_IDS, flatFor, show, toMm, sizeText, areaText, pieces, comma, type Flat, type PackId, type Size, type Unit } from '@/lib/pack';
import { Choice, useEnt } from './context';

export type SpecOption = { boards: string[]; prints: string[]; min: number };
type Props = { options: Record<PackId, SpecOption>; finishes: string[]; words: { pdf: string; quote: string; note: string } };
const NAVY = '#0A1433', DIM = '#6E6C66';

export function SpecBuilder({ options, finishes, words }: Props) {
  const { attach, attached, pack, setPack } = useEnt();
  const [id, setId] = useState<PackId>(pack);
  const [unit, setUnit] = useState<Unit>('mm');
  const [size, setSize] = useState<Size>(PACKS[id].def);
  const [raw, setRaw] = useState({ l: show(PACKS[id].def.l, 'mm'), w: show(PACKS[id].def.w, 'mm'), h: show(PACKS[id].def.h, 'mm') });
  const [board, setBoard] = useState(options[id].boards[0] ?? '');
  const [print, setPrint] = useState(options[id].prints[0] ?? '');
  const [fin, setFin] = useState<string[]>([]);
  const [qty, setQty] = useState(comma(Number(PACKS[id].qty)));
  const [saving, setSaving] = useState(false);
  const p = PACKS[id], opt = options[id];
  const flat = useMemo(() => flatFor(id, size), [id, size]);

  const text = (s: Size, u: Unit) => ({ l: show(s.l, u), w: show(s.w, u), h: show(s.h, u) });
  const choose = (n: PackId) => {
    setId(n); setSize(PACKS[n].def); setRaw(text(PACKS[n].def, unit)); setQty(comma(Number(PACKS[n].qty)));
    setBoard(options[n].boards[0] ?? ''); setPrint(options[n].prints[0] ?? '');
  };
  if (pack !== id) choose(pack); // chosen in the tiles at the top of the page, or in the row below
  const swap = (u: Unit) => { if (u !== unit) { setUnit(u); setRaw(text(size, u)); } };
  const wrong = (k: keyof Size, v = raw[k]) => { const n = toMm(v, unit); return !(n >= p.min[k] - .3 && n <= p.max[k] + .3); };
  const type = (k: keyof Size, v: string) => { setRaw(o => ({ ...o, [k]: v })); if (!wrong(k, v)) setSize(o => ({ ...o, [k]: toMm(v, unit) })); };
  const bad = (['l', 'w', 'h'] as const).filter(k => wrong(k));
  const few = pieces(qty) < opt.min;
  const ready = !bad.length && !few;
  const names = { l: 'Length', w: 'Width', h: 'Height' };

  const rows: [string, string][] = [
    ['Structure', p.full], ['Outside size', sizeText(size, unit)], [id === 'rigid' ? 'Flat size, both parts' : 'Flat size', `${show(flat.w, unit)} × ${show(flat.h, unit)} ${unit}`],
    ['Board area', `${areaText(flat.area, unit)} each`], ['Quantity', comma(pieces(qty))],
  ];
  const lines = () => [p.full, `Outside size: ${sizeText(size, 'mm')}${unit === 'in' ? ` (${sizeText(size, 'in')})` : ''}`, `Board: ${board}`, `Printing: ${print}`, `Finish: ${fin.length ? fin.join(', ') : 'none chosen'}`, `Quantity: ${comma(pieces(qty))}`];

  async function save() {
    setSaving(true);
    try {
      const { downloadSpec } = await import('./specPdf');
      await downloadSpec(flat, [...rows, ['Board', board], ['Printing', print], ['Finish', fin.join(', ') || 'None chosen']], `ALL-PACK-${id}-${show(size.l, unit)}x${show(size.w, unit)}x${show(size.h, unit)}${unit}.pdf`, words.note);
    } finally { setSaving(false); }
  }

  return (
    <div className="grid gap-7 lg:grid-cols-[360px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12">
      <div className="order-2 grid content-start gap-6 lg:order-1 lg:row-span-2">
        <Choice label="Structure" options={PACK_IDS.map(k => ({ id: k, name: PACKS[k].name }))} on={[id]} pick={v => setPack(v as PackId)} />
        <div>
          <div className="flex items-center justify-between">
            <p className="text-[15px] font-semibold" id="sp-size">Outside size</p>
            <div className="flex" role="radiogroup" aria-label="Units">
              {(['mm', 'in'] as const).map(u => <button key={u} type="button" role="radio" aria-checked={unit === u} onClick={() => swap(u)} className={`grid h-11 min-w-[44px] place-items-center text-[15px] ${unit === u ? 'font-semibold text-[#0B0D12] underline decoration-2 underline-offset-[6px]' : 'text-[#6E6C66] hover:text-[#0B0D12]'}`}>{u === 'mm' ? 'mm' : 'inches'}</button>)}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3" role="group" aria-labelledby="sp-size">
            {(['l', 'w', 'h'] as const).map(k => (
              <label key={k} className="block min-w-0 text-[14px] text-[#555A68]">{names[k]}
                <input inputMode="decimal" value={raw[k]} onChange={e => type(k, e.target.value)} aria-invalid={bad.includes(k) || undefined} className="ap-input !mt-1.5 tabular-nums" />
              </label>
            ))}
          </div>
          {bad.map(k => <p key={k} role="alert" className="ap-err">{names[k]}: enter {show(p.min[k], unit)} to {show(p.max[k], unit)} {unit}.</p>)}
        </div>
        {opt.boards.length > 0 && <label className="block"><span className="ap-label">Board</span><select value={board} onChange={e => setBoard(e.target.value)} className="ap-input">{opt.boards.map(o => <option key={o}>{o}</option>)}</select></label>}
        {opt.prints.length > 0 && <label className="block"><span className="ap-label">Printing</span><select value={print} onChange={e => setPrint(e.target.value)} className="ap-input">{opt.prints.map(o => <option key={o}>{o}</option>)}</select></label>}
        {finishes.length > 0 && <Choice label="Finish" multi options={finishes.map(x => ({ id: x, name: x }))} on={fin} pick={v => setFin(o => o.includes(v) ? o.filter(x => x !== v) : [...o, v])} />}
        <label className="block"><span className="ap-label">Quantity</span>
          <input inputMode="numeric" value={qty} onChange={e => setQty(e.target.value.replace(/[^\d,]/g, '').slice(0, 11))} onBlur={() => setQty(comma(pieces(qty)))} aria-invalid={few || undefined} className="ap-input tabular-nums" />
          {few && <span role="alert" className="ap-err">The smallest order for this structure is {comma(opt.min)} pieces.</span>}
        </label>
      </div>

      <div className="order-1 min-w-0 lg:order-2">
        <div className="border border-[#0A1433] bg-white">
          <div className="hidden lg:block"><Drawing flat={flat} id={id} size={size} unit={unit} vw={920} vh={560} /></div>
          <div className="lg:hidden"><Drawing flat={flat} id={id} size={size} unit={unit} vw={350} vh={330} small /></div>
          <dl className="grid grid-cols-2 border-t border-[#0A1433] xl:grid-cols-[1.5fr_1.25fr_1.25fr_1.1fr_.8fr]">
            {rows.map(([a, b], i) => (
              <div key={a} className={`min-w-0 px-3.5 py-3 xl:px-5 xl:py-4 ${i ? 'xl:border-l' : 'col-span-2 border-b xl:col-span-1 xl:border-b-0'} ${i === 2 || i === 4 ? 'border-l' : ''} ${i > 2 ? 'border-t xl:border-t-0' : ''} border-[#DEDBD4]`}>
                <dt className="text-[13px] text-[#555A68]">{a}</dt><dd className="mt-1 text-[15px] font-semibold leading-[1.35] tabular-nums">{b}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="order-3 flex flex-wrap items-center gap-x-7 gap-y-3 self-start lg:col-start-2">
        <p className="mr-auto max-w-[400px] text-[14px] leading-[1.5] text-[#555A68]">{words.note}</p>
        <button type="button" onClick={save} disabled={!!bad.length || saving} className="ap-tlink disabled:opacity-50">{saving ? 'Saving' : words.pdf}</button>
        <button type="button" disabled={!ready} onClick={() => attach({ id: 'spec', title: 'Your specification', lines: lines() })} className="ap-btn ap-btn-lg ap-blue w-full disabled:opacity-50 sm:w-auto">{attached.some(a => a.id === 'spec') ? 'Update my request' : words.quote}</button>
      </div>
    </div>
  );
}

const path = (p: [number, number][], X: (v: number) => number, Y: (v: number) => number) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('');

/** The flat drawing with its measurements, and on large screens the folded pack beside it. */
function Drawing({ flat, id, size, unit, vw, vh, small }: { flat: Flat; id: PackId; size: Size; unit: Unit; vw: number; vh: number; small?: boolean }) {
  const side = small ? 0 : 220, fs = small ? 11 : 13, left = small ? 34 : 56, right = small ? 12 : 26, top = small ? 16 : 32, bottom = small ? 36 : 54;
  const k = Math.min((vw - side - left - right) / flat.w, (vh - top - bottom) / flat.h);
  const ox = left + (vw - side - left - right - flat.w * k) / 2, oy = top + (vh - top - bottom - flat.h * k) / 2;
  const X = (v: number) => ox + v * k, Y = (v: number) => oy + v * k;
  const dim = (x1: number, y1: number, x2: number, y2: number, t: string, key: string, bg = '#fff') => {
    const flatways = y1 === y2, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, len = Math.abs(flatways ? x2 - x1 : y2 - y1), tw = t.length * fs * .58 + 8;
    if (len < tw * .7) return null;
    return (
      <g key={key} stroke={DIM} strokeWidth="1">
        <path d={flatways ? `M${x1} ${y1}H${x2}M${x1} ${y1 - 4}v8M${x2} ${y1 - 4}v8` : `M${x1} ${y1}V${y2}M${x1 - 4} ${y1}h8M${x1 - 4} ${y2}h8`} fill="none" />
        <rect x={flatways ? mx - tw / 2 : mx - fs * .75} y={flatways ? my - fs * .75 : my - tw / 2} width={flatways ? tw : fs * 1.5} height={flatways ? fs * 1.5 : tw} fill={bg} stroke="none" />
        <text x={mx} y={my + fs * .36} textAnchor="middle" fontSize={fs} fill="#3E434F" stroke="none" transform={flatways ? undefined : `rotate(-90 ${mx} ${my})`}>{t}</text>
      </g>
    );
  };
  return (
    <svg viewBox={`0 0 ${vw} ${vh}`} role="img" aria-label={`Flat drawing of the ${PACKS[id].full.toLowerCase()}, ${sizeText(size, unit)}`} className="block h-auto w-full" fontFamily="inherit" fontWeight={500}>
      {flat.fills.map((p, i) => <path key={i} d={path(p, X, Y) + 'Z'} fill="#F7F6F3" />)}
      {flat.folds.map(([a, b, c, d], i) => <line key={i} x1={X(a)} y1={Y(b)} x2={X(c)} y2={Y(d)} stroke="#2B43F0" strokeWidth={small ? 1 : 1.2} strokeDasharray={small ? '3 3' : '5 4'} />)}
      {flat.cuts.map((p, i) => <path key={i} d={path(p, X, Y)} fill="none" stroke={NAVY} strokeWidth={small ? 1.2 : 1.6} strokeLinejoin="round" strokeLinecap="round" />)}
      {!small && flat.labels.map((t, i) => <text key={i} x={X(t.x)} y={Y(t.y) + 5} textAnchor="middle" fontSize={fs} fill="#555A68">{t.t}</text>)}
      {flat.dims.map((d, i) => dim(X(d.a[0]), Y(d.a[1]), X(d.b[0]), Y(d.b[1]), show(d.v, unit), `d${i}`, '#F7F6F3'))}
      {dim(X(0), Y(flat.h) + (small ? 18 : 26), X(flat.w), Y(flat.h) + (small ? 18 : 26), `${show(flat.w, unit)} ${unit} flat`, 'w')}
      {dim(X(0) - (small ? 16 : 26), Y(0), X(0) - (small ? 16 : 26), Y(flat.h), `${show(flat.h, unit)} ${unit} flat`, 'h')}
      {!small && <Folded id={id} size={size} unit={unit} x={vw - side} y={0} w={side - 24} h={vh} />}
    </svg>
  );
}

/** The folded pack, drawn at a fixed angle and scaled to its column. */
function Folded({ id, size: { l, w, h }, unit, x, y, w: bw, h: bh }: { id: PackId; size: Size; unit: Unit; x: number; y: number; w: number; h: number }) {
  const c = Math.cos(PI6), s = Math.sin(PI6), extra = id === 'bag' ? Math.max(l, h) * .22 : 0;
  const k = Math.min((bw - 12) / ((l + w) * c), (bh * .5) / ((l + w) * s + h + extra)), tw = (l + w) * c * k, th = ((l + w) * s + h + extra) * k;
  const ox = x + (bw - tw) / 2 + w * c * k, oy = y + bh / 2 - th / 2 + (h + extra) * k - 14;
  const P = (a: number, b: number, z: number): [number, number] => [ox + (a - b) * c * k, oy + (a + b) * s * k - z * k];
  const d = (...p: [number, number][]) => p.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join('');
  const lh = Math.min(h, Math.max(20, h * .4)), open = id === 'bag';
  const handle = (b: number) => { const [x1, y1] = P(l * .32, b, h), [x2, y2] = P(l * .68, b, h), up = extra * k * 1.25; return `M${x1} ${y1}C${x1} ${y1 - up} ${x2} ${y2 - up} ${x2} ${y2}`; };
  return (
    <g stroke={NAVY} strokeWidth="1.5" strokeLinejoin="round" fill="none">
      {open && <path d={handle(0)} />}
      <path d={d(P(0, 0, h), P(l, 0, h), P(l, w, h), P(0, w, h)) + 'Z'} fill={open ? '#DAD6CC' : '#F7F6F3'} />
      <path d={d(P(0, w, 0), P(l, w, 0), P(l, w, h), P(0, w, h)) + 'Z'} fill="#ECE9E2" />
      <path d={d(P(l, 0, 0), P(l, w, 0), P(l, w, h), P(l, 0, h)) + 'Z'} fill="#DDD9CF" />
      {id === 'rigid' && <path d={d(P(0, w, h - lh), P(l, w, h - lh), P(l, 0, h - lh))} />}
      {id === 'shipping' && <path d={d(P(0, w / 2, h), P(l, w / 2, h))} strokeWidth="1" />}
      {id === 'carton' && <path d={d(P(l * .04, w, h), P(l * .04, w, h - h * .02), P(l * .96, w, h - h * .02), P(l * .96, w, h))} strokeWidth="1" />}
      {id === 'mailer' && <path d={d(P(0, w, h * .97), P(l, w, h * .97))} strokeWidth="1" />}
      {open && <><path d={handle(w)} /><path d={d(P(l, w / 2, 0), P(l, w / 2, h))} strokeWidth="1" /></>}
      <text x={x + bw / 2} y={y + bh / 2 + th / 2 + 18} textAnchor="middle" fontSize="13" fill="#555A68" stroke="none">Folded, {show(h, unit)} {unit} high</text>
    </g>
  );
}
const PI6 = Math.PI / 6;
