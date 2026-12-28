import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { ClinicMap } from "@/components/ui/ClinicMap";
import { Logo } from "@/components/ui/Logo";
import { type Dictionary, type Locale } from "@/lib/i18n";
import { site, subPages } from "@/lib/site";

const heading = "font-display text-lg text-white";
const link = "inline-flex min-h-11 min-w-11 items-center gap-2.5 hover:text-white hover:underline";

export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { footer, pages, common, contactPage } = dict;
  return (
    <footer className="on-dark bg-deep text-sm text-[#d5dfd8]">
      <div className="page-container grid gap-10 lg:gap-6 xl:gap-10 pt-16 pb-12 sm:grid-cols-2 lg:grid-cols-[1.25fr_1.25fr_1fr_0.9fr_1.1fr]">
        <div>
          <span className="text-white"><Logo /></span>
          <p className="mt-5 max-w-60 leading-relaxed">{footer.text}</p>
        </div>
        <div>
          <h2 className={heading}>{footer.reach}</h2>
          <ul className="mt-2">
            <li><a href={site.phoneHref} className={link}><Phone aria-hidden="true" size={16} />{site.phone}</a></li>
            <li><a href={`mailto:${site.email}`} className={`${link} break-all`}><Mail aria-hidden="true" size={16} className="shrink-0" />{site.email}</a></li>
            <li className="flex gap-2.5 py-2"><MapPin aria-hidden="true" size={16} className="mt-1 shrink-0" />{contactPage.addressValue}</li>
          </ul>
        </div>
        <div>
          <h2 className={heading}>{footer.hours}</h2>
          <p className="mt-4 flex gap-2.5"><Clock aria-hidden="true" size={16} className="mt-1 shrink-0" /><span>{footer.weekdays}<br />{footer.weekdaysTime}</span></p>
          <p className="mt-3 pl-6.5">{footer.sunday}<br />{footer.closed}</p>
        </div>
        <nav aria-label={footer.links}>
          <h2 className={heading}>{footer.links}</h2>
          <ul className="mt-2">
            <li><Link href={`/${locale}`} className={link}>{common.home}</Link></li>
            {subPages.map((page) => (
              <li key={page}><Link href={`/${locale}/${page}`} className={link}>{pages[page].nav}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className={heading}>{footer.find}</h2>
          <ClinicMap label={footer.mapAlt} className="mt-4 w-full max-w-64 rounded-control" />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="page-container flex flex-col gap-x-8 py-4 lg:flex-row lg:items-center lg:justify-between">
          <p>{footer.notice}</p>
          <a href="https://www.figma.com/community/file/1691572832120044490" className={link}>{footer.design}</a>
        </div>
      </div>
    </footer>
  );
}
