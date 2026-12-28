"use client";

import { ArrowRight, MoveHorizontal } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary, Locale } from "@/lib/i18n";

/** Fotoğrafın üstüne çizilen örnek analiz işaretleri (300x216'lık alanda) */
const layers: Record<string, React.ReactNode> = {
  skin: (
    <>
      <path d="M118 58c22-14 52-12 70 4M112 92c26 12 58 12 82-2M118 126c18 12 42 14 62 4M150 44v104M124 52c-8 32-6 66 10 94M178 52c10 30 8 64-8 92" />
      {[[128, 86], [172, 84], [150, 104], [138, 126], [164, 124], [118, 104], [184, 102]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" fill="#fff" />)}
    </>
  ),
  mole: (
    <>
      <path d="M96 40c40-14 96-12 128 6M92 84c44 10 100 8 140-6M100 128c40 8 86 8 124-2M130 34v104M180 32v108" opacity="0.55" />
      <circle cx="146" cy="99" r="11" strokeWidth="2.5" /><circle cx="196" cy="88" r="8" strokeWidth="2.5" /><circle cx="212" cy="120" r="8" strokeWidth="2.5" />
      <path d="M157 99h18l8-12h12" />
    </>
  ),
  hair: (
    <>
      <path d="M38 96c10-34 44-58 84-54 22 2 38 14 46 32M46 118c16-30 44-44 78-42 18 2 30 8 38 18M64 60l22 40M96 44l12 38M130 44l-4 34" />
      {[[70, 82], [92, 66], [118, 60], [142, 66], [84, 94], [110, 84]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={4 + i} fill="#fff" fillOpacity="0.28" />)}
    </>
  ),
  dental: (
    <>
      <g transform="rotate(24 180 146)">
        <path d="M140 138c24 8 56 8 80 0M142 156c24 14 52 14 74 0" />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={145 + i * 12} y={141 + Math.sin((i + 0.5) * Math.PI / 6) * 5} width="10" height="13" rx="3" />)}
      </g>
      <path d="M122 124v-14h14M226 124v-14h-14M122 166v14h14M226 166v14h-14" strokeWidth="2.5" />
    </>
  ),
};

function Slider({ item, label }: { item: Dictionary["compare"]["items"][number]; label: string }) {
  const [value, setValue] = useState(50);
  return (
    <li>
      <div className="group relative aspect-[25/18] overflow-hidden rounded-card bg-mist">
        <Image src={item.image} alt={item.alt} fill sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        {/* Analiz katmanı: çizginin sağında kalan bölüm */}
        <div aria-hidden="true" className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${value}%)` }}>
          <div className="absolute inset-0 bg-primary/45 mix-blend-multiply" />
          <svg viewBox="0 0 300 216" className="absolute inset-0 size-full" fill="none" stroke="var(--color-mist)" strokeWidth="1.5" strokeLinecap="round">{layers[item.id]}</svg>
          <span className="absolute right-2.5 bottom-2.5 rounded-full bg-deep px-3 py-1 text-xs font-medium text-white">{item.tag}</span>
        </div>
        <div aria-hidden="true" className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${value}%` }}>
          <span className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full bg-white text-primary shadow-md group-has-[:focus-visible]:outline-3 group-has-[:focus-visible]:outline-offset-2 group-has-[:focus-visible]:outline-teal">
            <MoveHorizontal size={18} />
          </span>
        </div>
        {/* Görünmez kaydırıcı: fare, dokunma ve ok tuşlarıyla çalışır */}
        <input type="range" min={0} max={100} value={value} onChange={(event) => setValue(Number(event.target.value))}
          aria-label={`${item.title}: ${label}`} className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0" />
      </div>
      <h3 className="mt-3 font-medium">{item.title}</h3>
    </li>
  );
}

export function Compare({ locale, t }: { locale: Locale; t: Dictionary["compare"] }) {
  return (
    <section aria-labelledby="compare" className="bg-cream py-section">
      <div className="page-container">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <SectionHeading id="compare" eyebrow={t.eyebrow} title={t.title} text={t.text} />
          <ButtonLink variant="light" href={`/${locale}/services`}>{t.cta}<ArrowRight aria-hidden="true" size={17} /></ButtonLink>
        </div>
        <ul className="mt-9 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {t.items.map((item) => <Slider key={item.id} item={item} label={t.slider} />)}
        </ul>
      </div>
    </section>
  );
}
