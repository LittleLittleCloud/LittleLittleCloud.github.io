// Blog languages, safe to import from page components (no Node APIs).
export const LANGS = ["zh", "en"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_LABEL: Record<Lang, string> = { zh: "中文", en: "English" };

/** Value for the HTML lang / hreflang attribute. */
export const HTML_LANG: Record<Lang, string> = { zh: "zh-CN", en: "en" };

export const isLang = (value: string): value is Lang => (LANGS as readonly string[]).includes(value);
