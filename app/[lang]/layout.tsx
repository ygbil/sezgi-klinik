import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/playfair-display/wght.css";
import "@fontsource/marcellus/400.css";
import "../globals.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { getDictionary, isLocale, locales } from "@/lib/i18n";
import { pageUrl } from "@/lib/seo";
import { services } from "@/lib/services";
import { site } from "@/lib/site";

type Props = { children: ReactNode; params: Promise<{ lang: string }> };

export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
};

export default async function RootLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="fixed top-3 left-3 z-60 -translate-y-20 rounded-control bg-primary px-5 py-3 text-white focus:translate-y-0">
          {dict.common.skip}
        </a>
        <JsonLd
          data={{
            "@type": "MedicalClinic",
            name: site.name,
            url: pageUrl(lang),
            description: dict.meta.description,
            disambiguatingDescription: dict.footer.notice,
            logo: `${site.url}/icon.svg`,
            image: `${site.url}/images/og-${lang}.jpg`,
            email: site.email,
            availableService: services.map(({ id }) => ({ "@type": "MedicalProcedure", name: dict.services[id].name, url: pageUrl(lang, `services/${id}`) })),
          }}
        />
        <Header locale={lang} common={dict.common} pages={dict.pages} />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <Footer locale={lang} dict={dict} />
      </body>
    </html>
  );
}
