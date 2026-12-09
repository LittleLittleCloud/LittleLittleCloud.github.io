import { useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { HTML_LANG, LANGS, preferredLang } from "@/lib/blog-langs";

const SITE_URL = "https://littlelittlecloud.com";

/** /blog sends the reader to the blog in their language: last choice, else browser language. */
export default function BlogRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace(`/blog/${preferredLang()}`);
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 font-sans text-slate-600 dark:bg-slate-950 dark:text-slate-300">
      <Head>
        <title>Blog - XiaoYun Zhang</title>
        <meta name="robots" content="noindex" />
        <link rel="canonical" href={`${SITE_URL}/blog/en`} />
        {LANGS.map((l) => (
          <link key={l} rel="alternate" hrefLang={HTML_LANG[l]} href={`${SITE_URL}/blog/${l}`} />
        ))}
      </Head>
      <p className="space-x-4 text-sm">
        <Link href="/blog/zh" className="underline underline-offset-2">
          中文博客
        </Link>
        <Link href="/blog/en" className="underline underline-offset-2">
          English blog
        </Link>
      </p>
    </div>
  );
}
