import type { NextConfig } from "next";

const config: NextConfig = {
  // Plain files in `out`, so that any web server can have them.
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  reactStrictMode: true,
};

export default config;
