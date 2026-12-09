'use client';
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from 'react';
import { Camera, CheckCircle2, Loader2, AlertTriangle } from 'lucide-react';
import { uploadFile } from './upload';

type Item = { name: string; state: 'busy' | 'done' | 'error'; url?: string; msg?: string };

/** Opened from the QR code on the computer: pictures chosen here appear in the customer's design. */
export function PhoneUpload({ session, title, text, logo }: { session: string; title: string; text: string; logo: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const send = async (files: FileList) => {
    for (const f of [...files].slice(0, 10)) {
      const i = Date.now() + Math.random();
      setItems(x => [{ name: f.name, state: 'busy', key: i } as Item, ...x]);
      const patch = (p: Partial<Item>) => setItems(x => x.map(it => ((it as Item & { key?: number }).key === i ? { ...it, ...p } : it)));
      try { const u = await uploadFile(f, session); patch({ state: 'done', url: u.url }); }
      catch (e) { patch({ state: 'error', msg: (e as Error).message }); }
    }
  };
  return (
    <main className="ap min-h-[100dvh] bg-[#F6F7FB] px-5 py-8">
      <div className="mx-auto max-w-[440px]">
        <img src={logo} alt="ALL PACK" className="h-9 w-auto" />
        {!session ? (
          <div className="mt-8 rounded-3xl border border-[#E6E8EF] bg-white p-6">
            <h1 className="text-[22px] font-extrabold tracking-[-.03em]">This link has expired</h1>
            <p className="mt-2 text-[15px] leading-[1.6] text-[#4B5563]">Scan the QR code in the Design Studio on your computer again.</p>
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-[#E6E8EF] bg-white p-6">
            <h1 className="text-[24px] font-extrabold leading-tight tracking-[-.03em]">{title}</h1>
            <p className="mt-2 text-[15px] leading-[1.6] text-[#4B5563]">{text}</p>
            <button type="button" onClick={() => input.current?.click()} className="ap-sbtn ap-sbtn-pri mt-6 h-14 w-full justify-center text-[16px]"><Camera size={20} />Choose photos or files</button>
            <input ref={input} type="file" accept="image/*" multiple hidden onChange={e => { if (e.target.files?.length) send(e.target.files); e.target.value = ''; }} />
            {items.length > 0 && (
              <ul className="mt-6 grid gap-2">
                {items.map((it, k) => (
                  <li key={k} className="flex items-center gap-3 rounded-xl border border-[#E6E8EF] p-2.5">
                    <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#F6F7FB]">{it.url ? <img src={it.url} alt="" className="max-h-full max-w-full" /> : <Loader2 size={18} className="animate-spin text-[#9CA3AF]" />}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-semibold">{it.name}</span>
                      <span className={`flex items-center gap-1 text-[12.5px] font-semibold ${it.state === 'error' ? 'text-[#B91C1C]' : it.state === 'done' ? 'text-[#16A34A]' : 'text-[#6B7280]'}`}>
                        {it.state === 'done' ? <><CheckCircle2 size={13} />Sent to your computer</> : it.state === 'error' ? <><AlertTriangle size={13} />{it.msg}</> : 'Sending…'}
                      </span></span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
