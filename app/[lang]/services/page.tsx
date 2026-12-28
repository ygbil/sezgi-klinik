import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBanner } from "@/components/PageBanner";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDictionary, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { services } from "@/lib/services";

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = ({ params }: Props) => pageMetadata(params, "services");

export default async function ServicesPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <>
      <PageBanner locale={lang} home={t.common.home} title={t.pages.services.title} label={t.common.breadcrumb} />
      <section aria-labelledby="services" className="page-container py-section">
        <SectionHeading id="services" eyebrow={t.servicesPage.eyebrow} title={t.servicesPage.title} classic />
        <ul className="mt-9 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {services.map(({ id, image }) => (
            <li key={id} className="group relative">
              <div className="relative aspect-[3/2] overflow-hidden rounded-photo">
                <Image src={image} alt={t.services[id].alt} fill sizes="(min-width: 1024px) 390px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <h3 className="mt-5 font-classic text-2xl">
                <Link href={`/${lang}/services/${id}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-6">{t.services[id].name}</Link>
              </h3>
              <p className="mt-2 text-body">{t.services[id].text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-14 text-center">
          <ButtonLink variant="light" href={`/${lang}/contact`}>{t.servicesPage.help}<ArrowRight aria-hidden="true" size={17} /></ButtonLink>
        </div>
      </section>
    </>
  );
}
