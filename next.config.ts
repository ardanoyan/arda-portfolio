import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  /* the repo root, not a stray lockfile higher up */
  turbopack: { root: __dirname },
  images: { formats: ["image/avif", "image/webp"] },
  /* /studio is off (brief 0 and 5): send it to a path no route matches, so the
     server renders the full 404 instead of a prerendered notFound() shell */
  async rewrites() {
    return process.env.NEXT_PUBLIC_STUDIO === "1"
      ? []
      : { beforeFiles: [{ source: "/studio", destination: "/_studio-off" }], afterFiles: [], fallback: [] };
  },
  /* old v1 routes (brief section 5) */
  async redirects() {
    return [
      { source: "/work", destination: "/#work", permanent: true },
      { source: "/research", destination: "/work/robust-radiotherapy-scheduling", permanent: true },
      { source: "/about", destination: "/", permanent: true },
    ];
  },
};

/* Case pages are MDX (brief 6.2) with maths rendered to HTML at build time.
   Turbopack takes plugins by name, since functions cannot cross into Rust.
   rehype-katex reports a bad formula as a warning and renders it as red
   .katex-error text whatever the options say; tests/katex.test.ts and the
   publish audit are what stop one from shipping. */
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-math"],
    rehypePlugins: ["rehype-katex"],
  },
});

export default withMDX(nextConfig);
