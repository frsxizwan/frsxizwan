import Link from "next/link";
import { ArrowLeft } from "./icons";

export function Header() {
  return (
    <header className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5 text-[#fff3d6]">
      <Link href="/" className="inline-flex min-h-9 items-center gap-2 text-lg font-bold underline-offset-4 hover:underline">
        <ArrowLeft width={20} height={20} strokeWidth={2.4} /> Back to the board
      </Link>
      <nav aria-label="Primary">
        <ul className="flex gap-5 font-semibold">
          {[
            { href: "/everything", label: "Everything" },
            { href: "/#me", label: "Me" },
            { href: "/#contact", label: "Contact" },
          ].map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="inline-flex min-h-9 items-center underline-offset-4 hover:underline">{l.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
