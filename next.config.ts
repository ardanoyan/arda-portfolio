import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* the repo root, not a stray lockfile higher up */
  turbopack: { root: __dirname },
  images: { formats: ["image/avif", "image/webp"] },
};

export default nextConfig;
