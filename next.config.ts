import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Don't advertise the framework in responses.
  poweredByHeader: false,
  /**
   * Standard security headers on every page. A full Content-Security-Policy is
   * left out on purpose: the site relies on inline styles (theme engine,
   * animations), so a strict one would need careful testing first.
   */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // No other site may show the invitation or dashboard inside a frame (clickjacking).
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          // Browsers must not guess file types (e.g. treat an upload as a script).
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Other sites only learn the domain a guest came from, not the full URL.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // The site never needs these browser features.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          // HTTPS only, for two years (Vercel serves every domain over HTTPS).
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Photos uploaded in the dashboard are served from Supabase Storage (public bucket files only).
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  // Pin the project root (a stray lockfile in the home folder confuses detection).
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
