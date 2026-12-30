'use client';
import type { PackId } from '@/lib/pack';
import { createContext, useCallback, useContext, useMemo, useState } from 'react';

/** What the visitor builds on the Enterprise page (specification, brand, launch date) travels with the request form at the end. */
export type Attached = { id: 'spec' | 'brand' | 'date'; title: string; lines: string[] };
export const BRAND_COLORS = [
  { name: 'Midnight navy', hex: '#0E1D42' }, { name: 'Oxblood', hex: '#4B1420' }, { name: 'Forest', hex: '#1F3B30' },
  { name: 'Charcoal', hex: '#29292C' }, { name: 'Plum', hex: '#3A1D3E' }, { name: 'Espresso', hex: '#36251D' },
];
export const SAMPLE_NAME = 'Maren';
type Ctx = {
  /** Structure chosen in the top tiles or in the builder; both show the same one. */
  pack: PackId; setPack: (v: PackId) => void;
  brand: string; setBrand: (v: string) => void; color: string; setColor: (v: string) => void;
  attached: Attached[]; attach: (a: Attached, go?: boolean) => void; detach: (id: Attached['id']) => void;
};
const C = createContext<Ctx | null>(null);
export const useEnt = () => { const v = useContext(C); if (!v) throw new Error('EntProvider missing'); return v; };

export function EntProvider({ children }: { children: React.ReactNode }) {
  const [pack, setPack] = useState<PackId>('shipping');
  const [brand, setBrand] = useState('');
  const [color, setColor] = useState(BRAND_COLORS[0].hex);
  const [attached, set] = useState<Attached[]>([]);
  const attach = useCallback((a: Attached, go = true) => {
    set(o => [...o.filter(x => x.id !== a.id), a]);
    if (go) requestAnimationFrame(() => document.getElementById('start')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  }, []);
  const detach = useCallback((id: Attached['id']) => set(o => o.filter(x => x.id !== id)), []);
  const v = useMemo(() => ({ pack, setPack, brand, setBrand, color, setColor, attached, attach, detach }), [pack, brand, color, attached, attach, detach]);
  return <C.Provider value={v}>{children}</C.Provider>;
}

/** Row of choices drawn as square buttons; one or several can be on. */
export function Choice({ label, options, on, pick, multi }: { label: string; options: { id: string; name: string }[]; on: string[]; pick: (id: string) => void; multi?: boolean }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2.5 text-[15px] font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2" role={multi ? undefined : 'radiogroup'}>
        {options.map(o => {
          const is = on.includes(o.id);
          return <button key={o.id} type="button" role={multi ? 'checkbox' : 'radio'} aria-checked={is} onClick={() => pick(o.id)}
            className={`min-h-[44px] rounded-md border px-4 text-[15px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B43F0] ${is ? 'border-[#0A1433] bg-[#0A1433] text-white' : 'border-[#C9C6BE] bg-white text-[#0B0D12] hover:border-[#0B0D12]'}`}>{o.name}</button>;
        })}
      </div>
    </fieldset>
  );
}
