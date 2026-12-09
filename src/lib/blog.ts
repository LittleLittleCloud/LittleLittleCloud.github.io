// Blog posts live in content/blog/<slug>/<lang>.md, each with a small front matter block:
//
//   ---
//   title: Post title
//   date: 2026-12-08
//   summary: One or two sentences for the list page and meta description.
//   cover: /blog/<slug>/cover-<lang>.png   (optional, 1200×630; social card, list and page header)
//   ---
//
// Read at build time only (getStaticProps / getStaticPaths); the site is a static export.
import fs from "fs";
import path from "path";
import { LANGS, type Lang } from "./blog-langs";

export type PostMeta = {
  slug: string;
  lang: Lang;
  title: string;
  date: string; // YYYY-MM-DD
  summary: string;
  cover: string | null; // site-relative path
};

export type Post = PostMeta & { body: string; langs: Lang[] };

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

function parse(source: string): { data: Record<string, string>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) return { data: {}, body: source };
  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i <= 0) continue;
    const value = line.slice(i + 1).trim().replace(/^"(.*)"$/, "$1").replace(/^'(.*)'$/, "$1");
    data[line.slice(0, i).trim()] = value;
  }
  return { data, body: source.slice(match[0].length) };
}

/** Languages a post is written in, in LANGS order. */
function langsOf(slug: string): Lang[] {
  return LANGS.filter((lang) => fs.existsSync(path.join(BLOG_DIR, slug, `${lang}.md`)));
}

function slugs(): string[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
}

export function getPost(slug: string, lang: Lang): Post {
  const { data, body } = parse(fs.readFileSync(path.join(BLOG_DIR, slug, `${lang}.md`), "utf8"));
  if (!data.title || !data.date) throw new Error(`content/blog/${slug}/${lang}.md needs a title and a date`);
  return { slug, lang, title: data.title, date: data.date, summary: data.summary ?? "", cover: data.cover || null, body, langs: langsOf(slug) };
}

/** Every (slug, lang) pair that has a file. */
export function getPostPaths(): { slug: string; lang: Lang }[] {
  return slugs().flatMap((slug) => langsOf(slug).map((lang) => ({ slug, lang })));
}

/** One entry per post, newest first, with every language it is available in. */
export function getPostList(): (PostMeta & { langs: Lang[] })[] {
  return slugs()
    .map((slug) => {
      const langs = langsOf(slug);
      const { body: _body, ...meta } = getPost(slug, langs[0]);
      return meta;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPostIn(slug: string, lang: Lang): PostMeta {
  const { body: _body, langs: _langs, ...meta } = getPost(slug, lang);
  return meta;
}
