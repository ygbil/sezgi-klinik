import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { notFound } from "next/navigation";
import { ClinicForm } from "@/components/forms/ClinicForm";
import { PageBanner } from "@/components/PageBanner";
import { Faq } from "@/components/sections/Faq";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDictionary, isLocale, serviceOptions } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = ({ params }: Props) => pageMetadata(params, "contact");

export default async function ContactPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const c = t.contactPage;

  const items = [
    { Icon: MapPin, label: c.address, value: c.addressValue },
    { Icon: Phone, label: c.phone, value: site.phone, href: site.phoneHref },
    { Icon: Mail, label: c.email, value: site.email, href: `mailto:${site.email}` },
    { Icon: Clock, label: c.hours, value: t.common.hours },
  ];

  return (
    <>
      <PageBanner locale={lang} home={t.common.home} title={t.pages.contact.title} label={t.common.breadcrumb} />
      <section aria-labelledby="reach" className="page-container grid gap-12 py-section lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading id="reach" eyebrow={c.eyebrow} title={c.title} text={c.text} classic />
          <ul className="mt-9 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {items.map(({ Icon, label, value, href }) => (
              <li key={label} className="flex gap-4">
                <span className="grid size-13 shrink-0 place-items-center rounded-full bg-primary text-white"><Icon aria-hidden="true" size={21} /></span>
                <div className="min-w-0">
                  <h3 className="font-classic text-xl">{label}</h3>
                  {href
                    ? <a href={href} className="inline-flex min-h-11 items-center text-[0.95rem] break-all hover:underline">{value}</a>
                    : <p className="mt-1.5 text-[0.95rem]">{value}</p>}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-panel bg-sand p-5 py-8 sm:p-10">
          <h2 className="mb-6 font-classic text-[1.75rem]">{c.formTitle}</h2>
          <ClinicForm kind="contact" t={t.form} options={serviceOptions(t)} />
        </div>
      </section>
      <Faq t={t.faq} />
    </>
  );
}
