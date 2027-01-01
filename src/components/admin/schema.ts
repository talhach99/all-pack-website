/** Describes the editable lists (products, industries, clients, guides …) so one generic form can edit them all. */
export type Field = {
  k: string; label: string; t: 'text' | 'long' | 'image' | 'lines' | 'select' | 'bool' | 'array' | 'group' | 'blocks';
  hint?: string; options?: [string, string][]; fields?: Field[]; item?: string; max?: number;
};
export type CollectionDef = { key: string; title: string; intro: string; itemName: string; titleOf: string; fields: Field[] };

const imageHint = 'Pick from the Images library or upload a new picture.';
const FIT: Field = { k: 'fit', label: 'How the picture sits in its tile', t: 'select', options: [['contain', 'Whole product on white (product photos)'], ['cover', 'Photo fills the tile (lifestyle photos)']] };

export const COLLECTIONS: CollectionDef[] = [
  {
    key: 'homeProducts', title: 'Homepage: products', itemName: 'product', titleOf: 'name',
    intro: 'The photo grid under “Products” on the homepage (a swipeable row on phones). Eight items fill the grid exactly.',
    fields: [
      { k: 'name', label: 'Name', t: 'text' },
      { k: 'text', label: 'Short line under the name', t: 'text' },
      { k: 'image', label: 'Picture', t: 'image', hint: 'A photo on the light grey background looks best.' },
      { k: 'link', label: 'Opens (for example /products#mailer)', t: 'text' },
      { k: 'color', label: 'Color the tile fills with (optional, for example #8FB3C9)', t: 'text', hint: 'Shows when a visitor points at the tile, or when it is in the middle of a phone screen. Empty = the color of the product group it opens.' },
    ],
  },
  {
    key: 'homeIndustries', title: 'Homepage: industries', itemName: 'panel', titleOf: 'name',
    intro: 'The tall picture panels under “Made for your industry” on the homepage. Five panels look best.',
    fields: [
      { k: 'name', label: 'Name', t: 'text' },
      { k: 'text', label: 'Text when the panel is open', t: 'long' },
      { k: 'link', label: 'Opens (for example /products#pharma)', t: 'text' },
      { k: 'image', label: 'Picture', t: 'image', hint: 'Empty = the first photo of the product group it opens.' },
      { k: 'color', label: 'Color of the panel (a dark one, for example #2F5570)', t: 'text' },
    ],
  },
  {
    key: 'productTiles', title: 'Products: top tiles', itemName: 'tile', titleOf: 'name',
    intro: 'The picture tiles under “What are you looking for?” at the top of the Products page. Six tiles fill the space exactly. The color behind a tile is the color of the product group it opens.',
    fields: [
      { k: 'name', label: 'Name', t: 'text' },
      { k: 'image', label: 'Picture', t: 'image', hint: imageHint },
      { k: 'link', label: 'Opens the product group (for example #rigid, #bags or #apparel)', t: 'text' },
    ],
  },
  {
    key: 'aboutTiles', title: 'About: who we make it for', itemName: 'tile', titleOf: 'name',
    intro: 'The four picture tiles on the About page. The color behind a tile is the color of the product group it opens.',
    fields: [
      { k: 'name', label: 'Name', t: 'text' },
      { k: 'image', label: 'Picture', t: 'image', hint: imageHint },
      { k: 'link', label: 'Opens the product group (for example #pharma or #food)', t: 'text' },
    ],
  },
  {
    key: 'catalog', title: 'Products', itemName: 'product section', titleOf: 'title',
    intro: 'The sections of the Products page (Folding cartons, Mailer boxes …) and the products inside each. A product without a picture stays hidden until you add one, so you can prepare it in advance.',
    fields: [
      { k: 'title', label: 'Section name', t: 'text' },
      { k: 'group', label: 'Tab on the Products page (for example Boxes)', t: 'text', hint: 'Sections with the same tab name are shown together.' },
      { k: 'desc', label: 'One-line description', t: 'text', hint: 'Shown on the Products page and in the Products menu.' },
      { k: 'min', label: 'Smallest order, shown in the Products menu (for example From 100 pieces)', t: 'text' },
      { k: 'color', label: 'Color behind the photos (for example #8A93BD)', t: 'text', hint: 'Shows behind the built-in product photos. A picture you upload covers it, unless its background is transparent.' },
      { k: 'items', label: 'Products in this section', t: 'array', item: 'product', fields: [
        { k: 'name', label: 'Product name', t: 'text' },
        { k: 'src', label: 'Picture', t: 'image', hint: imageHint },
        { k: 'fit', label: 'How the picture sits in its tile', t: 'select', options: [['contain', 'Whole product on white (product photos)'], ['cover', 'Photo fills the tile (lifestyle photos)']] },
      ] },
    ],
  },
  {
    key: 'industries', title: 'Chatbot: industries', itemName: 'industry', titleOf: 'name',
    intro: 'Used by the chat assistant and the site search.',
    fields: [
      { k: 'name', label: 'Industry name', t: 'text' },
      { k: 'kicker', label: 'Small heading on its section', t: 'text' },
      { k: 'desc', label: 'Card text (one sentence)', t: 'long' },
      { k: 'long', label: 'Section paragraph', t: 'long' },
      { k: 'points', label: 'Key points (one per line)', t: 'lines' },
      { k: 'products', label: 'Products for this industry (one per line)', t: 'lines', hint: 'Write the names exactly as on the Products page to show them as photo cards. Other names show as small labels.' },
      { k: 'short', label: 'Short name used in buttons (for example pharma packaging)', t: 'text' },
      { k: 'src', label: 'Picture', t: 'image', hint: imageHint },
      { k: 'fit', label: 'How the picture sits in its tile', t: 'select', options: [['contain', 'Whole product on white (product photos)'], ['cover', 'Photo fills the tile (lifestyle photos)']] },
    ],
  },
  {
    key: 'materials', title: 'Finishes: materials', itemName: 'material', titleOf: 'name',
    intro: 'The “Choose your board and film” cards on the Finishes page.',
    fields: [
      { k: 'name', label: 'Material name', t: 'text' },
      { k: 'desc', label: 'Description', t: 'long' },
      { k: 'src', label: 'Picture', t: 'image', hint: imageHint },
      FIT,
      { k: 'bg', label: 'Background color behind the picture', t: 'text', hint: 'A color code such as #FFFFFF.' },
    ],
  },
  {
    key: 'steps', title: 'Ordering steps', itemName: 'step', titleOf: 'title',
    intro: 'The four checkpoints on the How it works page (name, time and short description). What the customer sends and gets is used by the chat assistant.',
    fields: [
      { k: 'n', label: 'Number (for example 01)', t: 'text' },
      { k: 'title', label: 'Step name', t: 'text' },
      { k: 'time', label: 'How long it takes', t: 'text', hint: 'For example 1 to 2 business days' },
      { k: 'text', label: 'Short description (How it works checkpoints)', t: 'long' },
      { k: 'send', label: 'What the customer sends (one per line)', t: 'lines' },
      { k: 'get', label: 'What the customer gets (one per line)', t: 'lines' },
    ],
  },
  {
    key: 'homeFaqs', title: 'Chatbot: common questions', itemName: 'question', titleOf: 'q',
    intro: 'Questions the chat assistant answers instantly. The questions on the website are in the How it works FAQs tab.',
    fields: [{ k: 'q', label: 'Question', t: 'text' }, { k: 'a', label: 'Answer', t: 'long' }],
  },
  {
    key: 'howFaqs', title: 'How it works FAQs', itemName: 'question', titleOf: 'q',
    intro: 'Questions on the How it works page. They also feed Google’s FAQ data for that page.',
    fields: [{ k: 'q', label: 'Question', t: 'text' }, { k: 'a', label: 'Answer', t: 'long' }],
  },
  {
    key: 'clients', title: 'Clients', itemName: 'client', titleOf: 'name',
    intro: 'Logos on the homepage and the About page.',
    fields: [
      { k: 'name', label: 'Client name', t: 'text' },
      { k: 'logo', label: 'Logo', t: 'image', hint: 'A logo on a white or transparent background looks best.' },
      { k: 'wide', label: 'Wide logo (shown slightly smaller so it fits the tile)', t: 'bool' },
    ],
  },
  {
    key: 'articles', title: 'Blog', itemName: 'article', titleOf: 'title',
    intro: 'Blog articles. Each article has its own address (/blog/…), made from its title. Dates update automatically when you change an article.',
    fields: [
      { k: 'title', label: 'Title (heading of the article)', t: 'text' },
      { k: 'category', label: 'Category', t: 'text' },
      { k: 'excerpt', label: 'Short excerpt (shown on the blog list)', t: 'long' },
      { k: 'summary', label: 'Summary (the direct answer shown first)', t: 'long' },
      { k: 'takeaways', label: 'Key takeaways (one per line, shown in a box at the top)', t: 'lines' },
      { k: 'keywords', label: 'Keywords (one per line)', t: 'lines' },
      { k: 'card', label: 'Picture on the blog page card (optional)', t: 'image', hint: 'Leave empty to use the main picture. A 4:3 photo on the cream background looks best.' },
      { k: 'hero', label: 'Main picture', t: 'group', fields: [{ k: 'src', label: 'Picture', t: 'image', hint: imageHint }, { k: 'alt', label: 'Picture description', t: 'text' }, { k: 'cover', label: 'Full photo (fills the frame, no white border)', t: 'bool' }] },
      { k: 'sections', label: 'Sections', t: 'array', item: 'section', fields: [{ k: 'heading', label: 'Section heading', t: 'text' }, { k: 'body', label: 'Content', t: 'blocks' }] },
      { k: 'faqs', label: 'Questions at the end', t: 'array', item: 'question', fields: [{ k: 'q', label: 'Question', t: 'text' }, { k: 'a', label: 'Answer', t: 'long' }] },
      { k: 'related', label: 'Related articles (one article address per line)', t: 'lines', hint: 'The address is the part after /blog/.' },
    ],
  },
  {
    key: 'studioProducts', title: 'Design studio: products', itemName: 'product', titleOf: 'name',
    intro: 'The products customers can design themselves in the Design Studio (allpackpk.com/studio). Each product has one or more sides; customers design every side separately. Sizes are in inches. Tick “Hide” to take a product out of the studio without deleting it.',
    fields: [
      { k: 'hidden', label: 'Hide this product (keep it here but don’t show it in the studio)', t: 'bool' },
      { k: 'name', label: 'Product name', t: 'text' },
      { k: 'id', label: 'Short code (letters and dashes, for example mailer-box)', t: 'text', hint: 'Used in links such as /studio?product=mailer-box. Keep it unique and don’t change it once in use.' },
      { k: 'category', label: 'Category (products are grouped by this, for example Boxes)', t: 'text' },
      { k: 'style', label: 'How it is made (sets the cut-and-fold layout and the 3D preview)', t: 'select', options: [['mailer', 'Mailer box (roll-end, lid hinged at the back)'], ['tuck', 'Folding carton (tuck ends)'], ['rsc', 'Shipping box (flaps top and bottom)'], ['rigid', 'Rigid box (lift-off lid)'], ['tray', 'Food box or tray'], ['bag', 'Paper bag'], ['flat', 'Flat item (card, label, poster, tote)'], ['apparel', 'Apparel']] },
      { k: 'image', label: 'Picture', t: 'image', hint: imageHint },
      { k: 'desc', label: 'One-line description', t: 'text' },
      { k: 'sides', label: 'Sides customers can design', t: 'array', item: 'side', fields: [
        { k: 'name', label: 'Side name (for example Top lid)', t: 'text' },
        { k: 'w', label: 'Print width (inches)', t: 'text' },
        { k: 'h', label: 'Print height (inches)', t: 'text' },
        { k: 'face', label: 'Where this side appears in the 3D box preview', t: 'select', options: [['none', 'Not in the 3D preview (flat item, inside, sleeve…)'], ['top', 'Top'], ['front', 'Front'], ['back', 'Back'], ['left', 'Left side'], ['right', 'Right side'], ['bottom', 'Bottom']] },
      ] },
      { k: 'sizes', label: 'Size choices (one per line)', t: 'lines', hint: 'Boxes and bags: length × width × height, for example 10 × 8 × 4 in. Flat items: width × height, for example 3.5 × 2 in. Add “Custom size” to let customers type their own. The print areas follow the size the customer picks.' },
      { k: 'materials', label: 'Material choices (one per line)', t: 'lines' },
      { k: 'methods', label: 'Printing methods offered (one per line, for example Offset printing)', t: 'lines' },
      { k: 'minQty', label: 'Minimum order quantity (shown to customers)', t: 'text' },
      { k: 'gallery', label: 'More pictures for the product page (one picture address per line)', t: 'lines', hint: 'For example /renders/mailer-boxes.webp. The main picture above is shown first.' },
      { k: 'details', label: 'Details on the product page (one point per line)', t: 'lines' },
    ],
  },
  {
    key: 'botFacts', title: 'Chatbot: extra knowledge', itemName: 'fact', titleOf: 'q',
    intro: 'Teach the “Ask ALL PACK” assistant. It already reads everything on the website (products, industries, finishes, FAQs, ordering steps and every guide). Add anything else customers ask, as a question and the answer you want it to give. It uses these answers word for word where they fit. Conversations are in the Chatbot conversations tab; wording and the greeting are under Page text → Chatbot.',
    fields: [{ k: 'q', label: 'Question customers ask', t: 'text' }, { k: 'a', label: 'Answer the assistant should give', t: 'long' }],
  },
  {
    key: 'printRows', title: 'Chatbot: services', itemName: 'service', titleOf: 'kicker',
    intro: 'The four services the chat assistant describes (packaging, offset printing, DTF printing, labels and pouches). Not shown on a page.',
    fields: [
      { k: 'kicker', label: 'Short name (for example Offset printing)', t: 'text' },
      { k: 'title', label: 'Service name', t: 'text' },
      { k: 'text', label: 'Short description', t: 'long' },
      { k: 'cards', label: 'Products in this service', t: 'array', item: 'picture', fields: [
        { k: 'name', label: 'Label on the picture', t: 'text' },
        { k: 'src', label: 'Picture', t: 'image', hint: imageHint },
        FIT,
      ] },
    ],
  },
];

export const newItem = (fields: Field[]): Record<string, unknown> => {
  const o: Record<string, unknown> = {};
  for (const f of fields) o[f.k] = f.t === 'array' || f.t === 'lines' || f.t === 'blocks' ? [] : f.t === 'bool' ? false : f.t === 'group' ? newItem(f.fields!) : f.t === 'select' ? f.options![0][0] : '';
  return o;
};
