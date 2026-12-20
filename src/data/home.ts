/**
 * Content for the redesigned site (Nov 2026): homepage sections, product catalog, finishes,
 * and ordering details. Photos live in public/photos/ and public/renders/ (owner-supplied).
 * Copy is formal and specific: no invented figures. Placeholders in [brackets] await the owner's numbers.
 */

/** Photos and renders, 640px versions for tiles and cards (full-size files are kept for the hero). */
export const P = (f: string) => `/photos/${f}-sm.webp`;
const SM_RENDERS = new Set(['folding-cartons-v2', 'mailer-boxes', 'corrugated-shipping-boxes', 'pharmaceutical-cartons-v2', 'food-boxes-v2', 'labels-stickers-v2', 'paper-bags', 'rigid-gift-boxes']);
export const R = (f: string) => `/renders/${f}${SM_RENDERS.has(f) ? '-sm' : ''}.webp`;
/** Hero photo: full size plus a 900px version for phones. */
export const HERO = (f: string) => ({ src: `/photos/${f}.webp`, srcSet: `/photos/${f}-md.webp 900w, /photos/${f}.webp 1600w` });

/**
 * Homepage slide. Each slide has its own colour theme (Dec 2026 owner pick): `bg` fills the whole hero, `ink` is the heading,
 * `muted` the text, `accent` the small label and progress line, `button`/`buttonInk` the main button. `pos` = which part of the
 * photo stays in view (CSS object-position). `cutout` = transparent-background picture shown whole with a soft shadow. `fade` = how far the photo's left edge fades into `bg` on computers (percent of the photo width, default 34%; eased so there is no visible edge). `width` = how much of the hero the photo covers on computers (default 60%).
 */
export type HeroSlide = { kicker: string; title: string; text: string; cta: string; href: string; image: string; srcSet: string; alt: string; bg: string; tab: string; cutout?: boolean; hidden?: boolean; ink?: string; muted?: string; accent?: string; button?: string; buttonInk?: string; pos?: string; fade?: string; width?: string };
export const HERO_SLIDES: HeroSlide[] = [
  { kicker: 'Custom packaging', title: 'Packaging as premium as what’s inside.', text: 'Rigid boxes, drawer boxes and folding cartons, made to your size and finished with foil, embossing or soft-touch.', cta: 'Shop packaging', href: '/products', image: '/photos/hero-packaging-studio-v7.webp', srcSet: '/photos/hero-packaging-studio-v7-md.webp 1450w, /photos/hero-packaging-studio-v7.webp 2900w', alt: 'ALL PACK branded navy, cream and teal cosmetic boxes: lipstick and serum cartons, a magnetic box, a drawer box with a serum bottle and a cream-jar box', tab: 'Premium packaging', pos: '100% 50%', fade: '44%', width: '70%',
    bg: '#0B1638', ink: '#FFFFFF', muted: '#B8C3E0', accent: '#22C3EE', button: '#FFFFFF', buttonInk: '#0B1638' },
  { kicker: 'Offset printing', title: 'Color that holds, run after run.', text: 'Cartons, labels and leaflets printed in CMYK and Pantone, with the same sharp color on the last sheet as the first.', cta: 'See offset printing', href: '/products#pharma', image: '/photos/hero-offset-marble-v1.webp', srcSet: '/photos/hero-offset-marble-v1-md.webp 900w, /photos/hero-offset-marble-v1.webp 1600w', alt: 'ALL PACK printed gift boxes, cards, a hoodie, a tote and tumblers on a marble table with a gold shelf', tab: 'Offset printing', pos: '62% 50%',
    bg: '#EFEDE8', ink: '#0A1433', muted: '#565B6B', accent: '#2B43F0', button: '#0A1433', buttonInk: '#FFFFFF' },
  { kicker: 'DTF printing', title: 'Your artwork, on everything they wear.', text: 'Full-color direct-to-film transfers on tees, hoodies, totes and caps. Soft to the touch, sharp at the edges and built to last wash after wash.', cta: 'See DTF printing', href: '/products#apparel', image: '/photos/hero-dtf-rack-v1.webp', srcSet: '/photos/hero-dtf-rack-v1-md.webp 900w, /photos/hero-dtf-rack-v1.webp 1600w', alt: 'DTF-printed tees, hoodies and a tote bag hanging on a rail, with folded printed garments on a table below', tab: 'DTF printing', pos: '70% 50%',
    bg: '#E5F1EF', ink: '#0F2C2B', muted: '#4C6463', accent: '#1F7C74', button: '#0F2C2B', buttonInk: '#FFFFFF' },
];

