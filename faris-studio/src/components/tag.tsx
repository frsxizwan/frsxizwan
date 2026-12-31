import Link from "next/link";
import type { ReactNode } from "react";

/** The skewed paper label used for every call to action. */
export function Tag({ href, children, quiet }: { href: string; children: ReactNode; quiet?: boolean }) {
  const cls = `d-tag${quiet ? " d-tag-quiet" : ""}`;
  // not a page of this app, so the browser goes there by itself (see next.config.ts)
  if (href === "/soc-sentinel") return <a href={href} className={cls}><span>{children}</span></a>;
  // from one dialog on the board to another: the address changes, the page stays
  if (href.startsWith("/#")) return <a href={href} className={cls}><span>{children}</span></a>;
  if (href.startsWith("/") && !href.endsWith(".pdf")) return <Link href={href} className={cls}><span>{children}</span></Link>;
  if (href.startsWith("mailto:")) return <a href={href} className={cls}><span>{children}</span></a>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      <span>{children}</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
