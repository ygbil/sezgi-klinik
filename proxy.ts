import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/lib/i18n";

/** Adreste dil yoksa tarayıcı diline göre /tr veya /en ekler. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (isLocale(pathname.split("/")[1])) return NextResponse.next();

  const browserLang = request.headers.get("accept-language")?.slice(0, 2).toLowerCase() ?? "";
  const locale = isLocale(browserLang) ? browserLang : defaultLocale;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

/** Form adresi (/api), Next.js dosyaları ve uzantılı dosyalar (görsel, robots.txt...) hariç */
export const config = { matcher: ["/((?!api/|_next|.*\\..*).*)"] };
