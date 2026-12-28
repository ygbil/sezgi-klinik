"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Clock, MapPin, Menu, Phone, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { switchLocale, type Dictionary, type Locale } from "@/lib/i18n";
import { navPages, site } from "@/lib/site";

/** Tab son öğeden sonra başa, Shift+Tab ilk öğeden önce sona döner. */
function keepFocusInside(event: KeyboardEvent, area: HTMLElement) {
  const items = [...area.querySelectorAll<HTMLElement>("a, button")].filter((el) => el.offsetParent !== null);
  const first = items[0];
  const last = items[items.length - 1];
  const inside = area.contains(document.activeElement);
  const target = event.shiftKey
    ? (!inside || document.activeElement === first) && last
    : (!inside || document.activeElement === last) && first;
  if (!target) return;
  event.preventDefault();
  target.focus();
}

type Props = { locale: Locale; common: Dictionary["common"]; pages: Dictionary["pages"] };

export function Header({ locale, common, pages }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  const other: Locale = locale === "tr" ? "en" : "tr";
  const links = [
    { href: `/${locale}`, label: common.home },
    ...navPages.map((page) => ({ href: `/${locale}/${page}`, label: pages[page].nav })),
  ];

  // Hizmet detayındayken menüde "Hizmetler" seçili kalır
  const isActive = (href: string) => pathname === href || (href !== `/${locale}` && pathname.startsWith(`${href}/`));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 44);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobil menü: Esc ile kapanır, odak menü butonuna döner. Açıkken sayfa kaymaz, Tab menüden çıkmaz.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
      if (event.key === "Tab") keepFocusInside(event, header.current!);
    };
    const desktop = window.matchMedia("(min-width: 64rem)");
    const onDesktop = () => setOpen(false);
    if (window.scrollY < 44) window.scrollTo({ top: 44, behavior: "instant" });
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  // Dil butonu yapışkan başlıkta durur: sayfa kayınca ve menü açıkken de görünür
  const languageLink = (
    <Link
      href={switchLocale(pathname, other)}
      hrefLang={other}
      lang={other}
      scroll={false}
      onClick={() => setOpen(false)}
      aria-label={`${other.toUpperCase()}: ${common.switchTo}`}
      className="grid size-11 place-items-center rounded-control text-sm font-semibold transition-colors text-primary hover:bg-mist"
    >
      {other.toUpperCase()}
    </Link>
  );

  return (
    <>
      {/* Üst şerit: adres, telefon, saatler */}
      <div className="on-dark bg-deep text-[0.8rem] text-white">
        <div className="page-container flex h-11 items-center justify-between gap-6">
          <ul className="flex items-center gap-7">
            <li className="hidden items-center gap-2 sm:flex"><MapPin aria-hidden="true" size={15} />{common.city}</li>
            <li>
              <a href={site.phoneHref} className="flex h-11 min-w-11 items-center gap-2 hover:underline"><Phone aria-hidden="true" size={15} />{site.phone}</a>
            </li>
            <li className="hidden items-center gap-2 md:flex"><Clock aria-hidden="true" size={15} />{common.hours}</li>
          </ul>
        </div>
      </div>

      <header ref={header} className={`sticky top-0 z-50 border-b border-line transition-shadow ${open ? "bg-paper" : "bg-paper/95 backdrop-blur-md"} ${scrolled ? "shadow-[0_6px_24px_rgb(18_42_29/0.07)]" : ""}`}>
        <div className="page-container flex h-19 items-center justify-between lg:h-22">
          <Link href={`/${locale}`} aria-label={`${site.name}, ${common.home}`} onClick={() => setOpen(false)} className="flex h-11 items-center text-primary">
            <Logo />
          </Link>

          {/* Masaüstü menü */}
          <nav aria-label={common.mainNav} className="hidden lg:block">
            <ul className="flex gap-7">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isActive(href) ? "page" : undefined}
                    className={`relative flex h-11 min-w-11 items-center justify-center text-[0.95rem] font-medium after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:origin-left after:bg-primary after:transition-transform ${
                      isActive(href) ? "text-primary" : "after:scale-x-0 hover:after:scale-x-100"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-1 lg:gap-3">
            {languageLink}
            <ButtonLink href={`/${locale}/appointment`} className="max-lg:hidden">{common.getAppointment}</ButtonLink>
            <button
              ref={menuButton}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? common.closeMenu : common.openMenu}
              onClick={() => setOpen(!open)}
              className="-mr-2.5 grid size-11 place-items-center text-primary lg:hidden"
            >
              {open ? <X aria-hidden="true" size={28} /> : <Menu aria-hidden="true" size={28} />}
            </button>
          </div>
        </div>

        {open && (
          <div id="mobile-menu" className="absolute inset-x-0 top-full h-[calc(100dvh-4.75rem)] overflow-y-auto border-t border-line bg-paper lg:hidden">
            <nav aria-label={common.mainNav} className="page-container py-6">
              <ul>
                {links.map(({ href, label }) => (
                  <li key={href} className="border-b border-line">
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                      aria-current={isActive(href) ? "page" : undefined}
                      className={`flex min-h-15 items-center font-classic text-2xl ${isActive(href) ? "text-teal" : "text-ink"}`}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <ButtonLink href={`/${locale}/appointment`} onClick={() => setOpen(false)} className="mt-7 w-full">
                {common.getAppointment}
              </ButtonLink>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
