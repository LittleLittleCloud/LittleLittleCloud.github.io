import React from "react";
import Link from "next/link";
import localFont from "next/font/local";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { profile } from "@/data/profile";

const geistSans = localFont({
  src: "../pages/fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

type BlogLayoutProps = {
  back: { href: string; label: string };
  children: React.ReactNode;
};

/** Page frame for the blog: a slim top bar, a reading column and the site footer. */
export const BlogLayout: React.FC<BlogLayoutProps> = ({ back, children }) => (
  <div className={`min-h-screen bg-slate-50 font-sans text-slate-700 dark:bg-slate-950 dark:text-slate-300 ${geistSans.variable}`}>
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
      <nav className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6" aria-label="Blog">
        <Link
          href={back.href}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {back.label}
        </Link>
        <ThemeToggle />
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
