import { notFound } from "next/navigation";
import { ClinicForm } from "@/components/forms/ClinicForm";
import { Compare } from "@/components/home/Compare";
import { Hero } from "@/components/home/Hero";
import { ServiceCards } from "@/components/home/ServiceCards";
import { Stories } from "@/components/home/Stories";
import { Strip } from "@/components/home/Strip";
import { Why } from "@/components/home/Why";
import { Team } from "@/components/sections/Team";
import { Reveal } from "@/components/ui/Reveal";
import { getDictionary, isLocale, serviceOptions } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = ({ params }: Props) => pageMetadata(params);

/** Bölüm sırası Aesthetic Clinic tasarımıyla aynı. */
export default async function HomePage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <>
      <Hero locale={lang} t={t.hero} cta={t.common.getAppointment} />
      <Strip t={t.strip} />

      {/* Koyu yeşil randevu paneli */}
      <section aria-labelledby="booking" className="bg-cream">
        <div className="page-container">
          <div className="on-dark rounded-panel bg-[#1e3a2b] px-5 py-9 text-white sm:px-10">
            <p className="eyebrow text-sage!">{t.booking.eyebrow}</p>
            <h2 id="booking" className="mt-1 mb-6 font-classic text-4xl">{t.booking.title}</h2>
            <ClinicForm kind="appointment" t={t.form} options={serviceOptions(t)} panel={t.booking} />
          </div>
        </div>
      </section>

      <ServiceCards locale={lang} t={t.home} texts={t.services} more={t.common.learnMore} />
      <Reveal><Why t={t.home} /></Reveal>
      <Reveal><Compare locale={lang} t={t.compare} /></Reveal>
      <Reveal><Stories t={t.stories} /></Reveal>
      <Reveal><Team locale={lang} t={t.team} cta={t.common.getAppointment} /></Reveal>
    </>
  );
}
