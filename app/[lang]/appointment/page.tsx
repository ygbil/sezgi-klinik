import { notFound } from "next/navigation";
import { ClinicForm } from "@/components/forms/ClinicForm";
import { PageBanner } from "@/components/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getDictionary, isLocale, serviceOptions } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = ({ params }: Props) => pageMetadata(params, "appointment");

export default async function AppointmentPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const a = t.appointmentPage;

  return (
    <>
      <PageBanner locale={lang} home={t.common.home} title={t.pages.appointment.title} label={t.common.breadcrumb} />
      <section aria-labelledby="book" className="page-container grid gap-12 py-section lg:grid-cols-2 lg:gap-16">
        <div>
          <SectionHeading id="book" eyebrow={a.eyebrow} title={a.title} text={a.text} classic />
          <ol className="mt-9 grid gap-8">
            {a.steps.map(({ title, text }, i) => (
              <li key={title} className="flex gap-4">
                <span aria-hidden="true" className="grid size-13 shrink-0 place-items-center rounded-full bg-primary font-classic text-xl text-white">{i + 1}</span>
                <div>
                  <h3 className="font-classic text-xl">{title}</h3>
                  <p className="mt-1 text-body">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-panel bg-sand p-5 py-8 sm:p-10">
          <ClinicForm kind="appointment" t={t.form} options={serviceOptions(t)} />
        </div>
      </section>
    </>
  );
}
