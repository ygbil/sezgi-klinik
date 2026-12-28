import { site } from "@/lib/site";

/** Marka işareti: ters üçgen içinde sıklaşan ölçüm çizgileri ve nabız */
export function LogoMark({ className = "h-9 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 38" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3h38L22 35Z" strokeWidth="2.4" />
      <path d="M11 11h7l2.500-4 4 8.500 2.500-4.500h6" strokeWidth="2" />
      <path d="M15.500 20h13M18.500 25h7" strokeWidth="2" />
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