/** Homepage "Why brands choose ALL PACK": alternating picture-and-text rows. `points` = one bullet per line. */
export type Benefit = { title: string; text: string; image?: string; points?: string; icon?: string; kicker?: string; chips?: string; cta?: string; href?: string };
export const BENEFITS: Benefit[] = [
  { kicker: 'Offset printing', title: 'Consistent color at scale.', image: '/photos/factory-offset-v2.webp', text: 'Offset printing holds color steady from the first sheet to the last carton. One print team, one proof standard and checks against your proof at every run, so repeat orders match the first.', points: 'Color checked against your approved proof\nCartons, labels and leaflets under one roof\nRepeat orders matched to the approved standard', cta: 'Request a quote', href: '/contact' },
  { kicker: 'Die-cutting and structure', title: 'Made around your product.', image: '/photos/factory-diecut-v2.webp', text: 'A box should fit the product it carries. We advise on board, structure and fit before print, then cut, crease and assemble to that exact specification.', points: 'Any size, board and finish\nStructural advice before anything is printed\nInserts and windows designed to fit', cta: 'Explore products', href: '/products' },
  { kicker: 'Finishes', title: 'Finish is where the shelf decision happens.', image: '/photos/finish-foil-v2.webp', text: 'Foil catches the light. Embossing gives the hand something to find. Soft-touch and spot UV change how a box feels before it is opened.', chips: 'Foil, Embossing, Soft-touch, Spot UV, Window, Inserts', points: 'Foil and embossing registered to your artwork\nSoft-touch and spot UV for feel as well as look\nFinishes built to hold up in transit and on shelf', cta: 'Request a quote', href: '/contact' },
];

