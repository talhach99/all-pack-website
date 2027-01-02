# Publishing blog posts (ALL PACK)

A post is one Markdown file plus one picture, committed to `main`. Cloudflare then builds and publishes on its own.

## Steps for the automation
1. `git pull`
2. Write `content/blog/<slug>.md` and `public/blog/<slug>.webp` (PNG or JPEG also work, at least 1200x630).
3. Run `npm run check:posts` (needs Node 22, no `npm install`). If it fails, do not commit.
4. Commit both files and push to `main`.
5. After a few minutes, open `https://allpackpk.com/blog/<slug>`.

## Example file: `content/blog/how-to-measure-a-box.md`

```
---
title: "How to Measure a Box for Your Product"
slug: "how-to-measure-a-box"
description: "Measure length, width and height of the inside of the box, with a little room for protection."
publishDate: "2027-01-02"
category: "Buyer's guide"
tags: ["box sizes", "custom packaging"]
heroImage: "/blog/how-to-measure-a-box.webp"
heroAlt: "Ruler beside a kraft mailer box"
faq:
  - question: "Are box sizes inside or outside?"
    answer: "Quotes use inside sizes: length, width, height."
---

## Which three sizes do you need?

Measure the length, width and height of your product, then allow room for padding. See our [products](/products).

## What else should you send?

- Quantity
- Artwork
```

## Rules
- Required: `title` (90 max), `slug` (same as the file name), `description` (200 max), `publishDate`, `category`, `tags`, `heroImage`, `heroAlt`.
- Optional: `updatedDate`, `summary` (the short answer box), `takeaways` (list), `faq`, `related` (list of slugs).
- Write every value as a JSON string or list (`json.dumps` in Python does this).
- Text: start with `## `. Paragraphs, `- ` lists, `1. ` lists, tables, `> ` quotes, `**bold**` and `[links](/path)`. No `###`, images, code or HTML.
- A future `publishDate` stays hidden until that day (Pakistan time).
- Site rules: US English; no WhatsApp, phone number, address, city or country; no certificates (ISO, Halal) claimed for ALL PACK; no invented figures.

These posts are edited in GitHub. They do not appear in the `/admin` Blog tab.
