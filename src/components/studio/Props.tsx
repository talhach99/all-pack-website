'use client';
/* eslint-disable @next/next/no-img-element */
import { SizePicker, MaterialPicker, CustomSize } from './Options';
import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy, Trash2, Lock, Unlock, Bold, Italic, Underline, CaseUpper, AlignLeft, AlignCenter, AlignRight, FlipHorizontal2, FlipVertical2, CheckCircle2, AlertTriangle, Eraser, Crop,
  AlignStartVertical, AlignCenterVertical, AlignEndVertical, AlignStartHorizontal, AlignCenterHorizontal, AlignEndHorizontal, BringToFront, SendToBack, Group, Ungroup, Search, ChevronDown, Layers2, AlignHorizontalSpaceAround, AlignVerticalSpaceAround, Info } from 'lucide-react';
import { STUDIO_FONTS, fontLabel, isBoxStyle, type StudioProduct, METHOD_NOTES } from '@/data/studio';
import { dpiOf, fitText, sideDims, DEFAULT_ADJUST, type Layer, type TextProps, type Check, type Options, type Finish, type Mask, type Adjust } from './engine';
import { layerName, QrForm, type EditorApi } from './Panels';
import { Label, IconBtn, NumField, Slider, Swatches, Seg, cx } from './ui';

const Section = ({ title, children, right, id }: { title: string; children: React.ReactNode; right?: React.ReactNode; id?: string }) => <div id={id} className="scroll-mt-4 rounded-xl"><Label right={right}>{title}</Label>{children}</div>;
/** The text box keeps its own copy of what is typed, so a fast typist never loses a letter while the design updates. */
const TextBox = forwardRef<HTMLTextAreaElement, { id: string; value: string; onChange: (t: string) => void; onBlur: () => void; className: string }>(function TextBox({ id, value, onChange, onBlur, className }, ref) {
  const [v, setV] = useState(value);
  const typing = useRef(false);
  useEffect(() => { setV(value); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!typing.current) setV(value); }, [value]);
  return <textarea ref={ref} rows={Math.min(5, v.split('\n').length + 1)} value={v} aria-label="Text" className={className}
    onFocus={() => { typing.current = true; }} onBlur={() => { typing.current = false; if (v !== value) onChange(v); onBlur(); }}
    onChange={e => { setV(e.target.value); onChange(e.target.value); }} />;
});
export const Chip = ({ on, onClick, children, title }: { on: boolean; onClick: () => void; children: React.ReactNode; title?: string }) => (
  <button type="button" title={title} aria-pressed={on} onClick={onClick} className={cx('h-9 rounded-lg border px-3 text-[12.5px] font-semibold transition', on ? 'border-[#2B43F0] bg-[#EEF1FF] text-[#0A208C]' : 'border-[#E3E6EE] bg-white text-[#374151] hover:border-[#C3C9DA]')}>{children}</button>
);

const FINISHES: [Finish, string][] = [['none', 'None'], ['gold', 'Gold foil'], ['silver', 'Silver foil'], ['rosegold', 'Rose gold'], ['spotuv', 'Spot UV gloss'], ['emboss', 'Embossed']];
const MASKS: [Mask, string][] = [['none', 'None'], ['circle', 'Circle'], ['rounded', 'Rounded'], ['hexagon', 'Hexagon'], ['star', 'Star'], ['heart', 'Heart']];

