/**
 * Design Studio (/studio): the products customers can design, and the built-in fonts and colors.
 * The product list is editable in the admin ("Design studio: products" tab); these are the defaults.
 */

/** Which face of the 3D box preview a side is drawn on. Flat products use "none". */
export type StudioFace = 'none' | 'top' | 'front' | 'back' | 'left' | 'right' | 'bottom';
export type StudioSide = { name: string; w: string; h: string; face: StudioFace };
/** Construction used for real dielines and the 3D preview. */
export type StudioStyle = 'mailer' | 'tuck' | 'rsc' | 'rigid' | 'tray' | 'bag' | 'flat' | 'apparel';
export type StudioProduct = {
  hidden?: boolean;
  id: string;
  style: StudioStyle;
  name: string;
  category: string;
  image: string;
  desc: string;
  sides: StudioSide[];
  sizes: string[];
  materials: string[];
  methods: string[];
  minQty: string;
  /** Extra pictures for the product page (the main image comes first). */
  gallery?: string[];
  /** Bullet points shown under Details on the product page. */
  details?: string[];
};

const s = (name: string, w: number, h: number, face: StudioFace = 'none'): StudioSide => ({ name, w: String(w), h: String(h), face });

export const STUDIO_PRODUCTS: StudioProduct[] = [
  {
    id: 'mailer-box', style: 'mailer', name: 'Mailer box', category: 'Boxes', image: '/renders/mailer-boxes-sm.webp',
    desc: 'Roll-end e-commerce mailer, printed outside and inside.',
    sides: [s('Top lid', 10, 8, 'top'), s('Front', 10, 4, 'front'), s('Back', 10, 4, 'back'), s('Left side', 8, 4, 'left'), s('Right side', 8, 4, 'right'), s('Inside lid', 10, 8)],
    sizes: ['10 × 8 × 4 in', '12 × 9 × 4 in', '14 × 10 × 4 in', 'Custom size'],
    materials: ['White corrugated (E-flute)', 'Brown kraft corrugated', 'White kraft'],
    methods: ['Digital printing', 'Offset printing'], minQty: '100', gallery: ['/renders/mailer-boxes.webp', '/renders/packaging-range-800.webp'], details: ['Roll-end front tuck mailer that ships without extra outer box', 'Print outside and inside, on every panel', 'Strong corrugated board that protects products in the post', 'Arrives flat, folds in seconds without glue or tape'],
  },
  {
    id: 'folding-carton', style: 'tuck', name: 'Folding carton', category: 'Boxes', image: '/renders/folding-cartons-v2-sm.webp',
    desc: 'Tuck-end retail carton for cosmetics, supplements and food.',
    sides: [s('Front', 3, 6, 'front'), s('Back', 3, 6, 'back'), s('Left side', 2, 6, 'left'), s('Right side', 2, 6, 'right'), s('Top flap', 3, 2, 'top')],
    sizes: ['3 × 2 × 6 in', '4 × 2 × 7 in', '2 × 2 × 5 in', 'Custom size'],
    materials: ['SBS paperboard (white)', 'Kraft paperboard', 'Metallic board'],
    methods: ['Offset printing', 'Digital printing'], minQty: '500', gallery: ['/renders/folding-cartons-v2.webp', '/renders/packaging-range-800.webp'], details: ['Tuck-end carton for retail shelves', 'Full-colour print on every panel', 'Optional window, foil, spot UV or embossing', 'Supplied flat and pre-glued'],
  },
  {
    id: 'pharma-carton', style: 'tuck', name: 'Pharmaceutical carton', category: 'Boxes', image: '/renders/pharmaceutical-cartons-v2-sm.webp',
    desc: 'Clean, compliant cartons for tablets, syrups and devices.',
    sides: [s('Front', 3, 5, 'front'), s('Back', 3, 5, 'back'), s('Left side', 1.5, 5, 'left'), s('Right side', 1.5, 5, 'right'), s('Top flap', 3, 1.5, 'top')],
    sizes: ['3 × 1.5 × 5 in', '4 × 1.5 × 6 in', 'Custom size'],
    materials: ['SBS paperboard (white)', 'Duplex board'],
    methods: ['Offset printing'], minQty: '1000', gallery: ['/renders/pharmaceutical-cartons-v2.webp'], details: ['Clean layout space for dosage and regulatory text', 'Batch and expiry areas left unprinted on request', 'Sharp small text with offset printing', 'Supplied flat and pre-glued'],
  },
  {
    id: 'shipping-box', style: 'rsc', name: 'Corrugated shipping box', category: 'Boxes', image: '/renders/corrugated-shipping-boxes-sm.webp',
    desc: 'Strong regular slotted cartons with your logo.',
    sides: [s('Top', 16, 12, 'top'), s('Front', 16, 10, 'front'), s('Back', 16, 10, 'back'), s('Left side', 12, 10, 'left'), s('Right side', 12, 10, 'right')],
    sizes: ['12 × 10 × 8 in', '16 × 12 × 10 in', '18 × 18 × 16 in', 'Custom size'],
    materials: ['Brown kraft corrugated', 'White corrugated'],
    methods: ['Digital printing', 'Offset printing', 'Screen printing'], minQty: '250', gallery: ['/renders/corrugated-shipping-boxes.webp'], details: ['Regular slotted carton for shipping and storage', 'Logo and handling marks on any side', 'Single or double wall board', 'Supplied flat'],
  },
  {
    id: 'rigid-box', style: 'rigid', name: 'Rigid gift box', category: 'Boxes', image: '/renders/rigid-gift-boxes-sm.webp',
    desc: 'Premium lift-off lid box for launches and gifting.',
    sides: [s('Lid top', 8, 8, 'top'), s('Lid front', 8, 2, 'front'), s('Lid back', 8, 2, 'back'), s('Lid left', 8, 2, 'left'), s('Lid right', 8, 2, 'right')],
    sizes: ['8 × 8 × 3 in', '10 × 7 × 3 in', '12 × 12 × 4 in', 'Custom size'],
    materials: ['Wrapped greyboard, matte paper', 'Wrapped greyboard, textured paper', 'Wrapped greyboard, soft-touch paper'],
    methods: ['Offset printing', 'Digital printing'], minQty: '100', gallery: ['/renders/rigid-gift-boxes.webp'], details: ['Premium lift-off lid box for launches and gifting', 'Wrapped greyboard with a printed or textured paper', 'Foil, embossing and soft-touch finishes available', 'Optional insert to hold your product'],
  },
  {
    id: 'food-box', style: 'tray', name: 'Food box', category: 'Boxes', image: '/renders/food-boxes-v2-sm.webp',
    desc: 'Food-grade boxes for bakeries, burgers and takeaway.',
    sides: [s('Top', 8, 8, 'top'), s('Front', 8, 3, 'front'), s('Back', 8, 3, 'back'), s('Left side', 8, 3, 'left'), s('Right side', 8, 3, 'right')],
    sizes: ['6 × 6 × 3 in', '8 × 8 × 3 in', '10 × 10 × 4 in', 'Custom size'],
    materials: ['Food-grade white board', 'Food-grade kraft board'],
    methods: ['Offset printing', 'Digital printing'], minQty: '500', gallery: ['/renders/food-boxes-v2.webp'], details: ['Food-grade board for bakeries, burgers and takeaway', 'Grease-resistant options available', 'Full-colour print outside', 'Supplied flat'],
  },
  {
    id: 'paper-bag', style: 'bag', name: 'Paper bag', category: 'Bags', image: '/renders/paper-bags-sm.webp',
    desc: 'Retail shopping bag with rope or twisted handles.',
    sides: [s('Front', 8, 10, 'front'), s('Back', 8, 10, 'back'), s('Left gusset', 4, 10, 'left'), s('Right gusset', 4, 10, 'right')],
    sizes: ['8 × 4 × 10 in', '10 × 5 × 13 in', '16 × 6 × 12 in', 'Custom size'],
    materials: ['White kraft paper', 'Brown kraft paper', 'Art card (laminated)'],
    methods: ['Offset printing', 'Screen printing'], minQty: '500', gallery: ['/renders/paper-bags.webp'], details: ['Retail shopping bag with rope or twisted handles', 'Print on front, back and gussets', 'Reinforced top turn-over and base', 'Kraft, white or laminated finishes'],
  },
  {
    id: 'labels', style: 'flat', name: 'Labels and stickers', category: 'Labels and print', image: '/renders/labels-stickers-v2-sm.webp',
    desc: 'Roll or sheet labels for jars, bottles and boxes.',
    sides: [s('Label', 3, 3)],
    sizes: ['2 × 2 in', '3 × 3 in', '4 × 6 in', 'Custom size'],
    materials: ['White gloss paper', 'White matte paper', 'Clear vinyl', 'Kraft paper'],
    methods: ['Digital printing', 'Offset printing'], minQty: '500', gallery: ['/renders/labels-stickers-v2.webp'], details: ['Roll or sheet labels in any shape and size', 'Paper, clear or kraft materials', 'Gloss, matte or soft finish', 'Cut to shape on request'],
  },
  {
    id: 'business-cards', style: 'flat', name: 'Business cards', category: 'Labels and print', image: '/photos/bizcards-sm.webp',
    desc: 'Double-sided cards on premium board.',
    sides: [s('Front', 3.5, 2), s('Back', 3.5, 2)],
    sizes: ['3.5 × 2 in', '3.4 × 2.1 in', 'Custom size'],
    materials: ['350 gsm matte', '350 gsm soft-touch', '400 gsm textured'],
    methods: ['Offset printing', 'Digital printing'], minQty: '250', gallery: ['/photos/bizcards.webp'], details: ['Double-sided cards on premium board', 'Matte, soft-touch or textured stock', 'Foil, spot UV and rounded corners available', 'Add a QR code that opens your website or WhatsApp'],
  },
  {
    id: 'poster', style: 'flat', name: 'Poster or flyer', category: 'Labels and print', image: '/photos/poster-sm.webp',
    desc: 'Posters, flyers and leaflets in any size.',
    sides: [s('Front', 18, 24), s('Back', 18, 24)],
    sizes: ['A5 (5.8 × 8.3 in)', 'A4 (8.3 × 11.7 in)', '18 × 24 in', 'Custom size'],
    materials: ['Gloss art paper', 'Matte art paper'],
    methods: ['Offset printing', 'Digital printing'], minQty: '100', gallery: ['/photos/poster.webp'], details: ['Posters, flyers and leaflets in any size', 'Gloss or matte art paper', 'Sharp text and rich colour', 'Folded or flat'],
  },
  {
    id: 't-shirt', style: 'apparel', name: 'T-shirt', category: 'Apparel', image: '/photos/tshirt-sm.webp',
    desc: 'Cotton tees printed with DTF transfers or screen printing.',
    sides: [s('Front', 12, 14), s('Back', 12, 14), s('Left sleeve', 3.5, 3.5), s('Right sleeve', 3.5, 3.5)],
    sizes: ['S–XL', 'S–3XL', 'Kids sizes'],
    materials: ['White cotton', 'Black cotton', 'Heather grey cotton'],
    methods: ['DTF printing', 'Screen printing'], minQty: '25', gallery: ['/photos/tshirt.webp', '/photos/tees.webp'], details: ['Soft cotton tees', 'DTF transfers for full colour, screen printing for bold spot colours', 'Front, back and sleeve prints', 'Sizes for adults and kids'],
  },
  {
    id: 'tote-bag', style: 'flat', name: 'Tote bag', category: 'Apparel', image: '/photos/tote-sm.webp',
    desc: 'Canvas tote bags for retail and events.',
    sides: [s('Front', 12, 12), s('Back', 12, 12)],
    sizes: ['15 × 16 in (print 12 × 12 in)', '14 × 14 in (print 11 × 11 in)'],
    materials: ['Natural canvas', 'Black canvas'],
    methods: ['DTF printing', 'Screen printing'], minQty: '50', gallery: ['/photos/tote.webp'], details: ['Canvas tote bags for retail and events', 'DTF or screen printing', 'Front and back prints', 'Natural or black canvas'],
  },
];

