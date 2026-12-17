import { apparelHex } from '@/data/studio';
/**
 * Garment outlines for apparel products in the Design Studio (editor canvas and the Mockups view).
 * Drawn in a 300 × 340 space. `box` is where the print area sits: left edge x, top y and width
 * (the print area's height follows its own proportions).
 */
import type { StudioProduct } from '@/data/studio';

export type GarmentKind = 'tee' | 'hoodie' | 'polo';
export type GarmentShape = { d: string; as: 'base' | 'shade' | 'line' | 'trim' };
export type Garment = { kind: GarmentKind; view: 'front' | 'back' | 'sleeve'; shapes: GarmentShape[]; box: { x: number; y: number; w: number } };
export const GARMENT_BOUNDS = { x: 0, y: 0, w: 300, h: 340 };

export const garmentKind = (p: Pick<StudioProduct, 'id' | 'name'>): GarmentKind =>
  /hood/i.test(`${p.id} ${p.name}`) ? 'hoodie' : /polo/i.test(`${p.id} ${p.name}`) ? 'polo' : 'tee';

/* Short-sleeve body shared by the tee and the polo. */
const TEE_BODY = 'M96 24 C112 34 131 38 150 38 C169 38 188 34 204 24 L252 42 Q262 46 268 56 L292 104 L252 126 L234 104 L234 316 Q150 326 66 316 L66 104 L48 126 L8 104 L32 56 Q38 46 48 42 Z';
const TEE_DETAIL: GarmentShape[] = [
  { d: 'M66 104 L66 118', as: 'line' }, { d: 'M234 104 L234 118', as: 'line' },
  { d: 'M14 98 L52 118', as: 'line' }, { d: 'M286 98 L248 118', as: 'line' },
  { d: 'M68 306 Q150 316 232 306', as: 'line' },
];
/* Long-sleeve hoodie body. */
const HOODIE_BODY = 'M102 34 L62 48 Q42 56 36 82 L16 252 Q14 266 26 268 L50 271 Q60 270 61 258 L72 134 L72 302 Q72 316 86 316 L214 316 Q228 316 228 302 L228 134 L239 258 Q240 270 250 271 L274 268 Q286 266 284 252 L264 82 Q258 56 238 48 L198 34 Z';
const HOODIE_DETAIL: GarmentShape[] = [
  { d: 'M20 240 L58 245', as: 'line' }, { d: 'M280 240 L242 245', as: 'line' },
  { d: 'M72 296 L228 296', as: 'line' },
];

function tee(view: Garment['view']): Garment {
  if (view === 'sleeve') return sleeve('tee');
  const neck = view === 'front'
    ? [{ d: 'M96 24 C112 34 131 38 150 38 C169 38 188 34 204 24 C192 52 172 60 150 60 C128 60 108 52 96 24 Z', as: 'shade' as const }, { d: 'M101 28 C116 50 134 56 150 56 C166 56 184 50 199 28', as: 'trim' as const }]
    : [{ d: 'M96 24 C112 34 131 38 150 38 C169 38 188 34 204 24 C190 36 170 42 150 42 C130 42 110 36 96 24 Z', as: 'shade' as const }];
  return { kind: 'tee', view, shapes: [{ d: TEE_BODY, as: 'base' }, ...neck, ...TEE_DETAIL], box: view === 'front' ? { x: 92, y: 74, w: 116 } : { x: 92, y: 62, w: 116 } };
}

function polo(view: Garment['view']): Garment {
  if (view === 'sleeve') return sleeve('polo');
  const shapes: GarmentShape[] = [{ d: TEE_BODY, as: 'base' }, ...TEE_DETAIL];
  if (view === 'front') {
    shapes.push(
      { d: 'M139 48 L161 48 L161 118 L139 118 Z', as: 'shade' },
      { d: 'M139 48 L139 118 M161 48 L161 118 M139 118 L161 118', as: 'line' },
      { d: 'M150 66 m-2.6 0 a2.6 2.6 0 1 0 5.2 0 a2.6 2.6 0 1 0 -5.2 0 M150 84 m-2.6 0 a2.6 2.6 0 1 0 5.2 0 a2.6 2.6 0 1 0 -5.2 0 M150 102 m-2.6 0 a2.6 2.6 0 1 0 5.2 0 a2.6 2.6 0 1 0 -5.2 0', as: 'trim' },
      { d: 'M96 24 C112 30 131 32 150 32 C169 32 188 30 204 24 L196 14 C182 22 166 24 150 24 C134 24 118 22 104 14 Z', as: 'base' },
      { d: 'M96 24 L104 14 C118 22 134 24 150 24 L150 48 L124 70 Z', as: 'base' },
      { d: 'M204 24 L196 14 C182 22 166 24 150 24 L150 48 L176 70 Z', as: 'base' },
      { d: 'M96 24 L150 48 L124 70 Z M204 24 L150 48 L176 70 Z', as: 'line' },
    );
    // Left chest (the wearer's left, shown on the right).
    return { kind: 'polo', view, shapes, box: { x: 166, y: 82, w: 42 } };
  }
  shapes.push(
    { d: 'M96 24 C112 30 131 32 150 32 C169 32 188 30 204 24 L198 10 C182 18 166 20 150 20 C134 20 118 18 102 10 Z', as: 'base' },
    { d: 'M96 24 C112 30 131 32 150 32 C169 32 188 30 204 24', as: 'line' },
  );
  return { kind: 'polo', view, shapes, box: { x: 92, y: 60, w: 116 } };
}

