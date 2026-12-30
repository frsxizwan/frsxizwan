import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default function PagesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="page-wall">
      <Header />
      <main id="main" tabIndex={-1} className="container-page outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
}
