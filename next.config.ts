import type { NextConfig } from "next";

/**
 * Set by the GitHub Pages workflow to the repository's subfolder, for example
 * "/curl-product". Pages only serves files, so that build is a static export:
 * no redirects and no image resizing. Empty everywhere else.
 */
const base = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // For files the code fetches by address, which basePath does not rewrite.
  env: { NEXT_PUBLIC_BASE_PATH: base },
  ...(base
    ? { output: "export", basePath: base, images: { unoptimized: true } }
    : {
        // The page lived at /showroom before it became the home page.
        redirects: async () => [{ source: "/showroom", destination: "/", permanent: false }],
      }),
};

export default nextConfig;
