'use client';
/* Size and colour pickers shared by the product page, the editor's Product panel and the send step.
   Apparel: several sizes at once (stored as "S, M, L") and a Printful-style colour swatch grid. */
import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { apparelHex, isApparel, sizeList, type StudioProduct } from '@/data/studio';
import type { Options } from './engine';
import { cx } from './ui';

const isLight = (hex: string) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 200; };

/** Default sizes for apparel when nothing is chosen yet. */
export const defaultSizes = (p: StudioProduct) => (isApparel(p) ? p.sizes.filter(z => ['S', 'M', 'L', 'XL'].includes(z)).join(', ') || p.sizes[0] || '' : p.sizes[0] ?? '');

/** The sizes picked for apparel, kept in the product's own order. */
export const pickedSizes = (p: StudioProduct, o: Options) => { const want = sizeList(o.size); return p.sizes.filter(z => want.includes(z)); };

export function SizePicker({ product, opts, setOpts, chip }: { product: StudioProduct; opts: Options; setOpts: (o: Options) => void; chip: (on: boolean, label: string, onClick: () => void) => React.ReactNode }) {
  if (!isApparel(product)) return <div className="flex flex-wrap gap-1.5">{product.sizes.map(z => chip(opts.size === z, z, () => setOpts({ ...opts, size: z })))}</div>;
  const picked = pickedSizes(product, opts);
  const toggle = (z: string) => { const next = picked.includes(z) ? picked.filter(x => x !== z) : [...picked, z]; setOpts({ ...opts, size: product.sizes.filter(x => next.includes(x)).join(', ') }); };
  const adult = product.sizes.filter(z => !/^kids/i.test(z)), kids = product.sizes.filter(z => /^kids/i.test(z));
  const btn = (z: string) => (
    <button key={z} type="button" aria-pressed={picked.includes(z)} onClick={() => toggle(z)}
      className={cx('h-10 min-w-[48px] rounded-lg border px-2.5 text-[13px] font-bold transition', picked.includes(z) ? 'border-[#0B0D12] bg-[#0B0D12] text-white' : 'border-[#E1DDD4] bg-white text-[#0B0D12] hover:border-[#0B0D12]')}>{z.replace(/^Kids /i, '')}</button>
  );
  return (
    <div className="grid gap-2.5">
      <div className="flex flex-wrap gap-1.5">{adult.map(btn)}</div>
      {kids.length > 0 && <div><div className="mb-1.5 text-[11.5px] font-semibold text-[#6B6860]">Kids</div><div className="flex flex-wrap gap-1.5">{kids.map(btn)}</div></div>}
      <div className="flex items-center justify-between text-[12px] text-[#6B6860]">
        <span>{picked.length ? `${picked.length} ${picked.length === 1 ? 'size' : 'sizes'} picked. Choose as many as you need.` : 'Pick every size you need.'}</span>
        {picked.length < product.sizes.length
          ? <button type="button" className="font-semibold text-[#2B43F0]" onClick={() => setOpts({ ...opts, size: product.sizes.join(', ') })}>Select all</button>
          : <button type="button" className="font-semibold text-[#2B43F0]" onClick={() => setOpts({ ...opts, size: '' })}>Clear</button>}
      </div>
    </div>
  );
}

