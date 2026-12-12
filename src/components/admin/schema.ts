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
    key: 'heroSlides', title: 'Homepage slides', itemName: 'slide', titleOf: 'title',
    intro: 'The large slides at the top of the homepage. Use the arrows to choose which slide shows first, second and third; the order here is the order on the site. Change a slide’s picture with its Picture field. Tick “Hide this slide” to take a slide off the website without deleting it.',
    fields: [
      { k: 'hidden', label: 'Hide this slide (keep it here but don’t show it on the website)', t: 'bool' },
      { k: 'kicker', label: 'Small line above the heading', t: 'text' },
      { k: 'title', label: 'Heading', t: 'text' },
      { k: 'text', label: 'Text under the heading', t: 'long' },
      { k: 'cta', label: 'Button text', t: 'text' },
      { k: 'href', label: 'Button link', t: 'text', hint: 'For example /products, /contact or /products#mailer' },
      { k: 'image', label: 'Picture', t: 'image', hint: 'A wide photo, at least 1600 pixels across.' },
      { k: 'alt', label: 'Picture description (for search engines and screen readers)', t: 'text' },
      { k: 'tab', label: 'Short name under the slide (for example Premium packaging)', t: 'text' },
      { k: 'cutout', label: 'Picture has a transparent background (show the whole picture with a soft shadow)', t: 'bool' },
      { k: 'pos', label: 'Which part of the picture stays in view', t: 'text', hint: 'For example 60% 50% (left–right, top–bottom). Leave empty for the middle.' },
      { k: 'bg', label: 'Slide color: background', t: 'text', hint: 'A color code such as #F7F7F5. The whole banner takes this color.' },
      { k: 'ink', label: 'Slide color: heading', t: 'text', hint: 'For example #0A1433. Use a light color on dark backgrounds.' },
      { k: 'muted', label: 'Slide color: text under the heading', t: 'text' },
      { k: 'accent', label: 'Slide color: small line above the heading and progress bar', t: 'text' },
      { k: 'button', label: 'Slide color: main button', t: 'text' },
      { k: 'buttonInk', label: 'Slide color: main button text', t: 'text' },
    ],
  },
  {
    key: 'printRows', title: 'Homepage: what we make (tabs)', itemName: 'tab', titleOf: 'kicker',
    intro: 'The “Everything your brand needs” section on the homepage. Each item is one tab (Packaging, Offset printing, DTF printing …). The first picture of each tab is the large photo; the next four are the smaller tiles.',
    fields: [
      { k: 'kicker', label: 'Tab name (for example Offset printing)', t: 'text' },
      { k: 'title', label: 'Heading shown with the pictures', t: 'text' },
      { k: 'text', label: 'Text under the heading', t: 'long' },
      { k: 'link', label: 'Link text', t: 'text', hint: 'For example Explore offset printing' },
      { k: 'href', label: 'Link goes to', t: 'text', hint: 'For example /products#pharma' },
      { k: 'cards', label: 'Pictures (first one is the large photo)', t: 'array', item: 'picture', fields: [
        { k: 'name', label: 'Label on the picture', t: 'text' },
        { k: 'src', label: 'Picture', t: 'image', hint: imageHint },
        FIT,
      ] },
    ],
  },
  {
    key: 'benefits', title: 'Homepage: why brands choose us', itemName: 'row', titleOf: 'title',
    intro: 'The picture-and-text rows under “Why brands choose ALL PACK” on the homepage. Pictures alternate left and right.',
    fields: [
      { k: 'kicker', label: 'Small label above the heading (for example Offset printing)', t: 'text' },
      { k: 'title', label: 'Heading', t: 'text' },
      { k: 'text', label: 'Text', t: 'long' },
      { k: 'chips', label: 'Small tags (comma separated, optional)', t: 'text', hint: 'For example: Foil, Embossing, Soft-touch' },
      { k: 'points', label: 'Bullet points (one per line)', t: 'long' },
      { k: 'image', label: 'Picture', t: 'image', hint: imageHint },
      { k: 'cta', label: 'Button text (optional)', t: 'text' },
      { k: 'href', label: 'Button link', t: 'text', hint: 'For example /contact or /products' },
    ],
  },
  {
    key: 'catalog', title: 'Products', itemName: 'product section', titleOf: 'title',
    intro: 'The sections of the Products page (Folding cartons, Mailer boxes …) and the products inside each. A product without a picture stays hidden until you add one, so you can prepare it in advance.',
    fields: [
      { k: 'title', label: 'Section name', t: 'text' },
      { k: 'desc', label: 'One-line description', t: 'text' },
      { k: 'banner', label: 'Wide banner picture above the products (optional)', t: 'image', hint: 'Leave empty for no banner. A wide photo, at least 1400 pixels across.' },
      { k: 'items', label: 'Products in this section', t: 'array', item: 'product', fields: [
        { k: 'name', label: 'Product name', t: 'text' },
        { k: 'src', label: 'Picture', t: 'image', hint: imageHint },
        { k: 'fit', label: 'How the picture sits in its tile', t: 'select', options: [['contain', 'Whole product on white (product photos)'], ['cover', 'Photo fills the tile (lifestyle photos)']] },
      ] },
    ],
  },
  {
    key: 'newArrivals', title: 'New arrivals', itemName: 'product', titleOf: 'name',
    intro: 'The “New arrivals” carousel near the top of the Products page.',
    fields: [{ k: 'name', label: 'Product name', t: 'text' }, { k: 'src', label: 'Picture', t: 'image', hint: imageHint }, { k: 'fit', label: 'How the picture sits in its tile', t: 'select', options: [['contain', 'Whole product on white (product photos)'], ['cover', 'Photo fills the tile (lifestyle photos)']] }],
  },
  {
    key: 'industries', title: 'Industries', itemName: 'industry', titleOf: 'name',
    intro: 'The industries on the Industries page: the picture strip at the top and the detailed sections with product cards.',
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
    intro: 'The steps on the How it works page, also shown in its top banner.',
    fields: [
      { k: 'n', label: 'Number (for example 01)', t: 'text' },
      { k: 'title', label: 'Step name', t: 'text' },
      { k: 'time', label: 'How long it takes', t: 'text', hint: 'For example 1 to 2 business days' },
      { k: 'send', label: 'What the customer sends (one per line)', t: 'lines' },
      { k: 'get', label: 'What the customer gets (one per line)', t: 'lines' },
    ],
  },
  {
    key: 'homeFaqs', title: 'Homepage FAQs', itemName: 'question', titleOf: 'q',
    intro: 'Questions in the FAQ section at the bottom of the homepage.',
    fields: [{ k: 'q', label: 'Question', t: 'text' }, { k: 'a', label: 'Answer', t: 'long' }],
  },
  {
    key: 'howFaqs', title: 'How it works FAQs', itemName: 'question', titleOf: 'q',
    intro: 'Questions on the How it works page. They also feed Google’s FAQ data for that page.',
    fields: [{ k: 'q', label: 'Question', t: 'text' }, { k: 'a', label: 'Answer', t: 'long' }],
  },
  {
    key: 'clients', title: 'Clients', itemName: 'client', titleOf: 'name',
    intro: 'Logos in the “Trusted by” strip on the homepage and the About page.',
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
];

export const newItem = (fields: Field[]): Record<string, unknown> => {
  const o: Record<string, unknown> = {};
  for (const f of fields) o[f.k] = f.t === 'array' || f.t === 'lines' || f.t === 'blocks' ? [] : f.t === 'bool' ? false : f.t === 'group' ? newItem(f.fields!) : f.t === 'select' ? f.options![0][0] : '';
  return o;
};
