'use client';
/**
 * Right-hand panel of the 3D view for boxes, bags and pouches (owner pick "Sample B", 19 Dec 2026):
 * every side with Designed / + Add print, the product options, and a way to start when nothing is designed yet.
 */
import { ArrowRight, Plus, UploadCloud, Wand2, LayoutTemplate, AlertTriangle, Info } from 'lucide-react';
import { METHOD_NOTES, isBoxStyle, type StudioProduct, type StudioSide } from '@/data/studio';
import { sideDims, type Design, type Options, type Check } from './engine';
import { SideView } from './Canvas';
import { SizePicker, MaterialPicker, CustomSize } from './Options';
import { Chip } from './Props';
import { Label, cx } from './ui';

export function BoxPanel({ product, sides, design, opts, setOpts, stock, current, checks, onPick, onStart, onFix }: {
  product: StudioProduct; sides: StudioSide[]; design: Design; opts: Options; setOpts: (o: Options) => void; stock: string; current: string; checks: Check[];
  onPick: (side: string) => void; onStart: (how: 'upload' | 'starter' | 'templates') => void; onFix: (c: Check) => void;
}) {
  const used = (n: string) => (design[n]?.layers.length ?? 0) > 0;
  const done = sides.filter(s => used(s.name)).length;
  const notes = checks.filter(c => c.level !== 'ok');
  const chip = (on: boolean, z: string, onClick: () => void) => <Chip key={z} on={on} onClick={onClick}>{z}</Chip>;
  return (
    <div className="grid content-start gap-6">
      <div>
        <h2 className="text-[17px] font-extrabold tracking-[-.02em]">Your {product.name.toLowerCase()}</h2>
        <p className="mt-0.5 text-[12.5px] text-[#6B6860]">{sides.length} sides · {done ? `${done} designed` : 'nothing designed yet'}</p>
      </div>

      {!done && (
        <div className="grid gap-2 rounded-2xl bg-[#F7F7F5] p-4">
          <div className="text-[14px] font-bold">Start your design</div>
          <p className="-mt-1 text-[12.5px] leading-[1.5] text-[#6B6860]">Add your logo, pick a ready design, or click any side of the box.</p>
          <button type="button" onClick={() => onStart('upload')} className="ap-sbtn ap-sbtn-black h-10 justify-center"><UploadCloud size={16} />Upload your logo</button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => onStart('starter')} className="ap-sbtn h-10 justify-center bg-white"><Wand2 size={15} />Quick start</button>
            <button type="button" onClick={() => onStart('templates')} className="ap-sbtn h-10 justify-center bg-white"><LayoutTemplate size={15} />Templates</button>
          </div>
        </div>
      )}

      <div className="grid gap-1">
        {sides.map(s => {
          const d = sideDims(s), on = used(s.name);
          return (
            <button key={s.name} type="button" onClick={() => onPick(s.name)} title={`Design the ${s.name.toLowerCase()}`}
              className={cx('group flex items-center gap-3 rounded-xl px-2.5 py-2 text-left transition hover:bg-[#F4F1EB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2B43F0]', current === s.name && 'bg-[#F7F7F5]')}>
              <span className={cx('grid h-[46px] w-[64px] shrink-0 place-items-center overflow-hidden rounded-lg p-1', on ? 'bg-white ring-1 ring-[#E1DCD2]' : 'border-[1.5px] border-dashed border-[#CFCAC0] text-[#8A8578]')}>
                {on ? <SideView w={d.w} h={d.h} sd={design[s.name]} stock={stock} className="max-h-full max-w-full" /> : <Plus size={17} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-bold">{s.name}</span>
                <span className={cx('block text-[12px] font-semibold', on ? 'text-[#1E6B3E]' : 'text-[#2B43F0]')}>{on ? 'Designed' : '+ Add print'}</span>
              </span>
              <ArrowRight size={16} className="shrink-0 text-[#A19B8E] transition group-hover:translate-x-0.5 group-hover:text-[#0B0D12]" />
            </button>
          );
        })}
      </div>

      <div className="grid gap-4">
        <div>
          <Label>Size</Label>
          <SizePicker product={product} opts={opts} setOpts={setOpts} chip={chip} />
          {/custom/i.test(opts.size) && <div className="mt-2.5"><CustomSize box={isBoxStyle(product.style || 'flat')} opts={opts} setOpts={setOpts} compact /></div>}
        </div>
        <div>
          <Label>Material</Label>
          <MaterialPicker product={product} opts={opts} setOpts={setOpts} chip={chip} />
        </div>
        <div>
          <Label>Printing</Label>
          <div className="flex flex-wrap gap-2">{product.methods.map(m => <Chip key={m} on={opts.method === m} title={METHOD_NOTES[m]} onClick={() => setOpts({ ...opts, method: m })}>{m}</Chip>)}</div>
          {opts.method && METHOD_NOTES[opts.method] && <p className="mt-2 text-[12px] leading-[1.5] text-[#6B6860]">{METHOD_NOTES[opts.method]}</p>}
        </div>
      </div>

      {notes.length > 0 && done > 0 && (
        <div>
          <Label>Print check</Label>
          <ul className="grid gap-1.5">
            {notes.map((c, i) => (
              <li key={i}><button type="button" onClick={() => onFix(c)} className={cx('flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-semibold leading-[1.45]', c.level === 'info' ? 'bg-[#F4F2EE] font-medium text-[#55534D]' : 'bg-[#FFFBEB] text-[#92400E]')}>
                {c.level === 'info' ? <Info size={15} className="mt-px shrink-0" /> : <AlertTriangle size={15} className="mt-px shrink-0" />}{c.text}
              </button></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
