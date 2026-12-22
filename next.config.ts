import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Only hosts this app really uses - never a wildcard:
    // - Wikimedia Commons: the seeded crop/batch photos.
    // - i.ibb.co: the URL our own upload endpoint returns (ImgBB).
    // - lh3.googleusercontent.com: Google account avatars stored by Google login.
    remotePatterns: [
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "thumb.wikimedia.org" },
      { protocol: "https", hostname: "i.ibb.co" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
