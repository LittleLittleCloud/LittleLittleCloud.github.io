import Head from "next/head";
import Link from "next/link";
import type { GetStaticPaths, GetStaticProps } from "next";
import { BlogLayout } from "@/components/blog-layout";
import { getPostsIn, type PostMeta } from "@/lib/blog";
import { BLOG_TEXT, HTML_LANG, isLang, LANGS, type Lang } from "@/lib/blog-langs";

const SITE_URL = "https://littlelittlecloud.com";

type BlogIndexProps = { lang: Lang; posts: PostMeta[] };

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: LANGS.map((lang) => ({ params: { lang } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<BlogIndexProps> = async ({ params }) => {
  const lang = String(params?.lang);
  if (!isLang(lang)) return { notFound: true };
  return { props: { lang, posts: getPostsIn(lang) } };
};

export default function BlogIndex({ lang, posts }: BlogIndexProps) {
  const t = BLOG_TEXT[lang];
  const url = `${SITE_URL}/blog/${lang}`;
  const title = `${t.blog} - XiaoYun Zhang`;
  const langHrefs = Object.fromEntries(LANGS.map((l) => [l, `/blog/${l}`])) as Record<Lang, string>;

  return (
    <BlogLayout lang={lang} back={{ href: "/", label: t.home }} langHrefs={langHrefs}>
      <Head>
        <title>{title}</title>
        <meta name="description" content={t.description} />
        <link rel="canonical" href={url} />
        {LANGS.map((l) => (
          <link key={l} rel="alternate" hrefLang={HTML_LANG[l]} href={`${SITE_URL}/blog/${l}`} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/blog/en`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={t.description} />
        <meta property="og:url" content={url} />
      </Head>

      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">{t.blog}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">{t.description}</p>

      <ul className="mt-10 space-y-6">
        {posts.map((post) => (
          <li
            key={post.slug}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <Link href={`/blog/${lang}/${post.slug}`} className="block">
              {post.cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.cover}
                  alt=""
                  width={1200}
                  height={630}
                  loading="lazy"
                  className="aspect-[40/21] w-full border-b border-slate-200 object-cover dark:border-slate-800"
                />
              )}
              <div className="p-6">
                <time dateTime={post.date} className="text-sm tabular-nums text-slate-500 dark:text-slate-400">
                  {post.date}
                </time>
                <h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-50">{post.title}</h2>
                {post.summary && <p className="mt-2 text-slate-600 dark:text-slate-400">{post.summary}</p>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </BlogLayout>
  );
}
