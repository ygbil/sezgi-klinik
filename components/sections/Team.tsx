import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary, Locale } from "@/lib/i18n";

/** Hekim kartları. Ana sayfada üç kişi, Hakkımızda sayfasında bütün ekip. */
export function Team({ locale, t, cta, full = false }: { locale: Locale; t: Dictionary["team"]; cta: string; full?: boolean }) {
  return (
    <section id="team" aria-labelledby="team-title" className="scroll-mt-0 bg-cream py-section">
      <div className="page-container">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <SectionHeading id="team-title" eyebrow={t.eyebrow} title={t.title} text={t.text} classic={full} />
          {!full && <ButtonLink variant="light" href={`/${locale}/about#team`}>{t.all}<ArrowRight aria-hidden="true" size={17} /></ButtonLink>}
        </div>
        <ul className={`mt-9 grid gap-6 ${full ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"}`}>
          {t.members.slice(0, full ? 4 : 3).map((member, i) => (
            <li key={member.name} className={`flex gap-5 rounded-card border border-line bg-paper p-4 ${!full && i === 2 ? "md:max-lg:hidden" : ""}`}>
              <Image src={`/images/doctor-${i + 1}.webp`} alt={member.alt} width={200} height={250} sizes="140px" className="h-42 w-33 shrink-0 rounded-control object-cover object-top" />
              <div className="flex min-w-0 flex-1 flex-col">
                <h3 className="font-display text-xl leading-tight text-primary">{member.name}</h3>
                <p className="mt-0.5 text-sm font-medium text-body">{member.role}</p>
                <p className="mt-2 text-sm text-body">{member.text}</p>
                <ButtonLink variant="light" href={`/${locale}/appointment`} aria-label={`${cta}: ${member.name}`} className="mt-auto min-h-11! border-line! px-3! text-sm!">
                  {cta}<ArrowRight aria-hidden="true" size={16} />
                </ButtonLink>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