/** Fonts customers can pick (bundled with the site, no outside requests). */
export type StudioFont = { name: string; cat: string; bold: boolean; italic: boolean };
export const STUDIO_FONTS: StudioFont[] = [
  { name: 'Plus Jakarta Sans Variable', cat: 'Sans serif', bold: true, italic: false },
  { name: 'Inter', cat: 'Sans serif', bold: true, italic: true },
  { name: 'Poppins', cat: 'Sans serif', bold: true, italic: true },
  { name: 'Montserrat', cat: 'Sans serif', bold: true, italic: false },
  { name: 'Open Sans', cat: 'Sans serif', bold: true, italic: true },
  { name: 'Lato', cat: 'Sans serif', bold: true, italic: true },
  { name: 'Raleway', cat: 'Sans serif', bold: true, italic: true },
  { name: 'Nunito', cat: 'Sans serif', bold: true, italic: true },
  { name: 'Work Sans', cat: 'Sans serif', bold: true, italic: true },
  { name: 'DM Sans', cat: 'Sans serif', bold: true, italic: true },
  { name: 'Josefin Sans', cat: 'Sans serif', bold: true, italic: true },
  { name: 'Quicksand', cat: 'Sans serif', bold: true, italic: false },
  { name: 'Comfortaa', cat: 'Sans serif', bold: true, italic: false },
  { name: 'Fredoka', cat: 'Sans serif', bold: true, italic: false },
  { name: 'Oswald', cat: 'Condensed', bold: true, italic: false },
  { name: 'Barlow Condensed', cat: 'Condensed', bold: true, italic: true },
  { name: 'Teko', cat: 'Condensed', bold: true, italic: false },
  { name: 'Bebas Neue', cat: 'Condensed', bold: false, italic: false },
  { name: 'Anton', cat: 'Condensed', bold: false, italic: false },
  { name: 'Playfair Display', cat: 'Serif', bold: true, italic: true },
  { name: 'Merriweather', cat: 'Serif', bold: true, italic: true },
  { name: 'Lora', cat: 'Serif', bold: true, italic: true },
  { name: 'Libre Baskerville', cat: 'Serif', bold: true, italic: true },
  { name: 'Cormorant Garamond', cat: 'Serif', bold: true, italic: true },
  { name: 'Cinzel', cat: 'Serif', bold: true, italic: false },
  { name: 'Roboto Slab', cat: 'Serif', bold: true, italic: false },
  { name: 'Abril Fatface', cat: 'Display', bold: false, italic: false },
  { name: 'Archivo Black', cat: 'Display', bold: false, italic: false },
  { name: 'Righteous', cat: 'Display', bold: false, italic: false },
  { name: 'Bungee', cat: 'Display', bold: false, italic: false },
  { name: 'Space Mono', cat: 'Display', bold: true, italic: false },
  { name: 'Lobster', cat: 'Script', bold: false, italic: false },
  { name: 'Pacifico', cat: 'Script', bold: false, italic: false },
  { name: 'Dancing Script', cat: 'Script', bold: true, italic: false },
  { name: 'Great Vibes', cat: 'Script', bold: false, italic: false },
  { name: 'Satisfy', cat: 'Script', bold: false, italic: false },
  { name: 'Caveat', cat: 'Script', bold: true, italic: false },
  { name: 'Permanent Marker', cat: 'Script', bold: false, italic: false },
  { name: 'Noto Nastaliq Urdu', cat: 'Urdu and Arabic', bold: true, italic: false },
  { name: 'Amiri', cat: 'Urdu and Arabic', bold: true, italic: true },
];
export const fontLabel = (f: string) => f.replace(' Variable', '');

