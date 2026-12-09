import Head from "next/head";
import Link from "next/link";
import type { GetStaticPaths, GetStaticProps } from "next";
import { BlogLayout } from "@/components/blog-layout";
import { Markdown } from "@/components/markdown";
import { ShareButtons } from "@/components/share-buttons";
import { getPost, getPostPaths, type Post } from "@/lib/blog";
import { HTML_LANG, isLang, LANG_LABEL } from "@/lib/blog-langs";
import { profile } from "@/data/profile";

const TWITTER_HANDLE = profile.contacts.find((c) => c.kind === "twitter")?.handle;

const SITE_URL = "https://littlelittlecloud.com";

type PostPageProps = { post: Post };

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: getPostPaths().map(({ slug, lang }) => ({ params: { lang, slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<PostPageProps> = async ({ params }) => {
  const lang = String(params?.lang);
  if (!isLang(lang)) return { notFound: true };
  return { props: { post: getPost(String(params?.slug), lang) } };
};

export default function PostPage({ post }: PostPageProps) {
  const url = `${SITE_URL}/blog/${post.lang}/${post.slug}`;
  const htmlLang = HTML_LANG[post.lang];

  return (
    <BlogLayout back={{ href: "/blog", label: "Blog" }}>
      <Head>
        <title>{post.title}</title>
        <meta name="description" content={post.summary} />
        <link rel="canonical" href={url} />
        {post.langs.map((l) => (
          <link key={l} rel="alternate" hrefLang={HTML_LANG[l]} href={`${SITE_URL}/blog/${l}/${post.slug}`} />
        ))}
        <meta property="og:type" content="article" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.summary} />
        <meta property="article:published_time" content={post.date} />
        {post.cover && <meta property="og:image" content={`${SITE_URL}${post.cover}`} />}
        {post.cover && <meta property="og:image:width" content="1200" />}
        {post.cover && <meta property="og:image:height" content="630" />}
        {post.cover && <meta property="og:image:alt" content={post.title} />}
        {post.cover && <meta name="twitter:image" content={`${SITE_URL}${post.cover}`} />}
        <meta name="twitter:card" content={post.cover ? "summary_large_image" : "summary"} />
        {TWITTER_HANDLE && <meta name="twitter:site" content={`@${TWITTER_HANDLE}`} />}
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={post.summary} />
      </Head>

      <article lang={htmlLang}>
        <header className="mb-10">
          {post.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.cover}
              alt=""
              width={1200}
              height={630}
              className="mb-8 aspect-[40/21] w-full rounded-2xl border border-slate-200 object-cover dark:border-slate-800"
            />
          )}
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">{post.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
            <time dateTime={post.date} className="tabular-nums">
              {post.date}
            </time>
            {post.langs.length > 1 && (
              <nav aria-label="Language" className="flex items-center gap-1">
                {post.langs.map((l) =>
                  l === post.lang ? (
                    <span
                      key={l}
                      aria-current="true"
                      className="rounded-md bg-slate-200 px-2 py-0.5 font-medium text-slate-900 dark:bg-slate-800 dark:text-slate-100"
                    >
                      {LANG_LABEL[l]}
                    </span>
                  ) : (
                    <Link
                      key={l}
                      href={`/blog/${l}/${post.slug}`}
                      hrefLang={HTML_LANG[l]}
                      className="rounded-md px-2 py-0.5 font-medium hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      {LANG_LABEL[l]}
                    </Link>
                  ),
                )}
              </nav>
            )}
          </div>
        </header>

        <div className="prose prose-slate max-w-none dark:prose-invert prose-headings:tracking-tight prose-img:rounded-xl prose-img:border prose-img:border-slate-200 dark:prose-img:border-slate-800">
          <Markdown>{post.body}</Markdown>
        </div>

        <ShareButtons url={url} title={post.title} summary={post.summary} lang={post.lang} />
      </article>
    </BlogLayout>
  );
}
