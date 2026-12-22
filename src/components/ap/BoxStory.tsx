'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import '@fontsource/playfair-display/600.css';
import type { BoxColor, BoxStoryScene, BoxStoryText } from './boxStoryScene';
import s from './boxStory.module.css';

/**
 * Enterprise page: scrolling turns one flat sheet into a finished, filled box (owner, 22 Dec 2026).
 * Visitors type a brand name and see it in gold foil on the box and on everything inside; the name never leaves the browser.
 * Without 3D support the section shows the same text without the animation.
 */
const COLORS: (BoxColor & { name: string })[] = [
  { name: 'Navy', board: '#142358', foil: '#dcae5a' }, { name: 'Ivory', board: '#efe6d4', foil: '#a87426' }, { name: 'Black', board: '#1b1b1f', foil: '#dcae5a' },
  { name: 'Forest green', board: '#17402f', foil: '#dcae5a' }, { name: 'Burgundy', board: '#5a1527', foil: '#dcae5a' },
];
type Props = { title: string; nameLabel: string; colorLabel: string; quote: string; studio: string; studioNote: string; steps: { name: string; text: string }[]; art: BoxStoryText };

export function BoxStory({ title, nameLabel, colorLabel, quote, studio, studioNote, steps, art }: Props) {
  const section = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null), intro = useRef<HTMLDivElement>(null), list = useRef<HTMLOListElement>(null);
  const scene = useRef<BoxStoryScene | null>(null), latest = useRef(''), tone = useRef(0), text = useRef(art);
  const [name, setName] = useState('');
  const [color, setColor] = useState(0);
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    let gone = false;
    const el = section.current; if (!el) return;
    const near = new IntersectionObserver(async ([e]) => {
      if (!e.isIntersecting) return; near.disconnect();
      try {
        const [{ mountBoxStory }] = await Promise.all([import('./boxStoryScene'), document.fonts.load('600 40px "Playfair Display"').catch(() => [])]);
        if (gone || !canvas.current || !intro.current || !list.current) return;
        scene.current = mountBoxStory({ section: el, canvas: canvas.current, intro: intro.current, steps: list.current, items: [...list.current.children] as HTMLElement[] }, text.current, latest.current, COLORS[tone.current]);
      } catch { if (!gone) setPlain(true); }
    }, { rootMargin: '900px' });
    near.observe(el);
    return () => { gone = true; near.disconnect(); scene.current?.destroy(); scene.current = null; };
  }, []);

  useEffect(() => { latest.current = name; const t = setTimeout(() => scene.current?.setName(name), 80); return () => clearTimeout(t); }, [name]);

  const pick = (i: number) => { tone.current = i; setColor(i); scene.current?.setColor(COLORS[i]); };
  const brand = name.trim(), whose = brand ? `${brand}’s` : 'your', longest = Math.max(...whose.split(/\s+/).map(x => x.length));
  const [before, after = ''] = title.split('{brand}');
  return (
    <section ref={section} id="story" className={`${s.story} ${plain ? s.plain : ''}`}>
      <div className={s.pin}>
        <canvas ref={canvas} role="img" aria-label="A flat printed sheet folding into a finished box filled with branded packaging" />
        <div className={s.in}>
          <div ref={intro} className={s.intro}>
            <h2 style={{ '--fit': Math.min(1, 11 / longest) } as CSSProperties}>{before}{title.includes('{brand}') && whose}{after.replace(/^ /, '\u00A0')}</h2>
            <input value={name} onChange={e => setName(e.target.value)} maxLength={22} autoComplete="off" spellCheck={false} placeholder={nameLabel} aria-label={nameLabel} className={s.name} />
            <div className={s.colors} role="group" aria-label={colorLabel}>
              <span>{colorLabel}</span>
              {COLORS.map((c, i) => <button key={c.name} type="button" aria-label={c.name} title={c.name} aria-pressed={i === color} onClick={() => pick(i)}><i style={{ background: c.board }} /></button>)}
            </div>
            <div className={s.acts}>
              <a href="#start" className={s.main}>{quote}</a>
              <Link href="/studio" className={s.line}>{studio}</Link>
              {studioNote && <small>{studioNote}</small>}
            </div>
          </div>
          <ol ref={list} className={s.steps}>{steps.map((x, i) => <li key={i}><button type="button" onClick={() => scene.current?.goTo(i)}>{x.name}</button><p>{x.text}</p></li>)}</ol>
        </div>
      </div>
    </section>
  );
}
