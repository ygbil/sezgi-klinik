import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/*
  Sitedeki bütün butonlar buradan gelir.
  Durumlar: normal, hover, focus (globals.css'teki odak halkası) ve disabled.
*/
const base =
  "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-control px-6 text-[0.95rem] font-medium " +
  "transition duration-200 hover:-translate-y-0.5 active:translate-y-0 " +
  "disabled:pointer-events-none disabled:opacity-50";

const variants = {
  primary: "bg-primary text-white hover:bg-primary-hover",
  light: "border border-primary/60 bg-paper text-primary hover:bg-mist",
  onDark: "rounded-full bg-teal text-white ring-1 ring-white/15 hover:bg-teal-hover",
};

type Variant = keyof typeof variants;

export function ButtonLink({ variant = "primary", className = "", ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function Button({ variant = "primary", className = "", type = "button", ...props }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type={type} className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

/** Slayttaki yuvarlak ok butonları (44x44 px dokunma alanı) */
export function IconButton({ label, children, className = "", ...props }: ComponentProps<"button"> & { label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`grid size-11 shrink-0 place-items-center rounded-full border border-line bg-paper text-primary transition-colors hover:bg-mist disabled:pointer-events-none disabled:opacity-40 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
