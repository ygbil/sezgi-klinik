/** Alt bilgideki çizim harita. Klinik kurgusal olduğu için gerçek harita kullanılmadı. */
export function ClinicMap({ label, className = "" }: { label: string; className?: string }) {
  return (
    <svg role="img" aria-label={label} viewBox="0 0 220 130" className={className}>
      <rect width="220" height="130" fill="#eee9df" />
      <path d="M150 0h70v52c-26 4-52-12-70-52Z" fill="#c5dbe0" />
      <path d="M18 74h42v38H18z" fill="#cddcc9" />
      <g stroke="#fff" strokeWidth="7" fill="none"><path d="M0 60h220M74 0v130M132 0v130M0 22h132M0 118h220M178 60v70" /></g>
      <g stroke="#fff" strokeWidth="3" fill="none"><path d="M30 0v60M104 22v96M74 90h104M200 60v70" /></g>
      <path d="M110 28c-12 0-21 9-21 20 0 15 21 32 21 32s21-17 21-32c0-11-9-20-21-20Z" fill="var(--color-primary)" />
      <circle cx="110" cy="48" r="8" fill="#fff" />
    </svg>
  );
}
