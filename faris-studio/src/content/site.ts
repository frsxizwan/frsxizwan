/**
 * Site-wide identity and links.
 * Everything a visitor sees about "who" lives here — edit this file, not the components.
 */
export const site = {
  name: "Faris Izwan",
  studio: "Faris Studio",
  roles: ["Aspiring Cybersecurity Analyst", "Game Developer", "Creative Technologist"],
  description:
    "Faris Izwan makes games, websites and security tools in Malaysia. Open to work in games, creative tech and security. Click around the pinboard to play, look and say hi.",
  location: "Penang, Malaysia",
  /** The line under the name on the board. Also shown on the cards about me. Change the art too: `hire` in art/papers.mjs. */
  openTo: "Open to work: games, creative tech and security",

  /** The year in the copyright line. Fixed on purpose: it does not follow the calendar. */
  copyrightYear: 2020,

  /** Canonical URL. Set NEXT_PUBLIC_SITE_URL to override it, for example after buying a domain. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://faris-studio-omega.vercel.app",

  links: {
    email: "frsxizwan.mfi@gmail.com",
    github: "https://github.com/frsxizwan",
    linkedin: "https://www.linkedin.com/in/faris-izwan",
  },

  /**
   * Path to a PDF in /public (e.g. "/faris-izwan-resume.pdf").
   * Leave null until the file exists — the UI shows an honest "not yet published" state.
   */
  resumePdf: "/faris-izwan-resume.pdf" as string | null,
} as const;
