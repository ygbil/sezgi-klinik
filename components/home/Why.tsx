import { Check, HeartHandshake, Languages, Stethoscope, Timer } from "lucide-react";
import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/lib/i18n";

const icons = [HeartHandshake, Stethoscope, Timer, Languages];

export function Why({ t }: { t: Dictionary["home"] }) {
  return (
    <section aria-labelledby="why" className="page-container grid gap-10 py-section lg:grid-cols-2 lg:gap-16">
      <div>
        <SectionHeading id="why" eyebrow={t.whyEyebrow} title={t.whyTitle} text={t.whyText} />
        <ul className="mt-7 grid gap-5">
          {t.whyList.map((item) => (
            <li key={item} className="flex items-center gap-3 font-medium">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-mist text-teal"><Check aria-hidden="true" size={14} strokeWidth={3} /></span>
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="grid content-start gap-4">
        <ul className="grid grid-cols-2 gap-y-6 rounded-card border border-line bg-cream px-3 py-6 text-center sm:grid-cols-4">
          {t.facts.map(({ value, text }, i) => {
            const Icon = icons[i];
            return (
              <li key={text}>
                <Icon aria-hidden="true" size={24} strokeWidth={1.7} className="mx-auto text-primary" />
                <strong className="mt-1.5 block text-xl font-semibold">{value}</strong>
                <span className="text-sm text-body">{text}</span>
              </li>
            );
          })}
        </ul>
        <Image src="/images/reception.webp" alt={t.receptionAlt} width={586} height={334} sizes="(min-width: 1024px) 600px, 100vw" className="h-auto w-full rounded-card" />
      </div>
    </section>
  );
}
