# ALL PACK website — working notes for Claude

## Workflow (cloud, no local machine needed)
- When the owner asks for a change: edit the code, run `npm run typecheck`, commit, and push straight to `main`.
- Cloudflare Workers Builds is connected to this repo (production branch `main`). Every push to `main` builds and deploys automatically; there is no manual deploy step.
- Build command: `npx opennextjs-cloudflare build` · Deploy command: `npx opennextjs-cloudflare deploy` (set in the Cloudflare dashboard, not in this repo).
- Live site: https://allpackpk.com (also www.allpackpk.com), served by the Worker `all-pack-website`.
- Do not commit secrets. Runtime variables (e.g. `RESEND_API_KEY`) live in Cloudflare → Workers → all-pack-website → Settings.

## Site conventions
- **No offices, cities or countries on the site (owner, Dec 2026):** never mention Lahore, Boston, "two offices" or "USA and Pakistan", and show no phone numbers (footer included). Contact is one WhatsApp button (`company.whatsapp`) plus email; no "Call" option. The /offices page was removed (redirects to /contact). Saved admin text that still names Boston/Lahore is ignored by `buildSite()` in `src/lib/site.ts`. Exceptions: the Pakistan-market SEO guides in `articles.ts` and the governing-law line in Terms.
- Quote CTAs go to /contact (enquiry form, stored in the admin inbox) plus WhatsApp and email.
- Keep the homepage lean; guides, industries and box styles live on their own pages.
- Images: studio renders in `public/renders/` and owner-supplied photos in `public/photos/` (Nov 2026 redesign). Do not use stock photos (Unsplash, Pexels) or images taken from other companies' websites.
- Redesign (Nov 2026, Printful-inspired but original): Plus Jakarta Sans, logo navy #0A208C / blue #2B43F0 / cyan #22C3EE. Components in `src/components/ap/`, page content in `src/data/home.ts`, styles under the `.ap` classes at the end of `globals.css`. Pages: /, /products, /industries, /finishes, /how-it-works, /blog, /about, /contact, /privacy, /terms, /shipping, /studio. Do not mention machinery/presses. **Dec 2026 theme "warm editorial" (owner picked sample 3):** stone `#F4F1EB` (`.ap-stone`) alternating with white, warm borders `#E7E2D8`, pill buttons, black primary buttons and black closing banners. Homepage order: split hero (photo to the right edge, badge `home.hero.chip.*`) → client logos → "What we make" pill tabs (`printRows`, first card = large photo) → Why brands choose us (`benefits`) → How it works → FAQ → split black CTA (`home.cta.image`). The old sliding row, product tiles and newsletter were removed. Homepage slides: 01 Premium packaging, 02 Offset printing (`hero-offset.webp`, composed from the renders), 03 DTF printing (`hero-dtf.webp`). No Printful/merch content until the owner adds affiliate material.
- One Products page (`/products#section-id`) and one Industries page; no per-product or per-industry pages. Product sections live in `CATALOG` in `src/data/home.ts`; items without a photo are hidden until one is added.
- Meta titles and descriptions live in `src/data/seo.ts`; run `npm run seo:check` after editing them.
- Copy must be formal and specific: no invented figures, no counts of presses.

## Design Studio (`/studio`, Dec 2026)
- Full-screen, Printful-style editor outside `(site)` (no site header/footer): `src/app/studio/page.tsx` → `src/components/studio/` (`Studio.tsx` shell and steps bar, `Canvas.tsx` SVG editor, `Panels.tsx` tools and properties, `Steps.tsx` product/preview/send steps, `Preview3D.tsx` CSS 3D box, `engine.ts` model + proof rendering, `upload.ts`). Four steps: Product → Design → Preview → Send. Header has a "Design online" button.
- **No prices anywhere** (owner, Dec 2026) until he supplies a price list. Customers send a quote request / order / question; it lands in the admin Inquiries tab (source `studio`) with one proof picture per side and their original files (thumbnails shown in the inbox). Full design JSON is kept in D1 table `studio_designs` (ref = id).
- Products, sides (print area in inches, 3D face), sizes, materials and print methods are the `studioProducts` collection (admin tab "Design studio: products", defaults in `src/data/studio.ts`). Page wording: `Design studio` group in `copy.ts`. Fonts are bundled `@fontsource/*` packages imported in `Studio.tsx` (no outside requests).
- Phone upload: QR code → `/studio/phone?s=<session>`; uploads go to `POST /api/studio/upload` (public, throttled, ≤1.5 MB, resized in the browser) and the computer polls `GET /api/studio/drop`. Drafts are saved in the visitor's browser (localStorage `ap-studio-draft-v1`).
- Test: `npx opennextjs-cloudflare build && npx opennextjs-cloudflare preview` and walk all four steps (desktop and a 390 px phone).

