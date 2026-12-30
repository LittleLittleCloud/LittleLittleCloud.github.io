// Writes out/sitemap.xml after `next build`, from the same content/blog files the blog pages are built from.
// Each post lists its other languages as alternates, plus x-default (English when there is one).
import fs from "fs";
import path from "path";

const SITE_URL = "https://littlelittlecloud.com";
const LANGS = ["zh", "en"]; // keep in step with src/lib/blog-langs.ts
const HTML_LANG = { zh: "zh-CN", en: "en" };
const BLOG_DIR = path.join(process.cwd(), "content", "blog");
const OUT = path.join(process.cwd(), "out");

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const defaultOf = (langs) => (langs.includes("en") ? "en" : langs[0]);

/** The date in a post's front matter, or null. */
function dateOf(file) {
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(fs.readFileSync(file, "utf8"));
  const date = front && /^date:\s*["']?(\d{4}-\d{2}-\d{2})/m.exec(front[1]);
  return date ? date[1] : null;
}

/** One <url> per language of a page, each listing every language (and x-default) as alternates. */
function group(langs, pathOf, lastmod) {
  const alternates = [
    ...langs.map((l) => `    <xhtml:link rel="alternate" hreflang="${HTML_LANG[l]}" href="${escape(SITE_URL + pathOf(l))}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escape(SITE_URL + pathOf(defaultOf(langs)))}"/>`,
  ].join("\n");
  return langs.map((l) => {
    const mod = lastmod?.(l);
    return `  <url>\n    <loc>${escape(SITE_URL + pathOf(l))}</loc>\n${mod ? `    <lastmod>${mod}</lastmod>\n` : ""}${alternates}\n  </url>`;
  });
}

const single = (p) => `  <url>\n    <loc>${escape(SITE_URL + p)}</loc>\n  </url>`;

const slugs = fs.existsSync(BLOG_DIR)
  ? fs.readdirSync(BLOG_DIR, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()
  : [];

const urls = [
  single("/"),
  single("/resume"),
  ...group(LANGS, (l) => `/blog/${l}`),
  ...slugs.flatMap((slug) => {
    const langs = LANGS.filter((l) => fs.existsSync(path.join(BLOG_DIR, slug, `${l}.md`)));
    if (!langs.length) return [];
    return group(langs, (l) => `/blog/${l}/${slug}`, (l) => dateOf(path.join(BLOG_DIR, slug, `${l}.md`)));
  }),
];

if (!fs.existsSync(OUT)) throw new Error("out/ is missing: run next build first");
fs.writeFileSync(
  path.join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`,
);
console.log(`sitemap.xml: ${urls.length} URLs`);
