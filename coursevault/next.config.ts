import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow larger payloads for Server Actions (file upload)
  experimental: {
    serverActions: {
      bodySizeLimit: "100mb",
    },
  },
};

export default nextConfig;
