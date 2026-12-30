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

/* ---------- apparel colours and sizes (Printful-style swatch grid) ---------- */
export const APPAREL_COLORS: { name: string; hex: string }[] = [
  { name: 'Black', hex: '#141414' }, { name: 'Charcoal', hex: '#3B3D42' }, { name: 'Dark grey heather', hex: '#4A4B50' }, { name: 'Heather grey', hex: '#B9BCC2' },
  { name: 'Athletic heather', hex: '#CDCDCB' }, { name: 'Ash', hex: '#ECECE6' }, { name: 'White', hex: '#FFFFFF' }, { name: 'Natural', hex: '#EFE7D6' },
  { name: 'Cream', hex: '#F6F0E2' }, { name: 'Sand', hex: '#E5D7BE' }, { name: 'Tan', hex: '#C9A57A' }, { name: 'Pebble', hex: '#9C8C80' },
  { name: 'Brown', hex: '#4A3226' }, { name: 'Maroon', hex: '#6E1F33' }, { name: 'Burgundy', hex: '#5A1A2A' }, { name: 'Cardinal', hex: '#8A1C2B' },
  { name: 'Red', hex: '#C8102E' }, { name: 'Berry', hex: '#B0306A' }, { name: 'Pink', hex: '#F4B7C7' }, { name: 'Soft pink', hex: '#F9D5DD' },
  { name: 'Orange', hex: '#F2672E' }, { name: 'Burnt orange', hex: '#C9562A' }, { name: 'Gold', hex: '#F4A51C' }, { name: 'Mustard', hex: '#D99A2B' },
  { name: 'Yellow', hex: '#F7D046' }, { name: 'Lemon', hex: '#FBEA8C' }, { name: 'Mint', hex: '#A9E3C7' }, { name: 'Sage', hex: '#A7B39E' },
  { name: 'Kelly green', hex: '#1E8F4E' }, { name: 'Forest green', hex: '#20402B' }, { name: 'Military green', hex: '#4E5236' }, { name: 'Olive', hex: '#6B6B3A' },
  { name: 'Teal', hex: '#13868F' }, { name: 'Aqua', hex: '#2BA7C6' }, { name: 'Baby blue', hex: '#CFE0F4' }, { name: 'Light blue', hex: '#BFD4EA' },
  { name: 'Steel blue', hex: '#5F7F9E' }, { name: 'Royal blue', hex: '#1F4FB4' }, { name: 'Navy', hex: '#1F2A48' }, { name: 'Purple', hex: '#4E2A84' },
  { name: 'Lilac', hex: '#D7B8E6' },
];
/** The swatch color for an apparel color name ("Navy", "Navy fleece", "White cotton"…), or '' when it is not one. */
export function apparelHex(name = ''): string {
  const k = name.toLowerCase().replace(/\b(cotton|fleece|pique|piqué|jersey)\b/g, '').replace(/\s+/g, ' ').trim();
  return APPAREL_COLORS.find(c => c.name.toLowerCase() === k)?.hex ?? '';
}
const pick = (names: string[]) => names.filter(n => APPAREL_COLORS.some(c => c.name === n));
export const TEE_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', 'Kids XS', 'Kids S', 'Kids M', 'Kids L', 'Kids XL'];
export const HOODIE_SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
export const POLO_SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];
const HOODIE_COLORS = pick(['Black', 'White', 'Navy', 'Heather grey', 'Charcoal', 'Dark grey heather', 'Sand', 'Brown', 'Maroon', 'Red', 'Pink', 'Orange', 'Gold', 'Forest green', 'Military green', 'Teal', 'Light blue', 'Royal blue', 'Purple']);
const POLO_COLORS = pick(['Black', 'White', 'Navy', 'Heather grey', 'Charcoal', 'Sand', 'Maroon', 'Red', 'Pink', 'Gold', 'Kelly green', 'Forest green', 'Light blue', 'Royal blue', 'Purple']);
/** Apparel lets customers pick several sizes; they are stored as "S, M, L" in the size option. */
export const isApparel = (p: Pick<StudioProduct, 'style'>) => p.style === 'apparel';
export const sizeList = (v: string) => v.split(',').map(x => x.trim()).filter(Boolean);


