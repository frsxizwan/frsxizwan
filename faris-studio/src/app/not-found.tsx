import type { Metadata } from "next";
import { Tag } from "@/components/tag";

export const metadata: Metadata = { title: "Nothing here", description: "This page does not exist.", alternates: { canonical: null } };

export default function NotFound() {
  return (
    <main id="main" className="page-wall grid min-h-svh place-items-center px-5">
      <div className="sheet max-w-xl -rotate-1">
        <p className="eyebrow">404</p>
        <h1 className="display mt-1 text-6xl md:text-8xl">Nothing here.</h1>
        <p className="mt-5 text-lg text-muted">Someone took this note off the board.</p>
        <div className="mt-8"><Tag href="/">Back to the board</Tag></div>
      </div>
    </main>
  );
}
