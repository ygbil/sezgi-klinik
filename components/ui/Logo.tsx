import { logoPaths, site } from "@/lib/site";

/** Marka işareti: ters üçgen içinde sıklaşan ölçüm çizgileri ve nabız */
export function LogoMark({ className = "h-9 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 38" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d={logoPaths.frame} strokeWidth="2.4" />
      <path d={logoPaths.lines} strokeWidth="2" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-classic text-[1.75rem] leading-none tracking-wide">{site.name}</span>
    </span>
  );
}
