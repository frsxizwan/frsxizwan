import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Visits } from "@/components/visits";
import { site } from "@/content/site";
import { motionBootScript } from "@/lib/motion-preference";
import { fontVariables } from "./fonts";
import "./globals.css";
import "./board.css";

const title = `${site.name}: games, art and security`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.studio,
  authors: [{ name: site.name, url: site.links.github }],
  creator: site.name,
  keywords: ["Faris Izwan", "cybersecurity", "SOC", "threat detection", "websites", "game developer", "Malaysia", "portfolio"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.studio,
    title,
    description: site.description,
    url: "/",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description: site.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#24403f",
  colorScheme: "light",
  viewportFit: "cover",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  jobTitle: site.roles,
  email: `mailto:${site.links.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Penang", addressCountry: "MY" },
  sameAs: [site.links.github, site.links.linkedin],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBootScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-fg focus:px-5 focus:py-3 focus:font-semibold focus:text-ink"
        >
          Skip to content
        </a>
        {children}
        {/* the counter only exists on Vercel */}
        {process.env.VERCEL ? <Visits /> : null}
      </body>
    </html>
  );
}
