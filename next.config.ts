import type { NextConfig } from "next";
const config: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  ...(process.env.STATIC_DEMO === "1"
    ? { output: "export", trailingSlash: true }
    : {}),
  devIndicators: false,
  images: { unoptimized: true },
  experimental: { cpus: 3 },
};
export default config;
