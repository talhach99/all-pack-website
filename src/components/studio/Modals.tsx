'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { X, Loader2, Wand2, Sparkles, Undo2, MousePointerClick, Check } from 'lucide-react';
import { removeBackground, removePickedColor } from './bgremove';
import { sendBlob } from './upload';
import type { ImageLayer } from './engine';
import { Slider, cx } from './ui';

function Modal({ title, onClose, children, footer, wide }: { title: string; onClose: () => void; children: React.ReactNode; footer: React.ReactNode; wide?: boolean }) {
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-[#0B0D12]/45 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className={cx('flex max-h-[94dvh] w-full flex-col overflow-hidden rounded-3xl bg-white shadow-2xl', wide ? 'max-w-[1000px]' : 'max-w-[760px]')}>
        <div className="flex items-center justify-between border-b border-[#EEF0F4] px-5 py-4"><h2 className="text-[17px] font-extrabold tracking-[-.02em]">{title}</h2><button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-[#F1F3F9]"><X size={18} /></button></div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        <div className="flex items-center justify-end gap-2 border-t border-[#EEF0F4] px-5 py-3.5">{footer}</div>
      </div>
    </div>
  );
}
const checker = 'bg-[repeating-conic-gradient(#E9EBF0_0_25%,#fff_0_50%)] bg-[length:18px_18px]';

/** Background remover: runs automatically on open; customers can click any colour to remove more, then apply. */
export function BgRemover({ layer, onApply, onClose }: { layer: ImageLayer; onApply: (url: string) => void; onClose: () => void }) {
  const original = layer.image.src;
  const [stack, setStack] = useState<string[]>([original]);
  const blobs = useRef(new Map<string, Blob>()); // kept in memory: reading blob: links back with fetch is blocked by the site's security policy
  const [busy, setBusy] = useState(''), [err, setErr] = useState(''), [method, setMethod] = useState<'color' | 'ai' | ''>('');
  const [tol, setTol] = useState(42), [inside, setInside] = useState(false), [pick, setPick] = useState(false), [before, setBefore] = useState(false);
  const cur = stack[stack.length - 1];
  const push = (b: Blob) => { const u = URL.createObjectURL(b); blobs.current.set(u, b); setStack(s => [...s, u]); };
  const run = async (forceAi = false, from = original) => {
    setErr(''); setBusy(forceAi ? 'Finding the main subject…' : 'Removing the background…');
    try { const r = await removeBackground(from, { everywhere: inside, tol, forceAi, onStage: setBusy }); push(r.blob); setMethod(r.method); }
    catch { setErr(forceAi ? 'The AI could not run on this device. Try the colour tools instead.' : 'Could not process this picture.'); }
    finally { setBusy(''); }
  };
  useEffect(() => { run(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const imgRef = useRef<HTMLImageElement>(null);
  const onPick = async (e: React.MouseEvent) => {
    if (!pick || busy || !imgRef.current) return;
    const r = imgRef.current.getBoundingClientRect();
    setBusy('Removing that colour…');
    try { push(await removePickedColor(cur, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, tol, inside)); } catch { setErr('Could not remove that colour.'); }
    setBusy('');
  };
  const apply = async () => {
    if (stack.length < 2) { onClose(); return; }
    setBusy('Saving…');
    try { const b = blobs.current.get(cur); if (!b) throw new Error('Nothing to save'); onApply(await sendBlob(b, `${layer.image.name.replace(/\.[a-z0-9]+$/i, '')}-cutout.png`)); }
    catch (x) { setErr((x as Error).message); setBusy(''); }
  };
  return (
    <Modal title="Remove background" onClose={onClose} wide footer={<>
      <button type="button" className="ap-sbtn" onClick={onClose}>Cancel</button>
      <button type="button" className="ap-sbtn ap-sbtn-pri" disabled={!!busy} onClick={apply}><Check size={16} />Apply</button>
    </>}>
      <div className="grid gap-0 md:grid-cols-[1fr_300px]">
        <div className={cx('relative grid min-h-[320px] place-items-center p-6', checker)}>
          <img ref={imgRef} src={before ? original : cur} alt="Your picture" onClick={onPick} className={cx('max-h-[56dvh] max-w-full object-contain', pick && 'cursor-crosshair')} />
          {busy && <div className="absolute inset-0 grid place-items-center bg-white/60"><span className="flex items-center gap-2 rounded-xl bg-[#0B0D12] px-4 py-2.5 text-[13.5px] font-semibold text-white"><Loader2 size={16} className="animate-spin" />{busy}</span></div>}
          <button type="button" onPointerDown={() => setBefore(true)} onPointerUp={() => setBefore(false)} onPointerLeave={() => setBefore(false)} className="absolute bottom-3 left-3 rounded-lg bg-white/95 px-3 py-1.5 text-[12px] font-semibold shadow">Hold to see before</button>
        </div>
        <div className="grid content-start gap-4 border-t border-[#EEF0F4] p-5 md:border-l md:border-t-0">
          <p className="text-[13px] leading-[1.55] text-[#4B5563]">{method === 'ai' ? 'The AI cut out the main subject.' : method === 'color' ? 'The plain background was removed.' : 'Working on your picture…'} Not quite right? Use the tools below.</p>
          <button type="button" className="ap-sbtn justify-center" disabled={!!busy} onClick={() => run(false)}><Wand2 size={16} />Automatic (logos and plain backgrounds)</button>
          <button type="button" className="ap-sbtn justify-center" disabled={!!busy} onClick={() => run(true)}><Sparkles size={16} />AI cut-out (photos and products)</button>
          <button type="button" className={cx('ap-sbtn justify-center', pick && '!border-[#2B43F0] !bg-[#EEF1FF] !text-[#0A208C]')} onClick={() => setPick(p => !p)}><MousePointerClick size={16} />{pick ? 'Click a colour on the picture' : 'Click to remove a colour'}</button>
          <Slider label="Colour tolerance" value={tol} min={5} max={120} onChange={setTol} />
          <label className="flex items-start gap-2 text-[13px] leading-[1.45]"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-[#2B43F0]" checked={inside} onChange={e => setInside(e.target.checked)} />Also remove the colour inside letters and shapes (like the middle of an “O”)</label>
          <button type="button" className="ap-sbtn justify-center" disabled={stack.length < 2 || !!busy} onClick={() => setStack(s => s.slice(0, -1))}><Undo2 size={16} />Undo last step</button>
          {err && <p className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-[12.5px] font-semibold text-[#B91C1C]">{err}</p>}
        </div>
      </div>
    </Modal>
  );
}

type Crop = { x: number; y: number; w: number; h: number };
/** Crop window over the full picture; drag the box or its corners. */
export function Cropper({ layer, onApply, onClose }: { layer: ImageLayer; onApply: (c: Crop) => void; onClose: () => void }) {
  const [c, setC] = useState<Crop>(layer.image.crop ?? { x: 0, y: 0, w: 1, h: 1 });
  const [ratio, setRatio] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ mode: string; sx: number; sy: number; c: Crop } | null>(null);
  const R = layer.image.origW / layer.image.origH || 1; // picture aspect
  const setAspect = (r: number | null) => {
    setRatio(r); if (!r) return;
    const want = r / R; // crop w/h in fractions
    let w = c.w, h = w / want; if (h > 1) { h = 1; w = want; } if (w > 1) { w = 1; h = 1 / want; }
    setC({ x: Math.min(1 - w, Math.max(0, c.x + (c.w - w) / 2)), y: Math.min(1 - h, Math.max(0, c.y + (c.h - h) / 2)), w, h });
  };
  const down = (mode: string) => (e: React.PointerEvent) => { e.stopPropagation(); (e.target as Element).setPointerCapture(e.pointerId); drag.current = { mode, sx: e.clientX, sy: e.clientY, c }; };
  const move = (e: React.PointerEvent) => {
    const d = drag.current, el = box.current; if (!d || !el) return;
    const r = el.getBoundingClientRect(), dx = (e.clientX - d.sx) / r.width, dy = (e.clientY - d.sy) / r.height, o = d.c;
    if (d.mode === 'move') { setC({ ...o, x: Math.min(1 - o.w, Math.max(0, o.x + dx)), y: Math.min(1 - o.h, Math.max(0, o.y + dy)) }); return; }
    let { x, y, w, h } = o;
    if (d.mode.includes('e')) w = Math.min(1 - x, Math.max(0.05, o.w + dx));
    if (d.mode.includes('s')) h = Math.min(1 - y, Math.max(0.05, o.h + dy));
    if (d.mode.includes('w')) { const nx = Math.min(o.x + o.w - 0.05, Math.max(0, o.x + dx)); w = o.w + o.x - nx; x = nx; }
    if (d.mode.includes('n')) { const ny = Math.min(o.y + o.h - 0.05, Math.max(0, o.y + dy)); h = o.h + o.y - ny; y = ny; }
    if (ratio) { const want = ratio / R; if (d.mode.includes('e') || d.mode.includes('w')) h = Math.min(1 - y, w / want); else w = Math.min(1 - x, h * want); }
    setC({ x, y, w, h });
  };
  const ratios: [string, number | null][] = [['Free', null], ['Square', 1], ['4 : 3', 4 / 3], ['3 : 2', 3 / 2], ['16 : 9', 16 / 9], ['Portrait 3 : 4', 3 / 4]];
  return (
    <Modal title="Crop picture" onClose={onClose} footer={<>
      <button type="button" className="ap-sbtn" onClick={() => setC({ x: 0, y: 0, w: 1, h: 1 })}>Reset</button>
      <button type="button" className="ap-sbtn" onClick={onClose}>Cancel</button>
      <button type="button" className="ap-sbtn ap-sbtn-pri" onClick={() => onApply(c)}><Check size={16} />Apply</button>
    </>}>
      <div className="flex flex-wrap gap-1.5 px-5 pt-4">{ratios.map(([t, r]) => <button key={t} type="button" onClick={() => setAspect(r)} className={cx('h-8 rounded-full border px-3 text-[12px] font-semibold', ratio === r ? 'border-[#0A208C] bg-[#0A208C] text-white' : 'border-[#E3E6EE]')}>{t}</button>)}</div>
      <div className={cx('m-5 grid place-items-center rounded-2xl p-4', checker)}>
        <div ref={box} className="relative touch-none select-none" style={{ width: `min(100%, ${Math.round(56 * R)}dvh)`, aspectRatio: String(R) }} onPointerMove={move} onPointerUp={() => (drag.current = null)}>
          <img src={layer.image.src} alt="" className="absolute inset-0 h-full w-full" draggable={false} />
          <div className="absolute inset-0 bg-[#0B0D12]/45" style={{ clipPath: `polygon(0 0,100% 0,100% 100%,0 100%,0 0,${c.x * 100}% ${c.y * 100}%,${c.x * 100}% ${(c.y + c.h) * 100}%,${(c.x + c.w) * 100}% ${(c.y + c.h) * 100}%,${(c.x + c.w) * 100}% ${c.y * 100}%,${c.x * 100}% ${c.y * 100}%)` }} />
          <div className="absolute cursor-move border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,.3)]" style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%`, width: `${c.w * 100}%`, height: `${c.h * 100}%` }} onPointerDown={down('move')}>
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">{Array.from({ length: 9 }).map((_, i) => <div key={i} className="border border-white/30" />)}</div>
            {['nw', 'ne', 'sw', 'se'].map(k => <span key={k} onPointerDown={down(k)} className="absolute h-4 w-4 rounded-sm border-2 border-[#2B43F0] bg-white" style={{ left: k.includes('w') ? -8 : undefined, right: k.includes('e') ? -8 : undefined, top: k.includes('n') ? -8 : undefined, bottom: k.includes('s') ? -8 : undefined, cursor: `${k}-resize` }} />)}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export type MenuItem = { label: string; onClick: () => void; danger?: boolean; disabled?: boolean; sep?: boolean; hint?: string };
export function ContextMenu({ x, y, items, onClose }: { x: number; y: number; items: MenuItem[]; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x, y });
  useEffect(() => {
    const el = ref.current; if (el) setPos({ x: Math.min(x, innerWidth - el.offsetWidth - 8), y: Math.min(y, innerHeight - el.offsetHeight - 8) });
    const off = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) onClose(); };
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('pointerdown', off); window.addEventListener('keydown', k);
    return () => { window.removeEventListener('pointerdown', off); window.removeEventListener('keydown', k); };
  }, [x, y, onClose]);
  return (
    <div ref={ref} role="menu" className="fixed z-[55] min-w-[220px] rounded-xl border border-[#E6E8EF] bg-white py-1.5 shadow-2xl" style={{ left: pos.x, top: pos.y }}>
      {items.map((it, i) => it.sep ? <div key={i} className="my-1 h-px bg-[#EEF0F4]" /> : (
        <button key={i} type="button" role="menuitem" disabled={it.disabled} onClick={() => { it.onClick(); onClose(); }} className={cx('flex w-full items-center justify-between gap-6 px-3.5 py-2 text-left text-[13.5px] font-medium hover:bg-[#F6F7FB] disabled:opacity-40', it.danger && 'text-[#B91C1C]')}>
          {it.label}{it.hint && <span className="text-[11.5px] text-[#9CA3AF]">{it.hint}</span>}
        </button>
      ))}
    </div>
  );
}
