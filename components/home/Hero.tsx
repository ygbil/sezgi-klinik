import { ArrowRight, Cpu, Play, ShieldCheck, UserRoundCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import type { Dictionary, Locale } from "@/lib/i18n";

const pointIcons = [ShieldCheck, Cpu, UserRoundCheck];

export function Hero({ locale, t, cta }: { locale: Locale; t: Dictionary["hero"]; cta: string }) {
  return (
    <section className="relative isolate bg-[#f6f6f6]">
      <div className="page-container pt-10 pb-8 lg:flex lg:min-h-144 lg:items-center lg:py-14">
        <div className="lg:max-w-[46%] xl:max-w-136">
          <h1 className="font-display text-hero font-bold text-primary">{t.title}</h1>
          <p className="mt-5 text-lg font-medium">{t.lead}</p>
          <p className="mt-2 max-w-md text-body">{t.text}</p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            {t.points.map((point, i) => {
              const Icon = pointIcons[i];
              return (
                <li key={point} className="flex items-center gap-2.5 text-sm font-medium">
                  <span className="grid size-9 place-items-center rounded-full border border-[#c9cfca] text-primary"><Icon aria-hidden="true" size={17} /></span>
                  {point}
                </li>
              );
            })}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href={`/${locale}/appointment`}>{cta}<ArrowRight aria-hidden="true" size={18} /></ButtonLink>
            <Link href={`/${locale}/tour`} className="group flex min-h-12 items-center gap-3 font-medium">
              <span className="grid size-10 place-items-center rounded-full border-2 border-primary text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                <Play aria-hidden="true" size={16} fill="currentColor" />
              </span>
              {t.tour}
            </Link>
          </div>
        </div>
      </div>

      {/* Mobilde metnin altında, masaüstünde sağ yarıda */}
      <div className="relative -z-10 h-76 sm:h-104 lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[60%]">
        <Image src="/images/hero.webp" alt="" fill priority sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-cover object-[40%_0%] lg:object-[0%_0%] lg:[mask-image:linear-gradient(to_right,transparent,#000_14%)]" />
      </div>
      <Link href={`/${locale}/tour#waiting`} className="absolute right-4 bottom-4 flex min-h-11 items-center gap-2.5 rounded-full bg-teal px-5 text-sm font-medium text-white shadow-lg transition-transform hover:-translate-y-0.5 lg:right-6 lg:bottom-6">
        <span aria-hidden="true" className="pulse-dot size-2 rounded-full bg-sage" />
        {t.live} <span className="text-white/80">({t.sample})</span>
      </Link>
    </section>
  );
}
