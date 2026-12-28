"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { validate, type FieldName, type FormErrors, type FormKind, type FormValues } from "@/lib/form";
import type { Dictionary } from "@/lib/i18n";

type Props = {
  kind: FormKind;
  t: Dictionary["form"];
  /** Seçilebilecek hizmetler */
  options: { id: string; name: string }[];
  /** Ana sayfadaki koyu yeşil, geniş görünüm ve üstündeki hızlı seçim sekmeleri */
  panel?: { quick: string; tabs: { id: string; name: string }[] };
};

/** İletişim ve randevu sayfaları ile ana sayfadaki panel aynı formu, farklı alanlarla kullanır. */
export function ClinicForm({ kind, t, options, panel }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const success = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [service, setService] = useState("");

  // Hizmet sayfasından gelen seçimi hazır getirir (?service=laser)
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("service");
    if (options.some((option) => option.id === id)) setService(id!);
  }, [options]);

  // Form yerine kısa bir mesaj gelince sayfa kısalır; mesaj ekranın ortasına getirilir
  useEffect(() => {
    if (status !== "sent") return;
    success.current?.focus({ preventScroll: true });
    success.current?.scrollIntoView({ block: "center" });
  }, [status]);

  const read = () => Object.fromEntries(new FormData(form.current!)) as FormValues;

  function focusFirst(found: FormErrors) {
    const first = [...form.current!.elements].find((el) => (el as HTMLInputElement).name in found);
    (first as HTMLElement | undefined)?.focus();
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const values = read();
    const found = validate(kind, values);
    setErrors(found);
    if (Object.keys(found).length) return focusFirst(found);

    setStatus("sending");
    try {
      const response = await fetch("/api/form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, ...values }),
      });
      if (response.status === 422) {
        const { errors: serverErrors } = await response.json();
        setErrors(serverErrors);
        setStatus("idle");
        focusFirst(serverErrors);
        return;
      }
      setStatus(response.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  /** Hata gösterilmiş bir alan düzeltilince uyarı hemen kalkar */
  function onChange(name: FieldName) {
    if (errors[name]) setErrors({ ...errors, [name]: validate(kind, read())[name] });
  }

  const control =
    "w-full rounded-full border bg-transparent px-5 text-base outline-offset-2 transition-colors " +
    (panel
      ? "border-sage/60 text-white hover:border-white aria-invalid:border-danger-on-dark [color-scheme:dark] [&>option]:text-ink"
      : "border-field text-ink hover:border-primary aria-invalid:border-danger");
  const errorColor = panel ? "text-danger-on-dark" : "text-danger";

  function field(name: FieldName, label: string, render: (props: Record<string, unknown>) => ReactNode) {
    const error = errors[name];
    return (
      <div>
        <label htmlFor={name} className={`mb-1.5 block pl-2 text-sm font-medium ${panel ? "text-on-deep" : ""}`}>{label}</label>
        {render({
          id: name,
          name,
          onChange: () => onChange(name),
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${name}-error` : undefined,
        })}
        {error && <p id={`${name}-error`} className={`mt-1.5 pl-2 text-sm ${errorColor}`}>{t.errors[error]}</p>}
      </div>
    );
  }

  const input = (name: FieldName, label: string, type = "text", autoComplete?: string) =>
    field(name, label, (props) => <input type={type} autoComplete={autoComplete} className={`${control} h-13`} {...props} />);

  if (status === "sent") {
    return (
      <div ref={success} tabIndex={-1} role="status" className="grid min-h-72 place-content-center justify-items-center gap-3 py-6 text-center outline-none">
        <CircleCheck aria-hidden="true" size={52} className={panel ? "text-sage" : "text-teal"} />
        <h2 className="font-classic text-2xl">{t.successTitle}</h2>
        <p className={`max-w-sm ${panel ? "text-on-deep" : "text-body"}`}>{t.successText}</p>
        <Button variant={panel ? "onDark" : "light"} className="mt-3" onClick={() => setStatus("idle")}>{t.again}</Button>
      </div>
    );
  }

  return (
    <form ref={form} noValidate onSubmit={onSubmit}
      className={`grid items-start gap-5 ${panel ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"}`}>
      {panel && (
        <div role="group" aria-label={panel.quick} className="flex justify-between border-b border-sage/50 sm:col-span-full lg:-mt-20 lg:mb-2 lg:gap-7 lg:justify-self-end">
          {panel.tabs.map(({ id, name }) => (
            <button key={id} type="button" aria-pressed={service === id}
              onClick={() => { setService(id); setErrors(({ department: _, ...rest }) => rest); }}
              className={`-mb-px min-h-11 min-w-11 border-b-2 px-1 font-classic text-lg transition-colors ${service === id ? "border-white" : "border-transparent text-on-deep hover:border-sage hover:text-white"}`}>
              {name}
            </button>
          ))}
        </div>
      )}
      {input("firstName", t.firstName, "text", "given-name")}
      {input("lastName", t.lastName, "text", "family-name")}
      {input("email", t.email, "email", "email")}

      {kind === "contact" ? (
        input("subject", t.subject)
      ) : (
        <>
          {input("date", t.date, "date")}
          <div className={panel ? "" : "sm:col-span-2"}>
            {field("department", t.department, (props) => (
              <select {...props} value={service} className={`${control} h-13`}
                onChange={(event) => { setService(event.target.value); onChange("department"); }}>
                <option value="" disabled>{t.choose}</option>
                {options.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            ))}
          </div>
        </>
      )}

      {!panel && (
        <div className="sm:col-span-2">
          {field("message", kind === "contact" ? t.message : t.note, (props) => (
            <textarea rows={4} {...props} className={`${control} block min-h-30 rounded-3xl py-3`} />
          ))}
        </div>
      )}

      {status === "failed" && <p role="alert" className={`text-sm sm:col-span-full ${errorColor}`}>{t.failed}</p>}
      <Button type="submit" variant={panel ? "onDark" : "primary"} disabled={status === "sending"}
        className={panel ? "h-13 w-full sm:mt-[1.7rem]" : "h-13 w-full rounded-full! font-classic text-lg! sm:col-span-2"}>
        {status === "sending" ? t.sending : kind === "contact" ? t.sendMessage : t.sendAppointment}
      </Button>
    </form>
  );
}
