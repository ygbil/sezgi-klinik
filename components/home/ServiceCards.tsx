import { ArrowRight, Droplets, ScanFace, ScanLine, ScanSearch, Smile, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary, Locale } from "@/lib/i18n";
import { services } from "@/lib/services";

const icons = { "skin-analysis": ScanFace, "mole-tracking": ScanSearch, laser: Zap, "skin-care": Droplets, hair: ScanLine, dental: Smile };

export function ServiceCards({ locale, t, texts, more }: { locale: Locale; t: Dictionary["home"]; texts: Dictionary["services"]; more: string }) {
  return (
    <section aria-labelledby="services" className="bg-cream pt-section pb-section">
      <div className="page-container">
        <SectionHeading id="services" eyebrow={t.servicesEyebrow} title={t.servicesTitle} text={t.servicesText} center />
        <ul className="mt-9 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-6">
          {services.map(({ id, image }) => {
            const Icon = icons[id];
            return (
              <li key={id} className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-paper transition-shadow hover:shadow-[0_14px_34px_rgb(18_42_29/0.12)]">
                <div className="relative aspect-[3/2] overflow-hidden">
                  <Image src={image} alt="" fill sizes="(min-width: 1280px) 200px, (min-width: 768px) 33vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute bottom-2 left-2 grid size-9 place-items-center rounded-control bg-primary text-white"><Icon aria-hidden="true" size={18} /></span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="leading-snug font-semibold">
                    <Link href={`/${locale}/services/${id}`} className="after:absolute after:inset-0">{texts[id].name}</Link>
                  </h3>
                  <p className="mt-2 mb-4 text-sm text-body">{texts[id].text}</p>
                  <span aria-hidden="true" className="mt-auto flex items-center gap-2 text-sm font-medium text-primary">{more}<ArrowRight size={15} className="transition-transform group-hover:translate-x-1" /></span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
