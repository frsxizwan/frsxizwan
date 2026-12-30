import localFont from "next/font/local";

export const bricolage = localFont({ src: "../fonts/bricolage-grotesque.woff2", weight: "200 800", variable: "--font-bricolage", display: "swap" });
export const passion = localFont({ src: "../fonts/passion-one-700.woff2", weight: "700", variable: "--font-passion", display: "swap" });
export const grace = localFont({ src: "../fonts/covered-by-your-grace.woff2", weight: "400", variable: "--font-grace", display: "swap" });
export const pixelify = localFont({ src: "../fonts/pixelify-sans-600.woff2", weight: "600", variable: "--font-pixelify", display: "swap", preload: false });
export const vt323 = localFont({ src: "../fonts/vt323-400.woff2", weight: "400", variable: "--font-vt323", display: "swap", preload: false });

export const fontVariables = [bricolage, passion, grace, pixelify, vt323].map((f) => f.variable).join(" ");
