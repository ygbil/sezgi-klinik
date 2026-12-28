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

/** Marka işaretinin çizgileri (44x38'lik alanda). Logo ve 3D binanın tabelası aynı çizimi kullanır. */
export const logoPaths = {
  frame: "M3 3h38L22 35Z",
  lines: "M11 11h7l2.500-4 4 8.500 2.500-4.500h6M15.500 20h13M18.500 25h7",
};
