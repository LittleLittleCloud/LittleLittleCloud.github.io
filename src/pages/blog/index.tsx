import Head from "next/head";
import Link from "next/link";
import type { GetStaticProps } from "next";
import { BlogLayout } from "@/components/blog-layout";
import { getPostIn, getPostList, type PostMeta } from "@/lib/blog";
import { HTML_LANG, LANG_LABEL, type Lang } from "@/lib/blog-langs";

const SITE_URL = "https://littlelittlecloud.com";

type Entry = { slug: string; date: string; versions: PostMeta[] };
type BlogIndexProps = { posts: Entry[] };

export const getStaticProps: GetStaticProps<BlogIndexProps> = async () => ({
  props: {
    posts: getPostList().map((p) => ({
      slug: p.slug,
      date: p.date,
      versions: p.langs.map((lang: Lang) => getPostIn(p.slug, lang)),
    })),
  },
});

export default function BlogIndex({ posts }: BlogIndexProps) {
  const description = "Notes on AI agents and developer tools. 关于 AI agent 与开发者工具的文章。";
  return (
    <BlogLayout back={{ href: "/", label: "littlelittlecloud.com" }}>
      <Head>
        <title>Blog - XiaoYun Zhang</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${SITE_URL}/blog`} />
        <meta property="og:title" content="Blog - XiaoYun Zhang" />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={`${SITE_URL}/blog`} />
      </Head>

      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">Blog</h1>

      <ul className="mt-10 space-y-6">
        {posts.map((post) => (
          <li
            key={post.slug}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            {post.versions[0].cover && (
              <Link href={`/blog/${post.versions[0].lang}/${post.slug}`} tabIndex={-1} aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={post.versions[0].cover}
                  alt=""
                  width={1200}
                  height={630}
                  loading="lazy"
                  className="mb-5 aspect-[40/21] w-full rounded-xl border border-slate-200 object-cover dark:border-slate-800"
                />
              </Link>
            )}
            <time dateTime={post.date} className="text-sm tabular-nums text-slate-500 dark:text-slate-400">
              {post.date}
            </time>
            <div className="mt-2 space-y-4">
              {post.versions.map((v) => (
                <div key={v.lang} lang={HTML_LANG[v.lang]}>
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                    <Link href={`/blog/${v.lang}/${v.slug}`} className="hover:text-blue-700 dark:hover:text-blue-400">
                      {v.title}
                    </Link>
                    <span className="ml-2 align-middle text-xs font-medium text-slate-500 dark:text-slate-400">
                      {LANG_LABEL[v.lang]}
                    </span>
                  </h2>
                  {v.summary && <p className="mt-1 text-slate-600 dark:text-slate-400">{v.summary}</p>}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </BlogLayout>
  );
}
