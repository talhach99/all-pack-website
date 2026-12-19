'use client';
import { isBoxStyle } from '@/data/studio';
import { useRef, useState } from 'react';
import { Download, UploadCloud, Loader2, Check, PenTool, Clock, Users, Package, ArrowRight } from 'lucide-react';
import type { StudioProduct, StudioSide } from '@/data/studio';
import { sideDims, type Design, type Options } from './engine';
import { downloadPrintPdf } from './print';
import { payload } from './Steps';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
const blank = (sides: StudioSide[]): Design => Object.fromEntries(sides.map(s => [s.name, { bg: 'none', layers: [] }]));
export const planText = (o: Options) => o.start === 'file' ? 'Artwork: customer is supplying their own print-ready file.'
  : o.start === 'later' ? (o.later === 'designers' ? 'Artwork: please design it for the customer (ALL PACK designers).' : o.later === 'plain' ? 'Artwork: plain box, no print.' : 'Artwork: customer will send the design later.') : '';

/** The same plan in the customer's words, for the send step. */
export const planShort = (o: Options) => o.start === 'file' ? 'You will send your print-ready file.' : o.start === 'later' ? (o.later === 'designers' ? 'Our designers will prepare your design.' : o.later === 'plain' ? 'Plain, no print.' : 'You will send your design later.') : '';

