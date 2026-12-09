import React, { useEffect, useState } from "react";
import { Check, Facebook, Link as LinkIcon, Linkedin, Share2, Twitter, type LucideIcon } from "lucide-react";
import type { Lang } from "@/lib/blog-langs";

type ShareTarget = { id: string; label: string; icon?: LucideIcon; href: (url: string, title: string) => string };

const enc = encodeURIComponent;

const TARGETS: Record<string, ShareTarget> = {
  x: { id: "x", label: "X", icon: Twitter, href: (u, t) => `https://x.com/intent/post?url=${enc(u)}&text=${enc(t)}` },
  linkedin: {
    id: "linkedin",
    label: "LinkedIn",
    icon: Linkedin,
    href: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(u)}`,
  },
  facebook: {
    id: "facebook",
    label: "Facebook",
    icon: Facebook,
    href: (u) => `https://www.facebook.com/sharer/sharer.php?u=${enc(u)}`,
  },
  reddit: { id: "reddit", label: "Reddit", href: (u, t) => `https://www.reddit.com/submit?url=${enc(u)}&title=${enc(t)}` },
  hn: {
    id: "hn",
    label: "Hacker News",
    href: (u, t) => `https://news.ycombinator.com/submitlink?u=${enc(u)}&t=${enc(t)}`,
  },
  weibo: { id: "weibo", label: "微博", href: (u, t) => `https://service.weibo.com/share/share.php?url=${enc(u)}&title=${enc(t)}` },
};

// Platforms readers of each language are most likely to use, in that order.
const ORDER: Record<Lang, string[]> = {
  zh: ["weibo", "x", "linkedin", "facebook"],
  en: ["x", "linkedin", "hn", "reddit", "facebook"],
};

const TEXT: Record<Lang, { heading: string; label: string; copy: string; copied: string; more: string }> = {
  zh: { heading: "分享这篇文章", label: "分享到", copy: "复制链接", copied: "已复制", more: "更多" },
  en: { heading: "Share this post", label: "Share", copy: "Copy link", copied: "Copied", more: "More" },
};

const pill =
  "inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white";

type ShareButtonsProps = { url: string; title: string; summary?: string; lang: Lang };

/** One-click share links for a blog post, plus copy-link and the system share sheet where available. */
export const ShareButtons: React.FC<ShareButtonsProps> = ({ url, title, summary, lang }) => {
  const t = TEXT[lang];
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  // navigator.share only exists in the browser (mostly on phones); decide after mount.
  useEffect(() => setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function"), []);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt(t.copy, url);
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title, text: summary, url });
    } catch {
      // The reader closed the share sheet; nothing to do.
    }
  };

  return (
    <section aria-label={t.heading} className="mt-5 border-b border-slate-200 pb-6 dark:border-slate-800">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-medium text-slate-500 dark:text-slate-400">{t.label}</span>
        {ORDER[lang].map((id) => {
          const target = TARGETS[id];
          const Icon = target.icon;
          return (
            <a
              key={id}
              href={target.href(url, title)}
              target="_blank"
              rel="noopener noreferrer"
              className={pill}
            >
              {Icon && <Icon className="h-4 w-4" aria-hidden />}
              {target.label}
            </a>
          );
        })}
        <button type="button" onClick={copy} className={pill} aria-live="polite">
          {copied ? <Check className="h-4 w-4 text-green-600" aria-hidden /> : <LinkIcon className="h-4 w-4" aria-hidden />}
          {copied ? t.copied : t.copy}
        </button>
        {canShare && (
          <button type="button" onClick={nativeShare} className={pill}>
            <Share2 className="h-4 w-4" aria-hidden />
            {t.more}
          </button>
        )}
      </div>
    </section>
  );
};
