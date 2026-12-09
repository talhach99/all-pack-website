/**
 * Design Studio (/studio): the products customers can design, and the built-in fonts and colors.
 * The product list is editable in the admin ("Design studio: products" tab); these are the defaults.
 */

/** Which face of the 3D box preview a side is drawn on. Flat products use "none". */
export type StudioFace = 'none' | 'top' | 'front' | 'back' | 'left' | 'right' | 'bottom';
export type StudioSide = { name: string; w: string; h: string; face: StudioFace };
export type StudioProduct = {
  hidden?: boolean;
  id: string;
  name: string;
  category: string;
  image: string;
  desc: string;
  sides: StudioSide[];
  sizes: string[];
  materials: string[];
  methods: string[];
  minQty: string;
};

const s = (name: string, w: number, h: number, face: StudioFace = 'none'): StudioSide => ({ name, w: String(w), h: String(h), face });

export const STUDIO_PRODUCTS: StudioProduct[] = [
  {
    id: 'mailer-box', name: 'Mailer box', category: 'Boxes', image: '/renders/mailer-boxes-sm.webp',
    desc: 'Roll-end e-commerce mailer, printed outside and inside.',
    sides: [s('Top lid', 10, 8, 'top'), s('Front', 10, 4, 'front'), s('Back', 10, 4, 'back'), s('Left side', 8, 4, 'left'), s('Right side', 8, 4, 'right'), s('Inside lid', 10, 8)],
    sizes: ['10 × 8 × 4 in', '12 × 9 × 4 in', '14 × 10 × 4 in', 'Custom size'],
    materials: ['White corrugated (E-flute)', 'Brown kraft corrugated', 'White kraft'],
    methods: ['Digital printing', 'Offset printing'], minQty: '100',
  },
  {
    id: 'folding-carton', name: 'Folding carton', category: 'Boxes', image: '/renders/folding-cartons-v2-sm.webp',
    desc: 'Tuck-end retail carton for cosmetics, supplements and food.',
    sides: [s('Front', 3, 6, 'front'), s('Back', 3, 6, 'back'), s('Left side', 2, 6, 'left'), s('Right side', 2, 6, 'right'), s('Top flap', 3, 2, 'top')],
    sizes: ['3 × 2 × 6 in', '4 × 2 × 7 in', '2 × 2 × 5 in', 'Custom size'],
    materials: ['SBS paperboard (white)', 'Kraft paperboard', 'Metallic board'],
    methods: ['Offset printing', 'Digital printing'], minQty: '500',
  },
  {
    id: 'pharma-carton', name: 'Pharmaceutical carton', category: 'Boxes', image: '/renders/pharmaceutical-cartons-v2-sm.webp',
    desc: 'Clean, compliant cartons for tablets, syrups and devices.',
    sides: [s('Front', 3, 5, 'front'), s('Back', 3, 5, 'back'), s('Left side', 1.5, 5, 'left'), s('Right side', 1.5, 5, 'right'), s('Top flap', 3, 1.5, 'top')],
    sizes: ['3 × 1.5 × 5 in', '4 × 1.5 × 6 in', 'Custom size'],
    materials: ['SBS paperboard (white)', 'Duplex board'],
    methods: ['Offset printing'], minQty: '1000',
  },
  {
    id: 'shipping-box', name: 'Corrugated shipping box', category: 'Boxes', image: '/renders/corrugated-shipping-boxes-sm.webp',
    desc: 'Strong regular slotted cartons with your logo.',
    sides: [s('Top', 16, 12, 'top'), s('Front', 16, 10, 'front'), s('Back', 16, 10, 'back'), s('Left side', 12, 10, 'left'), s('Right side', 12, 10, 'right')],
    sizes: ['12 × 10 × 8 in', '16 × 12 × 10 in', '18 × 18 × 16 in', 'Custom size'],
    materials: ['Brown kraft corrugated', 'White corrugated'],
    methods: ['Digital printing', 'Offset printing', 'Screen printing'], minQty: '250',
  },
  {
    id: 'rigid-box', name: 'Rigid gift box', category: 'Boxes', image: '/renders/rigid-gift-boxes-sm.webp',
    desc: 'Premium lift-off lid box for launches and gifting.',
    sides: [s('Lid top', 8, 8, 'top'), s('Lid front', 8, 2, 'front'), s('Lid back', 8, 2, 'back'), s('Lid left', 8, 2, 'left'), s('Lid right', 8, 2, 'right')],
    sizes: ['8 × 8 × 3 in', '10 × 7 × 3 in', '12 × 12 × 4 in', 'Custom size'],
    materials: ['Wrapped greyboard, matte paper', 'Wrapped greyboard, textured paper', 'Wrapped greyboard, soft-touch paper'],
    methods: ['Offset printing', 'Digital printing'], minQty: '100',
  },
  {
    id: 'food-box', name: 'Food box', category: 'Boxes', image: '/renders/food-boxes-v2-sm.webp',
    desc: 'Food-grade boxes for bakeries, burgers and takeaway.',
    sides: [s('Top', 8, 8, 'top'), s('Front', 8, 3, 'front'), s('Back', 8, 3, 'back'), s('Left side', 8, 3, 'left'), s('Right side', 8, 3, 'right')],
    sizes: ['6 × 6 × 3 in', '8 × 8 × 3 in', '10 × 10 × 4 in', 'Custom size'],
    materials: ['Food-grade white board', 'Food-grade kraft board'],
    methods: ['Offset printing', 'Digital printing'], minQty: '500',
  },
  {
    id: 'paper-bag', name: 'Paper bag', category: 'Bags', image: '/renders/paper-bags-sm.webp',
    desc: 'Retail shopping bag with rope or twisted handles.',
    sides: [s('Front', 8, 10), s('Back', 8, 10), s('Side gusset', 4, 10)],
    sizes: ['8 × 4 × 10 in', '10 × 5 × 13 in', '16 × 6 × 12 in', 'Custom size'],
    materials: ['White kraft paper', 'Brown kraft paper', 'Art card (laminated)'],
    methods: ['Offset printing', 'Screen printing'], minQty: '500',
  },
  {
    id: 'labels', name: 'Labels and stickers', category: 'Labels and print', image: '/renders/labels-stickers-v2-sm.webp',
    desc: 'Roll or sheet labels for jars, bottles and boxes.',
    sides: [s('Label', 3, 3)],
    sizes: ['2 × 2 in', '3 × 3 in', '4 × 6 in', 'Custom size'],
    materials: ['White gloss paper', 'White matte paper', 'Clear vinyl', 'Kraft paper'],
    methods: ['Digital printing', 'Offset printing'], minQty: '500',
  },
  {
    id: 'business-cards', name: 'Business cards', category: 'Labels and print', image: '/photos/bizcards-sm.webp',
    desc: 'Double-sided cards on premium board.',
    sides: [s('Front', 3.5, 2), s('Back', 3.5, 2)],
    sizes: ['3.5 × 2 in (US)', '3.4 × 2.1 in (Pakistan)'],
    materials: ['350 gsm matte', '350 gsm soft-touch', '400 gsm textured'],
    methods: ['Offset printing', 'Digital printing'], minQty: '250',
  },
  {
    id: 'poster', name: 'Poster or flyer', category: 'Labels and print', image: '/photos/poster-sm.webp',
    desc: 'Posters, flyers and leaflets in any size.',
    sides: [s('Front', 18, 24), s('Back', 18, 24)],
    sizes: ['A5 flyer', 'A4 flyer', '18 × 24 in poster', 'Custom size'],
    materials: ['Gloss art paper', 'Matte art paper'],
    methods: ['Offset printing', 'Digital printing'], minQty: '100',
  },
  {
    id: 't-shirt', name: 'T-shirt', category: 'Apparel', image: '/photos/tshirt-sm.webp',
    desc: 'Cotton tees printed with DTF transfers or screen printing.',
    sides: [s('Front', 12, 14), s('Back', 12, 14), s('Left sleeve', 3.5, 3.5), s('Right sleeve', 3.5, 3.5)],
    sizes: ['S–XL', 'S–3XL', 'Kids sizes'],
    materials: ['White cotton', 'Black cotton', 'Heather grey cotton'],
    methods: ['DTF printing', 'Screen printing'], minQty: '25',
  },
  {
    id: 'tote-bag', name: 'Tote bag', category: 'Apparel', image: '/photos/tote-sm.webp',
    desc: 'Canvas tote bags for retail and events.',
    sides: [s('Front', 12, 12), s('Back', 12, 12)],
    sizes: ['15 × 16 in', '14 × 14 in'],
    materials: ['Natural canvas', 'Black canvas'],
    methods: ['DTF printing', 'Screen printing'], minQty: '50',
  },
];

/** Fonts customers can pick (bundled with the site, no outside requests). `bold` = a 700 weight exists. */
export const STUDIO_FONTS: { name: string; bold: boolean }[] = [
  { name: 'Plus Jakarta Sans Variable', bold: true },
  { name: 'Montserrat', bold: true },
  { name: 'Oswald', bold: true },
  { name: 'Bebas Neue', bold: false },
  { name: 'Playfair Display', bold: true },
  { name: 'Roboto Slab', bold: true },
  { name: 'Space Mono', bold: true },
  { name: 'Dancing Script', bold: true },
  { name: 'Pacifico', bold: false },
];
export const fontLabel = (f: string) => f.replace(' Variable', '');

export const STUDIO_COLORS = ['#0B0D12', '#FFFFFF', '#0A208C', '#2B43F0', '#22C3EE', '#0F766E', '#15803D', '#CA8A04', '#EA580C', '#DC2626', '#DB2777', '#7C3AED', '#78350F', '#64748B', '#F5F0E6', '#C8A96A'];
