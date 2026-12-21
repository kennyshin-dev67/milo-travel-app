import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: ".next-webpack",
  poweredByHeader: false,
  experimental: { cpus: 1 },
};

export default nextConfig;