export type PrintCard = { name: string; src: string; desc?: string; fit: 'cover' | 'contain' };
/** Homepage "Everything your brand needs" section: one tab per row; the first card is the large photo. */
/** `cover` = the tall photo card on the homepage (falls back to the first picture), `coverPos` = which part stays in view, `tagline` = the card heading. `cards` feed the chat assistant's knowledge. */
export type PrintRow = { kicker: string; title: string; text: string; link: string; href?: string; bg?: string; cover?: string; coverPos?: string; tagline?: string; cards: PrintCard[] };
export const PRINT_ROWS: PrintRow[] = [
  { kicker: 'Packaging', tagline: 'Custom boxes and cartons', cover: '/photos/card-packaging-v2.webp', coverPos: '50% 50%', title: 'Custom packaging', text: 'Folding cartons, rigid gift boxes and mailers, made to your size and finished with foil, embossing or soft-touch.', link: 'Explore', href: '/products', cards: [
    { name: 'Cosmetic cartons', src: '/photos/feat-cosmetic-carton-v1.webp', fit: 'cover' },
    { name: 'Rigid gift boxes', src: '/photos/prod-gift-box-lid.webp', fit: 'cover' }, { name: 'Mailer boxes', src: '/photos/prod-kraft-mailer-cream-v1.webp', fit: 'cover' },
    { name: 'Pharmaceutical cartons', src: '/photos/prod-pharma-immune-v2.webp', fit: 'cover' }, { name: 'Shipping boxes', src: '/photos/prod-shipping-boxes-stacked.webp', fit: 'cover' },
  ] },
  { kicker: 'Offset printing', tagline: 'Print that matches, every run', cover: '/photos/card-offset-v2.webp', coverPos: '50% 50%', title: 'Offset printing', text: 'Sharp, consistent CMYK and Pantone color on cartons, labels and leaflets, ideal for longer runs.', link: 'Explore', href: '/products#pharma', cards: [
    { name: 'Printed pharmaceutical cartons', src: '/photos/feat-pharma-carton-v1.webp', fit: 'cover' },
    { name: 'Business cards', src: '/photos/prod-business-cards.webp', fit: 'cover' }, { name: 'Thank-you cards', src: '/photos/prod-thank-you-cards.webp', fit: 'cover' },
    { name: 'Printed paper bags', src: '/photos/prod-paper-bags.webp', fit: 'cover' }, { name: 'Hang tags', src: '/photos/prod-hang-tags.webp', fit: 'cover' },
  ] },
  { kicker: 'DTF printing', tagline: 'Apparel with your artwork', cover: '/photos/card-dtf-v2.webp', coverPos: '50% 50%', title: 'DTF printing', text: 'Full-color direct-to-film transfers on tees, hoodies, totes and caps, soft to the touch and built to last.', link: 'Explore', href: '/products#apparel', cards: [
    { name: 'Polo shirts', src: '/photos/feat-polo-v1.webp', fit: 'cover' },
    { name: 'T-shirts', src: '/photos/prod-tshirt.webp', fit: 'cover' }, { name: 'Hoodies', src: '/photos/prod-hoodie.webp', fit: 'cover' },
    { name: 'Tote bags', src: '/photos/prod-tote-bag.webp', fit: 'cover' }, { name: 'Team and brand apparel', src: '/photos/hero-dtf-md.webp', fit: 'cover' },
  ] },
  { kicker: 'Labels and pouches', tagline: 'Labels, pouches and tags', cover: '/photos/feat-pouch-v1.webp', title: 'Labels and pouches', text: 'Product labels on rolls or sheets and printed flexible pouches for food, powders and liquids.', link: 'Explore', href: '/products#labels', cards: [
    { name: 'Stand-up pouches', src: '/photos/feat-pouch-v1.webp', fit: 'cover' },
    { name: 'Roll labels', src: '/photos/prod-roll-labels.webp', fit: 'cover' }, { name: 'Pouch with handle', src: '/photos/prod-pouch-handle.webp', fit: 'cover' },
    { name: 'Kraft, white and color pouches', src: '/photos/prod-pouches-trio.webp', fit: 'cover' }, { name: 'Eyelet hang tags', src: '/photos/prod-eyelet-tags.webp', fit: 'cover' },
  ] },
];

export const HOME_FAQ = [
  { q: 'Is there a minimum order?', a: 'Most orders start from 500 units, depending on the box style and print method. Tell us your quantity and we will suggest the most cost-effective option.' },
  { q: 'How long does an order take?', a: 'Production usually takes 10 to 15 business days after you approve your proof, plus shipping. We confirm the exact lead time and delivery date with your quote.' },
  { q: 'Do you deliver to my door?', a: 'Yes. We deliver to your door, warehouse or fulfillment center, and confirm the delivery date and cost with your quote.' },
  { q: 'Can I get a sample before ordering?', a: 'Every order starts with a free digital proof, and we can send a physical sample before your full run.' },
  { q: 'What files do I need to send?', a: 'A print-ready PDF or AI file on our dieline. No artwork yet? Our team can place your logo and colors for you.' },
];

