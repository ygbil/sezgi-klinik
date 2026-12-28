import { notFound } from "next/navigation";
import { ClinicTour } from "@/components/tour/ClinicTour";
import { getDictionary, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = ({ params }: Props) => pageMetadata(params, "tour");

export default async function TourPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return <ClinicTour locale={lang} t={t.tourPage} page={t.pages.tour} cta={t.common.getAppointment} />;
}
