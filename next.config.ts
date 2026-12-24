import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The page lived at /showroom before it became the home page.
  redirects: async () => [{ source: "/showroom", destination: "/", permanent: false }],
};

export default nextConfig;
