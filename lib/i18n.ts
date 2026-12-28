import { services } from "@/lib/services";
import tr from "@/dictionaries/tr";
import en from "@/dictionaries/en";

export const locales = ["tr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "tr";

/** Türkçe sözlük şablondur: en.ts'te eksik bir metin olursa TypeScript hata verir. */
export type Dictionary = typeof tr;

const dictionaries: Record<Locale, Dictionary> = { tr, en };

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

export const getDictionary = (locale: Locale) => dictionaries[locale];

/** "/tr/contact" -> "/en/contact": dil değişir, sayfa aynı kalır. */
export function switchLocale(pathname: string, to: Locale) {
  const parts = pathname.split("/");
  parts[1] = to;
  return parts.join("/");
}

/** Formlardaki hizmet listesi */
export const serviceOptions = (t: Dictionary) => services.map(({ id }) => ({ id, name: t.services[id].name }));
