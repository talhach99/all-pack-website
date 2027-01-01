/**
 * Content for the redesigned site (Nov 2026): homepage sections, product catalog, finishes,
 * and ordering details. Photos live in public/photos/ and public/renders/ (owner-supplied).
 * Copy is formal and specific: no invented figures. Placeholders in [brackets] await the owner's numbers.
 */

/** Photos and renders, 640px versions for tiles and cards (full-size files are kept for the hero). */
export const P = (f: string) => `/photos/${f}-sm.webp`;
const SM_RENDERS = new Set(['folding-cartons-v2', 'mailer-boxes', 'corrugated-shipping-boxes', 'pharmaceutical-cartons-v2', 'food-boxes-v2', 'labels-stickers-v2', 'paper-bags', 'rigid-gift-boxes']);
export const R = (f: string) => `/renders/${f}${SM_RENDERS.has(f) ? '-sm' : ''}.webp`;
/**
 * Homepage (owner pick "Best of all", 30 Dec 2026). Wording and big pictures are the `hm.*` fields in copy.ts;
 * these two lists are the Products grid and the "Made for your industry" list (one admin tab each).
 */
export type HomeProduct = { name: string; text: string; image: string; link: string; pos?: string; /** Color the tile fills with; empty = the color of the product group it opens. */ color?: string };
const c = (f: string) => `/photos/clean-${f}-v1.webp`;
export const HOME_PRODUCTS: HomeProduct[] = [
  { name: 'Folding cartons', text: 'Cosmetics, food and retail', image: c('cosmetic-carton'), link: '/products#cartons' },
  { name: 'Mailer boxes', text: 'Print outside, inside or both', image: c('kraft-mailer'), link: '/products#mailer' },
  { name: 'Shipping boxes', text: '3-ply and 5-ply corrugated', image: c('shipping-boxes-stacked'), link: '/products#mailer', color: '#8FB3C9' },
  { name: 'Paper bags', text: 'Retail and gifting', image: c('paper-bags'), link: '/products#bags' },
  { name: 'Pouches', text: 'Food, powders and liquids', image: c('pouches-trio'), link: '/products#pouches' },
  { name: 'Labels and tags', text: 'Rolls, sheets and hang tags', image: c('eyelet-tags'), link: '/products#labels' },
  { name: 'Apparel', text: 'Tees, hoodies, polos and totes', image: c('hoodie'), link: '/products#apparel' },
  { name: 'Stationery', text: 'Notebooks, cards and journals', image: c('notebook'), link: '/products#stationery' },
];
export type HomeIndustry = { name: string; text?: string; link: string; /** Picture of the panel; empty = first photo of the product group. */ image?: string; color?: string };
export const HOME_INDUSTRIES: HomeIndustry[] = [
  { name: 'Pharmaceuticals', text: 'Cartons and leaflets printed to your approved artwork, with room for batch and expiry data.', link: '/products#pharma', image: c('pharma-immune'), color: '#2F5570' },
  { name: 'Beauty', text: 'Cartons, sets and gift boxes, finished with foil, embossing or soft-touch.', link: '/products#cartons', image: c('cosmetic-carton'), color: '#9A5546' },
  { name: 'Food', text: 'Boxes and pouches for bakery, snack and takeaway brands, on food-grade board.', link: '/products#food', image: c('takeaway-box'), color: '#B0693F' },
  { name: 'Retail', text: 'Paper bags, rigid boxes and hang tags that carry your brand out of the store.', link: '/products#bags', image: c('paper-bags'), color: '#5E2634' },
  { name: 'E-commerce', text: 'Mailers and corrugated boxes sized to your product, printed outside, inside or both.', link: '/products#mailer', image: c('shipping-box-open'), color: '#1D2F66' },
];

export type PrintCard = { name: string; src: string; desc?: string; fit: 'cover' | 'contain' };
/**
 * The four services the chat assistant knows about (packaging, offset, DTF, labels and pouches). They used to be homepage
 * cards; since 30 Dec 2026 only the assistant reads them.
 */
