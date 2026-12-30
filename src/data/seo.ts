/**
 * Search titles and descriptions for every page, in one place so they are easy to review.
 *
 * Rules:
 * - Titles lead with what people search for ("custom boxes", "offset printing") and stay within 60 characters including the " | ALL PACK" suffix
 *   (49 before it). Titles marked `absolute` already carry the brand and get no suffix.
 * - Descriptions run 140–160 characters: what the page offers, one concrete proof (Heidelberg offset,
 *   in-house finishing) and a clear next step. No two are alike.
 * Run `npm run seo:check` to verify lengths and duplicates.
 */

export type Seo = { title: string; description: string; absolute?: boolean };

export const PAGE_SEO = {
  studio: {
    title: 'Design Your Own Custom Packaging Online',
    description: 'Design custom boxes, bags, labels and DTF apparel online: upload your logo, add text and colors, preview in 3D and send it to ALL PACK for a free proof.',
  },
  home: {
    absolute: true,
    title: 'Custom Packaging Boxes, Offset & DTF Printing | ALL PACK',
    description: 'Custom cartons, rigid boxes, mailers, paper bags, pouches and labels, printed and finished to your size, with a free digital proof before anything is printed.',
  },
  products: {
    title: 'Custom Boxes, Mailers, Pouches & Labels',
    description: 'Custom folding cartons, rigid gift boxes, mailer and shipping boxes, pouches, labels, and DTF apparel, made to your exact size, board and finish for your brand.',
  },
  enterprise: {
    title: 'Enterprise Packaging for Growing Brands',
    description: 'Packaging for brands that order at volume: one contact from quote to delivery, repeat orders to the same specification and an itemized quote in a business day.',
  },
  about: {
    absolute: true,
    title: 'About ALL PACK | Packaging and Print Manufacturer',
    description: 'ALL PACK prints and finishes cartons, rigid boxes, bags and labels for pharmaceutical, food, beauty and retail brands, to an ISO 9001 certified quality system.',
  },
  contact: {
    absolute: true,
    title: 'Get a Custom Packaging Quote | Contact ALL PACK',
    description: 'Send your product size, quantity and artwork by form or email, and our packaging team will reply with an itemized quote within one business day.',
  },
  insights: {
    title: 'Packaging Blog: Guides, Costs and Ideas',
    description: 'Practical packaging guides: custom box types and how to order them, what drives printed box costs, mailer boxes and pharmaceutical carton printing explained.',
  },
  finishes: {
    title: 'Packaging Finishes: Foil, Spot UV & Embossing',
    description: 'Compare matte, gloss and soft-touch lamination, spot UV, foil stamping, embossing and window cut-outs, plus the boards and films we print on for your brand.',
  },
  how: {
    title: 'How Ordering Custom Packaging Works',
    description: 'From specs to delivery in four steps: itemized quotes, free digital proofs, sizing and artwork guides, minimum orders, lead times and payment methods.',
  },
  shipping: {
    title: 'Shipping Policy',
    description: 'How ALL PACK delivers custom packaging: production and delivery times, shipping methods and costs, customs and duties, tracking, and damaged or lost shipments.',
  },
  privacy: {
    title: 'Privacy Policy',
    description: 'How ALL PACK collects, uses and protects personal information from its website, Design Studio and chat assistant, the services it uses, and your privacy rights.',
  },
  terms: {
    title: 'Terms of Service',
    description: 'The terms for using the ALL PACK website and ordering custom packaging: quotations, payment, artwork and proofs, color tolerance, cancellations and claims.',
  },
  returns: {
    title: 'Returns and Refunds Policy',
    description: 'What ALL PACK does if a custom packaging order arrives damaged, defective or unlike your approved proof: free reprints, a 7-day claim window and how to claim.',
  },
} satisfies Record<string, Seo>;

export const ARTICLE_SEO: Record<string, Seo> = {
  'custom-packaging-manufacturer-for-us-brands': {
    title: 'Custom Packaging Manufacturer for US Brands',
    description: 'Why US brands source custom packaging overseas: landed cost, quality checks, lead times, tariffs and de minimis rules, and how to choose a reliable supplier.',
  },
  'custom-mailer-boxes-shopify-dtc-brands': {
    title: 'Custom Mailer Boxes for Shopify & DTC Brands',
    description: 'Mailer box styles, E-flute vs B-flute, sizing to cut dimensional weight, printing, finishes and pricing factors for Shopify and DTC brands in the USA.',
  },
  'custom-packaging-boxes-lahore': {
    title: "Custom Packaging Boxes in Lahore: Buyer's Guide",
    description: 'Compare folding cartons, rigid, mailer and corrugated boxes, choose the right board and finish, and learn how to order custom packaging in Lahore.',
  },
  'custom-box-printing-cost-pakistan': {
    title: 'Custom Box Printing Cost in Pakistan Explained',
    description: 'What decides the price of custom printed boxes in Pakistan: size, board, print, finishes and quantity, plus how to get an accurate quotation fast.',
  },
  'pharmaceutical-carton-printing-pakistan': {
    title: 'Pharmaceutical Carton Printing in Pakistan',
    description: 'How to specify medicine cartons: SBS board, structures, batch-coding areas, leaflets and the quality checks that keep every batch matching approved artwork.',
  },
};

/** Builds a Next.js title value from an Seo entry. */
export const seoTitle = (s: Seo) => (s.absolute ? { absolute: s.title } : s.title);
