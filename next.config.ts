import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: { formats: ["image/avif", "image/webp"] },
  // Pin the project root (a stray lockfile in the home folder confuses detection).
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
