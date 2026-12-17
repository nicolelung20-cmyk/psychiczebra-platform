import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/api/delivery/workflow-brief-kit": ["./kit/workflow-brief-kit.md"],
  },
};

export default nextConfig;
