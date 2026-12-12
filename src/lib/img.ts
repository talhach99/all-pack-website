import VARIANTS from '@/data/img-variants.json';

/**
 * Responsive picture helper (owner, Dec 2026: images must load super fast, on phones too).
 * Built-in photos have smaller copies (name-w480.webp, name-w960.webp, made by scripts/img-variants.mjs);
 * this returns srcSet + sizes so each screen downloads only the size it needs. Admin uploads (/media/…) pass through unchanged.
 */
const MAP = VARIANTS as Record<string, number[]>;
export function rs(src: string | undefined, sizes: string): { src?: string; srcSet?: string; sizes?: string } {
  if (!src) return { src };
  const widths = MAP[src.split('?')[0]];
  if (!widths) return { src };
  const base = src.replace(/\.(webp|png|jpe?g)$/i, '');
  const top = widths[widths.length - 1];
  const srcSet = widths.map(w => (w === top ? `${src} ${w}w` : `${base}-w${w}.webp ${w}w`)).join(', ');
  return { src, srcSet, sizes };
}