export type PrintRow = { kicker: string; title: string; text: string; link: string; href?: string; bg?: string; cover?: string; coverPos?: string; tagline?: string; cards: PrintCard[] };
export const PRINT_ROWS: PrintRow[] = [
  { kicker: 'Packaging', tagline: 'Custom boxes and cartons', cover: '/photos/card-packaging-v2.webp', coverPos: '50% 50%', title: 'Custom packaging', text: 'Folding cartons, rigid gift boxes and mailers, made to your size and finished with foil, embossing or soft-touch.', link: 'Explore', href: '/products', cards: [
    { name: 'Cosmetic cartons', src: '/photos/feat-cosmetic-carton-v1.webp', fit: 'cover' },
    { name: 'Rigid gift boxes', src: '/photos/clean-rigid-allpack-v1.webp', fit: 'cover' }, { name: 'Mailer boxes', src: '/photos/clean-kraft-mailer-v1.webp', fit: 'cover' },
    { name: 'Pharmaceutical cartons', src: '/photos/clean-pharma-immune-v1.webp', fit: 'cover' }, { name: 'Shipping boxes', src: '/photos/clean-shipping-boxes-stacked-v1.webp', fit: 'cover' },
  ] },
  { kicker: 'Offset printing', tagline: 'Print that matches, every run', cover: '/photos/card-offset-v2.webp', coverPos: '50% 50%', title: 'Offset printing', text: 'Sharp, consistent CMYK and Pantone color on cartons, labels and leaflets, ideal for longer runs.', link: 'Explore', href: '/products#pharma', cards: [
    { name: 'Printed pharmaceutical cartons', src: '/photos/feat-pharma-carton-v1.webp', fit: 'cover' },
    { name: 'Business cards', src: '/photos/clean-business-cards-v1.webp', fit: 'cover' }, { name: 'Thank-you cards', src: '/photos/clean-thank-you-cards-v1.webp', fit: 'cover' },
    { name: 'Printed paper bags', src: '/photos/clean-paper-bags-v1.webp', fit: 'cover' }, { name: 'Hang tags', src: '/photos/clean-hang-tags-v1.webp', fit: 'cover' },
  ] },
  { kicker: 'DTF printing', tagline: 'Apparel with your artwork', cover: '/photos/card-dtf-v2.webp', coverPos: '50% 50%', title: 'DTF printing', text: 'Full-color direct-to-film transfers on tees, hoodies, totes and caps, soft to the touch and built to last.', link: 'Explore', href: '/products#apparel', cards: [
    { name: 'Polo shirts', src: '/photos/feat-polo-v1.webp', fit: 'cover' },
    { name: 'T-shirts', src: '/photos/clean-tshirt-v1.webp', fit: 'cover' }, { name: 'Hoodies', src: '/photos/clean-hoodie-v1.webp', fit: 'cover' },
    { name: 'Tote bags', src: '/photos/clean-tote-bag-v1.webp', fit: 'cover' }, { name: 'Team and brand apparel', src: '/photos/hero-dtf-md.webp', fit: 'cover' },
  ] },
  { kicker: 'Labels and pouches', tagline: 'Labels, pouches and tags', cover: '/photos/feat-pouch-v1.webp', title: 'Labels and pouches', text: 'Product labels on rolls or sheets and printed flexible pouches for food, powders and liquids.', link: 'Explore', href: '/products#labels', cards: [
    { name: 'Stand-up pouches', src: '/photos/feat-pouch-v1.webp', fit: 'cover' },
    { name: 'Roll labels', src: '/photos/clean-roll-labels-v1.webp', fit: 'cover' }, { name: 'Pouch with handle', src: '/photos/clean-pouch-handle-v1.webp', fit: 'cover' },
    { name: 'Kraft, white and color pouches', src: '/photos/clean-pouches-trio-v1.webp', fit: 'cover' }, { name: 'Eyelet hang tags', src: '/photos/clean-eyelet-tags-v1.webp', fit: 'cover' },
  ] },
];

