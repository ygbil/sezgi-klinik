/** Marka bilgileri tek yerde. Adı değiştirmek için burayı düzenle. */
export const site = {
  name: "Sezgi",
  email: "merhaba@sezgi.example",
  phone: "0242 000 00 00",
  phoneHref: "tel:+902420000000",
  /** Vercel yayın adresini kendisi verir. Kendi alan adın varsa NEXT_PUBLIC_SITE_URL tanımla. */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
};

export const navPages = ["about", "services", "tour", "contact"] as const;
export const subPages = ["about", "services", "tour", "contact", "appointment"] as const;
export type SubPage = (typeof subPages)[number];
