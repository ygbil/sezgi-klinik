import type { Dictionary } from "@/lib/i18n";

/*
  Form kuralları. Aynı fonksiyon hem tarayıcıda hem sunucuda çalışır:
  tarayıcı anında uyarı gösterir, sunucu gelen veriyi yeniden denetler.
*/
export type FormKind = "contact" | "appointment";
export type FieldName = "firstName" | "lastName" | "email" | "subject" | "department" | "date" | "message";
export type FormValues = Partial<Record<FieldName, string>>;
export type FormErrors = Partial<Record<FieldName, keyof Dictionary["form"]["errors"]>>;

const required: Record<FormKind, FieldName[]> = {
  contact: ["firstName", "lastName", "email", "subject", "message"],
  appointment: ["firstName", "lastName", "email", "department", "date"],
};

/** Klinik saatine göre bugünün tarihi: "2026-12-29" */
const today = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(new Date());

export function validate(kind: FormKind, values: FormValues): FormErrors {
  const errors: FormErrors = {};
  const get = (name: FieldName) => values[name]?.trim() ?? "";

  for (const name of required[kind]) if (!get(name)) errors[name] = "required";

  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(get("email"))) errors.email = "email";
  if (kind === "contact" && !errors.message && get("message").length < 10) errors.message = "short";
  if (kind === "appointment" && !errors.date && !(get("date") >= today())) errors.date = "past";
  if (kind === "appointment" && !errors.date && new Date(get("date")).getUTCDay() === 0) errors.date = "closed";

  for (const name of ["firstName", "lastName", "email", "subject"] as const) if (get(name).length > 120) errors[name] = "long";
  if (get("message").length > 2000) errors.message = "long";

  return errors;
}