export const HOME_FAQ = [
  { q: 'Is there a minimum order?', a: 'Minimums depend on the product: from 25 pieces for apparel, 100 for mailer and rigid boxes, 250 for shipping boxes, 500 for cartons, bags, pouches and labels, and 1,000 for pharmaceutical cartons. Tell us your quantity and we will suggest the most cost-effective option.' },
  { q: 'How long does an order take?', a: 'Production usually takes 10 to 15 business days after you approve your proof, plus shipping. We confirm the exact lead time and delivery date with your quote.' },
  { q: 'Do you deliver to my door?', a: 'Yes. We deliver to your door, warehouse or fulfillment center, and confirm the delivery date and cost with your quote.' },
  { q: 'Can I get a sample before ordering?', a: 'Every order starts with a free digital proof, and we can send a physical sample before your full run.' },
  { q: 'What files do I need to send?', a: 'A print-ready PDF or AI file on our dieline. No artwork yet? Our team can place your logo and colors for you.' },
];

/* ---------- Products page ---------- */
/** Picture tiles at the top of the Products page. The color behind each one is the color of the product group it opens. */
export type ProductTile = { name: string; image: string; link: string };
export const PRODUCT_TILES: ProductTile[] = [
  { name: 'Boxes', image: c('gift-box-ribbon'), link: '#rigid' },
  { name: 'Bags and pouches', image: c('paper-bags'), link: '#bags' },
  { name: 'Labels and tags', image: c('hang-tags'), link: '#labels' },
  { name: 'Stationery', image: c('notebook'), link: '#stationery' },
  { name: 'Apparel', image: c('hoodie'), link: '#apparel' },
  { name: 'Home and gifts', image: c('mugs'), link: '#home' },
];
/** "Who we make it for" on the About page: same tiles, one per kind of customer. */
export const ABOUT_TILES: ProductTile[] = [
  { name: 'Pharmaceutical', image: c('pharma-immune'), link: '#pharma' },
  { name: 'Food', image: c('takeaway-box'), link: '#food' },
  { name: 'Beauty', image: c('cosmetic-carton'), link: '#cartons' },
  { name: 'Retail', image: c('paper-bags'), link: '#bags' },
];
export type CatalogItem = { name: string; src?: string; fit?: 'cover' | 'contain' };
/** `group` = the tab on the Products page that shows this section. */
export type CatalogSection = { id: string; title: string; desc: string; group?: string; /** Smallest order, shown in the Products menu. */ min?: string; /** Backdrop color behind the product photos on the Products page. */ color?: string; items: CatalogItem[] };
/** Owner product photos without placeholder print (Dec 2026): one even background, 4:3, public/photos/clean-*.webp. */
const n = (name: string, file: string): CatalogItem => ({ name, src: c(file), fit: 'cover' });
export const CATALOG: CatalogSection[] = [
  { id: 'rigid', color: '#8A93BD', min: 'From 100 pieces', group: 'Boxes', title: 'Rigid boxes', desc: 'Lift-off lid, drawer and magnetic boxes for launches and gifts.', items: [n('Lift-off lid gift box', 'rigid-allpack'), n('Gift box with ribbon', 'gift-box-ribbon'), n('Cosmetic gift set box', 'cosmetic-gift-box'), n('Watch gift box', 'watch-gift-box'), n('Kraft gift box with ribbon', 'kraft-gift-box-ribbon'), { name: 'Hard drawer boxes' }] },
  { id: 'cartons', color: '#C98B7A', min: 'From 500 pieces', group: 'Boxes', title: 'Folding cartons', desc: 'Printed cartons for cosmetics, food and retail products.', items: [n('Cosmetic cartons', 'cosmetic-carton'), n('Tuck-end cartons', 'tuck-cartons')] },
  { id: 'pharma', color: '#8FB3C9', min: 'From 1,000 pieces', group: 'Boxes', title: 'Pharmaceutical cartons', desc: 'Cartons and leaflets printed to your approved artwork, with room for batch and expiry data.', items: [n('Pain relief cartons', 'pharma-pain-relief'), n('Allergy tablet cartons', 'pharma-allergy'), n('Skin cream cartons', 'pharma-skin-cream'), n('Vitamin C cartons', 'pharma-vitamin-c'), n('Immune support cartons', 'pharma-immune'), { name: 'Inserts and leaflets' }] },
  { id: 'mailer', color: '#8E6470', min: 'From 100 pieces', group: 'Boxes', title: 'Mailer and shipping boxes', desc: 'Mailers for online orders and corrugated boxes for storage and freight.', items: [n('Kraft mailer boxes', 'kraft-mailer'), n('Shipping boxes', 'shipping-boxes-stacked'), n('Boxes with tissue', 'shipping-box-open'), n('3-ply and 5-ply boxes', 'ply-cartons'), { name: 'Roll-end mailers' }, { name: 'Printed shipping boxes' }, { name: 'Subscription boxes' }, { name: 'Industrial boxes' }] },
  { id: 'food', color: '#DB9A6B', min: 'From 500 pieces', group: 'Boxes', title: 'Food boxes', desc: 'Boxes for bakery, snack and takeaway brands, on food-grade board.', items: [n('Takeaway boxes', 'takeaway-box'), n('Pizza and bakery boxes', 'food-pizza-box'), { name: 'Window food boxes' }, { name: 'Cake and cupcake boxes' }, { name: 'Burger boxes' }, { name: 'Printed butter paper' }] },
  { id: 'bags', color: '#B26045', min: 'From 500 pieces', group: 'Bags and pouches', title: 'Paper bags', desc: 'Kraft, white or colored stock, for retail and gifting.', items: [n('Retail paper bags', 'paper-bags')] },
  { id: 'pouches', color: '#5F87A0', min: 'From 500 pieces', group: 'Bags and pouches', title: 'Pouches', desc: 'Printed film and kraft pouches for food, powders and liquids.', items: [n('Stand-up pouches', 'pouch-standup'), n('Pouches with handle', 'pouch-handle'), n('Kraft, white and color pouches', 'pouches-trio'), { name: 'Flat-bottom pouch' }, { name: 'Spout pouch with cap' }] },
  { id: 'mailing-bags', color: '#8C93A3', group: 'Bags and pouches', title: 'Courier and ziplock bags', desc: 'Printed poly mailers and resealable bags for online orders.', items: [{ name: 'Courier flyer bags' }, { name: 'Ziplock frosted slider bags' }] },
  { id: 'labels', color: '#9A8FB5', min: 'From 250 pieces', group: 'Labels and print', title: 'Labels and tags', desc: 'Product labels on rolls or sheets, and hang tags in any shape.', items: [n('Roll labels', 'roll-labels'), n('Hang tags', 'hang-tags'), n('Eyelet hang tags', 'eyelet-tags'), { name: 'Sheet stickers' }, { name: 'Die-cut labels' }, { name: 'Woven fabric tags' }, { name: 'Printed satin ribbons' }] },
  { id: 'stationery', color: '#C7B299', group: 'Labels and print', title: 'Stationery', desc: 'Notebooks, cards and journals to go with your packaging.', items: [n('Notebooks', 'notebook'), n('Hardcover journals', 'journal-foil'), n('Business cards', 'business-cards'), n('Thank-you cards', 'thank-you-cards'), n('Note cards', 'note-cards'), { name: 'Jewelry display cards' }, { name: 'Polaroid-style prints' }, { name: 'Wedding cards' }] },
  { id: 'apparel', color: '#9FB4C7', min: 'From 25 pieces', group: 'Apparel and gifts', title: 'Apparel', desc: 'Tees, hoodies, polos and totes, printed with your artwork.', items: [n('T-shirts', 'tshirt'), n('Polo shirts', 'polo'), n('Hoodies', 'hoodie'), n('Tote bags', 'tote-bag'), { name: 'Sweatshirts' }, { name: 'Caps' }] },
  { id: 'home', color: '#A98792', group: 'Apparel and gifts', title: 'Home and gifts', desc: 'Printed homeware for your store or your team.', items: [n('Posters and wall art', 'poster'), n('Ceramic mugs', 'mugs'), n('Phone cases', 'phone-case'), { name: 'Cushions' }] },
  { id: 'corporate', color: '#C08A52', group: 'Apparel and gifts', title: 'Corporate gifts', desc: 'Branded items for teams, events and clients.', items: [n('Branded pens', 'pen'), n('Water bottles', 'bottle'), n('Keychains', 'keychain'), { name: 'Power banks' }, { name: 'Card holders' }, { name: 'Lanyards' }, { name: 'Mouse pads' }] },
];

