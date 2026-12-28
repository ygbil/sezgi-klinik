import { ArrowRight, Check, Sparkle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Team } from "@/components/sections/Team";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { getDictionary, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import type { ServiceId } from "@/lib/services";

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = ({ params }: Props) => pageMetadata(params, "about");

/** Dama tahtası: her hizmetin fotoğrafı ve kutusu yan yana, renkler sırayla değişir */
const board: { id: ServiceId; image: string; dark: boolean }[] = [
  { id: "skin-analysis", image: "/images/exam-face.webp", dark: true },
  { id: "skin-care", image: "/images/exam-care.webp", dark: false },
  { id: "laser", image: "/images/about-laser.webp", dark: false },
  { id: "dental", image: "/images/dental.webp", dark: true },
];

export default async function AboutPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const a = t.about;

  return (
    <div className="bg-cream">
      {/* Kapak: beyaz kart, dekupe fotoğraf ve saat kartı */}
      <section className="page-container relative pt-8 lg:min-h-160 lg:pt-20">
        <Sparkle aria-hidden="true" size={56} fill="currentColor" className="absolute bottom-24 left-[46%] text-white max-lg:hidden" />
        <div aria-hidden="true" className="absolute top-20 left-0 h-74 w-[56%] rounded-panel bg-paper max-lg:hidden" />
        <div className="relative rounded-panel bg-paper p-6 pb-9 sm:p-9 lg:min-h-132 lg:w-[43.5%]">
          <h1 className="font-classic text-page lg:w-[118%]">{t.pages.about.title}</h1>
          <p className="mt-5 max-w-md">{a.text}</p>
          <ButtonLink variant="onDark" href={`/${lang}/contact`} className="mt-7">{t.pages.contact.nav}<ArrowRight aria-hidden="true" size={18} /></ButtonLink>
        </div>
        <div className="relative mx-auto mt-4 w-full max-w-160 lg:absolute lg:right-14 lg:bottom-0 lg:mt-0 lg:w-[51.5%] lg:max-w-none">
          <Image src="/images/about-hero.webp" alt={a.heroAlt} width={671} height={686} priority sizes="(min-width: 1024px) 644px, 100vw" className="h-auto w-full" />
          <div className="absolute top-[43%] -right-1 rounded-photo bg-deep px-5 py-5 text-center text-white sm:px-7 lg:-right-14">
            <p className="font-classic text-lg">{a.hoursTitle}</p>
            <p className="mt-2 text-sm">{a.hoursDays}</p>
            <p className="mt-1 text-sm">{a.hoursTime}</p>
          </div>
        </div>
      </section>

      {/* Neden biz */}
      <section aria-labelledby="why" className="page-container">
        <div className="grid items-center gap-12 rounded-panel bg-paper p-5 pb-10 sm:p-10 lg:grid-cols-2 lg:gap-14 lg:py-16">
          {/* Ölçüler yüzde: üç parça her genişlikte aynı hizada kalır */}
          <div className="relative mr-[30%] mb-[10%]">
            <Image src="/images/about-care.webp" alt={a.careAlt} width={450} height={566} sizes="(min-width: 1024px) 450px, 80vw" className="h-auto w-full rounded-photo" />
            <span aria-hidden="true" className="absolute top-[15.500%] left-[85.500%] grid aspect-square w-[35%] place-items-center rounded-full bg-[#26534e] text-white"><Sparkle size={30} /></span>
            <Image src="/images/about-laser.webp" alt={a.laserAlt} width={426} height={248} sizes="(min-width: 1024px) 460px, 80vw"
              className="absolute top-[61%] left-[38%] h-auto w-[103%] max-w-none rounded-photo border-[10px] border-[#fdf6f4]" />
          </div>
          <div>
            <p className="flex items-center gap-2.5 text-body"><span aria-hidden="true" className="size-2 bg-teal" />{a.whyEyebrow}</p>
            <h2 id="why" className="mt-3 font-classic text-title text-teal lg:text-[2.75rem]">{a.whyTitle}</h2>
            <p className="mt-4 text-body">{a.whyText}</p>
            <ul className="mt-6 grid gap-4">
              {a.whyList.map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="grid size-5 shrink-0 place-items-center rounded-xs border-2 border-teal text-teal"><Check aria-hidden="true" size={13} strokeWidth={3.5} /></span>
                  {item}
                </li>
              ))}
            </ul>
            <ButtonLink href={`/${lang}/appointment`} className="mt-8">{t.common.getAppointment}<ArrowRight aria-hidden="true" size={18} /></ButtonLink>
          </div>
        </div>
      </section>

      {/* Öne çıkan hizmetler */}
      <Reveal>
        <section aria-labelledby="popular" className="page-container pt-8 pb-section">
          <div className="overflow-hidden rounded-panel bg-paper">
            <h2 id="popular" className="px-5 py-9 text-center font-classic text-title text-primary lg:text-[2.75rem]">{a.popular}</h2>
            <ul className="grid lg:grid-cols-2">
              {board.map(({ id, image, dark }, i) => (
                <li key={id} className={`grid grid-cols-2 ${dark ? "on-dark bg-deep text-white" : "bg-[#f5f1ee]"}`}>
                  <Image src={image} alt="" width={332} height={323} sizes="(min-width: 1024px) 312px, 50vw" className={`aspect-square size-full object-cover ${i > 1 ? "order-2" : ""}`} />
                  <div className="flex flex-col items-center justify-center px-3 py-6 text-center sm:px-8">
                    <h3 className="font-classic text-xl sm:text-2xl">{t.services[id].name}</h3>
                    <span aria-hidden="true" className={`my-3 h-0.5 w-20 ${dark ? "bg-white" : "bg-primary"}`} />
                    <p className={`text-sm max-sm:hidden ${dark ? "text-[#d5dfd8]" : "text-body"}`}>{t.services[id].text}</p>
                    <Link href={`/${lang}/services/${id}`} aria-label={`${t.common.learnMore}: ${t.services[id].name}`} className="mt-1 inline-flex min-h-11 min-w-11 items-center justify-center text-sm font-semibold underline decoration-1 underline-offset-6 hover:decoration-2">{t.common.learnMore}</Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Reveal>

      <div className="border-t border-line"><Team locale={lang} t={t.team} cta={t.common.getAppointment} full /></div>
    </div>
  );
}
