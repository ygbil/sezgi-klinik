"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { IconButton } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/lib/i18n";

/** Yatay kaydırılan senaryo kartları: parmakla, oklarla ve klavyeyle gezilir. */
export function Stories({ t }: { t: Dictionary["stories"] }) {
  const list = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  function update() {
    const el = list.current!;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 });
  }
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  function move(direction: 1 | -1) {
    const el = list.current!;
    const card = el.firstElementChild as HTMLElement;
    el.scrollBy({ left: direction * (card.offsetWidth + 20) });
  }

  return (
    <section aria-labelledby="stories" className="page-container py-section">
      <SectionHeading id="stories" eyebrow={t.eyebrow} title={t.title} text={t.text} center />
      <div className="mt-9 grid grid-cols-2 items-center gap-5 md:grid-cols-[auto_1fr_auto]">
        <IconButton label={t.previous} disabled={edge.start} onClick={() => move(-1)} className="justify-self-end max-md:order-2"><ChevronLeft aria-hidden="true" size={20} /></IconButton>
        <ul ref={list} onScroll={update} tabIndex={0} aria-labelledby="stories"
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth [scrollbar-width:none] motion-reduce:scroll-auto max-md:order-1 max-md:col-span-2">
          {t.items.map(({ text, name, role }) => (
            <li key={name} className="flex w-full shrink-0 snap-start flex-col rounded-card border border-line bg-cream p-6 md:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]">
              <p className="eyebrow text-teal!">{role}</p>
              <p className="mt-3 mb-6">{text}</p>
              <p className="mt-auto flex items-center gap-3 font-medium">
                <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-primary font-classic text-lg text-white">{name[0]}</span>
                {name}
              </p>
            </li>
          ))}
        </ul>
        <IconButton label={t.next} disabled={edge.end} onClick={() => move(1)} className="max-md:order-3"><ChevronRight aria-hidden="true" size={20} /></IconButton>
      </div>
    </section>
  );
}