/* ---------- Industries ---------- */
export type Industry = { id: string; name: string; kicker: string; short: string; desc: string; long: string; points: string[]; products: string[]; src: string; fit: 'cover' | 'contain'; bg: string };
export const INDUSTRIES: Industry[] = [
  { id: 'pharma', name: 'Pharmaceutical & Health', kicker: 'Pharmaceutical & health', short: 'pharma packaging', desc: 'Cartons, inserts and labels with room for batch and expiry data.', long: 'Pharmaceutical and healthcare packaging has to be precise, legible and consistent on every run. We print cartons, inserts and labels to your approved artwork, with space for batch numbers, expiry dates and dosage information.', points: ['Batch, expiry and dosage panels on every carton', 'Inserts and leaflets matched to your cartons', 'Consistent color from run to run'], products: ['Pain relief cartons', 'Allergy tablet cartons', 'Vitamin C cartons', 'Immune support cartons', 'Inserts and leaflets'], src: '/photos/clean-pharma-pain-relief-v1.webp', fit: 'cover' as const, bg: '#F3EEE4' },
  { id: 'food', name: 'Food & Beverage', kicker: 'Food & beverage', short: 'food packaging', desc: 'Food-grade board and inks for bakery, snack and takeaway brands.', long: 'From bakeries to takeaway brands, food packaging has to be safe, sturdy and good-looking. We use food-grade board and inks, and design boxes that hold their shape from kitchen to customer.', points: ['Food-grade board and inks', 'Grease-resistant options for baked and fried foods', 'Easy-lock structures for fast packing'], products: ['Takeaway boxes', 'Window food boxes', 'Stand-up pouches', 'Kraft, white and color pouches', 'Roll labels'], src: '/photos/clean-food-pizza-box-v1.webp', fit: 'cover' as const, bg: '#F3EEE4' },
  { id: 'beauty', name: 'Beauty & Personal Care', kicker: 'Beauty & personal care', short: 'beauty packaging', desc: 'Premium finishes like foil, embossing and soft-touch lamination.', long: 'Beauty customers judge the product by its box. We produce premium cartons and sets with finishes that look and feel special on the shelf and in the unboxing.', points: ['Foil stamping, embossing and spot UV', 'Soft-touch and matte laminations', 'Inserts that hold bottles and jars securely'], products: ['Skin cream cartons', 'Cosmetic gift set box', 'Lift-off lid gift box', 'Gift box with ribbon', 'Roll labels'], src: '/photos/clean-cosmetic-gift-box-v1.webp', fit: 'cover' as const, bg: '#F3EEE4' },
  { id: 'ecommerce', name: 'E-commerce', kicker: 'E-commerce', short: 'e-commerce packaging', desc: 'Right-sized mailers that protect products and reduce shipping costs.', long: 'Online brands need packaging that protects products in transit and still delivers a great unboxing. We size mailers to your products to reduce empty space and shipping costs.', points: ['Right-sized to cut dimensional-weight charges', 'Printed inside and out', 'Sturdy E-flute and B-flute options'], products: ['Kraft mailer boxes', 'Boxes with tissue', 'Shipping boxes', 'Thank-you cards', 'Courier flyer bags'], src: '/photos/clean-kraft-mailer-v1.webp', fit: 'cover' as const, bg: '#F3EEE4' },
  { id: 'retail', name: 'Retail & Gifting', kicker: 'Retail & gifting', short: 'gift packaging', desc: 'Rigid gift boxes and shelf-ready cartons that stand out in store.', long: 'For launches, seasonal sets and premium retail, presentation matters. We build rigid gift boxes and shelf-ready cartons that make your brand stand out in store.', points: ['Rigid lift-off lid and drawer boxes', 'Wraps, bands and ribbon details', 'Shelf-ready display cartons'], products: ['Gift box with ribbon', 'Watch gift box', 'Retail paper bags', 'Hang tags'], src: '/photos/clean-rigid-allpack-v1.webp', fit: 'cover' as const, bg: '#F3EEE4' },
  { id: 'industrial', name: 'Industrial', kicker: 'Industrial', short: 'industrial packaging', desc: 'Heavy-duty corrugated boxes for parts, tools and bulk shipments.', long: 'Heavy and fragile goods need strength first. We produce corrugated boxes in 3-ply and 5-ply board, sized for parts, tools and bulk shipments.', points: ['3-ply standard and 5-ply heavy-duty board', 'Custom sizes for parts and equipment', 'Printed handling and branding marks'], products: ['Shipping boxes', '3-ply and 5-ply boxes', 'Printed shipping boxes', 'Roll labels'], src: '/photos/clean-shipping-boxes-stacked-v1.webp', fit: 'cover' as const, bg: '#F3EEE4' },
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
  { n: '01', title: 'Share your specs', time: 'Day 1', text: 'Size, quantity and delivery address are enough. The person who will handle your order replies within one business day.', send: ['Product size and quantity', 'Box style, if you know it', 'Ship-to address'], get: ['A reply from your dedicated contact', 'Questions to confirm the details'] },
  { n: '02', title: 'Get your quote', time: 'Within one business day', text: 'We recommend structure, board and finish, and send an itemized price with breaks for larger quantities.', send: ['Any preferred finish or material', 'Target budget, if you have one'], get: ['Recommended structure and material', 'An itemized quote', 'Price breaks for larger quantities'] },
  { n: '03', title: 'Approve your proof', time: '1 to 2 business days', text: 'See your artwork on the exact dieline. Ask for changes, or a physical sample, before the full run.', send: ['Print-ready artwork, or your logo and brand colors'], get: ['A digital proof on your dieline', 'A physical sample, if requested'] },
  { n: '04', title: 'Receive your order', time: 'Production + shipping', text: 'Printed, finished, inspected and delivered to your door, warehouse or fulfillment center, with tracking.', send: ['Your approval and payment'], get: ['Printed, inspected packaging', 'Tracking details', 'Delivery to your door, warehouse or 3PL'] },
];
export const ARTWORK = [['File type', 'PDF or AI (vector)'], ['Image resolution', '300 dpi or higher'], ['Bleed', '0.125 in (3 mm)'], ['Color mode', 'CMYK, plus Pantone if needed'], ['Fonts', 'Outlined or embedded']];
/** Ordering at a glance on the How it works page (figures are editable in the admin under Page text). */
export const ORDERING = [['Minimum order', 'how.min'], ['Production time', 'how.production'], ['Delivery', 'how.delivery'], ['Payment', 'how.payment']] as const;
export const HOW_FAQ = [
  { q: 'What is the minimum order?', a: 'Minimums depend on the product: from 25 pieces for apparel, 100 for mailer and rigid boxes, 250 for shipping boxes, 500 for cartons, bags, pouches and labels, and 1,000 for pharmaceutical cartons. Tell us your quantity and we will suggest the most cost-effective option.' },
  { q: 'How long does an order take?', a: 'Production usually takes 10 to 15 business days, starting once you approve your proof and payment. Shipping time depends on your delivery address, and we confirm the exact dates with your quote.' },
  { q: 'Which payment methods do you accept?', a: 'We accept Visa, Mastercard, American Express, PayPal, Stripe and bank transfer. The options for your order are listed on your quote.' },
  { q: 'Can I get a sample first?', a: 'Yes. Every order includes a free digital proof, and we can send a physical sample before your full run.' },
  { q: 'Do you help with design?', a: 'Yes. If you do not have print-ready artwork, our team can place your logo and brand colors on the dieline for you.' },
  { q: 'Do you ship to my area?', a: 'Send us your delivery address with your specs and we will confirm shipping options, time and cost in your quote.' },
];
