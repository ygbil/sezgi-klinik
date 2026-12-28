import type { Metadata } from "next";
import { getDictionary, isLocale, locales, type Locale } from "@/lib/i18n";
import { isService, services, type ServiceId } from "@/lib/services";
import { site, subPages, type SubPage } from "@/lib/site";

/** Ana sayfa dışındaki adresler: "about", "services/laser" gibi */
export type Path = SubPage | `services/${ServiceId}`;
export const allPaths: Path[] = [...subPages, ...services.map(({ id }) => `services/${id}` as const)];

export const pageUrl = (locale: Locale, path?: Path) => `${site.url}/${locale}${path ? `/${path}` : ""}`;

/** Sayfanın diğer dildeki karşılıkları (arama motorları için hreflang) */
export const languageUrls = (path?: Path) => ({
  ...Object.fromEntries(locales.map((locale) => [locale, pageUrl(locale, path)])),
  "x-default": pageUrl("tr", path),
});

/** Bir adresin başlığı ve açıklaması */
export function describe(locale: Locale, path?: Path) {
  const { meta, pages, services: texts } = getDictionary(locale);
  if (!path) return { title: meta.title, description: meta.description };
  const id = path.split("/")[1] ?? "";
  if (isService(id)) return { title: texts[id].name, description: texts[id].text };
  const page = pages[path as SubPage];
  return { title: page.nav, description: page.description };
}

/** Her sayfa için ayrı title, description, canonical ve paylaşım kartı */
export async function pageMetadata(params: Promise<{ lang: string }>, path?: Path): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { title: name, description } = describe(lang, path);
  const title = path ? `${name} | ${site.name}` : name;
  const image = { url: `/images/og-${lang}.jpg`, width: 1200, height: 630, alt: getDictionary(lang).meta.title };

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: pageUrl(lang, path), languages: languageUrls(path) },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: lang === "tr" ? "tr_TR" : "en_GB",
      url: pageUrl(lang, path),
      title,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
