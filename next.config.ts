import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // Photos uploaded in the dashboard are served from Supabase Storage (public bucket files only).
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  // Pin the project root (a stray lockfile in the home folder confuses detection).
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
