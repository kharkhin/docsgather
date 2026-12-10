import type { NextConfig } from "next";

// The prototype keeps all data in the browser (localStorage + IndexedDB),
// so it is exported as a static site. Cache Components and Partial
// Prefetching are not supported with static exports, so they stay off.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
