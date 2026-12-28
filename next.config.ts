import type { NextConfig } from "next";

const config: NextConfig = {
  // The project around this folder has a lockfile of its own.
  turbopack: { root: import.meta.dirname },
  // The pictures are made small to begin with. Making them again for the first visitor takes seconds.
  images: { unoptimized: true },
  poweredByHeader: false,
  headers: async () => [
    { source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'" },
    ] },
    // So a browser shows the installer to people who want to read it first, and nobody gets an old one.
    ...["/install.sh", "/install.ps1"].map((source) => ({ source, headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }, { key: "Cache-Control", value: "public, max-age=0, must-revalidate" }] })),
  ],
};
export default config;