export const STUDIO_COLORS = ['#0B0D12', '#FFFFFF', '#0A208C', '#2B43F0', '#22C3EE', '#0F766E', '#15803D', '#CA8A04', '#EA580C', '#DC2626', '#DB2777', '#7C3AED', '#78350F', '#64748B', '#F5F0E6', '#C8A96A'];

/* ---------- real sizes ---------- */
export type Dims = { l: number; w: number; h: number };
const n = (v: string | undefined) => { const x = parseFloat(String(v ?? '')); return Number.isFinite(x) && x > 0 ? x : 0; };
/** Reads "10 × 8 × 4 in", "3.5 × 2 in" or "A4 (8.3 × 11.7 in)" into numbers (the last bracket wins). */
export function parseSize(label: string): number[] {
  const print = /print\s+([^)]*)/i.exec(label)?.[1], bracket = /\(([^)]*\d[^)]*)\)/.exec(label)?.[1];
  const src = print ?? (bracket && !/^\s*\d+(\.\d+)?\s*[×x]/i.test(label) ? bracket : label);
  return (src.match(/\d+(?:\.\d+)?/g) ?? []).map(Number).slice(0, 3);
}
export const isBoxStyle = (st: StudioStyle) => ['mailer', 'tuck', 'rsc', 'rigid', 'tray', 'bag'].includes(st);
export function sizeDims(p: StudioProduct, size: string, custom?: { l: string; w: string; h: string }): Dims | null {
  const nums = /custom/i.test(size) ? [n(custom?.l), n(custom?.w), n(custom?.h)].filter(Boolean) : parseSize(size);
  if (isBoxStyle(p.style || 'flat')) return nums.length >= 3 ? { l: nums[0], w: nums[1], h: nums[2] } : null;
  return nums.length >= 2 ? { l: nums[0], w: 0, h: nums[1] } : null;
}

/** The product's sides at the chosen size: box faces follow length × width × height, flat items follow width × height. */
export function resolveSides(p: StudioProduct, size: string, custom?: { l: string; w: string; h: string }): StudioSide[] {
  const d = sizeDims(p, size, custom), st = p.style || 'flat';
  if (!d || st === 'apparel') return p.sides;
  const f = (v: number) => String(+v.toFixed(3));
  return p.sides.map(sd => {
    if (isBoxStyle(st)) {
      const lid = st === 'rigid' ? Math.min(2, d.h * 0.6) : d.h;
      if (sd.face === 'top' || sd.face === 'bottom' || /inside|top|bottom/i.test(sd.name) && sd.face === 'none') return { ...sd, w: f(d.l), h: f(st === 'tuck' ? d.w : d.w) };
      if (sd.face === 'front' || sd.face === 'back') return { ...sd, w: f(d.l), h: f(lid) };
      if (sd.face === 'left' || sd.face === 'right') return { ...sd, w: f(d.w), h: f(lid) };
      return sd;
    }
    return { ...sd, w: f(d.l), h: f(d.h) };
  });
}
