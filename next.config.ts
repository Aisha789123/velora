import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  basePath: process.env.VELORA_BASE_PATH || "",
  images: { unoptimized: true },
};

export default config;
