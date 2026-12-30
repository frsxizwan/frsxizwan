import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 90] },
  async headers() {
    // Board art, photos and sounds never change under the same name within a release, so let browsers keep them for a day.
    return ["board", "photos", "audio"].map((dir) => ({
      source: `/${dir}/:file*`,
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    }));
  },
};

export default nextConfig;
