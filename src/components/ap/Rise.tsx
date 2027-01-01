import { Fragment } from 'react';

const split = (text?: string) => (text || '').split(/\s+/).filter(Boolean);

/** Heading text whose lines rise into place. `now` = the top of a page, starts with the page itself (CSS only); otherwise when it scrolls into view (Motion.tsx). */
export function Rise({ text, now = false }: { text?: string; now?: boolean }) {
  return <span className={`mv-words ${now ? 'mv-now' : ''}`}>{split(text).map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span className="mv-w"><span style={{ ['--i' as string]: i }}>{w}</span></span></Fragment>)}</span>;
}

/** Large sentence whose words go from grey to black as the visitor scrolls. Plain black text without JavaScript. */
export function Ink({ text, className }: { text?: string; className?: string }) {
  return <p className={`mv-ink ${className ?? ''}`}>{split(text).map((w, i) => <Fragment key={i}>{i > 0 && ' '}<span>{w}</span></Fragment>)}</p>;
}
