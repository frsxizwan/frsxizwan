import type { NextConfig } from "next";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

// Board art, photos, stickers and sounds keep their names from one release to the next. So their addresses carry a stamp made from
// what is in them (see src/lib/asset.ts): change a file and the addresses change, so nobody is shown a saved old picture.
const STAMPED = ["board", "photos", "stickers", "audio"];
const hash = createHash("sha256");
for (const dir of STAMPED) {
  const files = readdirSync(join(process.cwd(), "public", dir), { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
  for (const path of files.map((f) => relative(process.cwd(), join(f.parentPath, f.name))).sort()) {
    hash.update(path).update(readFileSync(path));
  }
}
const stamp = hash.digest("hex").slice(0, 10);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: { ASSET_STAMP: stamp },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    // the image optimiser refuses a query unless it is listed: this stamp, or none
    localPatterns: [
      { pathname: "/**", search: "" },
      { pathname: "/**", search: `?v=${stamp}` },
    ],
  },
  async rewrites() {
    // SOC Sentinel is a page of its own, built in its own repository (see the README)
    return [{ source: "/soc-sentinel", destination: "/soc-sentinel/index.html" }];
  },
  async headers() {
    // Only a stamped address may be kept. A bare one is checked with the server every time (the default for public/).
    // Not while developing, where art can change under a stamp until the server restarts.
    if (process.env.NODE_ENV !== "production") return [];
    return STAMPED.map((dir) => ({
      source: `/${dir}/:file*`,
      has: [{ type: "query" as const, key: "v" }],
      headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    }));
  },
};

export default nextConfig;