/* ---------- Products page ---------- */
export type CatalogItem = { name: string; src?: string; fit?: 'cover' | 'contain' };
export type CatalogSection = { id: string; title: string; desc: string; banner?: string; items: CatalogItem[] };
const r = (name: string, file: string): CatalogItem => ({ name, src: R(file), fit: 'contain' });
const w = (name: string, file: string): CatalogItem => ({ name, src: P(file), fit: 'contain' });
/** Owner product photos (Dec 2026): one shared cream studio set, 4:3, in public/photos/prod-*.webp. */
const n = (name: string, file: string): CatalogItem => ({ name, src: `/photos/prod-${file}.webp`, fit: 'cover' });
export const CATALOG: CatalogSection[] = [
  { id: 'rigid', title: 'Rigid gift boxes', desc: 'Premium lift-off lid boxes for launches and gifting.', items: [n('Lift-off lid gift box', 'gift-box-lid'), n('Gift box with ribbon', 'gift-box-ribbon'), n('Cosmetic gift set box', 'cosmetic-gift-box'), n('Watch gift box', 'watch-gift-box'), n('Kraft gift box with ribbon', 'kraft-gift-box-ribbon'), { name: 'Hard drawer boxes' }] },
  { id: 'mailer', title: 'E-commerce and shipping boxes', desc: 'Mailers that open beautifully and corrugated cartons that ship safely, for online orders, storage and freight.', items: [n('Kraft mailer boxes', 'kraft-mailer-cream-v1'), n('Shipping boxes', 'shipping-boxes-stacked'), n('E-commerce boxes with tissue', 'shipping-box-open'), r('Roll-end mailers', 'mailer-boxes'), w('3-ply and 5-ply cartons', 'off-corr'), r('Printed shipping boxes', 'corrugated-shipping-boxes'), { name: 'Subscription boxes' }, { name: 'Industrial boxes' }] },
  { id: 'pharma', title: 'Pharmaceutical', desc: 'Compliant cartons and inserts for regulated lines.', items: [n('Pain relief cartons', 'pharma-pain-relief-v2'), n('Allergy tablet cartons', 'pharma-allergy-v2'), n('Skin cream cartons', 'pharma-skin-cream-v2'), n('Vitamin C cartons', 'pharma-vitamin-c-v2'), n('Immune support cartons', 'pharma-immune-v2'), { name: 'Inserts and leaflets' }] },
  { id: 'food', title: 'Food and bakery', desc: 'Food-grade boxes for bakery, snack and takeaway brands.', items: [{ name: 'Takeaway boxes', src: '/photos/off-food-cream-v1.webp', fit: 'cover' }, r('Window food boxes', 'food-boxes-v2'), { name: 'Cake and cupcake boxes' }, { name: 'Burger boxes' }, { name: 'Printed butter paper' }] },
  { id: 'pouches', title: 'Pouches', desc: 'Printed flexible pouches for food, powders and liquids.', items: [n('Stand-up pouch', 'pouch-standup'), n('Stand-up pouch with handle', 'pouch-handle'), n('Kraft, white and color pouches', 'pouches-trio'), { name: 'Flat-bottom pouch' }, { name: 'Spout pouch with cap' }] },
  { id: 'labels', title: 'Labels and stickers', desc: 'Product labels on rolls or sheets, in any shape.', items: [n('Roll labels', 'roll-labels'), { name: 'Sheet stickers' }, { name: 'Die-cut labels' }, { name: 'Woven fabric tags' }, { name: 'Printed satin ribbons' }] },
  { id: 'bags', title: 'Paper bags', desc: 'Branded retail and gift bags.', items: [n('Retail paper bags', 'paper-bags')] },
  { id: 'mailing-bags', title: 'Courier and ziplock bags', desc: 'Printed poly mailers and resealable bags for online orders.', items: [{ name: 'Courier flyer bags' }, { name: 'Ziplock frosted slider bags' }] },
  { id: 'stationery', title: 'Stationery and brand print', desc: 'The finishing touches that travel with your packaging.', items: [n('Notebooks and journals', 'notebook'), n('Foil-stamped journals', 'journal-foil'), n('Business cards', 'business-cards'), n('Hang tags', 'hang-tags'), n('Eyelet hang tags', 'eyelet-tags'), n('Thank-you cards', 'thank-you-cards'), n('Note cards', 'note-cards'), { name: 'Jewellery display cards' }, { name: 'Polaroid-style prints' }, { name: 'Wedding cards' }] },
  { id: 'apparel', title: 'DTF apparel', desc: 'Full-color DTF prints on tees, fleece and bags.', items: [n('T-shirts', 'tshirt'), n('Polo shirts', 'polo'), n('Hoodies', 'hoodie'), n('Tote bags', 'tote-bag'), { name: 'Sweatshirts' }, { name: 'Caps' }] },
  { id: 'home', title: 'Home and gifts', desc: 'Printed homeware and gifts for your brand or store.', items: [n('Posters and wall art', 'poster'), n('Ceramic mugs', 'mugs'), n('Phone cases', 'phone-case'), { name: 'Cosmetic gift boxes', src: '/photos/cosmetic-boxes-sq-sm.webp', fit: 'cover' }, { name: 'Cushions' }] },
  { id: 'corporate', title: 'Corporate gifts', desc: 'Branded giveaways for teams, events and clients.', items: [n('Branded pens', 'pen'), n('Water bottles', 'bottle'), n('Keychains', 'keychain'), { name: 'Power banks' }, { name: 'Card holders' }, { name: 'Caps' }, { name: 'Lanyards' }, { name: 'Mouse pads' }] },
];
export const NEW_ARRIVALS: CatalogItem[] = [n('Stand-up pouch with handle', 'pouch-handle'), n('Gift box with ribbon', 'gift-box-ribbon'), n('Polo shirts', 'polo'), n('Foil-stamped journals', 'journal-foil'), n('Kraft, white and color pouches', 'pouches-trio'), n('Eyelet hang tags', 'eyelet-tags'), n('Water bottles', 'bottle'), n('Branded pens', 'pen')];

