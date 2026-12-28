import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";

/** İç sayfaların üst bölümü: soluk fotoğraf, ortada başlık ve sayfa yolu */
export function PageBanner({ locale, home, title, label }: { locale: Locale; home: string; title: string; label: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-sand">
      <Image src="/images/hero.webp" alt="" width={927} height={561} priority sizes="(min-width: 1024px) 62vw, 100vw"
        className="absolute top-0 right-0 -z-10 h-full w-full object-cover object-[50%_20%] opacity-30 [mask-image:linear-gradient(to_right,transparent,#000_30%)] lg:w-[62%]" />
      <div className="page-container flex min-h-60 flex-col items-center justify-center py-12 text-center lg:min-h-96">
        <h1 className="font-classic text-page">{title}</h1>
        <nav aria-label={label} className="mt-2">
          <ol className="flex items-center gap-2">
            <li><Link href={`/${locale}`} className="inline-flex min-h-11 min-w-11 items-center justify-center font-medium hover:underline">{home}</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{title}</li>
          </ol>
        </nav>
      </div>
    </section>
  );
}
