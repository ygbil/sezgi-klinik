import { JsonLd } from "@/components/JsonLd";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Dictionary } from "@/lib/i18n";

/** Açılır sorular. Tarayıcının kendi <details> etiketi: JavaScript olmadan da çalışır. */
export function Faq({ t }: { t: Dictionary["faq"] }) {
  return (
    <section aria-labelledby="faq" className="bg-cream py-section">
      <JsonLd data={{ "@type": "FAQPage", mainEntity: t.items.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
      <div className="page-container grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <SectionHeading id="faq" title={t.title} text={t.text} classic />
        <div className="border-t border-line">
          {t.items.map(({ q, a }) => (
            <details key={q} name="faq" className="border-b border-line">
              <summary className="flex min-h-16 list-none items-center justify-between gap-6 py-4 font-medium">
                {q}
                <svg viewBox="0 0 20 20" className="size-5 shrink-0 text-teal" aria-hidden="true" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M3 10h14" /><path d="M10 3v14" className="faq-plus-v origin-center transition-transform" />
                </svg>
              </summary>
              <p className="max-w-xl pb-6 text-body">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