/* ---------- Industries ---------- */
export type Industry = { id: string; name: string; kicker: string; short: string; desc: string; long: string; points: string[]; products: string[]; src: string; fit: 'cover' | 'contain'; bg: string };
export const INDUSTRIES: Industry[] = [
  { id: 'pharma', name: 'Pharmaceutical & Health', kicker: 'Pharmaceutical & health', short: 'pharma packaging', desc: 'Compliant cartons, inserts and labels with room for batch and expiry data.', long: 'Pharmaceutical and healthcare packaging has to be precise, legible and consistent on every run. We print cartons, inserts and labels to your approved artwork, with space for batch numbers, expiry dates and dosage information.', points: ['Batch, expiry and dosage panels on every carton', 'Inserts and leaflets matched to your cartons', 'Consistent color from run to run'], products: ['Pain relief cartons', 'Allergy tablet cartons', 'Vitamin C cartons', 'Immune support cartons', 'Inserts and leaflets'], src: '/photos/prod-pharma-pain-relief-v2.webp', fit: 'cover' as const, bg: '#F3EEE4' },
  { id: 'food', name: 'Food & Beverage', kicker: 'Food & beverage', short: 'food packaging', desc: 'Food-grade board and inks for bakery, snack and takeaway brands.', long: 'From bakeries to takeaway brands, food packaging has to be safe, sturdy and good-looking. We use food-grade board and inks, and design boxes that hold their shape from kitchen to customer.', points: ['Food-grade board and inks', 'Grease-resistant options for baked and fried foods', 'Easy-lock structures for fast packing'], products: ['Takeaway boxes', 'Window food boxes', 'Stand-up pouch', 'Kraft, white and color pouches', 'Roll labels'], src: '/photos/prod-food-box.webp', fit: 'cover' as const, bg: '#F3EEE4' },
  { id: 'beauty', name: 'Beauty & Personal Care', kicker: 'Beauty & personal care', short: 'beauty packaging', desc: 'Premium finishes like foil, embossing and soft-touch lamination.', long: 'Beauty customers judge the product by its box. We produce premium cartons and sets with finishes that look and feel special on the shelf and in the unboxing.', points: ['Foil stamping, embossing and spot UV', 'Soft-touch and matte laminations', 'Inserts that hold bottles and jars securely'], products: ['Skin cream cartons', 'Cosmetic gift set box', 'Lift-off lid gift box', 'Gift box with ribbon', 'Roll labels'], src: '/photos/prod-cosmetic-gift-box.webp', fit: 'cover' as const, bg: '#F3EEE4' },
  { id: 'ecommerce', name: 'E-commerce', kicker: 'E-commerce', short: 'e-commerce packaging', desc: 'Right-sized mailers that protect products and reduce shipping costs.', long: 'Online brands need packaging that protects products in transit and still delivers a great unboxing. We size mailers to your products to reduce empty space and shipping costs.', points: ['Right-sized to cut dimensional-weight charges', 'Printed inside and out', 'Sturdy E-flute and B-flute options'], products: ['Kraft mailer boxes', 'E-commerce boxes with tissue', 'Shipping boxes', 'Thank-you cards', 'Courier flyer bags'], src: '/photos/prod-kraft-mailer-cream-v1.webp', fit: 'cover' as const, bg: '#F3EEE4' },
  { id: 'retail', name: 'Retail & Gifting', kicker: 'Retail & gifting', short: 'gift packaging', desc: 'Rigid gift boxes and shelf-ready cartons that stand out in store.', long: 'For launches, seasonal sets and premium retail, presentation matters. We build rigid gift boxes and shelf-ready cartons that make your brand stand out in store.', points: ['Rigid lift-off lid and drawer boxes', 'Wraps, bands and ribbon details', 'Shelf-ready display cartons'], products: ['Gift box with ribbon', 'Watch gift box', 'Retail paper bags', 'Hang tags'], src: '/photos/prod-gift-box-lid.webp', fit: 'cover' as const, bg: '#F3EEE4' },
  { id: 'industrial', name: 'Industrial', kicker: 'Industrial', short: 'industrial packaging', desc: 'Heavy-duty corrugated boxes for parts, tools and bulk shipments.', long: 'Heavy and fragile goods need strength first. We produce corrugated boxes in 3-ply and 5-ply board, sized for parts, tools and bulk shipments.', points: ['3-ply standard and 5-ply heavy-duty board', 'Custom sizes for parts and equipment', 'Printed handling and branding marks'], products: ['Shipping boxes', '3-ply and 5-ply cartons', 'Printed shipping boxes', 'Roll labels'], src: '/photos/prod-shipping-boxes-stacked.webp', fit: 'cover' as const, bg: '#F3EEE4' },
];

