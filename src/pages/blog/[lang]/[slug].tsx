import Head from "next/head";
import type { GetStaticPaths, GetStaticProps } from "next";
import { BlogLayout } from "@/components/blog-layout";
import { Markdown } from "@/components/markdown";
import { ShareButtons } from "@/components/share-buttons";
import { getPost, getPostPaths, type Post } from "@/lib/blog";
import { BLOG_TEXT, HTML_LANG, isLang, type Lang } from "@/lib/blog-langs";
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
  const t = BLOG_TEXT[post.lang];
  const langHrefs = Object.fromEntries(post.langs.map((l) => [l, `/blog/${l}/${post.slug}`])) as Partial<Record<Lang, string>>;

  return (
    <BlogLayout lang={post.lang} back={{ href: `/blog/${post.lang}`, label: t.blog }} langHrefs={langHrefs}>
      <Head>
        <title>{post.title}</title>
        <meta name="description" content={post.summary} />
        <link rel="canonical" href={url} />
        {post.langs.map((l) => (
          <link key={l} rel="alternate" hrefLang={HTML_LANG[l]} href={`${SITE_URL}/blog/${l}/${post.slug}`} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/blog/${post.langs.includes("en") ? "en" : post.langs[0]}/${post.slug}`} />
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

      <article>
        <header className="mb-8">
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
          <time dateTime={post.date} className="mt-4 block text-sm tabular-nums text-slate-500 dark:text-slate-400">
            {post.date}
          </time>
          <ShareButtons url={url} title={post.title} summary={post.summary} lang={post.lang} />
        </header>

        <div className="prose prose-slate max-w-none dark:prose-invert prose-headings:tracking-tight prose-img:rounded-xl prose-img:border prose-img:border-slate-200 dark:prose-img:border-slate-800">
          <Markdown>{post.body}</Markdown>
        </div>
      </article>
    </BlogLayout>
  );
}
