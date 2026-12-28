import { ArrowRight, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { getDictionary, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { getService, isService, services } from "@/lib/services";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const generateStaticParams = () => services.map(({ id }) => ({ slug: id }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return isService(slug) ? pageMetadata(params, `services/${slug}`) : {};
}

export default async function ServicePage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isLocale(lang) || !isService(slug)) notFound();
  const t = getDictionary(lang);
  const d = t.serviceDetail;
  const s = t.services[slug];
  const { wide, detail, room, doctor: index } = getService(slug);
  const doctor = t.team.members[index];

  return (
    <article className="bg-cream pt-6 pb-section lg:pt-10">
      <div className="page-container">
        <Image src={wide} alt={s.alt} width={1448} height={680} priority sizes="(min-width: 1290px) 1250px, 100vw"
          className="aspect-[4/3] w-full rounded-photo object-cover object-[60%_30%] sm:aspect-[2/1] lg:aspect-[21/9]" />

        <div className="mt-9 grid gap-10 lg:grid-cols-[1fr_22rem]">
          <div>
            <h1 className="font-classic text-page lg:text-5xl">{s.name}</h1>
            <p className="mt-4 text-body">{s.intro}</p>

            <div className="mt-9 grid items-center gap-7 sm:grid-cols-2">
              <Image src={detail} alt="" width={532} height={355} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="aspect-[7/4] w-full rounded-photo object-cover" />
              <div>
                <h2 className="font-classic text-2xl">{s.listTitle}</h2>
                <ul className="mt-4 grid gap-2.5">
                  {s.list.map((item) => (
                    <li key={item} className="flex gap-3"><span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-teal" />{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <h2 className="mt-10 font-classic text-2xl sm:text-3xl">{s.resultTitle}</h2>
            <p className="mt-3 text-body">{s.result}</p>
            <p className="mt-4 text-sm text-body">{d.note}</p>
            <ButtonLink href={`/${lang}/appointment?service=${slug}`} className="mt-7">{t.common.getAppointment}<ArrowRight aria-hidden="true" size={18} /></ButtonLink>

            {/* Tasarımdaki video alanı: 3D turda ilgili odayı açar */}
            <Link href={`/${lang}/tour#${room}`} className="group relative mt-10 block overflow-hidden rounded-photo">
              <Image src="/images/tour-card.webp" alt="" width={1200} height={460} sizes="(min-width: 1024px) 860px, 100vw" className="aspect-[2/1] w-full object-cover transition-transform duration-500 group-hover:scale-103 sm:aspect-[13/5]" />
              <span className="absolute inset-0 grid place-content-center justify-items-center gap-4 bg-deep/35">
                <span className="grid size-18 place-items-center rounded-full bg-white text-primary ring-1 ring-white ring-offset-8 ring-offset-transparent"><Play aria-hidden="true" size={26} fill="currentColor" /></span>
                <span className="rounded-full bg-deep px-4 py-1.5 font-medium text-white">{d.tour}</span>
              </span>
            </Link>
          </div>

          <aside className="grid content-start gap-7">
            <section aria-labelledby="hours" className="rounded-photo bg-deep p-7 text-white">
              <h2 id="hours" className="font-classic text-2xl">{d.hours}</h2>
              <dl className="mt-3">
                {d.days.map(({ day, time }) => (
                  <div key={day} className="flex justify-between border-b border-white/20 py-3"><dt className="font-classic text-lg">{day}</dt><dd>{time}</dd></div>
                ))}
              </dl>
            </section>
            <section aria-labelledby="doctor" className="rounded-photo bg-sand p-7">
              <h2 id="doctor" className="eyebrow">{d.doctor}</h2>
              <Image src={`/images/doctor-${index + 1}.webp`} alt={doctor.alt} width={354} height={368} sizes="300px" className="mt-4 aspect-square w-full max-w-75 rounded-card object-cover object-top" />
              <p className="mt-5 font-classic text-2xl">{doctor.name}</p>
              <p className="font-medium">{doctor.role}</p>
              <p className="mt-2 text-body">{doctor.text}</p>
            </section>
            <nav aria-label={d.others} className="px-1">
              <h2 className="font-classic text-2xl">{d.others}</h2>
              <ul className="mt-2">
                {services.filter(({ id }) => id !== slug).map(({ id }) => (
                  <li key={id} className="border-b border-line">
                    <Link href={`/${lang}/services/${id}`} className="group flex min-h-13 items-center justify-between gap-3 font-medium hover:text-teal">
                      {t.services[id].name}<ArrowRight aria-hidden="true" size={17} className="transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </div>
    </article>
  );
}