export const STUDIO_PRODUCTS: StudioProduct[] = [
  {
    id: 'mailer-box', style: 'mailer', name: 'Mailer box', category: 'Boxes', image: '/photos/clean-kraft-mailer-v1.webp',
    desc: 'Roll-end e-commerce mailer, printed outside and inside.',
    sides: [s('Top lid', 10, 8, 'top'), s('Front', 10, 4, 'front'), s('Back', 10, 4, 'back'), s('Left side', 8, 4, 'left'), s('Right side', 8, 4, 'right'), s('Inside lid', 10, 8)],
    sizes: ['10 × 8 × 4 in', '12 × 9 × 4 in', '14 × 10 × 4 in', 'Custom size'],
    materials: ['White corrugated (E-flute)', 'Brown kraft corrugated', 'White kraft'],
    methods: ['Digital printing', 'Offset printing', 'Flexographic printing'], minQty: '100', gallery: ['/photos/clean-shipping-box-open-v1.webp'], details: ['Roll-end front tuck mailer that ships without extra outer box', 'Print outside and inside, on every panel', 'Strong corrugated board that protects products in the post', 'Arrives flat, folds in seconds without glue or tape'],
  },
  {
    id: 'folding-carton', style: 'tuck', name: 'Folding carton', category: 'Boxes', image: '/photos/clean-tuck-cartons-v1.webp',
    desc: 'Tuck-end retail carton for cosmetics, supplements and food.',
    sides: [s('Front', 3, 6, 'front'), s('Back', 3, 6, 'back'), s('Left side', 2, 6, 'left'), s('Right side', 2, 6, 'right'), s('Top flap', 3, 2, 'top')],
    sizes: ['3 × 2 × 6 in', '4 × 2 × 7 in', '2 × 2 × 5 in', 'Custom size'],
    materials: ['SBS paperboard (white)', 'Kraft paperboard', 'Metallic board'],
    methods: ['Offset printing', 'Digital printing'], minQty: '500', gallery: ['/photos/clean-cosmetic-carton-v1.webp'], details: ['Tuck-end carton for retail shelves', 'Full-color print on every panel', 'Optional window, foil, spot UV or embossing', 'Supplied flat and pre-glued'],
  },
  {
    id: 'pharma-carton', style: 'tuck', name: 'Pharmaceutical carton', category: 'Boxes', image: '/photos/clean-pharma-vitamin-c-v1.webp',
    desc: 'Clean, compliant cartons for tablets, syrups and devices.',
    sides: [s('Front', 3, 5, 'front'), s('Back', 3, 5, 'back'), s('Left side', 1.5, 5, 'left'), s('Right side', 1.5, 5, 'right'), s('Top flap', 3, 1.5, 'top')],
    sizes: ['3 × 1.5 × 5 in', '4 × 1.5 × 6 in', 'Custom size'],
    materials: ['SBS paperboard (white)', 'Duplex board'],
    methods: ['Offset printing', 'Digital printing'], minQty: '1000', gallery: ['/photos/clean-pharma-immune-v1.webp', '/photos/clean-pharma-pain-relief-v1.webp', '/photos/clean-pharma-allergy-v1.webp', '/photos/clean-pharma-skin-cream-v1.webp'], details: ['Clean layout space for dosage and regulatory text', 'Batch and expiry areas left unprinted on request', 'Sharp small text with offset printing', 'Supplied flat and pre-glued'],
  },
  {
    id: 'shipping-box', style: 'rsc', name: 'Corrugated shipping box', category: 'Boxes', image: '/photos/clean-shipping-boxes-stacked-v1.webp',
    desc: 'Strong regular slotted cartons with your logo.',
    sides: [s('Top', 16, 12, 'top'), s('Front', 16, 10, 'front'), s('Back', 16, 10, 'back'), s('Left side', 12, 10, 'left'), s('Right side', 12, 10, 'right')],
    sizes: ['12 × 10 × 8 in', '16 × 12 × 10 in', '18 × 18 × 16 in', 'Custom size'],
    materials: ['Brown kraft corrugated', 'White corrugated'],
    methods: ['Flexographic printing', 'Digital printing', 'Offset printing', 'Screen printing'], minQty: '250', gallery: ['/photos/clean-shipping-box-open-v1.webp'], details: ['Regular slotted carton for shipping and storage', 'Logo and handling marks on any side', 'Single or double wall board', 'Supplied flat'],
  },
  {
    id: 'rigid-box', style: 'rigid', name: 'Rigid gift box', category: 'Boxes', image: '/photos/clean-rigid-allpack-v1.webp',
    desc: 'Premium lift-off lid box for launches and gifting.',
    sides: [s('Lid top', 8, 8, 'top'), s('Lid front', 8, 2, 'front'), s('Lid back', 8, 2, 'back'), s('Lid left', 8, 2, 'left'), s('Lid right', 8, 2, 'right')],
    sizes: ['8 × 8 × 3 in', '10 × 7 × 3 in', '12 × 12 × 4 in', 'Custom size'],
    materials: ['Wrapped greyboard, matte paper', 'Wrapped greyboard, textured paper', 'Wrapped greyboard, soft-touch paper'],
    methods: ['Offset printing', 'Digital printing'], minQty: '100', gallery: ['/photos/clean-watch-gift-box-v1.webp', '/photos/clean-kraft-gift-box-ribbon-v1.webp', '/photos/clean-gift-box-ribbon-v1.webp', '/photos/clean-cosmetic-gift-box-v1.webp'], details: ['Premium lift-off lid box for launches and gifting', 'Wrapped greyboard with a printed or textured paper', 'Foil, embossing and soft-touch finishes available', 'Optional insert to hold your product'],
  },
  {
    id: 'food-box', style: 'tray', name: 'Food box', category: 'Boxes', image: '/photos/clean-food-pizza-box-v1.webp',
    desc: 'Food-grade boxes for bakeries, burgers and takeaway.',
    sides: [s('Top', 8, 8, 'top'), s('Front', 8, 3, 'front'), s('Back', 8, 3, 'back'), s('Left side', 8, 3, 'left'), s('Right side', 8, 3, 'right')],
    sizes: ['6 × 6 × 3 in', '8 × 8 × 3 in', '10 × 10 × 4 in', 'Custom size'],
    materials: ['Food-grade white board', 'Food-grade kraft board'],
    methods: ['Offset printing', 'Digital printing', 'Flexographic printing'], minQty: '500', gallery: [], details: ['Food-grade board for bakeries, burgers and takeaway', 'Grease-resistant options available', 'Full-color print outside', 'Supplied flat'],
  },
  {
    id: 'paper-bag', style: 'bag', name: 'Paper bag', category: 'Bags', image: '/photos/clean-paper-bags-v1.webp',
    desc: 'Retail shopping bag with rope or twisted handles.',
    sides: [s('Front', 8, 10, 'front'), s('Back', 8, 10, 'back'), s('Left gusset', 4, 10, 'left'), s('Right gusset', 4, 10, 'right')],
    sizes: ['8 × 4 × 10 in', '10 × 5 × 13 in', '16 × 6 × 12 in', 'Custom size'],
    materials: ['White kraft paper', 'Brown kraft paper', 'Art card (laminated)'],
    methods: ['Offset printing', 'Flexographic printing', 'Screen printing', 'Digital printing'], minQty: '500', gallery: [], details: ['Retail shopping bag with rope or twisted handles', 'Print on front, back and gussets', 'Reinforced top turn-over and base', 'Kraft, white or laminated finishes'],
  },
  {
    id: 'labels', style: 'flat', name: 'Labels and stickers', category: 'Labels and print', image: '/photos/clean-roll-labels-v1.webp',
    desc: 'Roll or sheet labels for jars, bottles and boxes.',
    sides: [s('Label', 3, 3)],
    sizes: ['2 × 2 in', '3 × 3 in', '4 × 6 in', '6 × 2 in', 'Custom size'],
    materials: ['White gloss paper', 'White matte paper', 'Clear vinyl', 'Kraft paper'],
    methods: ['Digital printing', 'Flexographic printing', 'Offset printing'], minQty: '500', gallery: [], details: ['Roll or sheet labels in any shape and size', 'Paper, clear or kraft materials', 'Gloss, matte or soft finish', 'Cut to shape on request'],
  },
  {
    id: 'business-cards', style: 'flat', name: 'Business cards', category: 'Labels and print', image: '/photos/clean-business-cards-v1.webp',
    desc: 'Double-sided cards on premium board.',
    sides: [s('Front', 3.5, 2), s('Back', 3.5, 2)],
    sizes: ['3.5 × 2 in', '3.4 × 2.1 in', 'Custom size'],
    materials: ['350 gsm matte', '350 gsm soft-touch', '400 gsm textured'],
    methods: ['Offset printing', 'Digital printing'], minQty: '250', gallery: ['/photos/clean-note-cards-v1.webp'], details: ['Double-sided cards on premium board', 'Matte, soft-touch or textured stock', 'Foil, spot UV and rounded corners available', 'Add a QR code that opens your website'],
  },
  {
    id: 'poster', style: 'flat', name: 'Poster or flyer', category: 'Labels and print', image: '/photos/clean-poster-v1.webp',
    desc: 'Posters, flyers and leaflets in any size.',
    sides: [s('Front', 18, 24), s('Back', 18, 24)],
    sizes: ['A5 (5.8 × 8.3 in)', 'A4 (8.3 × 11.7 in)', '18 × 24 in', 'Custom size'],
    materials: ['Gloss art paper', 'Matte art paper'],
    methods: ['Offset printing', 'Digital printing'], minQty: '100', gallery: [], details: ['Posters, flyers and leaflets in any size', 'Gloss or matte art paper', 'Sharp text and rich color', 'Folded or flat'],
  },
  {
    id: 't-shirt', style: 'apparel', name: 'T-shirt', category: 'Apparel', image: '/photos/clean-tshirt-v1.webp',
    desc: 'Cotton tees printed with DTF transfers or screen printing.',
    sides: [s('Front', 12, 14), s('Back', 12, 14), s('Left sleeve', 3.5, 3.5), s('Right sleeve', 3.5, 3.5)],
    sizes: TEE_SIZES,
    materials: APPAREL_COLORS.map(c => c.name),
    methods: ['DTG printing', 'DTF printing', 'Screen printing', 'Embroidery', 'Heat transfer vinyl'], minQty: '25', gallery: ['/photos/clean-polo-v1.webp', '/photos/clean-hoodie-v1.webp'], details: ['Soft ring-spun cotton tees in 41 colors, sizes XS to 5XL plus kids', 'DTG, DTF, screen printing, embroidery or vinyl', 'Front, back and sleeve prints', 'Sizes for adults and kids'],
  },
  {
    id: 'tote-bag', style: 'flat', name: 'Tote bag', category: 'Apparel', image: '/photos/clean-tote-bag-v1.webp',
    desc: 'Canvas tote bags for retail and events.',
    sides: [s('Front', 12, 12), s('Back', 12, 12)],
    sizes: ['15 × 16 in (print 12 × 12 in)', '14 × 14 in (print 11 × 11 in)'],
    materials: ['Natural canvas', 'Black canvas'],
    methods: ['DTG printing', 'DTF printing', 'Screen printing', 'Embroidery', 'Heat transfer vinyl'], minQty: '50', gallery: [], details: ['Canvas tote bags for retail and events', 'DTG, DTF, screen printing, embroidery or vinyl', 'Front and back prints', 'Natural or black canvas'],
  },
  {
    id: 'pouch', style: 'flat', name: 'Stand-up pouch', category: 'Bags', image: '/photos/clean-pouch-standup-v1.webp',
    desc: 'Resealable stand-up pouches for coffee, snacks and powders.',
    sides: [s('Front', 6, 9), s('Back', 6, 9)],
    sizes: ['6 × 9 in', '7 × 10 in', '8 × 12 in', 'Custom size'],
    materials: ['Matte white film', 'Kraft paper with foil lining', 'Gloss film'],
    methods: ['Digital printing', 'Rotogravure printing'], minQty: '500', gallery: ['/photos/clean-pouches-trio-v1.webp', '/photos/clean-pouch-handle-v1.webp'], details: ['Stand-up pouch with zip lock', 'Barrier layers keep products fresh', 'Matte, gloss or kraft look', 'Optional window, tear notch and hang hole'],
  },
  {
    id: 'hang-tags', style: 'flat', name: 'Hang tags', category: 'Labels and print', image: '/photos/clean-hang-tags-v1.webp',
    desc: 'Swing tags for clothing, gifts and accessories.',
    sides: [s('Front', 2, 3.5), s('Back', 2, 3.5)],
    sizes: ['2 × 3.5 in', '2 × 3 in', 'Custom size'],
    materials: ['400 gsm matte board', '400 gsm kraft board', '450 gsm textured board'],
    methods: ['Offset printing', 'Digital printing'], minQty: '250', gallery: ['/photos/clean-eyelet-tags-v1.webp'], details: ['Double-sided tags on thick board', 'Hole or metal eyelet, string on request', 'Foil, spot UV and embossing available', 'Any shape: cut to your outline'],
  },
  {
    id: 'thank-you-cards', style: 'flat', name: 'Thank-you cards', category: 'Labels and print', image: '/photos/clean-thank-you-cards-v1.webp',
    desc: 'Insert cards for e-commerce orders and gift boxes.',
    sides: [s('Front', 5, 3.5), s('Back', 5, 3.5)],
    sizes: ['5 × 3.5 in', '6 × 4 in', 'A6 (5.8 × 4.1 in)', 'Custom size'],
    materials: ['350 gsm matte', '350 gsm textured', '350 gsm kraft'],
    methods: ['Offset printing', 'Digital printing'], minQty: '250', gallery: ['/photos/clean-note-cards-v1.webp'], details: ['Cards to place inside orders and gift boxes', 'Add a discount code, QR code or care note', 'Foil and soft-touch finishes available'],
  },
  {
    id: 'hoodie', style: 'apparel', name: 'Hoodie', category: 'Apparel', image: '/photos/clean-hoodie-v1.webp',
    desc: 'Fleece hoodies with your logo, for teams and merch.',
    sides: [s('Front', 12, 12), s('Back', 12, 14), s('Left sleeve', 3.5, 3.5), s('Right sleeve', 3.5, 3.5)],
    sizes: HOODIE_SIZES,
    materials: HOODIE_COLORS,
    methods: ['DTG printing', 'DTF printing', 'Screen printing', 'Embroidery', 'Heat transfer vinyl'], minQty: '25', gallery: [], details: ['Warm cotton-blend fleece', 'Front, back and sleeve prints', 'DTG, DTF, screen printing, embroidery or vinyl'],
  },
  {
    id: 'polo', style: 'apparel', name: 'Polo shirt', category: 'Apparel', image: '/photos/clean-polo-v1.webp',
    desc: 'Smart polos for staff uniforms and corporate events.',
    sides: [s('Left chest', 4, 4), s('Back', 12, 12), s('Left sleeve', 3.5, 3.5)],
    sizes: POLO_SIZES,
    materials: POLO_COLORS,
    methods: ['Embroidery', 'DTG printing', 'DTF printing', 'Screen printing', 'Heat transfer vinyl'], minQty: '25', gallery: [], details: ['Breathable pique cotton', 'Left-chest logo, back print and sleeve', 'Ideal for staff uniforms and events'],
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


/** One line under each printing method, so customers can choose without knowing the trade terms. */
export const METHOD_NOTES: Record<string, string> = {
  'Offset printing': 'Sharpest color and fine detail, best value for larger runs',
  'Digital printing': 'Fast turnaround, ideal for smaller quantities and samples',
  'Flexographic printing': 'Economical for large runs on corrugated board, bags and labels',
  'Screen printing': 'Bold, solid spot colors that last, best value for larger runs',
  'Rotogravure printing': 'Highest quality for large runs of flexible film packaging',
  'DTG printing': 'Printed straight onto the fabric: soft feel and full color, best on cotton',
  'DTF printing': 'Full-color transfer pressed on: works on cotton, blends and polyester',
  'Embroidery': 'Stitched logo with a premium raised look, great for polos and caps',
  'Heat transfer vinyl': 'Cut vinyl in solid colors, ideal for names and numbers',
};
/** Default method lists from before Dec 2026, upgraded to the full lists when an admin list still matches them. */
const OLD_METHODS: Record<string, string[]> = {"mailer-box": ["Digital printing", "Offset printing"], "folding-carton": ["Offset printing", "Digital printing"], "pharma-carton": ["Offset printing"], "shipping-box": ["Digital printing", "Offset printing", "Screen printing"], "rigid-box": ["Offset printing", "Digital printing"], "food-box": ["Offset printing", "Digital printing"], "paper-bag": ["Offset printing", "Screen printing"], "labels": ["Digital printing", "Offset printing"], "business-cards": ["Offset printing", "Digital printing"], "poster": ["Offset printing", "Digital printing"], "t-shirt": ["DTF printing", "Screen printing"], "tote-bag": ["DTF printing", "Screen printing"], "pouch": ["Digital printing"], "hang-tags": ["Offset printing", "Digital printing"], "thank-you-cards": ["Offset printing", "Digital printing"], "hoodie": ["DTF printing", "Screen printing"], "polo": ["DTF printing", "Screen printing"]};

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

/** Admin lists saved before the Dec 2026 colour grid: swap the old ranges ("S–XL") and three-colour lists for the full defaults. */
export function fixStudioProducts(list: StudioProduct[]): StudioProduct[] {
  return list.map(p => {
    const d = STUDIO_PRODUCTS.find(x => x.id === p.id);
    if (!d) return p;
    const om = OLD_METHODS[p.id];
    if (om && JSON.stringify(om) === JSON.stringify(p.methods)) p = { ...p, methods: d.methods };
    if (p.style !== 'apparel') return p;
    const oldSizes = p.sizes.some(z => /[–-]|kids sizes/i.test(z) && !/^kids /i.test(z));
    const oldColours = p.materials.length <= 4 && p.materials.every(m => /cotton|fleece|pique/i.test(m));
    return { ...p, sizes: oldSizes ? d.sizes : p.sizes, materials: oldColours ? d.materials : p.materials };
  });
}
