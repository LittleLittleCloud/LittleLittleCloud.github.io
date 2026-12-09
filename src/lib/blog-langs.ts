// Blog languages, safe to import from page components (no Node APIs).
export const LANGS = ["zh", "en"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_LABEL: Record<Lang, string> = { zh: "中文", en: "EN" };

/** Value for the HTML lang / hreflang attribute. */
export const HTML_LANG: Record<Lang, string> = { zh: "zh-CN", en: "en" };

export const isLang = (value: string): value is Lang => (LANGS as readonly string[]).includes(value);

/** UI strings for the blog pages. */
export const BLOG_TEXT: Record<Lang, { blog: string; description: string; home: string }> = {
  zh: { blog: "博客", description: "关于 AI agent 和开发者工具的一些文章。", home: "littlelittlecloud.com" },
  en: { blog: "Blog", description: "Notes on AI agents and developer tools.", home: "littlelittlecloud.com" },
};

const STORAGE_KEY = "blog-lang";

/** Remember the reader's language choice for the next visit to /blog. */
export function rememberLang(lang: Lang) {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Storage may be unavailable (private mode); the choice just isn't remembered.
  }
}

/** The reader's language: their last choice, else the browser's language, else English. */
export function preferredLang(): Lang {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && isLang(saved)) return saved;
  } catch {
    // Fall through to the browser language.
  }
  const langs = typeof navigator !== "undefined" ? navigator.languages ?? [navigator.language] : [];
  return langs.some((l) => l?.toLowerCase().startsWith("zh")) ? "zh" : "en";
}