/** "Upload my file" and "Design later": the two ways to order without designing in the studio (Packhelp-style). */
export function StartPanel({ product, sides, design, opts, setOpts, onArt, uploading, onNext, onOnline, onProduct }: {
  product: StudioProduct; sides: StudioSide[]; design: Design; opts: Options; setOpts: (o: Options) => void;
  onArt: (side: string, f: File) => void; uploading: string; onNext: () => void; onOnline: () => void; onProduct: () => void;
}) {
  const [busy, setBusy] = useState(false), pick = useRef<HTMLInputElement>(null), target = useRef('');
  const sized = !!opts.size && !(/custom/i.test(opts.size) && !opts.custom?.l);
  const template = async () => { setBusy(true); try { await downloadPrintPdf(payload(product, sides, blank(sides), opts), 'template'); } finally { setBusy(false); } };
  const wear = product.style === 'apparel', boxy = isBoxStyle(product.style || 'flat');
  const card = 'rounded-2xl border border-[#E7E2D8] bg-white p-5 sm:p-7';
  const n = (i: number) => <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#0A1433] text-[13px] font-bold text-white">{i}</span>;
  if (opts.start === 'file') return (
    <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5"><div className={cx(card, 'mx-auto max-w-[760px]')}>
      <div className="text-[11.5px] font-bold uppercase tracking-[.08em] text-[#8A8578]">Upload my file</div>
      <h2 className="mt-1 text-[22px] font-bold tracking-[-.01em]">Already have print-ready artwork?</h2>
      <p className="mt-1 text-[14px] text-[#6B6860]">{wear ? 'For designers and agencies. Send one print-ready file for each print area.' : `For designers and agencies. Use our template so everything lines up with the cut${boxy ? ' and fold' : ''} lines.`}</p>
      <div className="mt-6 grid gap-6">
        <div className="flex gap-3.5">{n(1)}<div className="min-w-0 flex-1"><b className="text-[15px]">{wear ? 'Check the print areas' : 'Download the template'}</b>
          {wear ? <p className="mt-1.5 text-[13px] text-[#6B6860]">No template needed for clothing. Use the print area sizes below: {sides.map(s => `${s.name} ${+sideDims(s).w.toFixed(1)} × ${+sideDims(s).h.toFixed(1)} in`).join(' · ')}.</p>
            : sized ? <><div className="mt-2.5"><button type="button" onClick={template} disabled={busy} className="ap-sbtn">{busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}PDF template</button></div>
            <p className="mt-1.5 text-[12.5px] text-[#8A8578]">Exact size with bleed and cut{boxy ? ' and fold' : ''} lines for {/custom/i.test(opts.size) ? 'your custom size' : opts.size}. Opens in Illustrator, CorelDRAW or any PDF editor.</p></>
            : <p className="mt-1.5 text-[13px] text-[#7A4B00]">Choose a size first. <button type="button" onClick={onProduct} className="font-semibold underline">Choose size</button></p>}
        </div></div>
        <div className="flex gap-3.5">{n(2)}<div><b className="text-[15px]">Design it in your own software</b><p className="mt-1 text-[13px] text-[#6B6860]">{wear ? 'Use a transparent background (PNG) or a vector file (PDF, AI, SVG), at least 300 dpi at the print size. Do not add the shirt colour behind your design.' : 'Keep text at least 3 mm (⅛ in) inside the cut line, let backgrounds run into the bleed, and use CMYK at 300 dpi.'}</p></div></div>
        <div className="flex gap-3.5">{n(3)}<div className="min-w-0 flex-1"><b className="text-[15px]">Upload a picture of each side</b>
          <p className="mt-1 text-[13px] text-[#6B6860]">PNG or JPG, one per side. {wear ? 'We place it on the garment so you can check it.' : boxy ? 'We place it on the 3D box so you can check it.' : 'We place it on the preview so you can check it.'} Send your PDF or AI file with the request or on WhatsApp.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {sides.map(s => { const d = sideDims(s), done = design[s.name]?.layers.some(l => l.kind === 'image'); return (
              <button key={s.name} type="button" onClick={() => { target.current = s.name; pick.current?.click(); }} disabled={!!uploading}
                className={cx('flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left transition', done ? 'border-[#BBE3C8] bg-[#F3FBF5]' : 'border-[#E0DDD6] hover:border-[#0B0D12]')}>
                <span className="min-w-0"><span className="block truncate text-[13.5px] font-semibold">{s.name}</span><span className="block text-[11.5px] text-[#8A8578]">{+d.w.toFixed(2)} × {+d.h.toFixed(2)} in</span></span>
                {uploading === s.name ? <Loader2 size={17} className="animate-spin" /> : done ? <span className="flex items-center gap-1 text-[12px] font-semibold text-[#1E6B3E]"><Check size={15} />Added</span> : <span className="flex items-center gap-1 text-[12px] font-semibold text-[#2B43F0]"><UploadCloud size={15} />Upload</span>}
              </button>); })}
          </div>
          <input ref={pick} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e => { const f = e.target.files?.[0]; if (f && target.current) onArt(target.current, f); e.target.value = ''; }} />
        </div></div>
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[#F0EDE7] pt-5">
        <button type="button" onClick={onNext} className="ap-sbtn ap-sbtn-pri h-11 rounded-full px-6">Continue to request<ArrowRight size={16} /></button>
        <button type="button" onClick={onOnline} className="text-[13px] font-semibold text-[#2B43F0]">Or design it online instead</button>
      </div>
    </div></div>
  );
  const LATER: { id: NonNullable<Options['later']>; title: string; text: string; icon: typeof Clock }[] = [
    { id: 'upload', title: 'I will send my design later', text: 'Get your quote now. Send the artwork by email or WhatsApp when it is ready.', icon: Clock },
    { id: 'designers', title: 'Our designers make it', text: 'Free. Share your logo and ideas, we prepare the design and send you a proof.', icon: Users },
    { id: 'plain', title: 'Plain, no print', text: 'Just the product in your chosen material.', icon: Package },
  ];
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5"><div className={cx(card, 'mx-auto max-w-[640px]')}>
      <div className="text-[11.5px] font-bold uppercase tracking-[.08em] text-[#8A8578]">Design later</div>
      <h2 className="mt-1 text-[22px] font-bold tracking-[-.01em]">Not ready yet? Send your request now</h2>
      <p className="mt-1 text-[14px] text-[#6B6860]">Get your quote and reserve your order. The design can follow.</p>
      <div className="mt-5 grid gap-2.5">
        {LATER.map(o => (
          <button key={o.id} type="button" aria-pressed={opts.later === o.id} onClick={() => setOpts({ ...opts, later: o.id })}
            className={cx('flex items-start gap-3 rounded-xl border p-4 text-left transition', opts.later === o.id ? 'border-[#0A1433] ring-1 ring-[#0A1433]' : 'border-[#E0DDD6] hover:border-[#B9B2A3]')}>
            <o.icon size={20} className={opts.later === o.id ? 'text-[#0A1433]' : 'text-[#8A8578]'} />
            <span><b className="block text-[14.5px]">{o.title}</b><span className="mt-0.5 block text-[13px] text-[#6B6860]">{o.text}</span></span>
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#F0EDE7] pt-5">
        <button type="button" onClick={onNext} disabled={!opts.later} className="ap-sbtn ap-sbtn-pri h-11 rounded-full px-6 disabled:opacity-50">Continue to request<ArrowRight size={16} /></button>
        <button type="button" onClick={onOnline} className="flex items-center gap-1.5 text-[13px] font-semibold text-[#2B43F0]"><PenTool size={14} />Or design it online now</button>
      </div>
    </div></div>
  );
}