## Images and caching
- Never hotlink third-party images (the GetServices.ai badge icon is inlined in `Footer.tsx`). Keep images in `public/` as WebP, sized for display.
- Cache headers for files in `public/` live in `public/_headers` (Cloudflare static assets); `next.config.ts` headers do not apply to them. If you replace an image's content, give it a new filename so cached copies don't linger.

## Admin panel (`/admin`)
- Owner-only panel at https://allpackpk.com/admin. Tabs: Inquiries (incl. Design Studio requests), Contact details, Page text, Homepage slides, Homepage: sliding row, Homepage: product tiles, Homepage: pouches, DTF and offset, Homepage: benefits, Products (incl. section banners), New arrivals, Industries, Finishes: materials, Ordering steps, Homepage FAQs, How it works FAQs, Clients, Blog, Design studio: products, Search (SEO), Images.
- Every picture on the public site is editable in the admin (Nov 2026 owner request). Inner-page banner collages use `heroImages(copy, page)` from `PageHero.tsx` with `hero.<page>.img1…3` (+ `.label`) fields in `copy.ts`; homepage wording lives in the `Homepage` group of `copy.ts`. Never add a hard-coded image to a page: give it an admin field.
- **Standing rule from the owner: keep the admin in step with the website.** Whenever you add or change a page, section, list or figure on the site, make it editable in the same change: page text/images → a field in `src/data/copy.ts` read via `getSite().copy`; lists → a key in `Collections` (`src/lib/site.ts`, also `COLLECTION_KEYS`), its default in `src/data/home.ts`, and a tab in `src/components/admin/schema.ts`; new SEO pages → `src/data/seo.ts` and `PAGE_NAMES` in `src/components/admin/Panels.tsx`. Remove admin fields for anything taken off the site.
- Storage is Cloudflare D1 (binding `DB`, database `all-pack-cms`, declared in `wrangler.jsonc`; tables are created automatically on first use in `src/lib/db.ts`). Without the binding the public site still works from the built-in defaults.
- Secrets (Cloudflare → Workers → all-pack-website → Settings → Variables and secrets): `ADMIN_USERNAME`, `ADMIN_PASSWORD`; optional `ADMIN_SESSION_SECRET`. Never commit them; locally put them in `.dev.vars` (git-ignored).
- Content model: the files in `src/data/` and `src/lib/company.ts` are the **defaults**; whatever the owner saves in the admin is stored as overrides in D1 and merged by `getSite()` in `src/lib/site.ts`. Pages read from `getSite()`, never from the data files directly (fixed design content such as finishes, materials, artwork specs and homepage mosaic still comes from `src/data/home.ts`). Editable page text/images are listed in `src/data/copy.ts`; editable lists are described in `src/components/admin/schema.ts`.
- To make new page text editable: add a field to `src/data/copy.ts` and read `copy['your.key']` from `getSite()` in the page.
- Public pages live in `src/app/(site)/`; `/admin` and `/api` sit outside it so they have no site header/footer. Public pages are rendered per request (`force-dynamic`).
- Enquiry form: `src/components/EnquiryForm.tsx` -> `POST /api/enquiry` (honeypot, minimum fill time, 5 per hour per visitor). Uploaded pictures are served from `/media/<id>` (stored in D1, resized in the browser).
- Local test: put the secrets in `.dev.vars`, run `npx opennextjs-cloudflare build` then `npx opennextjs-cloudflare preview` (local D1).
