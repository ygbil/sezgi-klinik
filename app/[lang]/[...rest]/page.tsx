import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDictionary(lang).notFound.title } : {};
}

/** Var olmayan bütün adresler tasarlanmış 404 sayfasına düşer. */
export default function UnknownPage() {
  notFound();
}