function hoodie(view: Garment['view']): Garment {
  if (view === 'sleeve') return sleeve('hoodie');
  if (view === 'front') {
    return {
      kind: 'hoodie', view, box: { x: 100, y: 100, w: 100 },
      shapes: [
        { d: 'M98 46 C84 6 216 6 202 46 C186 30 114 30 98 46 Z', as: 'base' },
        { d: HOODIE_BODY, as: 'base' },
        { d: 'M98 46 C84 6 216 6 202 46', as: 'line' },
        { d: 'M110 42 C112 18 188 18 190 42 C178 64 122 64 110 42 Z', as: 'shade' },
        { d: 'M138 62 L135 98 M162 62 L165 98', as: 'trim' },
        { d: 'M98 216 L202 216 L220 270 L80 270 Z', as: 'line' },
        { d: 'M150 62 L150 296', as: 'line' },
        ...HOODIE_DETAIL,
      ],
    };
  }
  return {
    kind: 'hoodie', view, box: { x: 95, y: 92, w: 110 },
    shapes: [
      { d: HOODIE_BODY, as: 'base' },
      { d: 'M100 40 C86 -4 214 -4 200 40 C186 72 114 72 100 40 Z', as: 'base' },
      { d: 'M100 40 C86 -4 214 -4 200 40 C186 72 114 72 100 40 Z', as: 'line' },
      { d: 'M150 2 C150 30 150 50 150 64', as: 'line' },
      ...HOODIE_DETAIL,
    ],
  };
}

/** A single sleeve, laid flat, with the print area on its outer face. */
function sleeve(kind: GarmentKind): Garment {
  if (kind === 'hoodie') {
    return {
      kind, view: 'sleeve', box: { x: 105, y: 70, w: 90 },
      shapes: [
        { d: 'M86 20 Q150 4 214 20 L236 300 Q236 316 220 316 L80 316 Q64 316 64 300 Z', as: 'base' },
        { d: 'M68 284 L232 284', as: 'line' },
        { d: 'M86 20 Q150 4 214 20', as: 'line' },
      ],
    };
  }
  return {
    kind, view: 'sleeve', box: { x: 105, y: 96, w: 90 },
    shapes: [
      { d: 'M70 60 Q150 22 230 60 L268 254 Q150 280 32 254 Z', as: 'base' },
      { d: 'M38 232 Q150 256 262 232', as: kind === 'polo' ? 'trim' : 'line' },
      { d: 'M70 60 Q150 22 230 60', as: 'line' },
    ],
  };
}

export function garmentFor(kind: GarmentKind, sideName: string): Garment {
  const view: Garment['view'] = /sleeve/i.test(sideName) ? 'sleeve' : /back/i.test(sideName) ? 'back' : 'front';
  return kind === 'hoodie' ? hoodie(view) : kind === 'polo' ? polo(view) : tee(view);
}

/** Fabric colour for an apparel material name. */
export function fabricColor(material: string): string {
  const ah = apparelHex(material); if (ah) return ah;
  const m = material.toLowerCase();
  if (m.includes('navy')) return '#1F2A48';
  if (m.includes('black')) return '#1C1C1E';
  if (m.includes('heather') || m.includes('grey')) return '#B9BCC2';
  if (m.includes('natural')) return '#EFE7D6';
  return '#FAFAFA';
}

/** Renders the garment shapes in SVG (inside a <g> already placed in garment units). */
export const shapeStyle = (as: GarmentShape['as'], fill: string, dark: boolean) => (
  as === 'base' ? { fill, stroke: dark ? '#ffffff1a' : '#00000024', strokeWidth: 1 }
    : as === 'shade' ? { fill: dark ? '#00000040' : '#0000000f', stroke: dark ? '#ffffff14' : '#0000001f', strokeWidth: 1 }
      : as === 'trim' ? { fill: 'none', stroke: dark ? '#ffffff38' : '#00000033', strokeWidth: 1.6 }
        : { fill: 'none', stroke: dark ? '#ffffff22' : '#0000001f', strokeWidth: 1.2, strokeDasharray: undefined as string | undefined }
);
export const isDark = (hex: string) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 110; };
