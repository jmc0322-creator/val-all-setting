import type { NextConfig } from "next";

/**
 * Two deploy targets:
 * - Vercel (or any Node host): default config, nothing to set.
 * - GitHub Pages: the deploy workflow sets STATIC_EXPORT=true and
 *   BASE_PATH=/<repo>, producing a fully static site in `out/`.
 *   Every route is static (no server code), so the export is lossless.
 */
const isStaticExport = process.env.STATIC_EXPORT === "true";
const basePath = process.env.BASE_PATH || undefined;

const nextConfig: NextConfig = {
  ...(isStaticExport && {
    output: "export",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
  basePath,
};

export default nextConfig;