export function MaterialPicker({ product, opts, setOpts, chip }: { product: StudioProduct; opts: Options; setOpts: (o: Options) => void; chip: (on: boolean, label: string, onClick: () => void) => React.ReactNode }) {
  const swatches = isApparel(product) && product.materials.some(m => apparelHex(m));
  if (!swatches) return <div className="flex flex-wrap gap-1.5">{product.materials.map(z => chip(opts.material === z, z, () => setOpts({ ...opts, material: z })))}</div>;
  return (
    <div>
      <div className="mb-2 text-[13px] text-[#55534D]">Colour: <b className="text-[#0B0D12]">{opts.material || 'choose one'}</b> <span className="text-[#8A8578]">· {product.materials.length} colours</span></div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(30px,1fr))] gap-1.5">
        {product.materials.map(m => {
          const hex = apparelHex(m) || '#DDD', on = opts.material === m;
          return (
            <button key={m} type="button" title={m} aria-label={m} aria-pressed={on} onClick={() => setOpts({ ...opts, material: m })}
              className={cx('grid aspect-square place-items-center rounded-lg border transition', on ? 'border-transparent ring-2 ring-[#0B0D12] ring-offset-2' : isLight(hex) ? 'border-[#D9D5CC] hover:ring-2 hover:ring-[#0B0D12]/25' : 'border-black/10 hover:ring-2 hover:ring-[#0B0D12]/25')}
              style={{ background: hex }}>
              {on && <Check size={15} strokeWidth={3} className={isLight(hex) ? 'text-[#0B0D12]' : 'text-white'} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Quantity per size for apparel requests; the total goes into the quantity field. */
export function SizeQuantities({ product, opts, setOpts, inputCls }: { product: StudioProduct; opts: Options; setOpts: (o: Options) => void; inputCls: string }) {
  const picked = pickedSizes(product, opts), q = opts.sizeQty ?? {};
  if (!picked.length) return <p className="text-[13px] text-[#6B6860]">Pick your sizes in the studio, or tell us in the notes.</p>;
  const set = (z: string, v: string) => {
    const next = { ...q, [z]: v.replace(/\D/g, '').slice(0, 6) };
    const total = picked.reduce((a, k) => a + (parseInt(next[k] || '0', 10) || 0), 0);
    setOpts({ ...opts, sizeQty: next, qty: total ? String(total) : opts.qty });
  };
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
      {picked.map(z => (
        <label key={z} className="block"><span className="mb-1 block text-[12px] font-bold text-[#374151]">{z}</span>
          <input className={cx(inputCls, '!h-11 text-center')} inputMode="numeric" placeholder="0" value={q[z] ?? ''} onChange={e => set(z, e.target.value)} /></label>
      ))}
    </div>
  );
}

/** "S × 10, M × 20" when quantities per size were given, otherwise the size list. */
export const apparelSizeText = (p: StudioProduct, o: Options) => {
  const picked = pickedSizes(p, o), q = o.sizeQty ?? {};
  const withQ = picked.filter(z => parseInt(q[z] || '0', 10) > 0);
  return withQ.length ? withQ.map(z => `${z} × ${q[z]}`).join(', ') : picked.join(', ');
};

/** Custom size limits (inches). */
export const CUSTOM_MIN = 0.5, CUSTOM_MAX = 60;
const okDim = (x?: string) => !!x && +x >= CUSTOM_MIN && +x <= CUSTOM_MAX;
/** Which dimensions a product's custom size needs: boxes and bags take three, flat items two. */
export const customKeys = (box: boolean): ['l' | 'w' | 'h', string][] => (box ? [['l', 'Length'], ['w', 'Width'], ['h', 'Height']] : [['l', 'Width'], ['h', 'Height']]);
/** True when the custom size is complete and inside the limits. */
export const customReady = (o: Options, box: boolean) => customKeys(box).every(([k]) => okDim(o.custom?.[k]));
/** Text for a custom size, or a reminder that it still needs entering. */
export const customText = (o: Options, box: boolean) => (customReady(o, box) ? `Custom ${customKeys(box).map(([k]) => +o.custom![k]!).join(' × ')} in` : 'Custom size (enter sizes)');

/**
 * Length / width / height boxes for "Custom size". The design is resized only when every box holds a valid size
 * and the customer leaves the box or presses Enter, never on each key press (owner test, 19 Dec 2026).
 */
export function CustomSize({ box, opts, setOpts, compact }: { box: boolean; opts: Options; setOpts: (o: Options) => void; compact?: boolean }) {
  const cur = opts.custom ?? { l: '', w: '', h: '' };
  const [v, setV] = useState(cur);
  useEffect(() => { setV(opts.custom ?? { l: '', w: '', h: '' }); }, [opts.custom?.l, opts.custom?.w, opts.custom?.h]); // eslint-disable-line react-hooks/exhaustive-deps
  const keys = customKeys(box);
  const bad = keys.filter(([k]) => v[k] && !okDim(v[k]));
  const empty = keys.some(([k]) => !v[k]);
  const apply = () => { if (bad.length || empty) return; if (keys.every(([k]) => v[k] === (cur[k] ?? ''))) return; setOpts({ ...opts, custom: { ...cur, ...v } }); };
  return (
    <div>
      <div className={cx('grid gap-2', box ? 'grid-cols-3' : 'grid-cols-2')}>
        {keys.map(([k, lab]) => (
          <label key={k} className="block"><span className="mb-1 block text-[11.5px] font-semibold text-[#6B7280]">{lab} (in)</span>
            <input inputMode="decimal" value={v[k] ?? ''} aria-invalid={!!(v[k] && !okDim(v[k]))}
              onChange={e => setV({ ...v, [k]: e.target.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').slice(0, 5) })}
              onBlur={apply} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }}
              className={cx('w-full rounded-lg border px-2.5 font-semibold outline-none focus:border-[#2B43F0]', compact ? 'h-9 text-[13.5px]' : 'h-10 text-[14px]', v[k] && !okDim(v[k]) ? 'border-[#D92D20]' : 'border-[#E3E6EE]')} /></label>
        ))}
      </div>
      <p className={cx('mt-1.5 text-[12px] leading-[1.45]', bad.length ? 'font-semibold text-[#B42318]' : 'text-[#6B7280]')}>
        {bad.length ? `Each size must be between ${CUSTOM_MIN} and ${CUSTOM_MAX} inches.` : empty ? 'Enter every size in inches. Your design is resized when you finish.' : 'Your design is resized to this size.'}
      </p>
    </div>
  );
}
