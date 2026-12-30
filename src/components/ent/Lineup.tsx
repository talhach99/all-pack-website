'use client';
import { BRAND_COLORS, SAMPLE_NAME, useEnt } from './context';

const INK = '#F3EBDD', KRAFT = '#CDAE84';
type Item = { id: string; name: string; w: number; h: number };
const ALL: Record<string, Item> = {
  ship: { id: 'ship', name: 'Shipping box', w: 400, h: 300 }, mailer: { id: 'mailer', name: 'Mailer box', w: 300, h: 110 }, bag: { id: 'bag', name: 'Paper bag', w: 250, h: 330 },
  carton: { id: 'carton', name: 'Carton', w: 70, h: 170 }, pouch: { id: 'pouch', name: 'Pouch', w: 150, h: 230 }, label: { id: 'label', name: 'Label', w: 90, h: 60 },
};
/** Rough width of a word in ems, so long names shrink to fit the pack. */
const ems = (s: string) => [...s].reduce((n, c) => n + (/[MWmw@]/.test(c) ? .92 : /[iljtfrI1.,'’ ]/.test(c) ? .36 : /[A-Z0-9&]/.test(c) ? .72 : /[a-z]/.test(c) ? .58 : 1), 0) || 1;

/** Six packs in the visitor's name and color, all drawn to one scale (front views, millimeters). */
export function Lineup({ words }: { words: { name: string; color: string; add: string; added: string } }) {
  const { brand, setBrand, color, setColor, attach, detach, attached } = useEnt();
  const name = brand.trim() || SAMPLE_NAME, on = attached.some(a => a.id === 'brand');
  const col = BRAND_COLORS.find(c => c.hex === color) ?? BRAND_COLORS[0];
  return (
    <>
      <div className="flex w-full flex-col gap-5 sm:flex-row sm:items-end sm:gap-8 lg:w-auto">
        <label className="block sm:w-[240px]"><span className="ap-label">{words.name}</span>
          <input value={brand} onChange={e => setBrand(e.target.value.slice(0, 16))} placeholder={SAMPLE_NAME} autoComplete="organization" className="ap-input" />
        </label>
        <div role="radiogroup" aria-label={words.color}>
          <p className="text-[15px] font-semibold">{words.color}: <span className="font-normal text-[#555A68]">{col.name}</span></p>
          <div className="mt-2 flex gap-2.5">
            {BRAND_COLORS.map(c => <button key={c.hex} type="button" role="radio" aria-checked={c.hex === color} aria-label={c.name} title={c.name} onClick={() => setColor(c.hex)} style={{ background: c.hex }}
              className={`h-[46px] w-[46px] rounded-md outline-offset-[3px] transition-[outline-color] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B43F0] ${c.hex === color ? 'outline outline-2 outline-[#0A1433]' : ''}`} />)}
          </div>
        </div>
      </div>
      <div className="order-last w-full">
        <div className="hidden md:block"><Row items={['ship', 'mailer', 'bag', 'carton', 'pouch', 'label']} vw={1280} gap={39} name={name} color={color} fs={14} /></div>
        <div className="grid gap-9 md:hidden">
          <Row items={['ship', 'bag']} vw={350} gap={18} name={name} color={color} fs={12.5} k={350 / 700} />
          <Row items={['mailer', 'carton', 'pouch', 'label']} vw={350} gap={13} name={name} color={color} fs={11.5} k={350 / 700} />
        </div>
        <button type="button" aria-pressed={on} onClick={() => on ? detach('brand') : attach({ id: 'brand', title: 'Your brand', lines: [`Name on the packs: ${name}`, `Color: ${col.name} (${col.hex})`] }, false)} className="ap-tlink mt-6">{on ? words.added : words.add}</button>
      </div>
    </>
  );
}

function Row({ items, vw, gap, name, color, fs, k: fixed }: { items: string[]; vw: number; gap: number; name: string; color: string; fs: number; k?: number }) {
  const list = items.map(i => ALL[i]);
  const k = fixed ?? (vw - gap * (list.length - 1)) / list.reduce((s, i) => s + i.w, 0);
  const used = list.reduce((s, i) => s + i.w * k, 0), g = (vw - used) / (list.length - 1);
  const top = Math.max(...list.map(i => (i.h + (i.id === 'bag' ? 52 : 0)) * k)) + 4, base = top;
  let x = 0;
  return (
    <svg viewBox={`0 0 ${vw} ${(base + fs * 3.6).toFixed(0)}`} role="img" aria-label={`Packs in the ${name} brand, drawn to one scale: ${list.map(i => i.name).join(', ')}`} className="block h-auto w-full overflow-visible" fontFamily="inherit">
      {list.map((it, i) => {
        const X = x, end = i === list.length - 1, first = i === 0, cx = X + it.w * k / 2; x += it.w * k + g;
        // Narrow packs at the ends keep their caption inside the picture.
        const ta = first && it.w * k < 90 ? 'start' : end && it.w * k < 90 ? 'end' : 'middle', tx = ta === 'start' ? X : ta === 'end' ? X + it.w * k : cx;
        return (
          <g key={it.id}>
            <g transform={`translate(${X.toFixed(2)} ${(base - it.h * k).toFixed(2)}) scale(${k.toFixed(5)})`}><Pack it={it} name={name} color={color} /></g>
            <text x={tx} y={base + fs * 1.9} textAnchor={ta} fontSize={fs} fontWeight="600" fill="#0B0D12">{it.name}</text>
            <text x={tx} y={base + fs * 3.2} textAnchor={ta} fontSize={fs * .92} fill="#555A68">{it.w} × {it.h}</text>
          </g>
        );
      })}
      <path d={`M0 ${base}H${vw}`} stroke="#0A1433" strokeWidth="1.2" />
    </svg>
  );
}

function Pack({ it: { id, w, h }, name, color }: { it: Item; name: string; color: string }) {
  const word = (cx: number, cy: number, max: number, room: number, fill: string) => {
    const s = Math.min(max, room / ems(name));
    return <text x={cx} y={cy + s * .34} textAnchor="middle" fontSize={s.toFixed(1)} fontWeight="600" letterSpacing={(-.02 * s).toFixed(2)} fill={fill}>{name}</text>;
  };
  const small = (cx: number, y: number, s: number, t: string, fill: string) => <text x={cx} y={y} textAnchor="middle" fontSize={s} fontWeight="500" fill={fill}>{t}</text>;
  if (id === 'ship') return <><rect width={w} height={h} fill={KRAFT} /><path d={`M0 1H${w}`} stroke="#A98A60" strokeWidth="2" /><rect x={w / 2 - 13} width="26" height={h * .3} fill="#B8976A" />{word(w / 2, h * .58, 64, w * .8, color)}{small(w / 2, h * .58 + 54, 14, 'Handle with care', color)}</>;
  if (id === 'mailer') return <><rect width={w} height={h} fill={color} /><path d={`M0 16H${w}`} stroke={INK} strokeOpacity=".5" />{word(w / 2, h * .58, 50, w * .8, INK)}</>;
  if (id === 'bag') return <><path d={`M${w * .32} 0v-22q0-26 26-26h${w * .36 - 52}q26 0 26 26v22`} fill="none" stroke={color} strokeWidth="4" /><rect width={w} height={h} fill={color} /><path d={`M0 ${h * .87}H${w}`} stroke={INK} strokeOpacity=".4" />{word(w / 2, h * .44, 62, w * .82, INK)}</>;
  if (id === 'carton') return <><rect x=".5" y=".5" width={w - 1} height={h - 1} fill={INK} stroke={color} /><rect y={h * .7} width={w} height={h * .3} fill={color} />{word(w / 2, h * .3, 20, w * .84, color)}{small(w / 2, h * .3 + 22, 8.5, 'Hand cream', color)}{small(w / 2, h * .88, 8.5, '75 ml', INK)}</>;
  if (id === 'pouch') return <><path d={`M0 0H${w}q-7 ${h * .5} 0 ${h}H0q7 ${-h * .5} 0 ${-h}z`} fill={color} /><path d={`M3 24H${w - 3}M3 28H${w - 3}`} stroke={INK} strokeOpacity=".45" />{word(w / 2, h * .46, 38, w * .8, INK)}{small(w / 2, h * .46 + 32, 11, 'Bath salts', INK)}</>;
  return <><rect x=".5" y=".5" width={w - 1} height={h - 1} rx="3" fill={INK} stroke={color} />{word(w / 2, h / 2, 26, w * .82, color)}</>;
}
