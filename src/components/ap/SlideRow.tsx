'use client';
/**
 * Products page (owner, Dec 2026): a section with more than four products becomes one slideable row
 * (four cards in view on large screens, arrows to move, swipe on phones and trackpads) to save space.
 * Four or fewer products stay a simple grid.
 */
import { Children, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function SlideRow({ children, label }: { children: React.ReactNode; label: string }) {
  const count = Children.count(children);
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = useCallback(() => {
    const el = ref.current; if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);
  useEffect(() => { update(); const el = ref.current; if (!el) return; el.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update); return () => { el.removeEventListener('scroll', update); window.removeEventListener('resize', update); }; }, [update]);
  const go = (dir: 1 | -1) => { const el = ref.current; if (el) el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: 'smooth' }); };

  if (count <= 4) {
    return <div className="ap-swipe -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 scroll-px-5 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 xl:grid-cols-4">{children}</div>;
  }
  const btn = 'grid h-10 w-10 place-items-center rounded-full border border-[#E3E1DC] bg-white text-[#0A1433] shadow-sm transition-colors hover:border-[#0A1433] disabled:cursor-default disabled:opacity-35 disabled:hover:border-[#E3E1DC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B43F0]';
  return (
    <div className="relative">
      <div className="mb-3 hidden items-center justify-end gap-2 sm:flex">
        <span className="mr-1 text-[13px] font-semibold text-[#6B7180]">{count} products</span>
        <button type="button" className={btn} onClick={() => go(-1)} disabled={edge.start} aria-label={`Previous ${label}`}><ChevronLeft size={18} /></button>
        <button type="button" className={btn} onClick={() => go(1)} disabled={edge.end} aria-label={`More ${label}`}><ChevronRight size={18} /></button>
      </div>
      <div ref={ref} className="ap-swipe ap-row -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 scroll-px-5 sm:mx-0 sm:gap-4 sm:px-0" role="region" aria-label={label}>
        {children}
      </div>
    </div>
  );
}
