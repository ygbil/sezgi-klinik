"use client";

import { usePathname } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { defaultLocale, getDictionary, isLocale } from "@/lib/i18n";

/** 404: ortadaki sıfırın yerinde boş bir oda planı ve arayan büyüteç */
export default function NotFound() {
  const segment = usePathname().split("/")[1];
  const locale = isLocale(segment) ? segment : defaultLocale;
  const { notFound } = getDictionary(locale);

  return (
    <section className="bg-cream py-section text-center">
      <div className="page-container">
        <svg viewBox="0 0 640 250" className="mx-auto w-full max-w-2xl" aria-hidden="true" fill="none">
          <g fontFamily="var(--font-classic)" fontSize="270" fill="var(--color-primary)"><text x="18" y="215">4</text><text x="482" y="215">4</text></g>
          <rect x="214" y="28" width="212" height="188" rx="10" fill="var(--color-paper)" stroke="var(--color-primary)" strokeWidth="9" />
          <path d="M214 118h78M340 118h86M320 28v52M320 160v56" stroke="var(--color-primary)" strokeWidth="6" />
          <path d="M292 118a48 48 0 0 1 48-46M250 60h30M362 60h34M250 176h36" stroke="var(--color-sage)" strokeWidth="4" strokeLinecap="round" />
          <circle cx="362" cy="152" r="42" fill="#fff" fillOpacity="0.75" stroke="var(--color-teal)" strokeWidth="10" />
          <path d="m393 183 36 38" stroke="var(--color-teal)" strokeWidth="15" strokeLinecap="round" />
          <path d="M351 142c1-15 25-14 23 1-1 8-11 9-11 18M363 172v1" stroke="var(--color-primary)" strokeWidth="6" strokeLinecap="round" />
        </svg>
        <h1 className="mt-8 font-classic text-page">{notFound.title}</h1>
        <p className="mt-3 text-body">{notFound.text}</p>
        <ButtonLink href={`/${locale}`} className="mt-8">{notFound.cta}</ButtonLink>
      </div>
    </section>
  );
}
