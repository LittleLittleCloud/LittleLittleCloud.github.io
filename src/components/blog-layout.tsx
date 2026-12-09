import React from "react";
import Link from "next/link";
import localFont from "next/font/local";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { profile } from "@/data/profile";
import { HTML_LANG, LANGS, LANG_LABEL, rememberLang, type Lang } from "@/lib/blog-langs";

const geistSans = localFont({
  src: "../pages/fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

type BlogLayoutProps = {
  lang: Lang;
  back: { href: string; label: string };
  /** Where each language's version of this page lives; a language without one is shown disabled. */
  langHrefs: Partial<Record<Lang, string>>;
  children: React.ReactNode;
};

/** Page frame for the blog: a slim top bar with the language switch, a reading column and the site footer. */
export const BlogLayout: React.FC<BlogLayoutProps> = ({ lang, back, langHrefs, children }) => (
  <div
    lang={HTML_LANG[lang]}
    className={`min-h-screen bg-slate-50 font-sans text-slate-700 dark:bg-slate-950 dark:text-slate-300 ${geistSans.variable}`}
  >
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
      <nav className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-3 px-4 sm:px-6" aria-label="Blog">
        <Link
          href={back.href}
          className="inline-flex min-w-0 items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
          <span className="truncate">{back.label}</span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <div
            role="group"
            aria-label={lang === "zh" ? "语言" : "Language"}
            className="flex items-center rounded-lg border border-slate-200 p-0.5 dark:border-slate-800"
          >
            {LANGS.map((l) => {
              const href = langHrefs[l];
              const base = "rounded-md px-2.5 py-1 text-sm font-medium transition-colors";
              if (l === lang) {
                return (
                  <span key={l} aria-current="true" className={`${base} bg-slate-900 text-white dark:bg-white dark:text-slate-900`}>
                    {LANG_LABEL[l]}
                  </span>
                );
              }
              if (!href) {
                return (
                  <span key={l} aria-disabled="true" className={`${base} cursor-not-allowed text-slate-400 dark:text-slate-600`}>
                    {LANG_LABEL[l]}
                  </span>
                );
              }
              return (
                <Link
                  key={l}
                  href={href}
                  hrefLang={HTML_LANG[l]}
                  onClick={() => rememberLang(l)}
                  className={`${base} text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white`}
                >
                  {LANG_LABEL[l]}
                </Link>
              );
            })}
          </div>
          <ThemeToggle />
        </div>
      </nav>
    </header>

    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">{children}</main>

    <footer className="border-t border-slate-200 dark:border-slate-800">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <p className="text-center text-sm text-slate-500 dark:text-slate-400">{`© ${new Date().getFullYear()} ${profile.name}`}</p>
      </div>
    </footer>
  </div>
);