/* ---------- Finishes ---------- */
export const FINISHES = [
  { name: 'Matte lamination', short: 'Matte', desc: 'Soft, glare-free surface with a modern, understated look.', best: 'Cosmetics, retail cartons', cost: '$', face: '#1F2A44', ink: '#E8ECF6', shadow: 'none' },
  { name: 'Gloss lamination', short: 'Gloss', desc: 'Bright, vivid color with a reflective shine that pops on the shelf.', best: 'Food, consumer goods', cost: '$', face: 'linear-gradient(135deg,#2B43F0 0%,#7E8FF8 40%,#2B43F0 70%,#1E30B8 100%)', ink: '#FFFFFF', shadow: '0 1px 0 rgba(255,255,255,.4)' },
  { name: 'Soft-touch', short: 'Soft-touch', desc: 'Velvety, premium feel that invites customers to pick it up.', best: 'Beauty, gift boxes', cost: '$$', face: '#2A2F3A', ink: '#C9CEDA', shadow: 'none' },
  { name: 'Spot UV', short: 'Spot UV', desc: 'Raised gloss on selected areas like your logo or pattern.', best: 'Logos, premium cartons', cost: '$$', face: '#1A2133', ink: '#3E4B6E', shadow: '0 0 1px #9AA8D6, 0 2px 6px rgba(154,168,214,.6)' },
  { name: 'Foil stamping', short: 'Foil', desc: 'Metallic gold, silver or colored foil pressed into the board.', best: 'Gift boxes, launches', cost: '$$$', face: '#0A208C', ink: '#F3D58A', shadow: '0 1px 0 #B8892E, 0 0 12px rgba(243,213,138,.35)' },
  { name: 'Embossing', short: 'Embossing', desc: 'Raised logo or pattern you can see and feel.', best: 'Rigid boxes, cosmetics', cost: '$$$', face: '#EEF0F5', ink: '#EEF0F5', shadow: '-1px -1px 1px #FFFFFF, 2px 2px 3px rgba(10,32,140,.35)' },
  { name: 'Debossing', short: 'Debossing', desc: 'Pressed-in detail for a subtle, crafted look.', best: 'Kraft boxes, sleeves', cost: '$$', face: '#C9A77C', ink: '#B08A5E', shadow: '1px 1px 0 rgba(255,255,255,.35), -1px -1px 1px rgba(59,42,23,.35)' },
  { name: 'Window cut-out', short: 'Window', desc: 'Die-cut window with clear film to show the product inside.', best: 'Food, toys, retail', cost: '$$', face: 'linear-gradient(#FFFFFF 0 30%, #DDEBF7 30% 70%, #FFFFFF 70%)', ink: '#0A208C', shadow: 'none' },
];
export type Material = { name: string; desc: string; src: string; fit: 'cover' | 'contain'; bg: string };
export const MATERIALS: Material[] = [
  { name: 'White board (SBS)', desc: 'Bright, smooth board for crisp full-color print on retail and pharma cartons.', src: P('off-pharma'), fit: 'cover' as const, bg: '#FFFFFF' },
  { name: 'Kraft board', desc: 'Natural, uncoated brown board with an earthy, eco-friendly look.', src: R('mailer-boxes'), fit: 'contain' as const, bg: '#F3EEE6' },
  { name: 'Corrugated (3- and 5-ply)', desc: 'Fluted board for strength in shipping, storage and heavy goods.', src: P('off-corr'), fit: 'cover' as const, bg: '#FFFFFF' },
  { name: 'Rigid board', desc: 'Thick, non-folding board wrapped in printed paper for premium gift boxes.', src: P('off-rigid'), fit: 'cover' as const, bg: '#ECEFFD' },
  { name: 'Pouch films', desc: 'Laminated flexible films with zip, handle and spout options.', src: P('pouch1'), fit: 'contain' as const, bg: '#FFFFFF' },
];
export const METHODS = [
  { name: 'Offset printing', text: 'Sharp, consistent CMYK and Pantone color for cartons, labels and leaflets, ideal for larger runs.' },
  { name: 'DTF printing', text: 'Full-color transfers for apparel and bags, with a soft, durable finish.' },
  { name: 'Inside printing', text: 'Add a message, pattern or color inside your mailer or carton for a memorable unboxing.' },
];
export const FINISH_GUIDE = [
  ['I want a premium, luxury feel', 'Soft-touch + foil'], ['I want colors to really pop', 'Gloss lamination'], ['I want an eco, natural look', 'Kraft + debossing'],
  ['I want my logo to stand out', 'Spot UV or embossing'], ['I want to show the product', 'Window cut-out'],
];

