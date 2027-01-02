// Turns content/blog/*.md into src/data/posts.json (runs before every build). See docs/blog-automation.md.
// `--check` also exits with code 1 when any post is invalid. A bad post is left out; it never breaks the site build.
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'content/blog';
const REQUIRED = ['title', 'slug', 'description', 'publishDate', 'category', 'tags', 'heroImage', 'heroAlt'];
const OPTIONAL = ['updatedDate', 'summary', 'takeaways', 'faq', 'related'];

const taken = new Set(['src/data/articles.ts', 'src/data/articles-us.ts']
  .flatMap(f => [...fs.readFileSync(f, 'utf8').matchAll(/\bslug: '([^']+)'/g)].map(m => m[1])));

const need = (ok, msg) => { if (!ok) throw new Error(msg); };
const json = (raw, key) => { try { return JSON.parse(raw); } catch { throw new Error(`${key}: write the value in double quotes (JSON style)`); } };
const text = v => typeof v === 'string' && v.trim() !== '';
const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

function frontmatter(head) {
  const out = {};
  let faq = null;
  for (const line of head.split('\n')) {
    if (!line.trim()) continue;
    const q = line.match(/^\s+- question:\s*(.+)$/), a = line.match(/^\s+answer:\s*(.+)$/);
    if (faq && q) { faq.push({ q: json(q[1], 'question') }); continue; }
    if (faq && a && faq.length) { faq.at(-1).a = json(a[1], 'answer'); continue; }
    const m = line.match(/^([A-Za-z]+):\s*(.*)$/);
    need(m, `cannot read the line "${line.trim()}"`);
    const [, key, raw] = m;
    need([...REQUIRED, ...OPTIONAL].includes(key), `unknown field "${key}"`);
    need(!(key in out), `"${key}" appears twice`);
    if (key === 'faq') { need(!raw, 'faq: put each question on its own line below'); out.faq = faq = []; continue; }
    faq = null;
    out[key] = json(raw, key);
  }
  return out;
}

function imageSize(file) {
  const b = fs.readFileSync(file);
  if (b.toString('latin1', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('latin1', 8, 12) === 'WEBP') {
    const kind = b.toString('latin1', 12, 16);
    if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >>> 14) & 0x3fff) + 1]; }
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i + 9 < b.length;) {
      const mark = b[i + 1];
      if (mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  throw new Error('heroImage: use a real PNG, JPEG or WebP file');
}

function checkLinks(s) {
  for (const m of s.matchAll(/\]\(([^)]*)\)/g)) need(/^(\/(?!\/)|https:\/\/|mailto:)/.test(m[1]), `link "${m[1]}" must start with /, https:// or mailto:`);
}

function body(md) {
  const sections = [];
  for (const chunk of md.split(/\n\s*\n/).map(c => c.trim()).filter(Boolean)) {
    let lines = chunk.split('\n');
    if (lines[0].startsWith('## ')) { sections.push({ heading: lines[0].slice(3).trim(), body: [] }); lines = lines.slice(1); }
    if (!lines.length) continue;
    need(sections.length, 'the text must start with a "## " heading');
    need(!lines.some(l => /^(#|!\[|```|<)/.test(l.trim())), 'only ## headings, paragraphs, lists, tables and quotes are supported (no ###, images, code or HTML)');
    const blocks = sections.at(-1).body;
    const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
    if (lines.every(l => l.startsWith('- '))) blocks.push({ ul: lines.map(l => l.slice(2).trim()) });
    else if (lines.every(l => /^\d+\. /.test(l))) blocks.push({ ol: lines.map(l => l.replace(/^\d+\. /, '').trim()) });
    else if (lines.every(l => l.startsWith('> '))) blocks.push({ quote: lines.map(l => l.slice(2).trim()).join(' ') });
    else if (lines.every(l => l.trim().startsWith('|'))) {
      need(lines.length > 2 && /^[\s|:-]+$/.test(lines[1]), 'a table needs a header row, a --- row and at least one row');
      const head = cells(lines[0]), rows = lines.slice(2).map(cells);
      need(rows.every(r => r.length === head.length), 'every table row needs the same number of columns');
      blocks.push({ table: { head, rows } });
    } else blocks.push(lines.map(l => l.trim()).join(' '));
  }
  need(sections.length && sections.every(s => s.heading && s.body.length), 'every "## " heading needs text under it');
  return sections;
}

function post(file) {
  const src = fs.readFileSync(path.join(DIR, file), 'utf8').replace(/\r\n/g, '\n');
  const m = src.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  need(m, 'the file must start with fields between two --- lines');
  const f = frontmatter(m[1]);
  for (const k of REQUIRED) need(k in f, `"${k}" is missing`);
  for (const k of ['title', 'slug', 'description', 'category', 'heroImage', 'heroAlt']) need(text(f[k]), `"${k}" is empty`);
  need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.slug) && f.slug.length <= 80, 'slug: lowercase letters, digits and hyphens only');
  need(file === `${f.slug}.md`, `the file must be named ${f.slug}.md`);
  need(!taken.has(f.slug), `slug "${f.slug}" is already used by a built-in guide`);
  need(f.title.length <= 90, 'title: 90 characters at most');
  need(f.description.length <= 200, 'description: 200 characters at most');
  const updated = f.updatedDate ?? f.publishDate;
  need(isDate(f.publishDate) && isDate(updated) && updated >= f.publishDate, 'dates must look like "2027-01-02", updatedDate not before publishDate');
  const list = (k) => { const v = f[k] ?? []; need(Array.isArray(v) && v.every(text), `${k}: use ["one", "two"]`); return v; };
  need(list('tags').length, 'tags: add at least one');
  const faqs = f.faq ?? [];
  need(faqs.every(x => text(x.q) && text(x.a)), 'faq: every item needs a question and an answer');
  need(/^\/blog\/[A-Za-z0-9._-]+$/.test(f.heroImage) && fs.existsSync('public' + f.heroImage), 'heroImage: put the file in public/blog/ and write it as "/blog/name.webp"');
  const [width, height] = imageSize('public' + f.heroImage);
  need(width >= 1200 && height >= 630, `heroImage is ${width}x${height}; it must be at least 1200x630`);
  need(!/whats\s?app|wa\.me/i.test(src), 'the site shows email only: remove WhatsApp');
  checkLinks(m[2] + JSON.stringify(faqs));
  return {
    slug: f.slug, title: f.title, category: f.category, excerpt: f.description, summary: f.summary || f.description,
    takeaways: list('takeaways'), market: 'us', keywords: f.tags, publishedAt: f.publishDate, updatedAt: updated,
    hero: { src: f.heroImage, alt: f.heroAlt, width, height, cover: true },
    sections: body(m[2]), faqs, related: list('related'),
  };
}

const posts = [], invalid = [];
for (const file of fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.endsWith('.md') && f !== 'README.md') : []) {
  try { posts.push(post(file)); } catch (e) { invalid.push(`${file}: ${e.message}`); }
}
posts.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));
fs.writeFileSync('src/data/posts.json', JSON.stringify(posts) + '\n');
console.log(`blog posts: ${posts.length} valid, ${invalid.length} invalid`);
for (const line of invalid) console.error(`INVALID ${line}`);
if (invalid.length && process.argv.includes('--check')) process.exit(1);
