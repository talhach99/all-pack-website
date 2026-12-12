'use client';
/**
 * Round "Ask ALL PACK" launcher (owner design, Dec 2026): navy circle with an open box, a paper plane flying out
 * on a dashed trail, three "typing" dots and a sparkle — all drawn in SVG and gently animated.
 * Visitors can drag it anywhere; on release it snaps to the nearest side and the spot is remembered in this browser.
 * A short tap/click (no drag) opens the chat as before.
 */
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';

export type LauncherSide = 'left' | 'right';
type Pos = { side: LauncherSide; bottom: number };

const KEY = 'ap-chat-pos-v1';
const GAP = 16;          // distance from the screen edge
const DRAG_PX = 6;       // movement before a press counts as a drag

function readPos(): Pos | null {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (p && (p.side === 'left' || p.side === 'right') && typeof p.bottom === 'number') return p;
  } catch { /* storage blocked */ }
  return null;
}

type Props = { open: boolean; label: string; onToggle: () => void; onSide?: (s: LauncherSide) => void };

export const ChatLauncher = forwardRef<HTMLButtonElement | null, Props>(function ChatLauncher({ open, label, onToggle, onSide }, ref) {
  const btn = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => btn.current as HTMLButtonElement);
  const [pos, setPos] = useState<Pos>({ side: 'right', bottom: 24 });
  const [dragging, setDragging] = useState(false);
  const [hint, setHint] = useState(false);
  const drag = useRef<{ id: number; sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);

  // Restore the visitor's spot; introduce the button once per browser session.
  useEffect(() => {
    const p = readPos();
    if (p) setPos({ side: p.side, bottom: Math.min(p.bottom, window.innerHeight - 96) });
    let seen = false;
    try { seen = sessionStorage.getItem('ap-chat-hint') === '1'; sessionStorage.setItem('ap-chat-hint', '1'); } catch { /* ignore */ }
    if (!seen) {
      const a = setTimeout(() => setHint(true), 2200);
      const b = setTimeout(() => setHint(false), 7500);
      return () => { clearTimeout(a); clearTimeout(b); };
    }
  }, []);
  useEffect(() => { onSide?.(pos.side); }, [pos.side, onSide]);

  // Keep it on screen when the window is resized or the phone rotates.
  useEffect(() => {
    const fit = () => setPos(p => ({ ...p, bottom: Math.max(GAP, Math.min(p.bottom, window.innerHeight - 96)) }));
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  const onDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, moved: false };
  };
  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < DRAG_PX) return;
      d.moved = true; setDragging(true); setHint(false);
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }
    const el = e.currentTarget, w = el.offsetWidth;
    const x = Math.max(4, Math.min(window.innerWidth - w - 4, d.ox + dx));
    const y = Math.max(4, Math.min(window.innerHeight - w - 4, d.oy + dy));
    el.style.left = `${x}px`; el.style.top = `${y}px`; el.style.right = 'auto'; el.style.bottom = 'auto';
  };
  const finish = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.moved) return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const side: LauncherSide = r.left + r.width / 2 < window.innerWidth / 2 ? 'left' : 'right';
    const bottom = Math.round(Math.max(GAP, Math.min(window.innerHeight - r.height - GAP, window.innerHeight - r.bottom)));
    el.style.left = el.style.top = el.style.right = el.style.bottom = '';
    const next = { side, bottom };
    setPos(next); setDragging(false);
    justDragged.current = true; setTimeout(() => { justDragged.current = false; }, 0);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    // Keyboard users can move it too: Alt + arrow keys.
    if (!e.altKey) return;
    const step = 40;
    let next: Pos | null = null;
    if (e.key === 'ArrowLeft') next = { ...pos, side: 'left' };
    if (e.key === 'ArrowRight') next = { ...pos, side: 'right' };
    if (e.key === 'ArrowUp') next = { ...pos, bottom: Math.min(window.innerHeight - 96, pos.bottom + step) };
    if (e.key === 'ArrowDown') next = { ...pos, bottom: Math.max(GAP, pos.bottom - step) };
    if (next) { e.preventDefault(); setPos(next); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ } }
  };

  return (
    <button
      ref={btn} type="button"
      onClick={() => { if (!justDragged.current) { setHint(false); onToggle(); } }}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={finish} onPointerCancel={finish} onKeyDown={onKey}
      aria-expanded={open} aria-label={open ? 'Close chat' : `${label} (drag to move)`}
      title={open ? 'Close chat' : `${label} · drag to move`}
      className={`chat-pill cl group fixed z-[58] h-[60px] w-[60px] touch-none select-none rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#22C3EE] sm:h-[66px] sm:w-[66px] ${dragging ? 'cl-drag' : ''} ${open ? 'cl-open' : ''}`}
      style={{ [pos.side]: GAP + (pos.side === 'right' ? 4 : 0), bottom: pos.bottom }}
    >
      <span className="cl-ring" aria-hidden="true" />
      <svg viewBox="0 0 100 100" className="cl-art" aria-hidden="true">
        <circle cx="50" cy="50" r="50" fill="#0A1F5C" />
        <g className="cl-face">
          {/* typing dots */}
          <g className="cl-dots" fill="#fff"><circle cx="22" cy="27.5" r="1.9" /><circle cx="28" cy="27.5" r="1.9" /><circle cx="34" cy="27.5" r="1.9" /></g>
          {/* sparkle */}
          <path className="cl-star" d="M77 10.5l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" fill="#7CC4F0" />
          {/* open box */}
          <g fill="#fff">
            <path d="M20.6 42.3L43.1 36.5 50 43.3 27.5 49.2z" />
            <path d="M57.3 36.5L79.4 42.3 72.5 49.2 50.4 43.3z" />
            <path d="M29.2 49.8L50 43.9 70.4 49.8 50 55.6z" />
            <path d="M20.3 57.3L27.5 49.8 49.6 56.5 42.5 64.2z" />
            <path d="M50.4 56.5L72.5 49.8 79.7 57.3 57.3 64.2z" />
            <path d="M27.9 60.8L42.7 65.6 49.6 57 49.6 82.3 27.9 75.6z" />
            <path d="M50.4 57L57.3 65.6 72.1 60.6 72.1 75.6 50.4 82.3z" />
          </g>
          {/* dashed trail from the box to the plane */}
          <path className="cl-trail" d="M42 50.2C51 51 56.5 45 55.2 39.5C54.2 35 48.3 34.6 48.4 38.6C48.5 42.6 56 43.4 62.5 38.6L66 35.4" fill="none" stroke="#9FB4E8" strokeWidth="0.9" strokeDasharray="1.8 1.6" strokeLinecap="round" />
          {/* paper plane */}
          <g className="cl-plane">
            <path d="M82.3 17.3L60.2 24.4 65.4 27.3 67.7 33.8 70.2 30.6 76.3 33.4z" fill="#fff" />
            <path d="M82.3 17.3L65.4 27.3M82.3 17.3L70.2 30.6" stroke="#0A1F5C" strokeWidth="0.7" fill="none" />
          </g>
        </g>
        <g className="cl-x" stroke="#fff" strokeWidth="5" strokeLinecap="round"><path d="M38 38l24 24M62 38L38 62" /></g>
      </svg>
      {!open && (
        <span className={`cl-tip ${pos.side === 'left' ? 'cl-tip-r' : 'cl-tip-l'} ${hint ? 'cl-tip-on' : ''}`} aria-hidden="true">
          <b>{label}</b><small>Drag me anywhere</small>
        </span>
      )}
    </button>
  );
});