/* ---------- How it works ---------- */
export type OrderStep = { n: string; title: string; time: string; text?: string; send: string[]; get: string[] };
export const STEPS: OrderStep[] = [
  { n: '01', title: 'Share your specs', time: 'Same day', text: 'Size, quantity and delivery address are enough. Your dedicated contact replies with any questions the same day.', send: ['Product size and quantity', 'Box style, if you know it', 'Ship-to address'], get: ['A reply from your dedicated contact', 'Questions to confirm the details'] },
  { n: '02', title: 'Get your quote', time: 'Within one business day', text: 'We recommend structure, board and finish, and send an itemized price with breaks for larger quantities.', send: ['Any preferred finish or material', 'Target budget, if you have one'], get: ['Recommended structure and material', 'An itemized quote', 'Price breaks for larger quantities'] },
  { n: '03', title: 'Approve your proof', time: '1 to 2 business days', text: 'See your artwork on the exact dieline. Ask for changes, or a physical sample, before the full run.', send: ['Print-ready artwork, or your logo and brand colors'], get: ['A digital proof on your dieline', 'A physical sample, if requested'] },
  { n: '04', title: 'Receive your order', time: 'Production + shipping', text: 'Printed, finished, inspected and delivered to your door, warehouse or fulfillment center, with tracking.', send: ['Your approval and payment'], get: ['Printed, inspected packaging', 'Tracking details', 'Delivery to your door, warehouse or 3PL'] },
];
export const ARTWORK = [['File type', 'PDF or AI (vector)'], ['Image resolution', '300 dpi or higher'], ['Bleed', '0.125 in (3 mm)'], ['Color mode', 'CMYK, plus Pantone if needed'], ['Fonts', 'Outlined or embedded']];
/** Ordering at a glance on the How it works page (figures are editable in the admin under Page text). */
export const ORDERING = [['Minimum order', 'how.min'], ['Production time', 'how.production'], ['Delivery', 'how.delivery'], ['Payment', 'how.payment']] as const;
export const HOW_FAQ = [
  { q: 'What is the minimum order?', a: 'Most orders start from 500 units. Minimums vary with the box style and print method, so tell us your quantity and we will suggest the most cost-effective option.' },
  { q: 'How long does an order take?', a: 'Production usually takes 10 to 15 business days, starting once you approve your proof and payment. Shipping time depends on your delivery address, and we confirm the exact dates with your quote.' },
  { q: 'Which payment methods do you accept?', a: 'We accept Visa, Mastercard, American Express, PayPal, Stripe and bank transfer. The options for your order are listed on your quote.' },
  { q: 'Can I get a sample first?', a: 'Yes. Every order includes a free digital proof, and we can send a physical sample before your full run.' },
  { q: 'Do you help with design?', a: 'Yes. If you do not have print-ready artwork, our team can place your logo and brand colors on the dieline for you.' },
  { q: 'Do you ship to my area?', a: 'Send us your delivery address with your specs and we will confirm shipping options, time and cost in your quote.' },
];