/** Font chooser with search and every font shown in its own style. */
export function FontPicker({ value, onChange, custom }: { value: string; onChange: (f: string) => void; custom: { name: string }[] }) {
  const [open, setOpen] = useState(false), [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const off = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; window.addEventListener('pointerdown', off); return () => window.removeEventListener('pointerdown', off); }, [open]);
  const all = useMemo(() => [...custom.map(c => ({ name: c.name, cat: 'Your fonts', bold: false, italic: false })), ...STUDIO_FONTS], [custom]);
  const list = all.filter(f => !q || fontLabel(f.name).toLowerCase().includes(q.toLowerCase()) || f.cat.toLowerCase().includes(q.toLowerCase()));
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} className="flex h-10 w-full items-center justify-between rounded-lg border border-[#E3E6EE] bg-white px-3 text-left text-[15px] focus-visible:border-[#2B43F0] focus-visible:outline-none" style={{ fontFamily: `"${value}"` }}>
        <span className="truncate">{fontLabel(value)}</span><ChevronDown size={16} className="shrink-0 text-[#6B7280]" />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-11 z-30 overflow-hidden rounded-xl border border-[#E6E8EF] bg-white shadow-2xl">
          <label className="flex h-10 items-center gap-2 border-b border-[#EEF0F4] px-3"><Search size={15} className="text-[#9CA3AF]" /><input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Search fonts" className="w-full text-[13.5px] outline-none" aria-label="Search fonts" /></label>
          <div className="max-h-[320px] overflow-y-auto py-1">
            {[...new Set(list.map(f => f.cat))].map(cat => (
              <div key={cat}>
                <div className="px-3 pb-1 pt-2.5 text-[10.5px] font-bold uppercase tracking-[.08em] text-[#9CA3AF]">{cat}</div>
                {list.filter(f => f.cat === cat).map(f => (
                  <button key={f.name} type="button" onClick={() => { onChange(f.name); setOpen(false); }} className={cx('block w-full truncate px-3 py-2 text-left text-[17px] hover:bg-[#F6F7FB]', f.name === value && 'bg-[#EEF1FF] text-[#0A208C]')} style={{ fontFamily: `"${f.name}"` }}>{fontLabel(f.name)}</button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/** Product photos and short description at the top of the Product tab (replaces the old product page, owner 19 Dec 2026). */
function ProductInfoTop({ product }: { product: StudioProduct }) {
  const pics = [product.image, ...(product.gallery ?? [])].filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 4);
  const [big, setBig] = useState<string | null>(null);
  return (
    <div>
      <div className="text-[17px] font-extrabold tracking-[-.02em]">{product.name}</div>
      {product.desc && <p className="mt-1 text-[12.5px] leading-[1.5] text-[#6B7280]">{product.desc}</p>}
      {big && <button type="button" onClick={() => setBig(null)} className="mt-3 block w-full overflow-hidden rounded-xl bg-[#F8F4EA]" title="Close the large picture"><img src={big} alt={product.name} className="aspect-[4/3] w-full object-cover" /></button>}
      {pics.length > 1 && <div className="mt-3 grid grid-cols-4 gap-2">{pics.map(src => <button key={src} type="button" onClick={() => setBig(b => (b === src ? null : src))} aria-label="Show this picture larger" className={cx('aspect-[4/3] overflow-hidden rounded-lg bg-[#F8F4EA]', big === src && 'ring-2 ring-[#0A1433]')}><img src={src} alt="" className="h-full w-full object-cover" /></button>)}</div>}
      {product.minQty && <div className="mt-2.5 flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1E6B3E]"><CheckCircle2 size={14} />Minimum {product.minQty} pcs · free proof before printing</div>}
    </div>
  );
}
/** Fold-away details, print areas, file guidelines and ordering steps (from the old product page). */
function ProductInfoMore({ product, api }: { product: StudioProduct; api: EditorApi }) {
  const [open, setOpen] = useState('');
  const sec = (id: string, title: string, body: React.ReactNode) => (
    <div className="border-t border-[#EFEBE3]">
      <button type="button" onClick={() => setOpen(o => (o === id ? '' : id))} aria-expanded={open === id} className="flex w-full items-center justify-between py-3 text-left text-[14px] font-bold">{title}<span className="text-[18px] font-light">{open === id ? '−' : '+'}</span></button>
      {open === id && <div className="pb-4 text-[13px] leading-[1.6] text-[#45433E]">{body}</div>}
    </div>
  );
  return (
    <div>
      {sec('details', 'Product details', <ul className="grid gap-1.5">{(product.details?.length ? product.details : [product.desc]).map(d => <li key={d} className="flex gap-2"><span className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#0B0D12]" />{d}</li>)}</ul>)}
      {sec('areas', 'Print areas', <ul className="grid gap-1">{api.sides.map(sd => { const d = sideDims(sd); return <li key={sd.name} className="flex justify-between gap-4"><span>{sd.name}</span><span className="font-semibold">{+d.w.toFixed(2)} × {+d.h.toFixed(2)} in</span></li>; })}</ul>)}
      {sec('files', 'File guidelines', <div><FileGuide side={api.side} w={api.w} h={api.h} /><ul className="mt-2 grid gap-1.5"><li>Upload PNG, JPG, SVG or WebP, or build everything in the studio.</li><li>Pictures of 150 DPI or more at printed size (300 DPI is best). The studio warns you if one is too small.</li><li>Keep text inside the safe area; backgrounds can run to the trim line.</li></ul></div>)}
      {sec('process', 'How ordering works', <ol className="grid gap-1"><li>1. Design it here, or send us your idea.</li><li>2. We check your files and confirm the price.</li><li>3. You approve a free digital proof.</li><li>4. We print and deliver.</li></ol>)}
      <div className="border-t border-[#EFEBE3]" />
    </div>
  );
}

export function ProductOptions({ api, product, opts, setOpts, checks, onFix }: { api: EditorApi; product: StudioProduct; opts: Options; setOpts: (o: Options) => void; checks: Check[]; onFix: (c: Check) => void }) {
  const box = isBoxStyle(product.style || 'flat'), custom = /custom/i.test(opts.size);
  return (
    <div className="grid gap-5">
      <ProductInfoTop product={product} />
      <div>
        <Label>{product.style === 'apparel' ? 'Sizes' : 'Size'}</Label>
        <SizePicker product={product} opts={opts} setOpts={setOpts} chip={(on, z, onClick) => <Chip key={z} on={on} onClick={onClick}>{z}</Chip>} />
      </div>
      {custom && <div className="-mt-2"><CustomSize box={box} opts={opts} setOpts={setOpts} /></div>}
      <div>
        <Label>{product.style === 'apparel' ? 'Colour' : 'Material'}</Label>
        <MaterialPicker product={product} opts={opts} setOpts={setOpts} chip={(on, z, onClick) => <Chip key={z} on={on} onClick={onClick}>{z}</Chip>} />
      </div>
      <div>
        <Label>Printing</Label>
        <div className="grid gap-2">
          {product.methods.map(m => (
            <button key={m} type="button" onClick={() => setOpts({ ...opts, method: m })} className={cx('flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-[13.5px] font-semibold transition', opts.method === m ? 'border-[#2B43F0] bg-[#F7F8FF] text-[#0A208C] ring-1 ring-[#2B43F0]' : 'border-[#E3E6EE] hover:border-[#C3C9DA]')}>
              <span>{m}<span className="block text-[11.5px] font-medium text-[#6B7280]">{METHOD_NOTES[m] ?? 'Our team will confirm the best option.'}</span></span>
              {opts.method === m && <CheckCircle2 size={17} className="shrink-0 text-[#2B43F0]" />}
            </button>
          ))}
        </div>
      </div>
      <ProductInfoMore product={product} api={api} />
      {checks.some(c => c.level !== 'ok') && <div>
        <Label>Print check</Label>
        <ul className="grid gap-1.5">
          {checks.filter(c => c.level !== 'ok').map((c, i) => (
            <li key={i}>
              <button type="button" disabled={!c.layer} onClick={() => onFix(c)} className={cx('flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-semibold leading-[1.45]', c.level === 'ok' ? 'bg-[#F0FDF4] text-[#166534]' : c.level === 'info' ? 'bg-[#F4F2EE] font-medium text-[#55534D]' : 'bg-[#FFFBEB] text-[#92400E]', c.layer && 'hover:brightness-[.98]')}>
                {c.level === 'ok' ? <CheckCircle2 size={15} className="mt-px shrink-0" /> : c.level === 'info' ? <Info size={15} className="mt-px shrink-0" /> : <AlertTriangle size={15} className="mt-px shrink-0" />}{c.text}
              </button>
            </li>
          ))}
        </ul>
      </div>}
    </div>
  );
}

function Multi({ api }: { api: EditorApi }) {
  const ids = api.sel.map(l => l.id), grouped = api.sel.every(l => l.group && l.group === api.sel[0].group);
  return (
    <div className="grid gap-5">
      <div className="flex items-center justify-between">
        <div className="text-[17px] font-extrabold tracking-[-.02em]">{grouped ? 'Group' : `${ids.length} items`}</div>
        <div className="flex">
          <IconBtn title="Duplicate" onClick={() => api.duplicate(ids)}><Copy size={16} /></IconBtn>
          <IconBtn title="Delete" onClick={() => api.remove(ids)} className="hover:!bg-[#FEF2F2] hover:!text-[#B91C1C]"><Trash2 size={16} /></IconBtn>
        </div>
      </div>
      <button type="button" className="ap-sbtn justify-center" onClick={() => (grouped ? api.ungroup(ids) : api.group(ids))}>{grouped ? <><Ungroup size={16} />Ungroup</> : <><Group size={16} />Group together</>}</button>
      <Section title="Align with each other">
        <div className="grid grid-cols-6 gap-1 rounded-lg bg-[#F1F3F9] p-1">
          <IconBtn title="Align left" onClick={() => api.align(ids, 'left')}><AlignStartVertical size={16} /></IconBtn>
          <IconBtn title="Align centres" onClick={() => api.align(ids, 'hcenter')}><AlignCenterVertical size={16} /></IconBtn>
          <IconBtn title="Align right" onClick={() => api.align(ids, 'right')}><AlignEndVertical size={16} /></IconBtn>
          <IconBtn title="Align top" onClick={() => api.align(ids, 'top')}><AlignStartHorizontal size={16} /></IconBtn>
          <IconBtn title="Align middles" onClick={() => api.align(ids, 'vcenter')}><AlignCenterHorizontal size={16} /></IconBtn>
          <IconBtn title="Align bottom" onClick={() => api.align(ids, 'bottom')}><AlignEndHorizontal size={16} /></IconBtn>
        </div>
      </Section>
      {ids.length > 2 && <Section title="Space evenly">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="ap-sbtn justify-center" onClick={() => api.distribute(ids, 'h')}><AlignHorizontalSpaceAround size={16} />Across</button>
          <button type="button" className="ap-sbtn justify-center" onClick={() => api.distribute(ids, 'v')}><AlignVerticalSpaceAround size={16} />Down</button>
        </div>
      </Section>}
      {api.sides.length > 1 && <button type="button" className="ap-sbtn justify-center" onClick={() => api.copyToSides(ids)}><Layers2 size={16} />Copy to every side</button>}
      <button type="button" className="ap-sbtn justify-center" onClick={() => api.select([])}>Done</button>
    </div>
  );
}

/** Right panel: the selected item(s), or the product options and print check. */
export function Properties({ api, product, opts, setOpts, checks, onFix, textRef }: {
  api: EditorApi; product: StudioProduct; opts: Options; setOpts: (o: Options) => void; checks: Check[]; onFix: (c: Check) => void; textRef: React.RefObject<HTMLTextAreaElement | null>;
}) {
  const [qrEdit, setQrEdit] = useState(false);
  if (!api.sel.length) return <ProductOptions api={api} product={product} opts={opts} setOpts={setOpts} checks={checks} onFix={onFix} />;
  if (api.sel.length > 1) return <Multi api={api} />;
  const l = api.sel[0];
  const set = (patch: Partial<Layer>, mode: 'now' | 'later' = 'later') => api.update({ ...l, ...patch } as Layer, mode);
  const setText = (patch: Partial<TextProps>, mode: 'now' | 'later' = 'later') => { if (l.kind === 'text') api.update(fitText({ ...l, text: { ...l.text, ...patch } }), mode); };
  const setAdj = (patch: Partial<Adjust>, mode: 'now' | 'later' = 'later') => { if (l.kind === 'image') api.update({ ...l, image: { ...l.image, adjust: { ...DEFAULT_ADJUST, ...l.image.adjust, ...patch } } }, mode); };
  const adj = l.kind === 'image' ? { ...DEFAULT_ADJUST, ...l.image.adjust } : DEFAULT_ADJUST;
  const fontInfo = l.kind === 'text' ? STUDIO_FONTS.find(f => f.name === l.text.font) : undefined;
  return (
    <div className="grid gap-5">
      <div className="flex items-center justify-between">
        <div className="min-w-0 truncate text-[17px] font-extrabold tracking-[-.02em]">{layerName(l)}</div>
        <div className="flex">
          <IconBtn title="Duplicate (Ctrl+D)" onClick={() => api.duplicate([l.id])}><Copy size={16} /></IconBtn>
          <IconBtn title={l.locked ? 'Unlock' : 'Lock'} onClick={() => set({ locked: !l.locked }, 'now')}>{l.locked ? <Lock size={16} /> : <Unlock size={16} />}</IconBtn>
          <IconBtn title="Delete (Del)" onClick={() => api.remove([l.id])} className="hover:!bg-[#FEF2F2] hover:!text-[#B91C1C]"><Trash2 size={16} /></IconBtn>
        </div>
      </div>

      {l.kind === 'image' && <>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="ap-sbtn ap-sbtn-pri justify-center" onClick={() => api.openBg(l)}><Eraser size={16} />Remove background</button>
          <button type="button" className="ap-sbtn justify-center" onClick={() => api.openCrop(l)}><Crop size={16} />Crop</button>
        </div>
        {api.uploads.length > 1 && <ReplaceImage api={api} l={l} />}
        {l.image.orig && <button type="button" className="-mt-2 text-left text-[12.5px] font-semibold text-[#2B43F0]" onClick={() => set({ image: { ...l.image, src: l.image.orig!, orig: undefined } } as Partial<Layer>, 'now')}>Restore the original picture</button>}
        <div className={cx('flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-[12.5px] font-semibold leading-[1.45]', dpiOf(l) >= 300 ? 'bg-[#F0FDF4] text-[#166534]' : dpiOf(l) >= 150 ? 'bg-[#F0F9FF] text-[#075985]' : 'bg-[#FFFBEB] text-[#92400E]')}>
          {dpiOf(l) >= 150 ? <CheckCircle2 size={16} className="mt-px shrink-0" /> : <AlertTriangle size={16} className="mt-px shrink-0" />}
          <span>{dpiOf(l) >= 300 ? 'Excellent print quality' : dpiOf(l) >= 150 ? 'Good print quality' : 'May print blurry — use a larger file or make it smaller'}<span className="block font-medium opacity-80">{dpiOf(l)} DPI at this size</span></span>
        </div>
        <Section title="Shape"><div className="flex flex-wrap gap-1.5">{MASKS.map(([m, t]) => <Chip key={m} on={(l.image.mask ?? 'none') === m} onClick={() => set({ image: { ...l.image, mask: m } } as Partial<Layer>, 'now')}>{t}</Chip>)}</div></Section>
        <Section title="Adjust" right={(adj.brightness || adj.contrast || adj.saturation || adj.gray || adj.tint) ? <button type="button" className="normal-case tracking-normal text-[#2B43F0]" onClick={() => setAdj(DEFAULT_ADJUST, 'now')}>Reset</button> : undefined}>
          <div className="grid gap-3.5">
            <Slider label="Brightness" value={adj.brightness} min={-100} max={100} onChange={v => setAdj({ brightness: v })} onDone={api.commit} />
            <Slider label="Contrast" value={adj.contrast} min={-100} max={100} onChange={v => setAdj({ contrast: v })} onDone={api.commit} />
            <Slider label="Saturation" value={adj.saturation} min={-100} max={100} onChange={v => setAdj({ saturation: v })} onDone={api.commit} />
            <div className="flex gap-1.5"><Chip on={adj.gray} onClick={() => setAdj({ gray: !adj.gray }, 'now')}>Black and white</Chip><Chip on={!!adj.tint} onClick={() => setAdj({ tint: adj.tint ? '' : '#0B0D12' }, 'now')} title="Turns the picture into one colour, for foil or one-colour printing">One colour</Chip></div>
            {adj.tint && <Swatches value={adj.tint} extra={api.brandColors} onChange={c => setAdj({ tint: c }, 'now')} />}
          </div>
        </Section>
      </>}

      {l.kind === 'text' && <>
        <TextBox ref={textRef} id={l.id} value={l.text.text} onChange={t => setText({ text: t })} onBlur={api.commit}
          className="w-full resize-none rounded-lg border border-[#E3E6EE] px-3 py-2.5 text-[15px] font-medium outline-none focus:border-[#2B43F0] focus:ring-2 focus:ring-[#2B43F0]/15" />
        <div id="sp-font" className="scroll-mt-4 rounded-xl"><FontPicker value={l.text.font} custom={api.fonts} onChange={f => { const fi = STUDIO_FONTS.find(x => x.name === f); const patch = { font: f, bold: fi ? (fi.bold ? l.text.bold : false) : l.text.bold, italic: fi && !fi.italic ? false : l.text.italic }; setText(patch, 'now'); document.fonts?.load(`700 40px "${f}"`).then(() => api.update(fitText({ ...l, text: { ...l.text, ...patch } }), 'later')); }} /></div>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <NumField value={l.text.size * 72} decimals={0} suffix="pt" step={1} min={4} max={2000} onChange={v => setText({ size: v / 72 })} />
          <div className="flex rounded-lg bg-[#F1F3F9] p-1">
            <IconBtn title="Bold" active={l.text.bold} disabled={!!fontInfo && !fontInfo.bold} onClick={() => setText({ bold: !l.text.bold }, 'now')} className="!h-8 !w-8"><Bold size={15} /></IconBtn>
            <IconBtn title="Italic" active={l.text.italic} disabled={!!fontInfo && !fontInfo.italic} onClick={() => setText({ italic: !l.text.italic }, 'now')} className="!h-8 !w-8"><Italic size={15} /></IconBtn>
            <IconBtn title="Underline" active={!!l.text.underline} onClick={() => setText({ underline: !l.text.underline }, 'now')} className="!h-8 !w-8"><Underline size={15} /></IconBtn>
            <IconBtn title="Capitals" active={!!l.text.upper} onClick={() => setText({ upper: !l.text.upper }, 'now')} className="!h-8 !w-8"><CaseUpper size={15} /></IconBtn>
          </div>
        </div>
        {!l.text.curve && <Seg value={l.text.align} onChange={v => setText({ align: v }, 'now')} options={[['left', <AlignLeft key="l" size={15} />, 'Align left'], ['center', <AlignCenter key="c" size={15} />, 'Align centre'], ['right', <AlignRight key="r" size={15} />, 'Align right']]} />}
        <Section id="sp-colour" title="Text colour"><Swatches value={l.text.color} extra={api.brandColors} onChange={c => setText({ color: c }, 'now')} /></Section>
        <div id="sp-curve" className="scroll-mt-4 rounded-xl"><Slider label="Curve" value={l.text.curve} min={-100} max={100} onChange={v => setText({ curve: v })} onDone={api.commit} /></div>
        <Slider label="Letter spacing" value={l.text.spacing} min={-10} max={80} onChange={v => setText({ spacing: v })} onDone={api.commit} />
        {!l.text.curve && l.text.text.includes('\n') && <Slider label="Line spacing" value={Math.round((l.text.lineH ?? 1.2) * 100)} min={80} max={250} unit="%" onChange={v => setText({ lineH: v / 100 })} onDone={api.commit} />}
        <Section title="Outline" right={<input type="checkbox" aria-label="Outline" className="h-4 w-4 accent-[#2B43F0]" checked={!!l.text.stroke} onChange={e => setText({ stroke: e.target.checked ? { color: '#FFFFFF', w: l.text.size * 0.04 } : undefined }, 'now')} />}>
          {l.text.stroke && <div className="grid gap-3"><Swatches value={l.text.stroke.color} extra={api.brandColors} onChange={c => setText({ stroke: { ...l.text.stroke!, color: c } }, 'now')} /><Slider label="Thickness" value={Math.round((l.text.stroke.w / l.text.size) * 100)} min={1} max={20} onChange={v => setText({ stroke: { ...l.text.stroke!, w: (v / 100) * l.text.size } })} onDone={api.commit} /></div>}
        </Section>
        <Section title="Shadow" right={<input type="checkbox" aria-label="Shadow" className="h-4 w-4 accent-[#2B43F0]" checked={!!l.text.shadow} onChange={e => setText({ shadow: e.target.checked ? { color: '#0000004D', blur: l.text.size * 0.08, x: l.text.size * 0.04, y: l.text.size * 0.05 } : undefined }, 'now')} />}>
          {l.text.shadow && <div className="grid gap-3"><Swatches value={l.text.shadow.color.slice(0, 7)} onChange={c => setText({ shadow: { ...l.text.shadow!, color: c + '66' } }, 'now')} /><Slider label="Softness" value={Math.round((l.text.shadow.blur / l.text.size) * 100)} min={0} max={40} onChange={v => setText({ shadow: { ...l.text.shadow!, blur: (v / 100) * l.text.size } })} onDone={api.commit} /><Slider label="Distance" value={Math.round((l.text.shadow.y / l.text.size) * 100)} min={0} max={30} onChange={v => setText({ shadow: { ...l.text.shadow!, x: (v / 100) * l.text.size * 0.8, y: (v / 100) * l.text.size } })} onDone={api.commit} /></div>}
        </Section>
      </>}

      {l.kind === 'shape' && <>
        {l.shape.shape !== 'line' && <Section id="sp-colour" title="Fill"><Swatches value={l.shape.fill} extra={api.brandColors} allowNone onChange={c => set({ shape: { ...l.shape, fill: c } } as Partial<Layer>, 'now')} /></Section>}
        <Section title={l.shape.shape === 'line' ? 'Line colour' : 'Outline'}><Swatches value={l.shape.stroke} extra={api.brandColors} onChange={c => set({ shape: { ...l.shape, stroke: c, strokeW: l.shape.strokeW || 0.04 } } as Partial<Layer>, 'now')} /></Section>
        <Slider label={l.shape.shape === 'line' ? 'Line thickness' : 'Outline thickness'} value={Math.round(l.shape.strokeW * 72)} min={0} max={36} unit=" pt" onChange={v => set({ shape: { ...l.shape, strokeW: v / 72 } } as Partial<Layer>)} onDone={api.commit} />
      </>}

      {l.kind === 'path' && <>
        <Section id="sp-colour" title="Colour"><Swatches value={l.path.color} extra={api.brandColors} onChange={c => set({ path: { ...l.path, color: c } } as Partial<Layer>, 'now')} /></Section>
        {l.path.mode === 'stroke' && <Slider label="Line thickness" value={Math.round(l.path.sw * 10) / 10} min={0.5} max={4} step={0.25} onChange={v => set({ path: { ...l.path, sw: v } } as Partial<Layer>)} onDone={api.commit} />}
        {l.path.qr && <>
          <label className="flex items-center gap-2 text-[13px] font-semibold"><input type="checkbox" className="h-4 w-4 accent-[#2B43F0]" checked={!!l.path.bg} onChange={e => set({ path: { ...l.path, bg: e.target.checked ? '#FFFFFF' : undefined } } as Partial<Layer>, 'now')} />White box behind the code (easier to scan)</label>
          <button type="button" className="ap-sbtn justify-center" onClick={() => setQrEdit(v => !v)}>{qrEdit ? 'Close' : 'Change what the code opens'}</button>
          {qrEdit && <QrForm api={api} edit={l} onDone={() => setQrEdit(false)} />}
        </>}
      </>}

      {product.style !== 'apparel' && (
        <Section id="sp-finish" title="Print finish">
          <div className="flex flex-wrap gap-1.5">{FINISHES.map(([f, t]) => <Chip key={f} on={(l.finish ?? 'none') === f} onClick={() => set({ finish: f === 'none' ? undefined : f }, 'now')}>{t}</Chip>)}</div>
          {l.finish && <p className="mt-2 text-[11.5px] leading-[1.5] text-[#6B7280]">Shown as a preview. Our team confirms the finish with your quote.</p>}
        </Section>
      )}

      <Section id="sp-position" title="Size and position">
        <div className="grid grid-cols-2 gap-2">
          <NumField value={l.w} suffix="W in" onChange={v => { if (l.kind === 'text') setText({ size: l.text.size * (v / l.w) }); else set(l.kind === 'shape' ? { w: v } : { w: v, h: (v / l.w) * l.h }); }} />
          <NumField value={l.h} suffix="H in" onChange={v => { if (l.kind === 'text') setText({ size: l.text.size * (v / l.h) }); else set(l.kind === 'shape' ? { h: v } : { h: v, w: (v / l.h) * l.w }); }} />
          <NumField value={l.rot} decimals={0} suffix="° turn" step={1} min={0} max={360} onChange={v => set({ rot: v % 360 })} />
          <NumField value={Math.round((l.opacity ?? 1) * 100)} decimals={0} suffix="% visible" step={5} min={5} max={100} onChange={v => set({ opacity: v / 100 })} />
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          <IconBtn title="Centre on the page, left to right" onClick={() => api.align([l.id], 'hcenter')}><AlignCenterVertical size={16} /></IconBtn>
          <IconBtn title="Centre on the page, top to bottom" onClick={() => api.align([l.id], 'vcenter')}><AlignCenterHorizontal size={16} /></IconBtn>
          <IconBtn title="Mirror left to right" active={!!l.flipX} onClick={() => set({ flipX: !l.flipX }, 'now')}><FlipHorizontal2 size={16} /></IconBtn>
          <IconBtn title="Flip upside down" active={!!l.flipY} onClick={() => set({ flipY: !l.flipY }, 'now')}><FlipVertical2 size={16} /></IconBtn>
          <IconBtn title="Bring to front" onClick={() => api.arrange([l.id], 'front')}><BringToFront size={16} /></IconBtn>
          <IconBtn title="Send to back" onClick={() => api.arrange([l.id], 'back')}><SendToBack size={16} /></IconBtn>
          {api.sides.length > 1 && <IconBtn title="Copy to every side" onClick={() => api.copyToSides([l.id])}><Layers2 size={16} /></IconBtn>}
        </div>
      </Section>
      <button type="button" className="ap-sbtn justify-center" onClick={() => api.select([])}>Done</button>
    </div>
  );
}

/** Swap the picture for another upload, keeping its position and width. */
function ReplaceImage({ api, l }: { api: EditorApi; l: Extract<Layer, { kind: 'image' }> }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" className="ap-sbtn w-full justify-center" onClick={() => setOpen(o => !o)} aria-expanded={open}>Replace with another picture</button>
      {open && (
        <div className="mt-2 grid grid-cols-4 gap-2 rounded-xl border border-[#E6E8EF] p-2.5">
          {api.uploads.filter(u => u.url !== l.image.src).map(u => (
            <button key={u.url} type="button" title={u.name} onClick={() => { const r = u.origW / u.origH || 1; api.update({ ...l, h: l.w / r, image: { src: u.url, name: u.name, origW: u.origW, origH: u.origH } }, 'now'); setOpen(false); }}
              className="grid aspect-square place-items-center rounded-lg border border-[#E6E8EF] bg-[repeating-conic-gradient(#F3F4F6_0_25%,#fff_0_50%)] bg-[length:12px_12px] p-1 hover:border-[#2B43F0]">
              <img src={u.url} alt={u.name} className="max-h-full max-w-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** "File guidelines" link that opens the print rules for this product. */
export function FileGuide({ side, w, h }: { side: string; w: number; h: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-1">
      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} className="text-[13px] font-semibold text-[#2B43F0] hover:underline">{open ? 'Hide file guidelines' : 'File guidelines'}</button>
      {open && (
        <ul className="mt-2 grid gap-1.5 rounded-xl bg-[#F6F7FB] p-3.5 text-[12.5px] leading-[1.5] text-[#374151]">
          <li><b>{side}:</b> print area {+w.toFixed(2)} × {+h.toFixed(2)} in, plus 0.125 in bleed.</li>
          <li>Keep words and logos inside the blue safe line; colours and pictures can run to the red trim line.</li>
          <li>Use pictures of at least 150 DPI at their printed size (300 DPI is best). The studio warns you if a picture is too small.</li>
          <li>PNG, JPG, SVG or WebP. Logos print sharpest as SVG or a large PNG with a transparent background.</li>
          <li>Colours are converted for print; very bright screen colours may print slightly softer. Our team checks every file and sends a proof.</li>
        </ul>
      )}
    </div>
  );
}
