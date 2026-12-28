import type { ReactNode } from "react";

/** Next.js her sayfa geçişinde template'i yeniden kurar; geçiş animasyonu bu yüzden burada. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