/** Homepage product grid (owner pick A, Dec 2026, Printful-style): navy card + photo tiles with a label; each opens its Products section. */
export type ProductTile = { name: string; image: string; link: string };
export const PRODUCT_TILES: ProductTile[] = [
  { name: 'Rigid gift boxes', image: '/photos/prod-gift-box-lid.webp', link: '/products#rigid' },
  { name: 'Shipping boxes', image: '/photos/prod-shipping-box-open.webp', link: '/products#mailer' },
  { name: 'Pharma cartons', image: '/photos/prod-pharma-carton-red-v1.webp', link: '/products#pharma' },
  { name: 'Cosmetic boxes', image: '/photos/prod-cosmetic-gift-box.webp', link: '/products#rigid' },
  { name: 'Food boxes', image: '/photos/prod-food-pizza-box-v1.webp', link: '/products#food' },
  { name: 'Pouches', image: '/photos/prod-pouches-trio.webp', link: '/products#pouches' },
  { name: 'Labels and stickers', image: '/photos/prod-roll-labels.webp', link: '/products#labels' },
  { name: 'Paper bags', image: '/photos/prod-paper-bags.webp', link: '/products#bags' },
  { name: 'Stationery', image: '/photos/prod-notebook.webp', link: '/products#stationery' },
  { name: 'DTF apparel', image: '/photos/prod-hoodie.webp', link: '/products#apparel' },
];
