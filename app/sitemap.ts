import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";
import { allPaths, languageUrls, pageUrl } from "@/lib/seo";

/** Bütün sayfalar, iki dilde ve birbirlerine bağlı */
export default function sitemap(): MetadataRoute.Sitemap {
  return [undefined, ...allPaths].flatMap((page) =>
    locales.map((locale) => ({ url: pageUrl(locale, page), alternates: { languages: languageUrls(page) } })),
  );
}
